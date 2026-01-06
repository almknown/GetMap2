# GetMap - App Flow Document

## Overview
This document describes the complete user journey through the GetMap application, detailing every screen, interaction, and system response.

---

## 1. High-Level Flow Diagram

```mermaid
flowchart TD
    A[Landing Page] --> B{Has Account?}
    B -->|No| C[Sign Up with Invite Code]
    B -->|Yes| D[Sign In]
    C --> E{Valid Invite?}
    E -->|No| F[Error: Invalid Code]
    F --> C
    E -->|Yes| G[Complete Registration]
    G --> H[Dashboard/Map View]
    D --> H
    
    H --> I[Interactive Map]
    I --> J[Search Location]
    I --> K[Use Current Location]
    I --> L[Browse Map]
    
    J --> M[Display Search Results]
    K --> M
    L --> M
    
    M --> N[View Street Details]
    N --> O{Is Free Parking?}
    O -->|Yes| P[Show "All-Day Free" Badge]
    O -->|No| Q[Show Restrictions]
    
    N --> R[Save to Favorites]
    N --> S[Report Issue]
    
    H --> T[Favorites]
    H --> U[Profile/Settings]
    H --> V[Sign Out]
```

---

## 2. Screen-by-Screen Flow

### 2.1 Landing Page (`/`)

**Entry Points:**
- Direct URL visit
- Bookmarked link
- Search engine result

**Display Elements:**
| Element | Description |
|---------|-------------|
| Hero Section | Value proposition with tagline "Find Free Parking, Skip the Tickets" |
| CTA Button | "Get Started" → routes to `/sign-in` |
| Feature Highlights | 3 key benefits with icons |
| Footer | Links to About, Contact, Privacy Policy |

**User Actions:**
- Click "Get Started" → Navigate to Sign In
- Click "Sign Up" → Navigate to Sign Up with Invite Code prompt

**System Behavior:**
- Check if user is already authenticated
- If authenticated → Redirect to `/dashboard`

---

### 2.2 Sign Up Flow (`/sign-up`)

**Step 1: Invite Code Entry**
```
┌─────────────────────────────────┐
│         Join GetMap             │
│                                 │
│  ┌─────────────────────────┐   │
│  │ Enter Invite Code       │   │
│  └─────────────────────────┘   │
│                                 │
│  [ Verify Code ]               │
│                                 │
│  Already have an account?       │
│  Sign in →                      │
└─────────────────────────────────┘
```

**Validation Rules:**
- Code format: 8-character alphanumeric
- Case insensitive
- Single use per code

**Step 2: Account Creation (via Clerk)**
```
┌─────────────────────────────────┐
│      Create Your Account        │
│                                 │
│  Email: [________________]     │
│  Password: [________________]  │
│                                 │
│  ─── OR ───                     │
│                                 │
│  [ Continue with Google ]       │
│  [ Continue with GitHub ]       │
│                                 │
│  [ Create Account ]             │
└─────────────────────────────────┘
```

**System Behavior:**
1. Validate invite code against database
2. Mark code as "used" upon successful registration
3. Create user record in database
4. Trigger Clerk webhook for user sync
5. Redirect to `/dashboard`

**Error States:**
| Error | Message | Action |
|-------|---------|--------|
| Invalid code | "This invite code is invalid or expired" | Clear input, refocus |
| Code already used | "This invite code has already been used" | Show "request new code" link |
| Email taken | "An account with this email already exists" | Show sign-in link |

---

### 2.3 Sign In Flow (`/sign-in`)

**Display Elements:**
```
┌─────────────────────────────────┐
│        Welcome Back             │
│                                 │
│  Email: [________________]     │
│  Password: [________________]  │
│                                 │
│  [ Sign In ]                    │
│                                 │
│  ─── OR ───                     │
│                                 │
│  [ Continue with Google ]       │
│  [ Continue with GitHub ]       │
│                                 │
│  Forgot password?               │
│  Don't have an account? Sign up │
└─────────────────────────────────┘
```

**User Actions:**
- Enter credentials → Authenticate
- Click social login → OAuth flow
- Click "Forgot password" → Reset flow
- Click "Sign up" → Navigate to invite code entry

**Success Path:**
1. Clerk validates credentials
2. Session created
3. User redirected to `/dashboard`

---

### 2.4 Dashboard / Map View (`/dashboard`)

**Primary Screen - The main application interface**

