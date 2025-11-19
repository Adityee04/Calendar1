# Calendar App - Design Guidelines

## Design Approach

**Selected Approach:** Design System - Material Design 3
**Justification:** Calendar is a utility-focused productivity application requiring information density, clarity, and consistent interaction patterns. Material Design 3 provides robust guidelines for data-heavy interfaces with excellent grid systems and component patterns.

**Key Design Principles:**
1. Clarity over decoration - every pixel serves a purpose
2. Information density without clutter
3. Consistent spatial relationships for quick scanning
4. Minimal visual noise to maintain focus on events and time

---

## Typography

**Font Family:** 
- Primary: Inter or Roboto via Google Fonts CDN
- Monospace: Roboto Mono for time labels

**Type Scale:**
- Page headers: text-2xl font-semibold
- Section headers: text-lg font-semibold
- Calendar event titles: text-sm font-medium
- Time labels: text-xs font-normal
- Body text: text-sm font-normal
- Metadata/secondary: text-xs

**Hierarchy Rules:**
- Month/Year display in top bar: text-xl font-semibold
- Day headers in week view: text-sm font-medium uppercase tracking-wide
- Hour markers: text-xs tabular-nums
- Event text: truncate with ellipsis, show full on hover

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 3, 4, 6, 8, 12** consistently
- Component padding: p-4 or p-6
- Inter-element spacing: gap-2, gap-4
- Section margins: m-6, m-8
- Grid gaps: gap-1 for tight grids, gap-2 for month view

**Grid Structure:**

**Desktop Layout (3-column):**
```
┌─────────────────────────────────────────────┐
│ Top Bar (h-14)                              │
├──────┬──────────────────────────────────────┤
│ Side │ Main Calendar Area                   │
│ bar  │ (Day/Week/Month Grid)                │
│(w-64)│                                       │
│      │                                       │
└──────┴──────────────────────────────────────┘
```

**Top Bar:**
- Fixed height: h-14
- Flex layout with space-between
- Left: App name + Today button + Prev/Next arrows
- Center: Current date range display
- Right: Search + View switcher + User menu

**Sidebar (w-64):**
- Fixed width on desktop
- Collapsible on tablet/mobile
- Contains: Mini calendar + My Calendars list
- Mini calendar: 7x6 grid with compact day cells (w-8 h-8)
- Calendar list: checkboxes + names + action dots

**Main Calendar Area:**
- Flexible width, fills remaining space
- Day View: 24-hour grid with 60-minute slots (h-12 per hour)
- Week View: 7 columns + time axis
- Month View: 7x5/6 grid with equal-height cells (min-h-24)

**Responsive Breakpoints:**
- Mobile (< 768px): Single column, collapsible sidebar, month view default
- Tablet (768px - 1024px): Narrower sidebar (w-56), condensed spacing
- Desktop (> 1024px): Full layout as described

---

## Component Library

### Core Navigation
**Top Bar:**
- Height: h-14, px-4, flex items-center justify-between
- Logo area: flex items-center gap-3
- Navigation buttons: Rounded icon buttons (w-9 h-9)
- Date display: Center-aligned, font-semibold text-lg

**Sidebar:**
- Sticky positioning
- Mini calendar: Border-separated section with pb-4 mb-4
- Day cells: Rounded (rounded-full), center text, hover states
- Calendar list items: py-2 px-3, flex items-center gap-2

### Calendar Grids

**Day/Week View:**
- Time axis: Fixed width (w-16), text-right pr-3
- Hour rows: Border-b, h-12 (for 1-hour slots) or h-24 (for 30-min precision)
- Grid lines: Subtle borders for structure
- All-day section: Separate area above timed events, min-h-8

**Month View:**
- Equal-width columns (grid-cols-7)
- Day cells: min-h-24, border, p-1
- Day number: Absolute top-right or top-left, text-xs
- Event badges: Truncated text bars, mt-1, px-1, py-0.5, rounded-sm, text-xs

### Event Components

**Event Card (in grid):**
- Rounded corners: rounded-md
- Padding: px-2 py-1
- Border-l-4 for calendar color indicator
- Title: font-medium, truncate
- Time: text-xs
- Drag handle indicator (subtle icon or pattern)

