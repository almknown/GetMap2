# Design Guidelines - Integration Phase

## Visual Identity

**"Premium, Modern, Data-Rich"**
The design should feel like a high-end navigation tool (e.g., Waze meets Linear).

### Color Palette

- **Primary (Brand)**: Electric Blue `#3B82F6` (Tailwind `blue-500`).
- **Success (Free/Allowed)**: Emerald Green `#10B981` (Tailwind `emerald-500`).
- **Warning (Paid/Time Limit)**: Amber `#F59E0B` (Tailwind `amber-500`).
- **Danger (No Parking)**: Rose Red `#F43F5E` (Tailwind `rose-500`).
- **Background**:
  - Light: Zinc 50 `#FAFAFA`
  - Dark: Zinc 950 `#09090B` (Deep, almost black)

### Typography

- **Headings**: `Inter` (Variable), Weight 600/700. Taught spacing (`tracking-tight`).
- **Body**: `Inter` or `Geist Sans`. Readable, high x-height.
- **Data/Numbers**: `JetBrains Mono` or `Geist Mono` for rates and time limits.

## UI Components (Reference)

### 1. The Map Markers

- **Style**: Pill-shaped lines along the street curb.
- **States**:
  - **Default**: Solid color based on status (Green/Amber/Red).
  - **Hover**: Brighten + Scale up 1.1x.
  - **Selected**: White border stroke (2px) + Glow.

### 2. The Bottom Sheet (Mobile)

- **Glassmorphism**: `we.backdrop-blur-md.bg-white/80` (Dark: `bg-black/80`).
- **Rounded Corners**: Top-left and Top-right `rounded-3xl`.
- **Shadow**: Heavy shadow `shadow-2xl` to lift it off the map.

### 3. Search Bar

- **Style**: Floating capsule.
- **Interaction**: Expands on focus.
- **Icon**: Minimalist magnifying glass (Lucide React).

## Aesthetics & "Vibe"

- **Motion**:
  - Panels slide in with `spring` physics (not linear).
  - Map flies smoothly (easing: `easeInOutCubic`).
- **Micro-interactions**:
  - Buttons click with a subtle `scale-95`.
  - Toggles have a smooth sliding animation.
