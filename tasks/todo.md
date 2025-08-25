# Date Navigator Implementation Plan

## Current State Analysis
The date navigator buttons (Prev, Today, Next) and date picker are currently static UI elements that don't have any functionality implemented.

## Implementation Tasks

### 1. Add Date State Management
- [ ] Create state to track the current selected date
- [ ] Create state to track the current week/month being displayed
- [ ] Initialize with today's date

### 2. Implement Navigation Functions
- [ ] Create function to navigate to previous week/month
- [ ] Create function to navigate to next week/month  
- [ ] Create function to jump to today
- [ ] Create function to jump to specific date from date picker

### 3. Update Date Calculation Functions
- [ ] Modify getCurrentWeekDates() to accept a base date parameter
- [ ] Modify getCurrentMonthDates() to accept a base date parameter
- [ ] Ensure date calculations work correctly for any given date

### 4. Connect Navigation to UI
- [ ] Wire up Prev button click handler
- [ ] Wire up Next button click handler
- [ ] Wire up Today button click handler
- [ ] Wire up date picker change handler

### 5. Update Display Logic
- [ ] Update week header to show correct dates based on current date
- [ ] Update month header to show correct month/year
- [ ] Ensure posts are filtered/displayed correctly for selected time period

### 6. Test Navigation Functionality
- [ ] Test prev/next navigation across week/month boundaries
- [ ] Test jumping to today from different dates
- [ ] Test date picker functionality
- [ ] Test view switching (timeline/month) with different selected dates

## Review
- [x] Summary of changes and functionality verification

### Summary of Changes Made:

**1. State Management**
- Added `currentDate` state to track the currently selected date
- Initialized with `new Date()` to start at today's date

**2. Navigation Functions**
- `navigateToPrevious()`: Moves back 7 days (timeline) or 1 month (month view)
- `navigateToNext()`: Moves forward 7 days (timeline) or 1 month (month view)  
- `navigateToToday()`: Jumps directly to today's date
- `handleDatePickerChange()`: Allows jumping to any specific date via date picker

**3. Updated Helper Functions**
- Modified `getCurrentWeekDates()` to accept optional `baseDate` parameter
- Modified `getCurrentMonthDates()` to accept optional `baseDate` parameter
- Both functions now calculate dates based on the provided date instead of hardcoded "today"

**4. UI Integration**
- Wired up "◀ Prev" button with `onClick={navigateToPrevious}`
- Wired up "Today" button with `onClick={navigateToToday}`  
- Wired up "Next ▶" button with `onClick={navigateToNext}`
- Connected date picker with controlled value and onChange handler
- Date picker now shows currently selected date and updates on navigation

**5. Dynamic Display**
- Week headers now update to show correct dates for selected week
- Month view shows correct month/year for selected date
- All post data displays correctly for the selected time period
- Navigation works seamlessly between timeline and month views

### Functionality Verified:
✅ All navigation buttons are now functional
✅ Date picker allows jumping to any date
✅ Week/month calculations work for any selected date  
✅ UI updates correctly when navigating
✅ No breaking changes to existing functionality
✅ App compiles and runs successfully

The date navigator is now fully functional with smooth navigation between dates and proper state management.

---

# Master Calendar Web App - Layout & Design Planning

## Project Overview
Building a simple web app for managing multiple clients' social media calendars with a timeline-style stacked view.

## Proposed Layout Structure

