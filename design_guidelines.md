# Chatty Design Guidelines

## Design Approach
**Reference-Based: Modern Messaging Apps** (Telegram + Signal + Discord)
- Sleek, minimal messaging interface with emphasis on security and privacy
- Global connectivity theme with world map motifs and international color palette
- Addictive, dopamine-driven interactions with smooth micro-animations
- Trust-building design language emphasizing encryption and ephemeral nature

## Core Design Elements

### A. Color Palette
**Dark Mode (Primary)**
- Background: 222 15% 8% (Deep charcoal)
- Surface: 222 15% 12% (Elevated panels)
- Primary Brand: 200 95% 55% (Vibrant sky blue - represents global connectivity)
- Accent: 280 70% 60% (Purple - encryption/security indicator)
- Success: 145 70% 50% (Green - online status, sent messages)
- Danger: 0 75% 60% (Red - ephemeral message warning)
- Text Primary: 0 0% 98%
- Text Secondary: 0 0% 70%

**Light Mode**
- Background: 210 20% 98%
- Surface: 0 0% 100%
- Primary Brand: 200 90% 45%
- Text Primary: 222 15% 12%
- Text Secondary: 222 10% 45%

### B. Typography
**Fonts via Google Fonts CDN:**
- Primary: 'Inter' (400, 500, 600, 700) - Clean, modern, readable for messaging
- Accent: 'Outfit' (600, 700) - Bold headlines and branding

**Hierarchy:**
- Hero Headline: Outfit 700, 3.5rem (56px)
- Page Headers: Outfit 600, 2rem (32px)
- Section Titles: Inter 600, 1.5rem (24px)
- Body/Messages: Inter 400, 1rem (16px)
- Captions: Inter 400, 0.875rem (14px)

### C. Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4, p-6
- Section spacing: py-12, py-16
- Container max-width: max-w-7xl (1280px)
- Chat container: max-w-4xl (768px)
- Message bubbles: px-4 py-2, rounded-2xl

### D. Component Library

**Navigation**
- Sticky header with glass morphism effect (backdrop-blur-md, bg-surface/80)
- Logo with globe icon + "Chatty" wordmark
- Right: User avatar, notification bell, settings icon
- Mobile: Bottom navigation for Chat/Friends/Account

**Hero Section (Home Page)**
- Full viewport height with animated gradient background
- Floating world map illustration with connection lines
- Centered: Logo, tagline "Connect with friends around the world"
- Dual CTAs: "Sign in with Google" (primary), "Learn More" (outline with blur)
- Subtle animated particles/dots representing global connections

**Authentication Cards**
- Centered card (max-w-md) with frosted glass effect
- Google Sign-In button with official branding
- Unique code display in monospace font with copy button
- Security badge/lock icon emphasizing encryption

**Chat Interface**
- Left sidebar (w-80): Conversation list with avatars, last message preview, timestamp
- Main area: Active chat with gradient header showing contact info
- Message bubbles: Sent (right-aligned, primary color), Received (left-aligned, surface color)
- Ephemeral indicator: Eye icon with "View Once" badge on unread messages
- Input: Bottom-fixed with attachment, emoji, send icons

**Friend System**
- Grid layout (grid-cols-2 md:grid-cols-3) for friend cards
- Each card: Avatar, name, mutual friends count (with person icons)
- "Add Friend" modal with unique code input
- Suggestion cards with "5+ mutual friends" highlight badge

**Account Page**
- Profile header with large avatar, name, unique code (with QR code option)
- Stats row: Friends count, Messages sent, Days active
- Settings sections with toggle switches for notifications, privacy
- Danger zone: Delete account (red outline button)

### E. Interactive Elements

**Message Animations**
- Fade-in on send/receive (duration-200)
- Self-destruct countdown with circular progress indicator
- Blur-out animation when message is read (duration-300)
- Typing indicator: Three bouncing dots

**Engagement Mechanics**
- Streak counter for consecutive days chatting
- Unread message badge with number (red dot, white text)
- Friend request notifications with slide-in toast
- Haptic-like feedback on button interactions (scale-95 on active)

**Micro-interactions**
- Copy unique code: Success checkmark animation
- Send message: Checkmark with ripple effect
- Add friend: Confetti burst on success
- Online status: Pulsing green dot

## Images & Visual Assets

**Hero Section Image:**
- Full-width animated illustration of stylized world map with glowing connection nodes
- Abstract representation of global communication network
- Gradient overlay (from primary to accent) at 50% opacity

**Profile/Avatar Placeholders:**
- Geometric gradient patterns as default avatars
- Color-coded by first letter of username

**Empty States:**
- Friendly illustrations for: No chats yet, No friends, No notifications
- Simple line art style with primary color accents

**Icons:**
- Use Heroicons (solid & outline) via CDN
- Lock icon for encryption indicators
- Globe for world/global features
- Eye/eye-off for ephemeral messages
- User-group for mutual friends

## Accessibility & Dark Mode
- Consistent dark mode across all pages (default state)
- High contrast ratios (WCAG AAA where possible)
- Focus states with primary color ring
- Form inputs with subtle borders in dark mode (border-white/10)
- Glass morphism effect on overlays for depth without clutter