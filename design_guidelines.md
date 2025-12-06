# Design Guidelines: "I won't let you forget"

## Architecture Decisions

### Authentication
**No auth required** - This is a utility app focused on personal, local task management. The app stores all data locally on the user's device.

**Profile/Settings Screen Required:**
- User-customizable avatar (1 preset avatar: simple brain icon in brand color)
- Display name field (default: "You")
- App preferences:
  - Reminder notification sounds (on/off)
  - Default reminder frequency customization
  - Theme toggle (light/dark)

### Navigation
**Tab Navigation** - 2 main tabs positioned at bottom:
1. **Remind Me** (left tab) - Primary feature for quick task capture
2. **Info Save** (right tab) - Quick information storage with tags

**Additional Screens (Stack-based modals):**
- Settings (accessible via gear icon in header of either tab)
- Reminder Details (edit/view existing reminders)
- Saved Info Details (view/edit saved information)

## Screen Specifications

### 1. Remind Me Screen (Tab 1)
**Purpose:** Ultra-fast task capture with smart reminder scheduling

**Layout:**
- **Header:** Transparent, default navigation
  - Left: None
  - Right: Settings gear icon
- **Main Content:** Non-scrollable root view
  - Large multiline text input (autofocus on screen appearance)
    - Placeholder: "What do you need to remember?"
    - Max 200 characters
    - Soft keyboard appears immediately
  - Quick time options (horizontal row of 3 pills):
    - "1 Day" | "1 Week" | "1 Month"
    - Visual selection state (filled vs outlined)
  - "Custom Date" button (subtle, secondary style)
  - Large "Set Reminder" CTA button (primary, full-width)
  - Active reminders list below (scrollable, swipe-to-delete)
- **Safe Area Insets:**
  - Top: headerHeight + Spacing.xl
  - Bottom: tabBarHeight + Spacing.xl

**Components:**
- Auto-focus text input with character counter
- Pill-style segmented control for time options
- Date picker modal (iOS native style)
- Reminder cards showing: task text, next notification time, frequency indicator
- Swipe-to-delete gesture on reminder cards

### 2. Info Save Screen (Tab 2)
**Purpose:** Quick information storage with categorization

**Layout:**
- **Header:** Transparent, default navigation
  - Left: None
  - Right: Settings gear icon
- **Main Content:** Scrollable root view
  - Multiline text input (autofocus)
    - Placeholder: "Save something important..."
    - Max 500 characters
  - Tag selection (horizontal scrollable chips):
    - Pre-defined tags: Credentials, Numbers, Important, Ideas, Links, Other
    - Multi-select with visual selection state
  - "Save Info" CTA button (primary, full-width)
  - Search bar (sticky below save section)
  - Tag filter pills (horizontal scroll)
  - Saved info cards list (grouped by tags, swipeable)
- **Safe Area Insets:**
  - Top: headerHeight + Spacing.xl
  - Bottom: tabBarHeight + Spacing.xl

**Components:**
- Auto-focus text input
- Tag chips (toggle selection)
- Search bar with clear button
- Info cards showing: snippet of text, tags, timestamp
- Swipe-to-delete and swipe-to-edit gestures

### 3. Settings Screen (Modal)
**Purpose:** Customize notification behavior and app preferences

**Layout:**
- **Header:** Default modal header with close button
  - Title: "Settings"
  - Left: Close/Back button
- **Main Content:** Scrollable form
  - Profile section (avatar, name)
  - Notification preferences section
  - Reminder frequency customization (sliders for each timeframe)
  - Theme toggle
  - About section (version, privacy)
- **Safe Area Insets:**
  - Top: Spacing.xl (non-transparent header)
  - Bottom: insets.bottom + Spacing.xl

## Design System

### Color Palette
**Primary Color:** Deep Purple (#6B4EFF) - Represents memory and mental focus
**Secondary Colors:**
- Success Green: #10B981 (completed tasks)
- Warning Orange: #F59E0B (urgent reminders)
- Error Red: #EF4444 (delete actions)

**Neutral Palette:**
- Background: #FFFFFF (light), #0F0F0F (dark)
- Surface: #F9FAFB (light), #1A1A1A (dark)
- Border: #E5E7EB (light), #333333 (dark)
- Text Primary: #111827 (light), #F9FAFB (dark)
- Text Secondary: #6B7280 (light), #9CA3AF (dark)

### Typography
- **Display (Task Input):** SF Pro/System, 24px, Medium
- **Body (List Items):** SF Pro/System, 16px, Regular
- **Caption (Timestamps):** SF Pro/System, 13px, Regular
- **Button Text:** SF Pro/System, 16px, Semibold

### Visual Design
**Key Principle:** Speed over decoration. Every interaction should complete in under 3 taps.

**Touchable Feedback:**
- All buttons scale down slightly (0.96) when pressed
- Pill/chip selections use fill state change (no shadows)
- List items show subtle background color change on press

**Icons:**
- Use Feather icons from @expo/vector-icons
- Settings: settings icon
- Close: x icon
- Calendar: calendar icon
- Delete: trash-2 icon
- Search: search icon

**Shadows:**
- Avoid shadows on most elements for clean, fast aesthetic
- Only use subtle shadow on floating "Set Reminder" and "Save Info" buttons when scrolling:
  - shadowOffset: {width: 0, height: 2}
  - shadowOpacity: 0.10
  - shadowRadius: 2

**Critical Assets:**
1. **Brain Icon Avatar** (preset profile avatar) - Simple geometric brain illustration in primary purple, minimal style, 200x200px
2. **Empty State Illustration** for Remind Me tab - Minimal line art of a peaceful person with organized thoughts, 300x300px
3. **Empty State Illustration** for Info Save tab - Minimal line art of a filing cabinet or organized notes, 300x300px

**Interaction Design:**
- Text inputs autofocus on screen appearance for zero-tap entry
- Quick time pills toggle with single tap (no confirmation needed)
- Swipe gestures for delete (left swipe reveals red delete button)
- Pull-to-refresh on lists for manual sync
- Haptic feedback on reminder creation and deletion

**Accessibility:**
- Minimum touch target: 44x44pt
- Text input supports voice input
- All colors meet WCAG AA contrast requirements
- VoiceOver labels for all interactive elements
- Dynamic type support for text scaling