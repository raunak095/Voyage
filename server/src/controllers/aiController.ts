import { Response, NextFunction } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import AIConversation from '../models/AIConversation.js';
import Journey from '../models/Journey.js';
import User from '../models/User.js';
import JourneySegment from '../models/JourneySegment.js';
import Disruption from '../models/Disruption.js';
import RecoveryPlan from '../models/RecoveryPlan.js';
import Notification from '../models/Notification.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { ProviderFactory } from '../providers/ProviderFactory.js';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
let ai: any = null;

if (apiKey) {
  try {
    ai = new GoogleGenerativeAI(apiKey);
    console.log('🤖  Gemini AI services initialized successfully');
  } catch (err) {
    console.error('⚠️  Failed to initialize Gemini AI API client. Mock fallback enabled.', err);
  }
} else {
  console.log('ℹ️   No GEMINI_API_KEY found in environment variables. Running in Mock AI mode.');
}

// GET or Create AI Conversation for a journey
export const getConversation = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId } = req.params;

  try {
    const journey = await Journey.findById(journeyId);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    let conversation = await AIConversation.findOne({ journey: journeyId, user: userId });
    if (!conversation) {
      conversation = new AIConversation({
        user: userId,
        journey: journeyId,
        messages: [
          {
            sender: 'assistant',
            content: `Hello! I am your SojournShield recovery assistant. How can I help protect or plan your trip to ${journey.destination}?`,
            timestamp: new Date()
          }
        ],
        context: `Traveler itinerary starting from ${journey.origin} heading to ${journey.destination}.`
      });
      await conversation.save();
    }

    return res.status(200).json(conversation);
  } catch (error) {
    next(error);
  }
};

