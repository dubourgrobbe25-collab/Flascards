# Flashcard Master - Design Guidelines

## Design Approach

**Reference-Based with System Foundation**: Drawing inspiration from gamified learning platforms (Duolingo's engagement patterns, Quizlet's study interface, Linear's clean information architecture) combined with Material Design principles for content-rich interactions.

**Core Principle**: Balance productivity (quick study sessions) with motivation (gamification, progress tracking). Create clear information hierarchy while maintaining playful, encouraging interactions.

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, and 8** consistently (p-2, p-4, gap-6, m-8)

### Application Structure

**Two-Column Layout**:
- **Sidebar**: Fixed width 280px (w-70), full height, contains navigation, user profile, PRO status, coins display
- **Main Content**: Flex-1, contains tabbed interface for Flashcards/Test modes
- **Gap**: 6 units between sidebar and main content

**Responsive Behavior**:
- Desktop (lg+): Side-by-side layout as described
- Tablet/Mobile: Sidebar collapses to top bar with hamburger menu, main content takes full width

---

## Typography

**Font Families**:
- Primary: Inter (Google Fonts) - body text, UI elements
- Display: Poppins (Google Fonts) - headings, emphasis

**Hierarchy**:
- App Title: 2xl, bold (Poppins)
- Section Headings: xl, semibold (Poppins)
- Card Titles: lg, semibold (Inter)
- Body Text: base, regular (Inter)
- Small Labels: sm, medium (Inter)
- Micro Text: xs, regular (Inter) - for limits, metadata

---

## Component Library

### Navigation & Structure

**Sidebar Panel**:
- Rounded corners (rounded-2xl)
- Shadow: xl
- Padding: 6
- Vertical stack with gap-4
- Sections separated by subtle dividers (border-opacity-20)

**Tab Navigation**:
- Horizontal button group
- Active state: elevated shadow, distinct treatment
- Inactive state: muted, flat
- Icons from Heroicons (outline style) preceding labels
- Gap: 2 between tabs

### Cards & Containers

**Flashcard Set Card**:
- Rounded: xl
- Padding: 4
- Shadow: md on rest, lg on hover
- Card count badge in top-right corner
- Action buttons at bottom

**Study Card Display** (during test):
- Large centered card (max-w-2xl)
- Rounded: 2xl
- Padding: 8
- Question text: lg, centered
- Answer input: Full width, rounded-lg, border-2
- Progress indicator at top (linear progress bar)

**Statistics Cards** (for future dashboard):
- Grid layout: grid-cols-2 md:grid-cols-4
- Compact cards with icon, number (2xl, bold), label (sm)
- Gap: 4

### Forms & Inputs

**Input Fields**:
- Height: 10-12 units for text inputs
- Rounded: lg
- Border: 2px
- Padding: 3 horizontal, 2 vertical
- Focus state: ring-2, offset-2

**Buttons**:
- Primary: rounded-lg, px-6, py-2.5, font-medium
- Secondary: same dimensions, outlined variant
- Icon buttons: square (h-10 w-10), centered icon
- Destructive actions: use sparingly, clear labeling

### Feedback & Status

**Badge System**:
- PRO Badge: Small, rounded-full, px-3, py-1, text-xs, font-bold
- Coin Counter: Icon + number, medium font
- Progress Badges: Rounded-md, minimal padding

**Toast Notifications** (for feedback):
- Bottom-right positioning
- Slide-in animation (from right)
- Auto-dismiss after 3-4 seconds
- Include icon (check for success, X for error)

**Feedback Messages** (test answers):
- Correct: Encouraging message with coin reward (+5 coins animation)
- Incorrect: Show correct answer clearly, supportive tone
- Container: rounded-xl, p-4, with appropriate icon

### Progress Indicators

**Daily Limit Tracker**:
- Linear progress bar
- Show "X / Y questions remaining today"
- Position: Top of test interface
- Visual warning when approaching limit (last 5 questions)

**Study Streak** (future feature):
- Circular progress indicator
- Days in center
- Flame icon for active streak

---

## Key Screens & Layouts

### Login Screen
- Centered card (max-w-md)
- App logo/title at top
- Simple email/password fields (or "Quick Login" button as in current code)
- PRO code input below, collapsed by default
- "Expand for PRO code" disclosure

### Flashcard Management
- Two-panel: Set list (left 40%) + Selected set details (right 60%)
- Set list: Vertical scroll, cards with name + count + action buttons
- Set details: Add card form at top, card list below with edit/delete options
- Empty state: Illustration + "Create your first set" prompt

### Test Interface
- Clean, distraction-free
- Question card centered (max-w-2xl)
- Progress bar at very top (sticky)
- Input field below question with large submit button
- Feedback appears in same position as input (smooth transition)
- "Next Question" button appears after feedback

### PRO Upgrade Modal
- Centered overlay (backdrop blur)
- Comparison table: Free vs PRO features
- Card limits, question limits, future features (e.g., "Advanced analytics")
- Code input field + activate button
- Price display: "€3/month" prominent

---

## Interactions & Animations

**Minimal Motion Strategy** (per guidelines):
- Card hover: Subtle lift (translateY -2px, shadow increase)
- Page transitions: Simple fade (200ms)
- Coin reward: Quick scale pulse (1→1.1→1, 300ms) - ONLY this animation
- No parallax, no continuous animations, no scroll effects
- Form validation: Immediate inline feedback without animation

**State Changes**:
- Instant UI updates for user actions
- Loading states: Simple spinner (Heroicons refresh icon, spinning)
- Disabled states: Reduced opacity (0.5) + cursor-not-allowed

---

## Iconography

**Library**: Heroicons (outline for navigation, solid for status indicators)

**Key Icons**:
- Flashcards tab: AcademicCapIcon
- Test tab: ClipboardDocumentCheckIcon
- PRO status: SparklesIcon
- Coins: CurrencyDollarIcon or custom coin SVG
- Add card: PlusIcon
- Login: UserCircleIcon
- Correct answer: CheckCircleIcon
- Wrong answer: XCircleIcon

---

## Accessibility

- All interactive elements: min-height 44px (touch targets)
- Form inputs: Associated labels (visible or sr-only)
- Focus indicators: Consistent ring-2 with offset
- Color contrast: Ensure WCAG AA compliance (4.5:1 minimum)
- Keyboard navigation: Full support, logical tab order
- ARIA labels for icon-only buttons
- Screen reader announcements for test feedback

---

## Future Enhancement Zones

**Dashboard Tab** (design-ready for implementation):
- Grid of stats cards: Total cards studied, accuracy rate, current streak, coins earned
- Recent activity feed
- Quick access to favorite sets

**Social Features Preparation**:
- Shared sets card design (author, difficulty rating, card count)
- Leaderboard layout (rank, username, coins, streak)

**Achievements System**:
- Badge collection display (grid layout)
- Progress bars for unlocking achievements
- Notification design for newly earned achievements

---

## Content Guidelines

**Tone**: Encouraging, supportive, gamified (e.g., "Great job! Keep going!" vs. "Incorrect")

**Empty States**: 
- Use friendly illustrations or simple icons
- Clear call-to-action
- Example: "No flashcard sets yet. Create one to start learning!"

**Error Messages**: Helpful and specific (e.g., "You've reached today's limit of 30 questions. Upgrade to PRO for 200 daily questions!")