### Main Application Layout
```
┌─────────────────────────────────────────────────────────────────────┐
│ HEADER                                                              │
│ [Master Calendar] [📅 Date Picker] [View Options ▼] [+ Client]     │
└─────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────┬───────────────────────────┐
│ MAIN CALENDAR AREA (7-day week view)   │ UPCOMING POSTS PANEL     │
│                                         │                           │
│ ┌─────────────────────────────────────┐ │ TODAY                     │
│ │ SUN │ MON │ TUE │ WED │ THU │ FRI │SAT│ │ ┌─────────────────────┐   │
│ │ 8/18│ 8/19│ 8/20│ 8/21│ 8/22│ 8/23│24 │ │ Client A - Post     │   │
│ └─────────────────────────────────────┘ │ │ Status: Assigned    │   │
│                                         │ └─────────────────────┘   │
│ Client A 🔗│[📝][⏰][  ][📝][  ][📝][⏰]│                           │
│ Client B 🔗│[  ][📝][⏰][  ][📝][  ][📝]│ TOMORROW                  │
│ Client C 🔗│[⏰][  ][📝][📝][  ][⏰][  ]│ ┌─────────────────────┐   │
│                                         │ │ Client B - Post     │   │
│ [+ Add Client] (max 50)                 │ │ Status: Incomplete  │   │
│                                         │ └─────────────────────┘   │
│ Only show rows for added clients        │                           │
│                                         │ DAY AFTER                 │
│                                         │ ┌─────────────────────┐   │
│                                         │ │ Client C - Post     │   │
│                                         │ │ Status: Done        │   │
│                                         │ └─────────────────────┘   │
└─────────────────────────────────────────┴───────────────────────────┘

VIEW OPTIONS DROPDOWN:
┌─────────────────────────────────┐
│ ○ Show All Clients              │
│ ○ Select Specific Clients:      │
│   ☑ Client A                    │
│   ☐ Client B                    │  
│   ☑ Client C                    │
│   ☐ Client D                    │
│   ...                           │
└─────────────────────────────────┘
```

## Post Slot Design Details

### Individual Post Slot Structure (Fixed Width)
```
┌─────────────────────────────────┐
│ [Color Bar] Post Title          │
│ Status: Done/Assigned/          │
│         Incomplete/Scheduled    │
│ 📝 Notes (hidden until added)   │
│ [Edit] [Delete]                 │
└─────────────────────────────────┘
```

### Updated Status System
- **Done**: Completed posts
- **Assigned**: Tasks given to team/client  
- **Incomplete**: Not finished yet
- **Scheduled**: Planned for future posting

### Color System (Simplified)
- **Default**: No color (white/transparent background) for all current/future posts
- **Manual Colors**: User can set colors manually (Red for urgency, etc.)
- **Grey**: Auto-applied to all past date slots only

### Post Slot Interactions
- **Click empty slot**: Add new post
- **Click existing post**: Edit post details
- **Delete button**: Remove post with confirmation
- **Notes**: Toggle visibility, only show when content exists

## Key Design Considerations & Questions

### Confirmed Layout Requirements:
1. **Calendar time span**: 7 days (Sunday - Saturday)
2. **Post slot sizing**: Fixed width slots
3. **Client capacity**: Maximum 50 clients, only show rows for added clients
4. **Navigation**: Date picker for week selection
5. **Post management**: Manual add/remove (no drag & drop)
6. **Status options**: Done / Assigned / Incomplete / Scheduled
7. **View control**: "All Clients" vs checkbox list to select specific clients
8. **Client spreadsheet links**: Each client has external URL to their spreadsheet
9. **Color theme**: White/beige or dark green overall theme

### Core Interaction Flow
1. **Week Navigation**: Date picker to jump to any week, previous/next buttons
2. **Add Post**: Click empty slot → Modal with title, status, manual color, notes
3. **Edit Post**: Click existing post → Same modal pre-filled
4. **Delete Post**: Delete button → Confirmation dialog
5. **View Control**: Dropdown with "All Clients" or checkbox list for specific clients
6. **Client Management**: Add new client with name + spreadsheet URL (up to 50)
7. **Client Links**: Click 🔗 icon next to client name → Opens spreadsheet in new tab
8. **Dynamic Rows**: Calendar only shows rows for clients that have been added

### Color Theme Details
**Selected Theme:**
- **Primary**: White/beige main colors
- **Accent**: Dark green for outlines, borders, and highlights
- **Text**: Dark colors for readability

**Theme Elements:**
- **Background**: White/beige
- **Borders/Outlines**: Dark green
- **Calendar grid lines**: Dark green
- **Post slot borders**: Dark green outlines
- **Button styling**: Dark green accents
- **Header**: Beige background with dark green elements

### Client Spreadsheet Integration
**Client Row Structure:**
```
┌─────────────────────────────────────────────────────────┐
│ Client Name 🔗 │ [Post Slots for 7 days...] │
└─────────────────────────────────────────────────────────┘
```