// Send Message and Get Response from Gemini (or mock)
export const sendMessage = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId } = req.params;
  const { message } = req.body;

  if (!message) return res.status(400).json({ error: 'Message content is required' });

  try {
    const journey = await Journey.findById(journeyId);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    // Query all related contextual data
    const user = await User.findById(userId);
    const travelPrefs = user?.travelPreferences || {};
    const segments = await JourneySegment.find({ journey: journeyId }).sort({ sequence: 1 });
    const disruptions = await Disruption.find({ journey: journeyId });
    const recoveryPlans = await RecoveryPlan.find({ journey: journeyId });
    const notifications = await Notification.find({ journey: journeyId });

    let conversation = await AIConversation.findOne({ journey: journeyId, user: userId });
    if (!conversation) {
      conversation = new AIConversation({
        user: userId,
        journey: journeyId,
        messages: [],
        context: ''
      });
    }

    // Append user message
    conversation.messages.push({
      sender: 'user',
      content: message,
      timestamp: new Date()
    });

    let assistantResponse = '';
    let weatherAdvisory = '';
    try {
      const weather = await ProviderFactory.getWeatherProvider().getWeather(journey.destination);
      weatherAdvisory = `Real-time Weather at ${journey.destination}: Temperature ${weather.temperature}°C, Condition: ${weather.condition}, Advisory: ${weather.message}`;
    } catch (e) {
      weatherAdvisory = `Weather service at destination ${journey.destination} is temporarily offline.`;
    }

    // Prepare structured context strings
    const travelPrefsText = travelPrefs ? JSON.stringify(travelPrefs) : 'None specified';
    const segmentsText = JSON.stringify(segments.map(s => ({
      type: s.type,
      provider: s.provider,
      id: s.id,
      origin: s.origin,
      destination: s.destination,
      departure: s.departure,
      arrival: s.arrival,
      status: s.status,
      risk: s.risk
    })));
    const disruptionsText = JSON.stringify(disruptions.map(d => ({
      type: d.type,
      description: d.description,
      impactScore: d.impactScore,
      resolved: d.resolved
    })));
    const recoveryPlansText = JSON.stringify(recoveryPlans.map(r => ({
      price: r.price,
      duration: r.duration,
      arrival: r.arrival,
      transfers: r.transfers,
      risk: r.risk,
      reliability: r.reliability,
      score: r.score,
      comfort: r.comfort,
      transport: r.transport,
      deadlineCompliance: r.deadlineCompliance,
      budgetCompliance: r.budgetCompliance,
      recommendationCategory: r.recommendationCategory
    })));
    const notificationsText = JSON.stringify(notifications.map(n => ({
      title: n.title,
      message: n.message,
      type: n.type
    })));

    const executeOfflineFallback = () => {
      const lowerMessage = message.toLowerCase();
      
      if (lowerMessage.includes('connection') || lowerMessage.includes('make my')) {
        if (segments.length <= 1) {
          return "Your itinerary contains a single direct transit segment. There are no transfer connection layovers to monitor.";
        }
        let connectionAdvisory = "Here are your transit connection windows:\n";
        for (let i = 0; i < segments.length - 1; i++) {
          const currentLeg = segments[i];
          const nextLeg = segments[i + 1];
          const currentArrival = new Date(currentLeg.arrival).getTime();
          const nextDeparture = new Date(nextLeg.departure).getTime();
          const bufferMin = Math.round((nextDeparture - currentArrival) / (60 * 1000));
          
          connectionAdvisory += `- Transit at ${currentLeg.destination} before boarding ${nextLeg.provider} (${nextLeg.id || 'N/A'}): Buffer is ${bufferMin} minutes. `;
          if (bufferMin < 15) {
            connectionAdvisory += `⚠️ BROKEN connection! Immediate recovery action recommended. `;
          } else if (bufferMin < 45) {
            connectionAdvisory += `⚠️ Tight connection. Telemetry monitors risk closely. `;
          } else {
            connectionAdvisory += `✓ Safe connection window. `;
          }
          connectionAdvisory += "\n";
        }
        return connectionAdvisory.trim();
      }

      if (lowerMessage.includes('what happened') || lowerMessage.includes('happen')) {
        const activeDisruptions = disruptions.filter(d => !d.resolved);
        if (activeDisruptions.length > 0) {
          return `An active disruption has been reported:\n` + 
                  activeDisruptions.map(d => `- [${d.type.toUpperCase()}] ${d.description} (Impact level: ${d.impactScore}/100)`).join('\n') +
                  `\n\nTo rebook, please click [View Recovery Options] to choose a recovery plan.`;
        }
        return "No disruptions have been reported for your active itinerary segments. All services are currently scheduled on-time.";
      }

      if (lowerMessage.includes('why') && (lowerMessage.includes('risk') || lowerMessage.includes('jeopardy') || lowerMessage.includes('disrupted'))) {
        const disruptedSegments = segments.filter(s => s.status === 'cancelled' || s.status === 'delayed');
        const activeDisruptions = disruptions.filter(d => !d.resolved);
        
        if (disruptedSegments.length > 0 || activeDisruptions.length > 0) {
          let reasons = "Your journey is flagged because:\n";
          if (disruptedSegments.length > 0) {
            disruptedSegments.forEach(s => {
              reasons += `- Leg ${s.provider} (${s.id || 'N/A'}) is marked as ${s.status}.\n`;
            });
          }
          if (activeDisruptions.length > 0) {
            activeDisruptions.forEach(d => {
              reasons += `- Telemetry alert: ${d.description}\n`;
            });
          }
          return reasons + "\nWe recommend rebooking this journey context. Press [View Recovery Options] to rebook safely.";
        }
        return "Your journey is currently rated stable and healthy. All connection layovers are within safe parameters.";
      }

      if (lowerMessage.includes('safest') || lowerMessage.includes('reliable')) {
        if (recoveryPlans.length > 0) {
          const safest = [...recoveryPlans].sort((a, b) => (a.risk || 0) - (b.risk || 0))[0];
          return `The safest rebooking alternative I found is the ${safest.transport || safest.recommendationCategory} option provided by ${safest.segments?.[0]?.provider || 'multimodal carriers'}.\n` +
                  `- Safety Score: ${safest.score}/100\n` +
                  `- Connection Layover Risk: ${safest.risk}% (Low risk)\n` +
                  `- Total Fare: ₹${safest.price.toLocaleString()}\n` +
                  `- Complies with Deadline: ${safest.deadlineCompliance ? 'Yes' : 'No'}\n\n` +
                  `You can click [View Recovery Options] to apply this plan.`;
        }
        return "No recovery plans are currently generated. If your trip was disrupted, trigger a rebooking query first. If none are found, relax your budget limit or allow connection layovers in [Update Preferences].";
      }

      if (lowerMessage.includes('cheapest') || lowerMessage.includes('cheap') || lowerMessage.includes('budget') || lowerMessage.includes('cost')) {
        if (recoveryPlans.length > 0) {
          const cheapest = [...recoveryPlans].sort((a, b) => a.price - b.price)[0];
          return `The cheapest rebooking alternative available is the ${cheapest.transport || cheapest.recommendationCategory} option costing ₹${cheapest.price.toLocaleString()}.\n` +
                  `- Provider: ${cheapest.segments?.[0]?.provider || 'multimodal carriers'}\n` +
                  `- Duration: ${cheapest.duration} minutes\n` +
                  `- Score: ${cheapest.score}/100\n\n` +
                  `You can click [View Recovery Options] to view and accept this plan.`;
        }
        return "No recovery plans are currently generated. If you want to configure your budget preference, visit [Update Preferences].";
      }

      if (lowerMessage.includes('why was this recommended') || lowerMessage.includes('why recommended') || lowerMessage.includes('reason')) {
        const recommended = recoveryPlans.find(r => r.recommendationCategory === 'best_overall');
        if (recommended) {
          return `The Top Recommendation (${recommended.transport}) is recommended because:\n` +
                  `"${recommended.recommendationExplanation || 'It offers the best balance between price, duration, and safety.'}"\n\n` +
                  `Details:\n` +
                  `- Price: ₹${recommended.price.toLocaleString()}\n` +
                  `- Score: ${recommended.score}/100\n` +
                  `- Complies with Deadline & Budget: ${recommended.deadlineCompliance && recommended.budgetCompliance ? 'Yes' : 'No'}\n\n` +
                  `Apply this plan by pressing [View Recovery Options].`;
        }
        return "No recovery options are currently loaded to evaluate recommendations.";
      }

      if (lowerMessage.includes('what should i do') || lowerMessage.includes('what to do') || lowerMessage.includes('do next') || lowerMessage.includes('next step')) {
        if (journey.status === 'disrupted') {
          return "Your itinerary has been disrupted. You should examine the alternate routes immediately. We recommend rebooking to protect your connection.\n\nActions:\n1. Click [View Recovery Options] to select a plan.\n2. Verify compensation rights in [View Claim Center].";
        }
        return "All segments are currently secure. You should continue to monitor your notifications dashboard and make sure your travel preferences are up to date in [Update Preferences].";
      }

      if (lowerMessage.includes('miss this connection') || lowerMessage.includes('if i miss')) {
        return "If you miss your connection, downstream segments will be compromised and you will require manual ticket reissues or overnight lodging. We strongly advise selecting a recovery plan with adequate connection layovers. Press [View Recovery Options] to search for safer corridors.";
      }

      return `I am your SojournShield Travel Companion, grounded in your active trip to ${journey.destination}.\n` +
              `Current status: ${journey.status.toUpperCase()} (Health: ${journey.journeyHealth})\n` +
              `Destination weather: ${weatherAdvisory}\n\n` +
              `You can ask me questions such as:\n` +
              `- "What happened?"\n` +
              `- "Can I make my connection?"\n` +
              `- "Which recovery is safest?"\n` +
              `- "Which is cheapest?"\n` +
              `- "What should I do next?"\n\n` +
              `Use [View Recovery Options] to rebook, or [Update Preferences] to change budget limits.`;
    };

    if (ai) {
      try {
        const model = ai.getGenerativeModel({ model: 'gemini-3.6-flash' });
        
        // Build conversational prompt history grounded in retrieved DB contexts
        const historyText = conversation.messages.map((m: any) => `${m.sender}: ${m.content}`).join('\n');
        const prompt = `
          You are SojournShield Travel Companion, a context-aware AI assistant helping a traveler during their journey.
          You must ground your answers STRICTLY in the traveler's actual trip metadata provided below.
          Never invent prices, duration, availability, flight numbers, train status, weather, or notifications. If details are not present in the context, explicitly state that they are unavailable.
          Use deterministic scores and values from the context without making up your own calculations.
          
          TRAVEL CONTEXT:
          - Traveler Preferences: ${travelPrefsText}
          - Journey Name: "${journey.name}"
          - Journey Origin: "${journey.origin}", Destination: "${journey.destination}", Status: "${journey.status}", Health: "${journey.journeyHealth}"
          - Transit Segments (Legs): ${segmentsText}
          - Active Disruptions: ${disruptionsText}
          - Available Recovery Plans: ${recoveryPlansText}
          - Weather Forecast: "${weatherAdvisory}"
          - Notifications: ${notificationsText}
          
          INSTRUCTIONS:
          1. Answer the user's questions clearly and concisely using natural language.
          2. Use formatting such as bullet points for clarity.
          3. If the user asks about actions, rebooking, claims, or changing preferences, guide them to use the UI and output standard actions like [View Recovery Options], [View Claim Center], or [Update Preferences] directly in your text response so that the UI can parse them into buttons.
          4. When answering standard questions, address them as follows:
             - "Can I make my connection?": explain the transfer connection times and any broken or tight status.
             - "What happened?": detail the active cancellations or delay causes in the disruptions list.
             - "Why is my journey at risk?": explain the delayed/cancelled leg and connection windows.
             - "What should I do? / What should I do next?": guide them to rebook using the Recovery Center.
             - "Which recovery is safest?": recommend the plan with the lowest risk / highest reliability from the Recovery Plans.
             - "Which is cheapest?": point to the plan with the lowest price.
             - "Why was this recommended?": explain based on the recommended category explanation.
             - "What happens if I miss this connection?": explain that downstream legs will be broken and suggest rebooking.
             
          Conversation History:
          ${historyText}
          
          Provide a response to the traveler.
        `;

        const result = await model.generateContent(prompt);
        assistantResponse = result.response.text().trim();
      } catch (gemError) {
        console.error('Gemini API call failed, using rule-based response:', gemError);
        assistantResponse = executeOfflineFallback();
      }
    } else {
      assistantResponse = executeOfflineFallback();
    }

    // Append assistant response
    conversation.messages.push({
      sender: 'assistant',
      content: assistantResponse,
      timestamp: new Date()
    });

    await conversation.save();
    return res.status(200).json(conversation);
  } catch (error) {
    next(error);
  }
};