```
┌────────────────────────────────────────────────────────┐
│ ┌─────────────────────────────────────────────────────┐│
│ │ 🔍 Search address or neighborhood...        [📍]   ││
│ └─────────────────────────────────────────────────────┘│
│                                                        │
│ ┌─────────────────────────────────────────────────────┐│
│ │                                                     ││
│ │                                                     ││
│ │                  INTERACTIVE MAP                    ││
│ │                                                     ││
│ │     [Green streets = Free]                         ││
│ │     [Yellow streets = Restricted]                  ││
│ │     [Red streets = No Parking]                     ││
│ │                                                     ││
│ │                    📍 You are here                  ││
│ │                                                     ││
│ └─────────────────────────────────────────────────────┘│
│                                                        │
│ ┌────────────────────────────────────────────────────┐│
│ │ 🏠 Home  │  ❤️ Favorites  │  👤 Profile            ││
│ └────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────┘
```

**Map Interaction:**
| Gesture | Action |
|---------|--------|
| Tap street | Open street detail sheet |
| Pinch zoom | Zoom in/out |
| Drag | Pan map |
| Tap 📍 button | Center on current location |
| Double tap | Zoom in |

**Search Behavior:**
1. User types in search bar
2. Debounced autocomplete (300ms)
3. Show dropdown with suggestions
4. On selection → Pan map to location

---

### 2.5 Street Detail Sheet (Bottom Sheet / Modal)

**Triggered by:** Tapping on a street segment

```
┌─────────────────────────────────────────┐
│ ━━━━━━━━━━━━                           │  ← Drag handle
│                                         │
│  📍 Oak Street (200-300 Block)         │
│                                         │
│  ┌─────────────────────────────────────┐│
│  │  ✅ ALL-DAY FREE PARKING           ││
│  │  No signs detected on this block    ││
│  └─────────────────────────────────────┘│
│                                         │
│  Data updated: 3 days ago               │
│  Confidence: High (verified)            │
│                                         │
│  ┌────────┐  ┌────────┐  ┌────────────┐│
│  │❤️ Save │  │🚗 Navigate│ │⚠️ Report │││
│  └────────┘  └────────┘  └────────────┘│
└─────────────────────────────────────────┘
```

**For Restricted Streets:**
```
┌─────────────────────────────────────────┐
│  📍 Main Street (100-200 Block)        │
│                                         │
│  ┌─────────────────────────────────────┐│
│  │  ⚠️ RESTRICTED PARKING              ││
│  │  2-Hour Limit: 8AM - 6PM            ││
│  │  Free after 6PM and weekends        ││
│  └─────────────────────────────────────┘│
│                                         │
│  Signs on this block:                   │
│  • "2HR PARKING 8AM-6PM M-F"           │
│  • "NO PARKING STREET CLEANING TUE 9AM"│
│                                         │
└─────────────────────────────────────────┘
```

**User Actions:**
| Action | Result |
|--------|--------|
| ❤️ Save | Add to favorites, show toast confirmation |
| 🚗 Navigate | Open Google Maps/Apple Maps with destination |
| ⚠️ Report | Open report form for data corrections |
| Swipe down | Dismiss sheet |

---

### 2.6 Favorites Page (`/favorites`)

```
┌─────────────────────────────────────────┐
│  ← Back           Favorites             │
│                                         │
│  ┌─────────────────────────────────────┐│
│  │ 📍 Oak Street (200-300)            ││
│  │    ✅ Free Parking                  ││
│  │    Added: Jan 5, 2026               ││
│  └─────────────────────────────────────┘│
│                                         │
│  ┌─────────────────────────────────────┐│
│  │ 📍 Pine Avenue (500-600)           ││
│  │    ⚠️ 2HR Limit until 6PM          ││
│  │    Added: Jan 3, 2026               ││
│  └─────────────────────────────────────┘│
│                                         │
│  ┌─────────────────────────────────────┐│
│  │ 📍 Elm Boulevard (100-200)         ││
│  │    ✅ Free Parking                  ││
│  │    Added: Dec 28, 2025              ││
│  └─────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

**User Actions:**
- Tap item → Open on map
- Swipe left → Remove from favorites
- Long press → Show options menu

---

### 2.7 Profile / Settings (`/profile`)

```
┌─────────────────────────────────────────┐
│  ← Back           Profile               │
│                                         │
│        ┌─────────┐                      │
│        │  👤     │                      │
│        └─────────┘                      │
│        alex@email.com                   │
│                                         │
│  ──────────────────────────────────      │
│                                         │
│  📧  Email Preferences          →       │
│  🔔  Notifications             →       │
│  🎨  Appearance               →       │
│  ❓  Help & Support           →       │
│  📜  Privacy Policy           →       │
│  📄  Terms of Service         →       │
│                                         │
│  ──────────────────────────────────      │
│                                         │
│  [ Sign Out ]                           │
│                                         │
│  App Version 1.0.0                      │
└─────────────────────────────────────────┘
```

---

### 2.8 Report Issue Flow

**Step 1: Select Issue Type**
```
┌─────────────────────────────────────────┐
│  Report an Issue                   ✕   │
│                                         │
│  What's wrong with this data?           │
│                                         │
│  ○ Sign exists but not shown           │
│  ○ Sign info is incorrect              │
│  ○ Sign has been removed               │
│  ○ Street segment is wrong             │
│  ○ Other                                │
│                                         │
│  [ Next ]                               │
└─────────────────────────────────────────┘
```

**Step 2: Provide Details**
```
┌─────────────────────────────────────────┐
│  Report an Issue                   ✕   │
│                                         │
│  Describe the issue:                    │
│  ┌─────────────────────────────────────┐│
│  │                                     ││
│  │                                     ││
│  └─────────────────────────────────────┘│
│                                         │
│  📷 Add Photo (optional)               │
│                                         │
│  [ Submit Report ]                      │
└─────────────────────────────────────────┘
```

**System Response:**
- Show "Thank you" confirmation
- Create report ticket in database
- Email notification to admin (future)

---

## 3. Navigation Structure

```mermaid
graph LR
    subgraph Public
        A["/"] --> B["/sign-in"]
        A --> C["/sign-up"]
    end
    
    subgraph Protected
        D["/dashboard"] --> E["/favorites"]
        D --> F["/profile"]
        D --> G["/search"]
    end
    
    B --> D
    C --> D
