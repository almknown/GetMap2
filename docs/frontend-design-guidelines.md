# GetMap - Frontend Design Guidelines

## 1. Design Philosophy

**Core Principles:**
1. **Clarity First** - Parking information must be instantly understandable
2. **Map-Centric** - The map is the hero; UI should not obstruct it
3. **Mobile-First** - Designed for on-the-go usage
4. **Confidence** - Data freshness and accuracy should be transparent

---

## 2. Color System

### Primary Palette
```css
:root {
  /* Brand Colors */
  --color-primary: #6366F1;        /* Indigo */
  --color-primary-hover: #4F46E5;
  --color-primary-light: #E0E7FF;
  
  /* Parking Status Colors */
  --color-free: #10B981;           /* Emerald - Free parking */
  --color-free-light: #D1FAE5;
  --color-restricted: #F59E0B;     /* Amber - Time-limited */
  --color-restricted-light: #FEF3C7;
  --color-no-parking: #EF4444;     /* Red - No parking */
  --color-no-parking-light: #FEE2E2;
  
  /* Neutral Palette */
  --color-gray-50: #F9FAFB;
  --color-gray-100: #F3F4F6;
  --color-gray-200: #E5E7EB;
  --color-gray-400: #9CA3AF;
  --color-gray-500: #6B7280;
  --color-gray-700: #374151;
  --color-gray-900: #111827;
}
```

### Dark Mode
```css
[data-theme="dark"] {
  --color-bg: #0F172A;
  --color-bg-secondary: #1E293B;
}
```

---

## 3. Typography

### Font Stack
```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
```

### Type Scale
| Name | Size | Weight | Usage |
|------|------|--------|-------|
| `h1` | 30px | 700 | Page titles |
| `h2` | 24px | 600 | Section headers |
| `h3` | 20px | 600 | Card titles |
| `body` | 16px | 400 | Body text |
| `body-sm` | 14px | 400 | Secondary text |
| `caption` | 12px | 400 | Labels, hints |

---

## 4. Spacing System

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Tight gaps |
| `space-2` | 8px | Small gaps |
| `space-4` | 16px | Standard padding |
| `space-6` | 24px | Card padding |
| `space-8` | 32px | Component gaps |

---

## 5. Component Specifications

### Buttons
```css
.btn-primary {
  background: var(--color-primary);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
}

.btn-secondary {
  background: transparent;
  color: var(--color-primary);
  border: 1px solid var(--color-primary);
}
```

### Status Badges
```css
.badge-free { background: var(--color-free-light); color: #065F46; }
.badge-restricted { background: var(--color-restricted-light); color: #92400E; }
.badge-no-parking { background: var(--color-no-parking-light); color: #991B1B; }
```

### Cards
```css
.card {
  background: var(--color-bg);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
```

### Bottom Sheet
```css
.bottom-sheet {
  border-radius: 20px 20px 0 0;
  max-height: 70vh;
}
```

---

## 6. Map Styling

| Status | Stroke Color | Width |
|--------|-------------|-------|
| Free Parking | `#10B981` | 6px |
| Restricted | `#F59E0B` | 6px |
| No Parking | `#EF4444` | 6px |

---

## 7. Responsive Breakpoints

```css
--breakpoint-sm: 640px;
--breakpoint-md: 768px;
--breakpoint-lg: 1024px;
```

---

## 8. Animation Guidelines

| Type | Duration | Easing |
|------|----------|--------|
| Hover | 100ms | ease-out |
| Modal | 200ms | ease-out |
| Page | 300ms | ease-out |

---

## 9. Iconography

Use **Lucide React** icons. Key icons:
- `Home`, `Heart`, `User` - Navigation
- `Search`, `MapPin`, `Navigation` - Map
- `CircleCheck`, `AlertTriangle`, `CircleX` - Status

---

## 10. Accessibility

- Color contrast: 4.5:1 minimum
- Touch targets: 44x44px minimum
- Focus states: 2px outline
- All interactive elements have labels

---

## 11. Component Library

**Use shadcn/ui + Tailwind CSS**

Core components: Button, Input, Card, Sheet, Dialog, Toast, Skeleton, Badge
