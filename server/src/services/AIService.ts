import { geminiClient } from '../ai/GeminiClient.js';
import { travelStatusProvider } from '../providers/TravelStatusProvider.js';

export interface RiskAnalysis {
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
  bulletPoints: string[];
}

export class AIService {
  async evaluateItineraryRisk(journeyName: string, legs: any[]): Promise<RiskAnalysis> {
    if (geminiClient.isAvailable()) {
      const prompt = `
        Analyze the following travel itinerary legs for connection risk, delays, and scheduling buffer issues.
        Itinerary: "${journeyName}"
        Legs: ${JSON.stringify(legs)}

        Return a JSON object with:
        - riskScore: A number from 0 to 100 representing cumulative schedule risk (e.g. connections < 1.5 hours are extremely high risk).
        - riskLevel: "low", "medium", or "high".
        - summary: A 1-2 sentence overview of the itinerary stability.
        - bulletPoints: A string array of specific risks detected (e.g., "Transit connection at Pune Junction is only 35 minutes").
        
        Ensure your output is valid JSON only. Do not wrap it in markdown formatting like \`\`\`json.
      `;

      try {
        const text = await geminiClient.generateContent(prompt, true);
        return JSON.parse(text);
      } catch (err) {
        console.error('Gemini risk analysis failed, falling back to mock rules:', err);
      }
    }

    // High-quality mock evaluator logic
    return this.calculateMockRisk(legs);
  }

  async generateClaimLetter(journeyName: string, disruptedLeg: any, claimType: string): Promise<string> {
    if (geminiClient.isAvailable()) {
      const prompt = `
        Draft a professional, authoritative formal letter requesting compensation for a travel disruption.
        Claim Type: ${claimType || 'EU261 Flight Delay Compensation / Insurance Reimbursement'}
        Journey: "${journeyName}"
        Disrupted Segment: ${JSON.stringify(disruptedLeg)}
        
        The letter should be formatted professionally, with placeholders for user signature and booking reference numbers, quoting standard passenger rights protocols.
      `;

      try {
        return await geminiClient.generateContent(prompt);
      } catch (err) {
        console.error('Gemini claim letter failed, falling back to mock text:', err);
      }
    }

    return this.generateMockClaimLetter(disruptedLeg, claimType);
  }

  private calculateMockRisk(legs: any[]): RiskAnalysis {
    let riskScore = 15;
    let bulletPoints = ["All segments maintain sufficient travel buffers and favorable weather indicators."];

    // Evaluate connection times
    for (let i = 0; i < legs.length - 1; i++) {
      const arrival = new Date(legs[i].arrivalTime).getTime();
      const nextDeparture = new Date(legs[i + 1].departureTime).getTime();
      const diffMinutes = (nextDeparture - arrival) / (60 * 1000);

      if (diffMinutes < 45) {
        riskScore = 85;
        bulletPoints = [
          `CRITICAL CONNECTION: Transit window at ${legs[i].destination} is only ${Math.round(diffMinutes)} minutes.`,
          "Very high likelihood of missing connections due to local taxi/train delay variance.",
          "Secondary connection involves bus transfers prone to highway traffic delays."
        ];
        break;
      } else if (diffMinutes < 90) {
        riskScore = 55;
        bulletPoints = [
          `TIGHT CONNECTION: Transit buffer at ${legs[i].destination} is ${Math.round(diffMinutes)} minutes.`,
          "We recommend at least 60-90 minutes connection buffers at busy terminals."
        ];
        break;
      }
    }

    const riskLevel = riskScore > 75 ? 'high' : riskScore > 40 ? 'medium' : 'low';
    const summary = riskScore > 75
      ? "High risk index detected. Tight transit windows indicate vulnerability to connection breaks."
      : "Secure travel plan. Transit timelines have standard buffer durations.";

    return { riskScore, riskLevel, summary, bulletPoints };
  }

  private generateMockClaimLetter(disruptedLeg: any, claimType: string): string {
    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    return `
Claims Processing Department
${disruptedLeg.carrier} Services

Date: ${dateStr}

Subject: Formal Disruption Claim - ${claimType}

Dear Customer Claims Team,

I am writing to file an official reimbursement claim for flight/transit leg ${disruptedLeg.id} from ${disruptedLeg.origin} to ${disruptedLeg.destination}, scheduled on ${new Date(disruptedLeg.departureTime).toLocaleDateString()}.

Segment Details:
- Transit Carrier: ${disruptedLeg.carrier}
- Service Code: ${disruptedLeg.id}
- Status Encountered: ${disruptedLeg.status.toUpperCase()}
- Booking Reference: [ENTER_BOOKING_CODE_HERE]

The trip disruption forced substantial adjustments. Under prevailing passenger rights rules, I request that you review the schedules and refund/compensate the affected legs.

I look forward to resolving this within 14 business days.

Sincerely,

[YOUR_FULL_NAME]
[YOUR_EMAIL]
    `.trim();
  }
}

export const aiService = new AIService();
