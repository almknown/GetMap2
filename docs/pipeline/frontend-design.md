# Data Ingestion Pipeline - Frontend Design Guidelines

## 1. Overview

This document outlines the admin dashboard UI for monitoring and managing the data ingestion pipeline. This is an **internal tool** for administrators, not end users.

---

## 2. Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│  GETMAP ADMIN                              [👤 Admin] [⚙️]  │
├──────────────┬──────────────────────────────────────────────┤
│              │                                              │
│  📊 Overview │  ┌──────────────────────────────────────┐   │
│  🔄 Syncs    │  │       PIPELINE STATUS                │   │
│  📍 Segments │  │                                      │   │
│  ⚠️ Errors   │  │  Last Sync: Jan 5, 2026 03:00 AM    │   │
│  ⚙️ Settings │  │  Status: ✅ Healthy                  │   │
│              │  │  Records: 3,869                      │   │
│              │  │  Next Sync: Jan 12, 2026             │   │
│              │  │                                      │   │
│              │  │  [▶️ Run Sync Now]                   │   │
│              │  └──────────────────────────────────────┘   │
│              │                                              │
│              │  ┌──────────────────────────────────────┐   │
│              │  │       COVERAGE MAP                   │   │
│              │  │  ┌────────────────────────────────┐  │   │
│              │  │  │                                │  │   │
│              │  │  │     [Vancouver Map Preview]    │  │   │
│              │  │  │                                │  │   │
│              │  │  └────────────────────────────────┘  │   │
│              │  │  🟢 Free  🟡 Restricted  ⚪ Unverified│   │
│              │  └──────────────────────────────────────┘   │
└──────────────┴──────────────────────────────────────────────┘
```

---

## 3. Design System

### 3.1 Color Palette

| Purpose          | Color     | Hex       |
| ---------------- | --------- | --------- |
| Primary (Action) | Blue      | `#3B82F6` |
| Success          | Green     | `#22C55E` |
| Warning          | Amber     | `#F59E0B` |
| Error            | Red       | `#EF4444` |
| Background       | Slate     | `#0F172A` |
| Card BG          | Slate 800 | `#1E293B` |
| Text Primary     | White     | `#F8FAFC` |
| Text Secondary   | Gray      | `#94A3B8` |

### 3.2 Typography

| Element   | Font           | Size | Weight |
| --------- | -------------- | ---- | ------ |
| H1        | Inter          | 28px | 700    |
| H2        | Inter          | 20px | 600    |
| Body      | Inter          | 14px | 400    |
| Mono/Code | JetBrains Mono | 13px | 400    |

### 3.3 Component Styles

**Cards:**

- Background: `#1E293B`
- Border: `1px solid #334155`
- Border-radius: `12px`
- Shadow: `0 4px 6px rgba(0,0,0,0.3)`

**Buttons:**

- Primary: Blue bg, white text, rounded-lg
- Secondary: Transparent bg, blue border
- Danger: Red bg, white text

---

## 4. Reference Designs

### 4.1 Dashboard Inspiration

| Reference        | Description                          |
| ---------------- | ------------------------------------ |
| Vercel Dashboard | Clean, dark theme, status indicators |
| Railway.app      | Pipeline visualization, logs view    |
| Neon Console     | Database metrics, minimal design     |

### 4.2 Key UI Patterns

**Status Indicators:**

```
┌────────────────────────────────┐
│ ✅ Healthy    Last: 2 hrs ago  │
│ ⚠️ Stale      Last: 8 days ago │
│ ❌ Failed     Last: Error      │
└────────────────────────────────┘
```

**Sync History Table:**

```
┌──────────────┬──────────┬─────────┬─────────────┐
│ Timestamp    │ Status   │ Records │ Duration    │
├──────────────┼──────────┼─────────┼─────────────┤
│ Jan 5, 03:00 │ ✅ Done  │ 3,869   │ 4m 32s      │
│ Dec 29, 03:00│ ✅ Done  │ 3,842   │ 4m 18s      │
│ Dec 22, 03:00│ ⚠️ Partial│ 2,100  │ 2m 05s      │
└──────────────┴──────────┴─────────┴─────────────┘
```

---

## 5. Responsive Breakpoints

| Breakpoint | Width      | Layout            |
| ---------- | ---------- | ----------------- |
| Desktop    | ≥1200px    | Sidebar + Main    |
| Tablet     | 768-1199px | Collapsed sidebar |
| Mobile     | <768px     | Bottom nav        |

---

## 6. Accessibility

- All interactive elements keyboard-accessible
- ARIA labels on icon-only buttons
- Minimum contrast ratio: 4.5:1
- Focus states visible
