# SojournShield Travel Protection & Recovery Platform

SojournShield is a full-stack journey protection and recovery platform designed to continuously monitor travelers and answer three core questions:
1. **WHAT HAPPENED?** (Monitor feeds and alerts)
2. **WHY DOES IT MATTER?** (AI-driven connection risk scoring)
3. **WHAT SHOULD I DO?** (Deterministic alternative re-routing and claims generation)

---

## External Data Provider Integration

This project implements a decoupled, standardized provider architecture. The application depends on provider interfaces, allowing seamless swapping between live external APIs and simulated demo providers based on configuration.

### Selection and Configuration Mode
The application behavior is controlled by environment variables inside [server/.env](file:///d:/Voyage/server/.env):
- `DATA_MODE`: 
  - `live`: Direct real-world queries to external APIs.
  - `demo`: Use realistic mock providers for simulation, testing, and offline hackathon presentation modes.
- `DEMO_MODE`: `true` or `false`.

If a live provider fails or credentials are not supplied, SojournShield logs `CONFIGURATION_ERROR` or `UNAVAILABLE` in its health tracker and alerts the user with:
`"Live data temporarily unavailable."`

---

## Providers Selection Details

| Provider | Service / API Used | Official Documentation | Required Env Variables | Capabilities & Limitations |
| :--- | :--- | :--- | :--- | :--- |
| **Weather** | Open-Meteo API | [open-meteo.com](https://open-meteo.com/) | *(None - Keyless)* | **Capabilities:** Free global weather forecasts and coordinates geocoding. <br>**Limitations:** No commercial weather warnings without licensing. |
| **Maps & Routing** | OSRM Engine | [project-osrm.org](http://project-osrm.org/) | *(None - Keyless)* | **Capabilities:** Free road routing calculations (distance, duration). <br>**Limitations:** Lacks transit-rail mappings or street-level traffic density. |
| **Flights** | Aviationstack API | [aviationstack.com](https://aviationstack.com/) | `FLIGHT_API_KEY` | **Capabilities:** Real-time flight search, schedules, gates, and statuses. <br>**Limitations:** Free tier lacks historical records and limits search filters. |
| **Hotels** | Amadeus Sandbox | [developers.amadeus.com](https://developers.amadeus.com/) | `AMADEUS_CLIENT_ID`<br>`AMADEUS_CLIENT_SECRET` | **Capabilities:** Sandbox query for hotel locations and inventories. <br>**Limitations:** Sandbox returns fixed test records; requires client credentials token handshake. |
| **Traffic** | TomTom Traffic | [developer.tomtom.com](https://developer.tomtom.com/) | `TOMTOM_API_KEY` | **Capabilities:** Traffic flow congestion index and speed ratios. <br>**Limitations:** Rate limits apply to standard developer tiers. |
| **Train & Bus** | Deterministic Simulator | *(Internal Mock)* | *(None)* | **Capabilities:** Realistic schedule generators for demo simulations. <br>**Limitations:** Real-time rail APIs are highly proprietary and localized. |

---

## Caching Strategy
To defend against rate limits and minimize latency, SojournShield wraps non-sensitive, static datasets (e.g. hotel searches, weather reports, maps routes) in an in-memory TTL caching layer ([ProviderCache.ts](file:///d:/Voyage/server/src/providers/ProviderCache.ts)) that persists records for a standard duration of **15 minutes**. Time-critical metrics (such as flight delay changes) bypass caching to ensure live safety updates.

---

## Summary of Implementation

### Files Created & Modified
- Standard Interfaces: [types.ts](file:///d:/Voyage/server/src/providers/types.ts)
- Factory Coordinator: [ProviderFactory.ts](file:///d:/Voyage/server/src/providers/ProviderFactory.ts)
- TTL Cacher: [ProviderCache.ts](file:///d:/Voyage/server/src/providers/ProviderCache.ts)
- Health Tracker: [ProviderHealthTracker.ts](file:///d:/Voyage/server/src/providers/ProviderHealthTracker.ts)
- Mock Providers: Inside `server/src/providers/` (Flight, Train, Bus, Hotel, Maps, Weather, Traffic subdirectories)
- Real Weather integration: [RealWeatherProvider.ts](file:///d:/Voyage/server/src/providers/weather/RealWeatherProvider.ts)
- Real Maps OSRM integration: [RealMapsProvider.ts](file:///d:/Voyage/server/src/providers/maps/RealMapsProvider.ts)
- Real Flight Aviationstack integration: [RealFlightProvider.ts](file:///d:/Voyage/server/src/providers/flight/RealFlightProvider.ts)
- Real Hotel Amadeus integration: [RealHotelProvider.ts](file:///d:/Voyage/server/src/providers/hotel/RealHotelProvider.ts)
- Real Traffic TomTom integration: [RealTrafficProvider.ts](file:///d:/Voyage/server/src/providers/traffic/RealTrafficProvider.ts)
- Health REST endpoint: [providerController.ts](file:///d:/Voyage/server/src/controllers/providerController.ts)
- Automated Test Suite: [providers.test.ts](file:///d:/Voyage/server/src/test/providers.test.ts)

### Tests Performed
We executed the automated script `providers.test.ts`:
1. Validated mock normalization output structures.
2. Verified that OSRM maps and Open-Meteo weather resolve connections successfully without requiring keys.
3. Proved that cache wrapper caches datasets and removes expired indices after TTL threshold.
4. Assured configuration omissions throw error messages and update the health tracker status.