**Event Modal/Panel:**
- Full overlay modal (mobile) or right-side panel (desktop, w-96)
- Header: pb-4 mb-4 border-b
- Form sections: space-y-4
- Input fields: Standard text inputs, h-10, rounded-md
- Datetime pickers: Grid-based time selection
- Action buttons: Bottom-right, flex gap-2

### Forms & Inputs

**Text Inputs:**
- Height: h-10
- Padding: px-3
- Rounded: rounded-md
- Focus ring: ring-2 offset-2

**Dropdowns/Selects:**
- Same height as inputs (h-10)
- Custom styling for calendar/time zone pickers

**Checkboxes:**
- Size: w-4 h-4 for dense lists
- Aligned with text baseline

**Buttons:**
- Primary: px-4 py-2 rounded-md font-medium
- Secondary: Same padding, outlined variant
- Icon buttons: w-9 h-9 rounded-md, centered icon
- Hover states built-in

### Data Displays

**Mini Calendar:**
- 7-column grid (grid-cols-7)
- Day headers: text-xs font-medium uppercase, pb-1
- Day cells: aspect-square, flex items-center justify-center
- Today indicator: Font-semibold

**Calendar List:**
- Each item: flex items-center gap-2, py-2, px-3
- Checkbox + color dot + name + actions
- Hover: Slight background treatment

**Agenda View:**
- List format with date headers
- Event items: py-3, border-b, flex layout
- Time column (w-20) + event details

### Overlays

**Modals:**
- Centered on screen (fixed inset-0, flex items-center justify-center)
- Content box: max-w-lg w-full, rounded-lg, p-6
- Backdrop: Semi-transparent overlay

**Dropdowns:**
- Absolute positioning relative to trigger
- Shadow-lg for elevation
- Rounded-md, py-1
- Menu items: px-4 py-2, hover states

**Tooltips:**
- Absolutely positioned
- Small text (text-xs)
- Padding: px-2 py-1
- Rounded: rounded
- Arrow indicator pointing to target

**Popovers (quick event preview):**
- Similar to tooltip but larger (max-w-xs)
- Contains event details: title, time, location
- Action buttons at bottom

---

## Animations

**Use Sparingly:**
- Sidebar collapse/expand: 200ms ease-in-out
- Modal open/close: 150ms fade + scale
- Event drag: Smooth transform, no transition during drag
- Hover states: 100ms ease transitions

**No animations for:**
- Calendar grid rendering
- Event list updates
- View switching (instant change)

---

## Interaction Patterns

**Event Creation:**
- Click empty slot → Inline quick add (title input appears)
- Double-click → Open full event modal
- Click-drag → Create timed event with duration

**Event Editing:**
- Click event → Show popover with quick actions
- Click "Edit" or double-click event → Open modal/panel

**Drag & Drop:**
- Vertical drag in day/week: Change time
- Horizontal drag in week: Change day
- Bottom edge drag: Resize duration
- Visual feedback: Semi-transparent clone during drag

**Navigation:**
- Arrow keys: Move through days/weeks
- Keyboard shortcuts: T (today), D (day view), W (week), M (month)

---

## Icons

**Library:** Heroicons (via CDN)
**Usage:**
- Navigation: chevron-left, chevron-right, calendar
- Actions: plus, pencil, trash, share, search
- Settings: cog, clock, globe
- Event indicators: map-pin (location), users (guests), bell (reminder)

All icons: w-5 h-5 for standard usage, w-4 h-4 for compact contexts

---

## Special Considerations

**Accessibility:**
- All interactive elements keyboard navigable
- Focus indicators on all inputs and buttons
- ARIA labels for icon buttons
- Screen reader announcements for date changes

**Responsive Strategy:**
- Mobile: Month view default, simplified single-day view
- Tablet: Condensed week view
- Desktop: Full week view with all features

**Performance:**
- Virtual scrolling for long event lists
- Lazy load month cells outside viewport
- Debounced search input
- Optimistic UI updates (instant feedback, sync later)