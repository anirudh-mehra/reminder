# I won't let you forget

A frictionless mobile reminder app designed for busy people who need to capture micro-tasks quickly and receive smart notifications to stay on track.

## Overview

This app helps everyday people manage their micro-tasks with minimal friction. The design philosophy is "open, type, tap, done" - capturing reminders in under 5 seconds.

### Key Features

1. **Remind Me Tab**: Quick task capture with smart reminder intervals
   - 1 Day reminders: notifications every 3 hours (customizable)
   - 1 Week reminders: notifications every 6 hours (customizable)
   - 1 Month reminders: notifications every 18 hours (customizable)
   - Custom date option for specific deadlines
   - Swipe-to-delete gesture for quick removal

2. **Info Save Tab**: Quick information storage with tags
   - Pre-defined tags: Credentials, Numbers, Important, Ideas, Links, Other
   - Search functionality
   - Filter by tag
   - Swipe-to-delete gesture

3. **Settings Screen**: Customize notification intervals and profile
   - Adjustable reminder frequencies via sliders
   - Notification sound toggle
   - Display name customization

## Tech Stack

- **Frontend**: React Native with Expo SDK 54
- **Navigation**: React Navigation 7 (bottom tabs + stack)
- **State**: Local storage with AsyncStorage
- **Notifications**: expo-notifications
- **Animations**: react-native-reanimated
- **Gestures**: react-native-gesture-handler

## Project Structure

```
client/
├── assets/                 # App-specific assets
├── components/             # Reusable UI components
├── constants/              # Theme and design tokens
├── hooks/                  # Custom React hooks
├── lib/                    # Utilities (storage, notifications)
├── navigation/             # Navigation configuration
├── screens/                # Screen components
└── App.tsx                 # App entry point

server/
├── templates/              # Landing page template
├── index.ts                # Express server entry
└── routes.ts               # API routes

assets/images/              # App icons and splash screens
```

## Running the App

The app runs on port 5000 (Express) and port 8081 (Expo).

```bash
npm run all:dev
```

To test on a physical device:
1. Install Expo Go app
2. Scan the QR code from Replit's URL bar menu

## Data Storage

All data is stored locally using AsyncStorage:
- `@reminders`: Array of reminder objects
- `@saved_info`: Array of saved info objects
- `@settings`: User preferences and notification intervals

## Design System

- **Primary Color**: Deep Purple (#6B4EFF)
- **Success**: Green (#10B981)
- **Warning**: Orange (#F59E0B)
- **Error**: Red (#EF4444)

See `design_guidelines.md` for complete design specifications.
