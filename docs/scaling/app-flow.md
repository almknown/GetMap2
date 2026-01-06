# App Flow & User Journey - Scaling Phase

## User Flow Diagram

```mermaid
graph TD
    A[Global Map] -->|Zoom in on City| B[City View]
    B -->|Search| C[Destination Found]
    C --> D[Parking Analysis Engine]
    D -->|Query 1| E[Meters (Official)]
    D -->|Query 2| F[Permit Zones (City)]
    D -->|Query 3| G[Crowdsourced Reports]
    D --> H[Best Spots Recommendation]
    H --> I[Map View with Heatmap]
    I -->|User Parks| J[Check-in (Optional)]
    I -->|Spot Wrong?| K[Report Issue]
    K --> L[Take Photo of Sign]
    L --> M[AI Verification]
    M --> N[Map Updated]
```

## Detailed Flow Description

### 1. The "Heatmap" View

Unlike the Integration phase (showing discrete pins), the Scaling phase uses **colored street lines** everywhere.

- **Green Line**: Free / Unrestricted.
- **Orange Line**: Time Limited (e.g. 2h).
- **Red Line**: No Parking / Stopping.
- **Grey Line**: Unknown/No Data.

### 2. The Recommendation Engine

When a user searches for "Science World", the app doesn't just show the location. It calculates:

- "Best Free Spot": 5 min walk, free.
- "Best Paid Spot": 1 min walk, $3/hr.
- **Action**: User clicks one option to start navigation.

### 3. Contribution Flow ("Waze for Parking")

Critical for scaling beyond official data.

1. **Trigger**: User sees a spot marked "Free" but sees a "No Parking 3-6PM" sign.
2. **Action**: Long press on the street segment -> "Edit Rules".
3. **Input**: "Take Photo" (Preferred) or Manual Entry.
4. **Feedback**: "Thanks! We'll verify this." (Gamification points awarded).
5. **Backend**: Photo sent to Gemini Pro Vision -> structured JSON -> Auto-verify or Manual Review queue.

### 4. Multi-City Navigation

- **City Switcher**: Search bar now accepts "San Francisco, CA" or "Seattle, WA".
- **Context Awareness**: Connectors switch automatically based on viewport center.