```

**Route Protection:**
- All `/dashboard/*` routes require authentication
- Unauthenticated users redirected to `/sign-in`
- Authenticated users on `/` redirected to `/dashboard`

---

## 4. State Management

### Global State
| State | Description | Persistence |
|-------|-------------|-------------|
| `user` | Current user object | Session (Clerk) |
| `mapCenter` | Current map center coordinates | Local Storage |
| `zoomLevel` | Current map zoom level | Local Storage |
| `filters` | Active parking type filters | Local Storage |
| `favorites` | User's saved locations | Database |

### UI State
| State | Description | Scope |
|-------|-------------|-------|
| `isSheetOpen` | Street detail sheet visibility | Component |
| `searchQuery` | Current search input | Component |
| `selectedStreet` | Currently selected street data | Component |
| `isLoading` | API request pending state | Component |

---

## 5. Error Handling Flows

### Network Error
```
User Action → API Call → Network Failure
                              ↓
                    Show toast: "Connection lost. Please check your internet."
                              ↓
                    Display cached data (if available)
                              ↓
                    Show "Retry" button
```

### Location Permission Denied
```
User clicks 📍 → Permission prompt → User denies
                                         ↓
                              Show modal: "Location access needed"
                              with instructions to enable in settings
                                         ↓
                              Fallback to manual search
```

### Data Load Failure
```
Map loads → Fetch parking data → API error
                                    ↓
                         Show empty state with message:
                         "Couldn't load parking data"
                                    ↓
                         [ Retry ] button
```

---

## 6. Loading States

| Screen | Loading Indicator |
|--------|-------------------|
| Initial app load | Full-screen skeleton with pulsing map placeholder |
| Search results | Spinner in search dropdown |
| Street detail | Skeleton card in bottom sheet |
| Favorites list | List item skeletons |
| Save action | Button spinner + disabled state |

---

## 7. Animation Specifications

| Transition | Type | Duration |
|------------|------|----------|
| Page transitions | Fade + Slide | 300ms |
| Bottom sheet open | Slide up | 250ms ease-out |
| Bottom sheet close | Slide down | 200ms ease-in |
| Search dropdown | Fade in | 150ms |
| Toast notifications | Slide in from top | 200ms |
| Map marker appear | Scale + Fade | 200ms |

---

## 8. Deep Linking

| URL Pattern | Behavior |
|-------------|----------|
| `/dashboard?lat=40.7&lng=-74.0` | Open map centered on coordinates |
| `/dashboard?search=Main+Street` | Open with search prefilled |
| `/dashboard?street=street_123` | Open with street detail sheet |
| `/favorites` | Open favorites (requires auth) |

---

## 9. Offline Behavior

| Feature | Offline Capability |
|---------|-------------------|
| View cached map tiles | ✅ Yes (limited area) |
| View favorites list | ✅ Yes (cached) |
| Search new locations | ❌ No |
| View street details | ⚠️ Cached only |
| Save new favorites | ⚠️ Queue for sync |
| Submit reports | ⚠️ Queue for sync |