// DELETE AI Conversation for a journey
export const clearConversation = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { journeyId } = req.params;

  try {
    const journey = await Journey.findById(journeyId);
    if (!journey) return res.status(404).json({ error: 'Journey not found' });

    // Enforce ownership
    if (journey.user.toString() !== userId) {
      return res.status(403).json({ error: 'Forbidden: You do not own this journey' });
    }

    let conversation = await AIConversation.findOne({ journey: journeyId, user: userId });
    if (conversation) {
      conversation.messages = [
        {
          sender: 'assistant',
          content: `Hello! I am your SojournShield recovery assistant. How can I help protect or plan your trip to ${journey.destination}?`,
          timestamp: new Date()
        }
      ];
      await conversation.save();
    }

    return res.status(200).json(conversation || { messages: [] });
  } catch (error) {
    next(error);
  }
};

// Evaluate connections connection buffers
export const evaluateJourneyRisk = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { journeyName, legs } = req.body;

  if (!legs || legs.length === 0) {
    return res.status(400).json({ error: 'Journey legs are required' });
  }

  const userId = req.user?.id;
  let userPrefsText = "";
  if (userId) {
    try {
      const user = await User.findById(userId);
      if (user && user.travelPreferences) {
        userPrefsText = `
        Traveler Preferences:
        - Type: ${user.travelPreferences.travellerType || 'solo'}
        - Budget preference: ${user.travelPreferences.budgetPreference || 'mid'}
        - Priority: ${user.travelPreferences.speedPreference || 'balanced'}
        - Preferred transports: ${(user.travelPreferences.transportPreferences || []).join(', ') || 'any'}
        - Sustainability: ${user.travelPreferences.sustainabilityPreference || 'neutral'}
        `;
      }
    } catch (err) {
      console.warn('Failed to query user preferences for AI evaluation.');
    }
  }

  const prompt = `
    Analyze the following travel itinerary legs for connection risk, delays, and scheduling buffer issues.
    Itinerary: "${journeyName}"
    Legs: ${JSON.stringify(legs)}
    ${userPrefsText}

    Return a JSON object with:
    - riskScore: A number from 0 to 100 representing cumulative schedule risk (e.g. connections < 1.5 hours are extremely high risk).
    - riskLevel: "low", "medium", or "high".
    - summary: A 1-2 sentence overview of the itinerary stability. Factor in user preferences in the summary.
    - bulletPoints: A string array of specific risks detected (e.g., "Transit connection at Pune Junction is only 35 minutes").
    
    Ensure your output is valid JSON only. Do not wrap it in markdown formatting like \`\`\`json.
  `;

  try {
    if (ai) {
      try {
        const model = ai.getGenerativeModel({ model: 'gemini-3.6-flash' });
        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        });
        const responseText = result.response.text();
        const analysis = JSON.parse(responseText);
        return res.status(200).json(analysis);
      } catch (gemError) {
        console.error('Gemini API call failed in risk evaluation, using mock fallback:', gemError);
      }
    }

    let riskScore = 15;
    let bulletPoints = ["All legs show comfortable transit windows and standard weather forecasts."];
    
    for (let i = 0; i < legs.length - 1; i++) {
      const arrival = new Date(legs[i].arrivalTime || legs[i].arrival).getTime();
      const nextDeparture = new Date(legs[i+1].departureTime || legs[i+1].departure).getTime();
      const diffMinutes = (nextDeparture - arrival) / (60 * 1000);

      if (diffMinutes < 45) {
        riskScore = 85;
        bulletPoints = [
          `CRITICAL CONNECTION: Transit buffer between ${legs[i].destination} and ${legs[i+1].origin} is only ${Math.round(diffMinutes)} minutes.`,
          "Even slight incoming delays will trigger a missed connection.",
          "Secondary leg requires bus transit which is highly prone to evening traffic delays."
        ];
        break;
      } else if (diffMinutes < 90) {
        riskScore = 55;
        bulletPoints = [
          `TIGHT CONNECTION: Transit buffer at ${legs[i].destination} is ${Math.round(diffMinutes)} minutes.`,
          "Minimum recommended connection time for transit hubs is 60 minutes."
        ];
        break;
      }
    }

    const riskLevel = riskScore > 75 ? 'high' : riskScore > 40 ? 'medium' : 'low';
    const summary = riskScore > 75 
      ? "High alert. This itinerary is highly vulnerable to missed connections and carrier delays." 
      : "Stable itinerary. Adequate buffers provided between all segments.";

    return res.status(200).json({
      riskScore,
      riskLevel,
      summary,
      bulletPoints
    });
  } catch (error) {
    next(error);
  }
};

