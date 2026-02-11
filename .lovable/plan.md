

# FounderGo v3 — Profile-Driven Card Engine

## Overview
A TCG-style identity card platform where founders connect their LinkedIn, get an intelligently generated archetype card, customize it, and use it for networking at conferences. Dark & premium aesthetic with metallic accents and holographic effects.

---

## Phase 1: Foundation & Auth

### User Authentication
- Email/password signup + login with Supabase Auth
- LinkedIn OAuth integration for profile data pull
- User profiles table with editable fields
- Onboarding flow: Connect LinkedIn → Preview data → Edit → Generate card

### Database Schema
- **profiles**: user info, avatar URL, headline, about, location, experience years
- **user_roles**: role management (standard security pattern)
- **cards**: generated card data per user (archetype, traits, abilities, stats, cosmetics)
- **conference_badges**: event-specific badges earned by users
- Storage bucket for profile images and card exports

---

## Phase 2: Card Engine

### LinkedIn Data Import
- OAuth consent flow pulling: name, photo, headline, role, company, about, skills, featured links, experience, location
- Preview & edit screen before any card generation — user controls what's used
- No auto-posting, no scraping beyond OAuth permissions

### Archetype Generator
- Profile analyzer that maps real signals to archetypes
- **Primary Types**: Systems Architect, Applied AI Builder, Growth Mechanic, Protocol Engineer, Bio Innovator, Operator Generalist, Venture Alchemist, Product Minimalist, Infrastructure Strategist
- **Secondary Traits**: Bootstrapped, Stealth Mode, Public Builder, Open Source Heavy, Ex-FAANG, First-Time Founder, Serial Builder
- User can override/edit generated archetypes

### Ability Generation
- Keyword/pattern matching from profile data to playful ability labels
- Examples: "Raised $X" → "Capital Catalyst", "Open Source" → "Community Multiplier"
- 3-4 abilities per card, editable by user

### Flavor Stats (Non-competitive)
- **Momentum**: Early / Building / Scaling / Established
- **Focus**: Product / Research / Infra / Market / Community
- **Mode**: Public / Stealth / Enterprise / Experimental
- No numeric scores, no rankings, no comparisons

---

## Phase 3: Card Design & Flip

### Card Front (Dark Premium TCG Style)
- Dark background with metallic border/frame effects
- Profile photo with stylized treatment
- Name, Primary Archetype, Secondary Trait
- Ability badges
- Flavor stats displayed as elegant tags
- Subtle holographic/shimmer CSS animations

### Card Back
- "What I'm Building" (editable text)
- Problem Statement
- Current Stage selector: Idea / MVP / Beta / Live
- "Looking For" tags: Users, Co-founder, Investors, Hiring, Feedback
- Flip animation on click/tap

---

## Phase 4: Cosmetic Personalization

### Card Customization
- Frame theme selector (multiple premium frame designs)
- Color accent picker
- Title tone toggle: Serious / Playful / Epic (affects archetype label styling/language)
- Real-time preview as user customizes

---

## Phase 5: Conference Layer

### Event Integration
- "Met at: [Event Name]" badge on cards
- Optional tags: "Spoke on Panel", "Hackathon Finalist", etc.
- Event-earned badges stored per user
- Browse/filter cards by conference

---

## Phase 6: Sharing & Discovery

### Card Sharing
- Unique shareable link per card
- Download card as image (PNG export)
- Card gallery/discovery page (browse other founders' public cards)
- No ranking, no "top founders", no rarity tiers

---

## Design Direction
- **Dark & premium**: Deep blacks/dark grays, metallic gold/silver accents
- **Holographic effects**: CSS gradient animations on card borders
- **Typography**: Sharp, modern fonts with hierarchy
- **Responsive**: Cards look great on mobile and desktop

---

## Guardrails (Built Into Design)
- No ranking system
- No comparison features
- No scarcity tiers or rarity classes
- No monetary value attached to cards
- Identity gamification only — expressive, not competitive

