# Online Pictionary 🎨✨

A vibrant, real-time multiplayer Pictionary game featuring a **Playful 3D (Neo-Brutalist) UI**. Built with Next.js, Framer Motion, and Tailwind CSS.

## Features

- **Real-time Multiplayer:** Instant drawing synchronization and chat across all players in a room.
- **Neo-Brutalist Arcade UI:** Bright, high-contrast colors, chunky 3D borders, bouncy animations, and an engaging "game show" aesthetic.
- **Optimized Canvas:** Dynamic layout allowing the canvas to maximize screen real estate, complete with compact, robust drawing tools (throttle-optimized to prevent network lag).
- **Proximity Chat:** The game detects how close a guesser is to the correct word and alerts them in the chat.
- **Teams & Rounds:** Join Team Red or Team Blue and rack up points over multiple rounds.
- **Responsive Design:** Completely adaptive across both desktop and mobile views.

## Screenshots


### The Landing Page
![Landing Page](./public/screenshots/landing_page.png)

### The Game Lobby
![Game Lobby](./public/screenshots/lobby.png)

### The Playing Area
![Playing Area](./public/screenshots/playing_area.png)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Play:**
   Open [http://localhost:3000](http://localhost:3000) in multiple browser tabs or windows to simulate the multiplayer experience!

## Tech Stack
- **Framework:** Next.js
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Audio:** Howler.js
- **State/Multiplayer:** Socket.io for Real-time Communication

Enjoy the bouncy, colorful world of Bubbly Pictionary!
