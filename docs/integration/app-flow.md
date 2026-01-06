# App Flow & User Journey - Integration Phase

## User Flow Diagram

```mermaid
graph TD
    A[Landing Page] -->|Click 'Find Parking'| B[Map Interface]
    B --> C{Search or Browse?}
    C -->|Search| D[Enter Location]
    D --> E[Fly to Location]
    C -->|Browse| E
    E --> F[View Parking Pins]
    F -->|Click Pin| G[Parking Details Drawer]
    G --> H[View Rates & Rules]
    H -->|Click 'Navigate'| I[Open External Maps]
```

## Detailed Flow Description

### 1. Landing Page

- **Visual**: Clean, hero section with "Find Parking" CTA.
- **Action**: User clicks the main CTA or navigates directly to `/map`.

### 2. Map Interface (Main View)

- **Visual**: Full-screen MapLibre map. Dark/Light mode support.
- **Elements**:
  - Search Bar (Top Center).
  - "Locate Me" Button (Bottom Right).
  - Filter Toggles (e.g., "Free Now", "Meters").
- **State**: Loads centered on Vancouver (or user location if granted).

### 3. Interaction: Selecting a Spot

- **Action**: User taps on a colored parking line/point.
- **Response**:
  - Selected segment highlights (glow effect).
  - **Bottom Sheet** (Mobile) or **Side Panel** (Desktop) slides in.

### 4. Parking Details (The "Drawer")

- **Header**: Street Name & Block (e.g., "Robson St (1200 Block)").
- **Status Badge**: 🟢 Available / 🔴 Restricted / 🟡 Paid.
- **Content**:
  - Current Rate: "$2.00/hr"
  - Rule Summary: "2hr limit"
  - Schedule: "Mon-Sat 9am-6pm"
- **Actions**:
  - "Navigate" (Links to Google/Apple Maps).
  - "Share" (Copy link).

### 5. Search

- **Input**: "Starbucks, Kitsilano"
- **Process**: Geocodes input -> Returns Lat/Lng -> Map flies to coordinates.
