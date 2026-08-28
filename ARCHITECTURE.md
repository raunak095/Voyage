# SojournShield Technical Architecture

This document details the architectural boundaries, folder structures, and separation of concerns for SojournShield.

SojournShield is a journey protection and recovery platform designed to answer three continuous questions for travelers when conditions change:
1. **WHAT HAPPENED?**
2. **WHY DOES IT MATTER?**
3. **WHAT SHOULD I DO?**

---

## 1. System Boundaries & Layered Design

The architecture is divided into clear, decoupled layers:

```
+-------------------------------------------------------------+
|                      React Components                       |  <-- Presentation Layer
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                      Custom React Hooks                     |  <-- UI State & Interactions
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                  Frontend Services & API Clients            |  <-- HTTP requests / API calls
+-------------------------------------------------------------+
                               |
======================= NETWORK BOUNDARY ======================
                               |
                               v
+-------------------------------------------------------------+
|                      Express Routes                         |  <-- Route mappings & Validation
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                        Controllers                          |  <-- HTTP translation
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                      Business Services                      |  <-- Pure logic (No DB queries)
+-------------------------------------------------------------+
                         /     |     \
                        /      |      \
                       v       v       v
           +--------------+ +-----+ +--------------+
           | Repositories | | AI  | | Providers    |  <-- Abstraction Interfaces
           +--------------+ +-----+ +--------------+
                   |
                   v
           +--------------+
           | Mongoose DB  |  <-- Data Storage
           +--------------+
```

### Separation of Concerns Rules
1. **No Database Queries in UI / Routes:** All database interactions (queries, updates, aggregates) are strictly located inside the `repositories` folder.
2. **No Controllers with Business Logic:** Controllers parse requests and match status codes. They delegate all decisions to the `services` layer.
3. **Dedicated Service Layer for AI & External Feeds:** Weather API, flight feeds, and Gemini models are separated into mockable providers.
4. **Presentation Decoupled from Logic:** Components receive pre-formatted state hooks and context data.

---

## 2. Directory Layouts

### Frontend (`client/`)
```text
client/src/
├── api/             # HTTP Client instances & interceptors
├── components/      # Reusable widgets (cards, tickers, maps, chat panels)
├── constants/       # Lifecycle stages, route lists, config variables
├── hooks/           # State triggers (e.g. useActiveJourney, useTimeline)
├── layouts/         # Page scaffolds (Dashboard, Auth, Rescue Split-Panel)
├── pages/           # Page routes (Home, PlanTrip, RecoveryCenter, Profile)
├── services/        # Handles server endpoints calls
├── state/           # Global React Context providers (Auth/Journey context)
├── styles/          # Modular Vanilla CSS variable sheets
└── utils/           # Time calculators, formatting, distance algorithms
```

### Backend (`server/`)
```text
server/src/
├── config/          # Environment variables & Mongoose database bootstrapper
├── routes/          # REST route configurations
├── controllers/     # Express route handlers (translates requests to service calls)
├── services/        # Domain business logic (e.g. rebooking handlers, risk scoring)
├── repositories/    # Database query operations (e.g. UserRepository, JourneyRepository)
├── models/          # Mongoose schema definitions
├── validators/      # Payload validation schemas (e.g. validation using schemas)
├── providers/       # Integrations with flight telemetries, weather, schedules
├── ai/              # Google Gemini API connector implementations
├── middleware/      # JSON Web Token verification, error catches, CORS
└── utils/           # JSON parsers, authentication helpers
```

---

## 3. Database Schema Layout

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String name
        +String email
        +String password
        +String role
    }
    class Journey {
        +ObjectId _id
        +ObjectId user
        +String name
        +String status
        +Leg[] legs
        +Number budgetLimit
        +Date arrivalDeadline
        +Number passengers
        +Boolean isDemo
    }
    class Leg {
        +ObjectId _id
        +String type
        +String id
        +String carrier
        +String origin
        +String destination
        +Date departureTime
        +Date arrivalTime
        +String status
        +String seat
        +String gate
        +Number riskScore
    }
    class Disruption {
        +ObjectId _id
        +ObjectId journey
        +String legId
        +String type
        +String description
        +Number impactScore
        +Boolean resolved
        +ObjectId resolvedWithAlternative
    }
    class Alternative {
        +ObjectId _id
        +ObjectId journey
        +ObjectId disruption
        +Leg[] legs
        +Number price
        +Number score
        +String status
        +String reason
        +String riskLevel
    }
    User "1" --> "0..*" Journey
    Journey "1" --> "1..*" Leg
    Journey "1" --> "0..*" Disruption
    Alternative "0..*" --> "1" Journey
    Alternative "0..*" --> "1" Disruption
```

### Multi-modal Leg Types
A `Leg` inside a `Journey` supports any of the following structures:
* `flight`: Flight codes, airlines, check-in, terminal gate.
* `train`: Train numbers, platforms, carriage details.
* `bus`: Bus names, terminals.
* `taxi`: Ride status, driver info, coordinates.
* `metro`: Metro lines, transit station indicators.
* `walking`: Walking vectors, estimated timings.
* `hotel`: Reservation voucher codes, room details, addresses.
* `transfer`: Transfer hub connection points.
* `connection`: Connecting transit details.
* `activity`: Scheduled meetings, flights, dinners.

---

## 4. The 3 Core Questions Mapping

| Lifecycle Stage | Continuous Question | Feature Implementation |
| :--- | :--- | :--- |
| **MONITOR** | *WHAT HAPPENED?* | Ticker logs displaying flight status updates, weather warnings, and schedule deviations. |
| **ANTICIPATE** | *WHY DOES IT MATTER?* | AI evaluate-risk meter showing connection vulnerability impact score ($0-100$). |
| **RECOVER** | *WHAT SHOULD I DO?* | Matrix grid of alternative transport routing options scored and sorted by urgency, budget, and accessibility. |