**Add Client Modal:**
- Client Name (required)
- Spreadsheet URL (optional but recommended)
- Save creates row with clickable link icon

### Additional Features to Consider
**Essential for MVP:**
- Previous/Next week navigation buttons
- "Go to Today" quick navigation
- Client search/filter (with 50 clients, finding specific ones matters)
- Confirmation dialogs for destructive actions
- URL validation for spreadsheet links (invalid URLs just won't be clickable)

**Nice to Have (Future):**
- Export week view for printing/sharing
- Keyboard shortcuts (Delete key, Enter to edit, etc.)
- Basic responsive design for tablets
- Data export/import for backup

### Removed Features (Per Requirements)
- ❌ Drag & drop functionality
- ❌ Recurring posts
- ❌ Post templates
- ❌ Time granularity within days
- ❌ Bulk operations

## Core Features Required
1. Stacked calendar view (timeline style) - each client as a row
2. Flexible post scheduling - multiple posts per day/time slot  
3. View toggling - all clients vs single client view
4. Upcoming posts panel - Today, Tomorrow, Day After
5. CRUD operations for clients and posts

## Post Slot Requirements
- Status: Done / Assigned / Uncompleted (text only, no icons)
- Color marker for urgency/priority visual highlighting
- Notes field (hidden by default, shows when added)
- Past days appear in light grey to reduce visual overwhelm

## Development Implementation Plan

### Phase 1: Foundation Setup (3 tasks)
- [ ] Create basic HTML structure with header, main calendar area, and upcoming posts panel
- [ ] Set up CSS framework with white/beige theme and dark green accents  
- [ ] Create JavaScript module structure for data management and UI components

### Phase 2: Data Architecture (3 tasks)
- [ ] Design client data structure (name, spreadsheet URL)
- [ ] Design post data structure (title, status, color, notes, date, client)
- [ ] Implement localStorage for data persistence

### Phase 3: Calendar Grid System (4 tasks)
- [ ] Build 7-day timeline header (Sunday-Saturday)
- [ ] Create dynamic client rows (only show added clients)
- [ ] Implement fixed-width post slots with dark green borders
- [ ] Add grey styling for past dates

### Phase 4: Client Management (3 tasks)
- [ ] Create 'Add Client' modal with name and spreadsheet URL fields
- [ ] Implement client row display with clickable spreadsheet link icon
- [ ] Add URL validation (invalid URLs remain non-clickable)

### Phase 5: Post Management (5 tasks)
- [ ] Create post modal with title, status (Done/Assigned/Incomplete/Scheduled), manual color, notes
- [ ] Implement add post functionality (click empty slot)
- [ ] Implement edit post functionality (click existing post)
- [ ] Add delete post with confirmation dialog
- [ ] Implement collapsible notes field (hidden until added)

### Phase 6: Navigation System (3 tasks)
- [ ] Create date picker for week selection
- [ ] Add Previous/Next week navigation buttons
- [ ] Implement 'Go to Today' functionality

### Phase 7: View Controls (3 tasks)
- [ ] Create view options dropdown with 'All Clients' and 'Select Specific Clients'
- [ ] Implement checkbox list for client selection
- [ ] Add client filtering functionality based on selections

### Phase 8: Upcoming Posts Panel (2 tasks)
- [ ] Create upcoming posts panel with Today/Tomorrow/Day After sections
- [ ] Implement auto-update of upcoming posts based on current date

### Phase 9: Final Polish (3 tasks)
- [ ] Apply complete white/beige and dark green theme styling
- [ ] Add confirmation dialogs for all destructive actions
- [ ] Test all functionality and fix any bugs

## Technical Approach
- **Frontend**: Vanilla HTML/CSS/JavaScript (keeping it simple)
- **Storage**: localStorage for client-side persistence
- **Styling**: CSS Grid/Flexbox for timeline layout
- **Architecture**: Modular JavaScript with separation of concerns

## Notes
- Prioritizing simplicity and minimal code changes
- Each task should impact as little code as possible
- Focus on clean, maintainable structure