// Generate formal compensation claim document
export const generateClaimLetter = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { journeyName, disruptedLeg, claimType } = req.body;

  if (!disruptedLeg) {
    return res.status(400).json({ error: 'Disrupted leg information is required' });
  }

  const prompt = `
    Draft a professional, authoritative formal letter requesting compensation for a travel disruption.
    Claim Type: ${claimType || 'EU261 Flight Delay Compensation / Insurance Reimbursement'}
    Journey: "${journeyName}"
    Disrupted Segment: ${JSON.stringify(disruptedLeg)}
    
    The letter should be formatted professionally, with placeholders for user signature and booking reference numbers, quoting standard passenger rights protocols.
  `;

  try {
    if (ai) {
      try {
        const model = ai.getGenerativeModel({ model: 'gemini-3.6-flash' });
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        return res.status(200).json({ claimLetter: text });
      } catch (gemError) {
        console.error('Gemini API call failed in claim generation, using mock fallback:', gemError);
      }
    }

    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const letter = `
Customer Claims Department
${disruptedLeg.carrier || disruptedLeg.provider} Airlines
Customer Service Division

Date: ${dateStr}

Subject: Formal Claim for Compensation - Flight ${disruptedLeg.id} Disruption

Dear Claims Administrator,

I am writing to formally request compensation under Passenger Rights Regulation protocols for the disruption of my flight ${disruptedLeg.id} from ${disruptedLeg.origin} to ${disruptedLeg.destination}, scheduled on ${new Date(disruptedLeg.departureTime).toLocaleDateString()}.

The flight details are as follows:
- Booking Reference: [ENTER_CONFIRMATION_CODE]
- Scheduled Departure: ${new Date(disruptedLeg.departureTime).toLocaleTimeString()}
- Actual Disruption Status: ${disruptedLeg.status === 'cancelled' ? 'Cancellation' : 'Severe Delay'}
- Reason Provided: Operational disruption / weather clearance

Under the established guidelines, passengers are entitled to compensation and assistance for flights cancelled or delayed beyond threshold buffers, unless extraordinary circumstances can be fully verified.

Please review the logs for flight ${disruptedLeg.id} on the aforementioned date. I request a refund of transit segments and/or compensation amounting to the standard regulatory schedules.

Please transfer the compensation directly to my account details which I will provide upon your confirmation. I look forward to your response within 14 business days.

Sincerely,

[YOUR_FULL_NAME]
[YOUR_EMAIL]
[YOUR_PHONE_NUMBER]
      `;
    return res.status(200).json({ claimLetter: letter.trim() });
  } catch (error) {
    next(error);
  }
};

