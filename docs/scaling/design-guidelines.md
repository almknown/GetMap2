# Design Guidelines - Scaling Phase

_Extends `docs/integration/design-guidelines.md`. Only differences noted here._

## Visual Language: "The Living Map"

### Data Density Management

With full streets, the map can get noisy.

- **Zoom Level 12-14 (Neighborhood)**: Show strict color coding only on major arterials or "verified" blocks. Fade residential streets to light grey to reduce noise.
- **Zoom Level 15+ (Block)**: Reveal detailed per-segment coloring.
- **Heatmaps**: Use gradient blurs for "Coverage Confidence" (e.g., a faint green glow for "Likely Free").

### UI Enhancements

#### 1. The Contribution Fab

- **Element**: A floating "+" button (Primary Color) at bottom right.
- **Animation**: Expands into "Report Spot", "Add Photo", "Check-in".
- **Reference**: Google Maps "Contribute" tab, but simpler.

#### 2. Segment Details Card (Expanded)

Now handles complex, stacked rules.

- **Visual**: A timeline bar.
  - `[ 🟢 9am ]----[ 🔴 3pm ]----[ 🟢 6pm ]`
- **Why**: Signs often have "No Parking 3PM-6PM, Limit 2h 9AM-3PM". Text is too hard to parse. A visual timeline is essential.

#### 3. Gamification Badges

- **Style**: 3D-ish metallic effect (Gold/Silver/Bronze stats).
- **Placement**: User Profile drawer.

## Technical Map Style (MapLibre Style Spec)

- **Road Widths**: Interpolate based on zoom (e.g., 2px at z12 -> 8px at z16).
- **Casing**: Use white casing on colored lines to ensure contrast against satellite view.
