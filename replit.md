# IELTS Writing Practice Platform

## Overview
An advanced English Writing Practice Platform designed to help users improve their IELTS Writing Task 1 skills through interactive exercises and dynamic feedback mechanisms.

## Key Features
- Interactive IELTS Writing Task 1 practice interface
- Multiple question types (Line Graph, Bar Chart, Pie Chart, Process Diagram, Table, Map, Multiple Graphs)
- Band level targeting (5.0 - 8.5)
- Question generation and custom question upload
- Real-time writing practice with timer functionality
- Interactive tutorial system with Replit-style onboarding

## Recent Changes (2025-08-20)
- ✅ **Optimized Essay Grading UI**: Reduced image upload area height from p-6 to p-4 for better space efficiency
- ✅ **Updated Word Counter Display**: Applied Writing Practice styling with gray pill background and fixed format to "X từ / Y từ" without "tối thiểu" suffix
- ✅ **Improved Upload Interface**: Smaller icons (h-8 w-8), tighter spacing (space-y-1.5), and cleaner visual design
- ✅ **Synchronized Upload Design**: Updated essay grading image upload to match Writing Practice Task 1 compact horizontal layout with Upload icon and simplified styling
- ✅ **Added Card Frame to Task 1**: Wrapped Task 1 practice interface with Card components (CardHeader, CardContent) to match Task 2's consistent border design and visual hierarchy
- ✅ **Synchronized Loading Animations**: Updated Task 2 loading screen to match Task 1's full-page overlay design with gradient background, drawing canvas, instruction hint, and ChemicalFlaskLoader component for consistent user experience
- ✅ **Unified Card Layout**: Added Card wrapper structure to Writing Task 1 page to match Task 2 design consistency with CardHeader, CardTitle, CardDescription, and CardContent components
- ✅ **Synchronized Loading Animation**: Updated Task2LoadingScreen to match ChemicalFlaskLoader design with modern gradient circle, sparkles animation, progress bar with shimmer effects, and time elapsed counter
- ✅ Aligned Task 1 Grammar Checker with Task 2 design consistency
- ✅ Moved grammar labels outside essay containers in both tasks
- ✅ Implemented blurred essay backgrounds for both Task 1 and Task 2
- ✅ Standardized Grammar Checker button styling and text across tasks
- ✅ Ensured always-visible legend positioning in both interfaces
- ✅ Applied consistent layout structure and visual hierarchy
- ✅ Implemented comprehensive tutorial system with step-by-step tooltips
- ✅ Added dark overlay and spotlight effects for guided onboarding
- ✅ Updated all button colors to match website theme (#1fb2aa primary color)
- ✅ Added proper data-testid attributes for all interactive elements
- ✅ Created tutorial hook with localStorage persistence
- ✅ Added Help & Tutorial button for manual tutorial access
- ✅ Implemented Vietnamese language support in UI elements
- ✅ Standardized all tooltip colors to consistent theme (#1fb2aa)
- ✅ Updated help icons and tooltip borders across all components
- ✅ Updated Question box styling in both Task 1 and Task 2 feedback pages to match their respective writing interfaces
- ✅ Removed Back button from Task 2 feedback interface
- ✅ Updated TabsTrigger font weight to extrabold for better consistency
- ✅ **Loading Animation Redesign**: Replaced all numeric countdown timers with visual progress bars
  - **BookLoader**: Progress bar fills over actual duration (default 5 seconds) with percentage display
  - **ChemicalFlaskLoader**: Progress bar synced with liquid animation over exact duration (default 15 seconds)
  - **InteractiveLoadingPage**: Progress bar tracks 50-second analysis process with drawing canvas
  - **Task2LoadingScreen**: Progress bar monitors 40-second loading with drawing functionality
  - All progress bars use consistent styling: rounded, teal (#1fb2aa) fill, centered percentage
  - Replaced countdown/count-up timers with smooth requestAnimationFrame-based progress tracking
  - Maintained existing liquid animations synchronized with progress percentages
- ✅ **Separate Tutorial Systems**: Completely isolated Task 1 and Task 2 tutorials
  - **Task 1**: Uses `task1TutorialSteps` with localStorage key `ielts-tutorial-task1-completed`
  - **Task 2**: Uses `task2TutorialSteps` with localStorage key `ielts-tutorial-task2-completed`
  - Tutorial content and progress tracked independently between tasks
  - Updated tutorial text to remove "band level" references for clarity
  - **Complete Decoupling**: Added `tutorialType` prop to TutorialOverlay component
  - **Task-Specific Title Mapping**: Each task now has independent step title customization
  - **Updated Step Titles**: Task 1 (Step 5→"Get Question", Step 6→"Use My Question"), Task 2 (Step 3→"Topic/Question", Step 4→"Generate Question")
- ✅ **Essay Grading Improvements**: Enhanced validation and user experience
  - **Removed File Upload**: Eliminated Word/PDF upload functionality for simplified text-only submission
  - **Enhanced Word Count Validation**: Task 1 requires minimum 150 words, Task 2 requires minimum 250 words
  - **Real-time Word Counter**: Live word count display with minimum requirement indicator
  - **Smart Validation**: Error messages only appear after submission attempts, not immediately
  - **Improved User Feedback**: Clear error messages showing current vs required word counts

## Project Architecture

### Frontend Technologies
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn/UI component library
- Tailwind CSS for styling
- Framer Motion for animations

### Tutorial System
- **Hook**: `useTutorial` - Manages tutorial state and progression
- **Component**: `TutorialOverlay` - Renders interactive tooltip overlays
- **Features**: 
  - 8-step guided tour covering all major UI elements
  - Dark overlay with spotlight effects
  - Progress indicators and navigation controls
  - localStorage persistence to prevent repetition
  - Manual restart capability via Help button

### Color Scheme
- Primary: #1fb2aa (teal)
- Hover: #0d9488 (darker teal)
- Consistent theme across all interactive elements

### File Structure
```
client/src/
├── hooks/
│   └── use-tutorial.ts          # Tutorial state management
├── components/ui/
│   └── tutorial-overlay.tsx     # Tutorial UI component
├── pages/
│   └── writing-task-1.tsx       # Main practice interface
└── index.css                    # Global styles and animations
```

## User Preferences
- Vietnamese language support for UI elements
- Interactive tutorials similar to Replit's onboarding experience
- Consistent color theming throughout the application
- Step-by-step guidance for new users

## Development Guidelines
- Follow fullstack_js development pattern
- Use Shadcn/UI components with custom styling
- Maintain consistent color scheme (#1fb2aa theme)
- Add data-testid attributes for all interactive elements
- Implement comprehensive user onboarding experiences