// Generate smart checklist based on weather & trip type
export const generateSmartChecklist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { journeyName, legs, destination } = req.body;

  if (!legs || legs.length === 0) {
    return res.status(400).json({ error: 'Journey legs are required' });
  }

  const destCity = destination || legs[legs.length - 1].destination || 'Kolkata';

  // Fetch weather for advisory input
  let weatherVal = { temperature: 24, condition: 'Clear', message: 'Clear conditions' };
  try {
    const rawWeather = await ProviderFactory.getWeatherProvider().getWeather(destCity);
    if (rawWeather) {
      weatherVal = {
        temperature: rawWeather.temperature ?? 24,
        condition: rawWeather.condition ?? 'Clear',
        message: rawWeather.message ?? 'Clear conditions'
      };
    }
  } catch (err) {
    console.warn(`Weather advisory fetch failed for ${destCity}, using default weather values.`);
  }

  const userId = req.user?.id;
  let userPrefsText = "";
  if (userId) {
    try {
      const user = await User.findById(userId);
      if (user && user.travelPreferences) {
        userPrefsText = `
        Traveler Preferences:
        - Type: ${user.travelPreferences.travellerType || 'solo'}
        - Budget preference: ${user.travelPreferences.budgetPreference || 'mid'}
        - Priority: ${user.travelPreferences.speedPreference || 'balanced'}
        - Preferred transports: ${(user.travelPreferences.transportPreferences || []).join(', ') || 'any'}
        - Sustainability: ${user.travelPreferences.sustainabilityPreference || 'neutral'}
        `;
      }
    } catch (err) {
      console.warn('Failed to query user preferences for AI checklist.');
    }
  }

  const prompt = `
    Based on the following travel itinerary and the destination weather forecast, generate a personalized pre-trip smart packing checklist and travel advisor comments.
    
    Itinerary Name: "${journeyName}"
    Transit Segments: ${JSON.stringify(legs)}
    Destination City: "${destCity}"
    Destination Weather Forecast: Temp ${weatherVal.temperature}°C, Condition "${weatherVal.condition}" (${weatherVal.message})
    ${userPrefsText}

    Return a JSON object containing:
    - destinationAdvisory: A string (1-2 sentences) with destination weather/travel guidelines. Adapt the advice to traveler type/preferences.
    - checklist: An array of objects, where each object has:
      - task: A string describing the packing item or checklist action. Include custom tasks based on traveler type (e.g., business laptop/formal suit if Business, study notes if Student, children essentials if Family, hiking gear if Leisure/Eco-friendly).
      - category: "documents", "clothing", "electronics", or "health".
      - urgency: "required", "recommended", or "optional".
    
    Ensure your output is valid JSON only. Do not wrap it in markdown formatting like \`\`\`json.
  `;

  try {
    if (ai) {
      try {
        const model = ai.getGenerativeModel({ model: 'gemini-3.6-flash' });
        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        });
        const responseText = result.response.text();
        const analysis = JSON.parse(responseText);
        return res.status(200).json(analysis);
      } catch (gemError) {
        console.error('Gemini API call failed in smart checklist, using mock fallback:', gemError);
      }
    }

    // Fallback Mock checklist tailored to fetched weather
    const mockChecklist = {
      destinationAdvisory: `Pre-trip advisory for ${destCity}: The forecast predicts temperatures around ${weatherVal.temperature}°C with "${weatherVal.condition}". Safe transit conditions expected.`,
      checklist: [
        { task: "Valid tickets & PNR documentation printed/synced", category: "documents", urgency: "required" },
        { task: `Pack appropriate clothing for ${weatherVal.temperature}°C (${weatherVal.condition})`, category: "clothing", urgency: "recommended" },
        { task: "Power bank and universal adapters for transit hubs", category: "electronics", urgency: "recommended" },
        { task: "Personal first-aid kit & required prescriptions", category: "health", urgency: "recommended" },
        { task: "Configure offline maps for local coordinates geocoding", category: "documents", urgency: "optional" }
      ]
    };

    return res.status(200).json(mockChecklist);
  } catch (error) {
    next(error);
  }
};

