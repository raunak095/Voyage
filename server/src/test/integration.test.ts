import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { app } from '../app.js';
import User from '../models/User.js';
import Journey from '../models/Journey.js';
import JourneySegment from '../models/JourneySegment.js';
import JourneyEvent from '../models/JourneyEvent.js';
import Notification from '../models/Notification.js';
import RecoveryPlan from '../models/RecoveryPlan.js';

dotenv.config();

const TEST_PORT = 5055;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

const assert = (condition: boolean, message: string) => {
  if (!condition) {
    console.error(`❌ Assertion Failed: ${message}`);
    throw new Error(message);
  }
  console.log(`✅ ${message}`);
};

const runTests = async () => {
  // 1. Connect to MongoDB
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.error('Error: MONGODB_URI not found in env');
    process.exit(1);
  }

  console.log('Connecting to database...');
  await mongoose.connect(mongoURI);
  console.log('Database connected.');

  // Clean old test users
  await User.deleteMany({ email: { $in: ['test_user_a@example.com', 'test_user_b@example.com'] } });

  // 2. Start Express app
  const server = app.listen(TEST_PORT, () => {
    console.log(`Test server running on port ${TEST_PORT}`);
  });

  try {
    // ----------------------------------------------------
    // STEP 1: Registration & Authentication
    // ----------------------------------------------------
    console.log('\n--- STEP 1: Registration ---');

    const regResA = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User A',
        email: 'test_user_a@example.com',
        password: 'testpass123'
      })
    });

    assert(regResA.status === 201, 'User A registered successfully');
    const dataA = await regResA.json();
    const tokenA = dataA.token;
    const userIdA = dataA.user.id;

    const regResB = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User B',
        email: 'test_user_b@example.com',
        password: 'testpass123'
      })
    });

    assert(regResB.status === 201, 'User B registered successfully');
    const dataB = await regResB.json();
    const tokenB = dataB.token;
    const userIdB = dataB.user.id;

    // ----------------------------------------------------
    // STEP 2: Create Journey for User A
    // ----------------------------------------------------
    console.log('\n--- STEP 2: Creating Journey for User A ---');

    const journeyPayload = {
      name: 'Business Trip to London',
      origin: 'DEL',
      destination: 'LHR',
      departure: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      arrival: new Date(Date.now() + 32 * 60 * 60 * 1000).toISOString(),
      budget: 80000,
      travellerCount: 1,
      legs: [
        {
          type: 'flight',
          carrier: 'British Airways',
          origin: 'DEL',
          destination: 'LHR',
          departureTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          arrivalTime: new Date(Date.now() + 32 * 60 * 60 * 1000).toISOString(),
          status: 'scheduled',
          riskScore: 5
        }
      ]
    };

    const journeyRes = await fetch(`${BASE_URL}/journeys`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenA}`
      },
      body: JSON.stringify(journeyPayload)
    });

    assert(journeyRes.status === 201, 'Journey created for User A');
    const journeyA = await journeyRes.json();
    assert(journeyA.legs.length === 1, 'Journey segment populated as leg in response');

    // ----------------------------------------------------
    // STEP 3: Strict Ownership Protection Checks
    // ----------------------------------------------------
    console.log('\n--- STEP 3: Ownership Protection Checks ---');

    // User B trying to access User A's journey details by ID
    const accessRes = await fetch(`${BASE_URL}/journeys/${journeyA._id}`, {
      headers: { 'Authorization': `Bearer ${tokenB}` }
    });
    assert(accessRes.status === 403, 'User B is BLOCKED (403 Forbidden) from viewing User A\'s journey');

    // User B trying to update User A's journey
    const editRes = await fetch(`${BASE_URL}/journeys/${journeyA._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenB}`
      },
      body: JSON.stringify({ name: 'Hacked Name' })
    });
    assert(editRes.status === 403, 'User B is BLOCKED (403 Forbidden) from editing User A\'s journey');

    // ----------------------------------------------------
    // STEP 4: Demo Scenario Disruption and Recovery Simulation
    // ----------------------------------------------------
    console.log('\n--- STEP 4: Demo Scenarios & Simulation ---');

    // Load scenarios for User A
    const loadDemoRes = await fetch(`${BASE_URL}/demo/load`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(loadDemoRes.status === 200, 'Demo scenario seeded successfully');
    const demoData = await loadDemoRes.json();
    console.log('DEBUG demoData:', JSON.stringify(demoData, null, 2));

    // Find the Goa journey
    const goaJourney = demoData.journeys.find((j: any) => j.name && j.name.includes('Goa'));
    assert(goaJourney !== undefined, 'Found Weekend Getaway - Goa demo journey');
    assert(goaJourney.legs.length === 2, 'Goa journey contains 2 legs');

    // Trigger disruption (cancellation) on Segment 1 (Train to Pune)
    const segmentToCancel = goaJourney.legs[0];
    console.log(`Triggering cancellation on segment: ${segmentToCancel.provider} (${segmentToCancel._id})`);

    const triggerRes = await fetch(`${BASE_URL}/demo/trigger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenA}`
      },
      body: JSON.stringify({
        journeyId: goaJourney._id,
        segmentId: segmentToCancel._id,
        type: 'cancellation',
        description: 'Locomotive power fault near Mumbai outer signal.'
      })
    });

    assert(triggerRes.status === 200, 'Demo disruption triggered successfully');
    const triggerData = await triggerRes.json();
    assert(triggerData.journey.status === 'disrupted', 'Goa journey status updated to disrupted');
    assert(triggerData.journey.legs[0].status === 'cancelled', 'Train segment status updated to cancelled');

    // Check that a notification alert was created for User A
    const notifyRes = await fetch(`${BASE_URL}/notifications`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    const notifications = await notifyRes.json();
    const hasDisruptNotification = notifications.some((n: any) => n.journey === goaJourney._id && n.type === 'disruption');
    assert(hasDisruptNotification, 'User A received a push disruption notification alert');

    // Generate Recovery options for the disruption
    console.log('Generating recovery plans...');
    const generatePlanRes = await fetch(`${BASE_URL}/recovery/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenA}`
      },
      body: JSON.stringify({
        disruptionId: triggerData.disruption._id
      })
    });
    assert(generatePlanRes.status === 200, 'Recovery plans generated successfully');
    const plans = await generatePlanRes.json();
    assert(plans.length === 6, 'Generated exactly 6 alternative recovery options');

    // Find the recommended plan
    const recommendedPlan = plans.find((p: any) => p.recommendationCategory === 'best_overall');
    assert(recommendedPlan !== undefined, 'Found recommended recovery plan option');

    // Select the recovery plan
    console.log(`Selecting recovery plan: ${recommendedPlan.recommendationCategory} (${recommendedPlan._id})`);
    const selectPlanRes = await fetch(`${BASE_URL}/recovery/${recommendedPlan._id}/select`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(selectPlanRes.status === 200, 'Selected recovery plan applied successfully');

    // Verify journey recovery details
    const finalJourneyRes = await fetch(`${BASE_URL}/journeys/${goaJourney._id}`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    const finalJourneyObj = await finalJourneyRes.json();
    assert(finalJourneyObj.status === 'recovering', 'Journey transitioned to recovering state');
    assert(finalJourneyObj.journeyHealth === 'RECOVERING', 'Journey health reset to RECOVERING');

    // Check that the cancelled segment was swapped with the new recovery segment
    const hasRecoverySegment = finalJourneyObj.legs.some((l: any) => l.provider === recommendedPlan.segments[0].provider);
    assert(hasRecoverySegment, 'Cancelled segment rebooked and swapped with the new recovery segment in itinerary');

    // Check that audit event history reflects recovery
    const historyRes = await fetch(`${BASE_URL}/events/journey/${goaJourney._id}`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    const historyEvents = await historyRes.json();
    const hasRecoveredEvent = historyEvents.some((e: any) => e.eventType === 'journey_recovered');
    assert(hasRecoveredEvent, 'Journey Event Audit Log contains journey_recovered entry');

    // ----------------------------------------------------
    // STEP 5: Contextual AI Companion Checks
    // ----------------------------------------------------
    console.log('\n--- STEP 5: Contextual AI Companion Checks ---');

    // 1. Get initial conversation context
    const aiConvRes = await fetch(`${BASE_URL}/ai/conversation/${goaJourney._id}`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(aiConvRes.status === 200, 'Conversation initialized successfully');
    const aiConv = await aiConvRes.json();
    assert(aiConv.messages.length === 1, 'Initial greeting present in conversation');
    assert(aiConv.messages[0].sender === 'assistant', 'Initial message sender is assistant');

    // 2. Send user message: "What happened?"
    console.log('Sending message "What happened?" to AI companion...');
    const sendMsgRes1 = await fetch(`${BASE_URL}/ai/conversation/${goaJourney._id}/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenA}`
      },
      body: JSON.stringify({ message: 'What happened?' })
    });
    assert(sendMsgRes1.status === 200, 'Message "What happened?" sent successfully');
    const conversation1 = await sendMsgRes1.json();
    assert(conversation1.messages.length === 3, 'User message and AI response added');
    const lastMsg1 = conversation1.messages[conversation1.messages.length - 1];
    assert(lastMsg1.sender === 'assistant', 'Last message sender is assistant');
    assert(lastMsg1.content.toLowerCase().includes('disruption') || lastMsg1.content.toLowerCase().includes('cancelled') || lastMsg1.content.toLowerCase().includes('mumbai') || lastMsg1.content.toLowerCase().includes('pune'), 'AI response contains disruption info');

    // 3. Send user message: "Which is cheapest?"
    console.log('Sending message "Which is cheapest?" to AI companion...');
    const sendMsgRes2 = await fetch(`${BASE_URL}/ai/conversation/${goaJourney._id}/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenA}`
      },
      body: JSON.stringify({ message: 'Which is cheapest?' })
    });
    assert(sendMsgRes2.status === 200, 'Message "Which is cheapest?" sent successfully');
    const conversation2 = await sendMsgRes2.json();
    assert(conversation2.messages.length === 5, 'User message and cheapest AI response added');
    const lastMsg2 = conversation2.messages[conversation2.messages.length - 1];
    assert(lastMsg2.content.toLowerCase().includes('cheapest') || lastMsg2.content.toLowerCase().includes('view recovery'), 'AI response contains cheapest and rebooking options action link');

    // 4. Clear conversation history
    console.log('Clearing conversation history...');
    const clearRes = await fetch(`${BASE_URL}/ai/conversation/${goaJourney._id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(clearRes.status === 200, 'Conversation cleared successfully');
    const clearedConv = await clearRes.json();
    assert(clearedConv.messages.length === 1, 'Conversation reset to single greeting message');

    // ----------------------------------------------------
    // STEP 6: Complete Trip Organizer, Documents, sharing, and reminders
    // ----------------------------------------------------
    console.log('\n--- STEP 6: Complete Trip Organizer, Documents, sharing, and reminders ---');

    // Fetch updated Goa journey to get current active segments (post-rebooking)
    const getUpdatedRes = await fetch(`${BASE_URL}/journeys/${goaJourney._id}`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(getUpdatedRes.status === 200, 'Updated Goa journey fetched successfully');
    const updatedGoaJourney = await getUpdatedRes.json();

    // 1. Create a Travel Document
    console.log('Creating travel document...');
    const createDocRes = await fetch(`${BASE_URL}/documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenA}`
      },
      body: JSON.stringify({
        journeyId: updatedGoaJourney._id,
        type: 'visa',
        title: 'Visitor Entry Visa',
        reference: 'V-8902148',
        metadata: { expiry: '2030' }
      })
    });
    assert(createDocRes.status === 201, 'Document created successfully');
    const newDoc = await createDocRes.json();
    assert(newDoc.title === 'Visitor Entry Visa', 'Document has correct title');
    assert(newDoc.reference === 'V-8902148', 'Document has correct reference PNR/ID');

    // 2. List Travel Documents
    const listDocsRes = await fetch(`${BASE_URL}/documents`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(listDocsRes.status === 200, 'Documents fetched successfully');
    const docs = await listDocsRes.json();
    assert(docs.length > 0, 'Document list contains the visa');

    // 3. Share Journey (POST share)
    console.log('Enabling journey sharing link...');
    const shareRes = await fetch(`${BASE_URL}/journeys/${updatedGoaJourney._id}/share`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(shareRes.status === 200, 'Share endpoint returns success');
    const shareObj = await shareRes.json();
    const tokenString = shareObj.shareToken;
    assert(tokenString && tokenString.length > 10, 'Valid shareToken string generated');

    // 4. Public Lookup (GET public share token lookup)
    console.log('Accessing public share token lookup...');
    const publicLookupRes = await fetch(`${BASE_URL}/journeys/shared/${tokenString}`);
    assert(publicLookupRes.status === 200, 'Public lookup returned success');
    const publicData = await publicLookupRes.json();
    assert(publicData.name === updatedGoaJourney.name, 'Public itinerary matches correct name');
    // Enforce privacy constraints
    assert(publicData.user === undefined, 'Privacy check: user ID is excluded');
    assert(publicData.budget === undefined, 'Privacy check: pricing/budget is excluded');
    assert(publicData.preferences === undefined, 'Privacy check: travel preferences are excluded');
    assert(publicData.segments[0].seat === undefined, 'Privacy check: transit seat information is excluded');
    assert(publicData.segments[0].bookingReference === undefined, 'Privacy check: reservation references are excluded');

    // 5. Test Sandbox Reminders & Structured notification formats
    console.log('Triggering simulated boarding reminder event...');
    const boardingReminderRes = await fetch(`${BASE_URL}/demo/trigger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenA}`
      },
      body: JSON.stringify({
        journeyId: updatedGoaJourney._id,
        segmentId: updatedGoaJourney.legs[0]._id,
        type: 'boarding_reminder',
        description: 'Simulated boarding call reminder'
      })
    });
    assert(boardingReminderRes.status === 200, 'Boarding reminder trigger success');
    
    // Fetch notifications list to inspect reminder details
    const listNotifsRes = await fetch(`${BASE_URL}/notifications`, {
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    const notifs = await listNotifsRes.json();
    const boardingReminder = notifs.find((n: any) => n.title.includes('Boarding'));
    assert(boardingReminder, 'Boarding reminder notification created in database');
    assert(boardingReminder.message.includes('WHAT:') && boardingReminder.message.includes('WHY:') && boardingReminder.message.includes('ACTION:'), 'Important notification explains WHAT, WHY, and ACTION');

    // 6. Delete Travel Document
    console.log('Deleting travel document...');
    const deleteDocRes = await fetch(`${BASE_URL}/documents/${newDoc._id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(deleteDocRes.status === 200, 'Document deleted successfully');

    // 7. Stop sharing (DELETE share)
    console.log('Disabling journey sharing link...');
    const deleteShareRes = await fetch(`${BASE_URL}/journeys/${updatedGoaJourney._id}/share`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${tokenA}` }
    });
    assert(deleteShareRes.status === 200, 'Itinerary disabled success');

    // 8. Public lookup fails on disabled token
    const publicLookupRes2 = await fetch(`${BASE_URL}/journeys/shared/${tokenString}`);
    assert(publicLookupRes2.status === 404, 'Lookup on disabled token fails with 404');

    console.log('\n🌟 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🌟');
  } catch (error: any) {
    console.error('\n❌ INTEGRATION TESTS FAILED:', error.message);
    server.close();
    await mongoose.connection.close();
    process.exit(1);
  }

  // Cleanup & Close connections
  console.log('Cleaning up test data and shutting down servers...');
  await User.deleteMany({ email: { $in: ['test_user_a@example.com', 'test_user_b@example.com'] } });
  server.close();
  await mongoose.connection.close();
  console.log('Finished.');
  process.exit(0);
};

runTests();
