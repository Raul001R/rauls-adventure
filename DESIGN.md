# Raul's Adventure — Pixel Art Portfolio Design Doc

This is the build spec for Claude Code. Read the whole file before writing code. Build one phase at a time, stop at the end of each phase, and check every acceptance item before going on.

## 1. What this is

A personal portfolio site played like a top-down, handheld-era monster-catching RPG. The visitor presses Start, Raul's sprite wakes up in his bedroom, and the visitor walks him around it. Each object in the room opens one section of the portfolio: Projects, Experience, Education, Achievements, About, Contact.

It replaces the old trainer card at https://rauls-trainer-card.vercel.app.

### Goals

- Recruiters can reach every piece of info in under 30 seconds, even if they never play.
- It feels like a real game: grid movement, dialog boxes, a room to explore.
- All portfolio text lives in one content file so updating the resume never touches game code.
- Works on desktop and phone.

### Non-goals (v1)

- No battles, catching, inventory, save files, sound, or NPC pathfinding.
- No backend. Static site only.

## 2. Hard rules


2. **Never block content behind gameplay.** A "Skip to classic view" button is visible on every screen.
3. **No real names of the franchise in UI text.** Use generic words: "Trainer", "Adventure", "Center", "Lab". Raul's own sprite holding a ball is fine.
4. **Pixel-perfect rendering.** Integer scaling only. `image-rendering: pixelated` on every canvas and sprite `<img>`. No blurry upscales.

## 3. Tech stack

| Piece | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Same as the old trainer card, deploys to Vercel |
| Game rendering | One HTML `<canvas>` with a small custom engine | The game is tiny. Phaser is overkill and fights SSR |
| UI overlays | React components on top of the canvas | Dialog boxes and info panels are just DOM, so text is selectable and accessible |
| Styling | Tailwind CSS | Fast, fine for overlays |
| Font | "Press Start 2P" or "Pixelify Sans" from Google Fonts (both OFL) | Pixel look without using a game's real font |
| Hosting | Vercel | Already used |

Load the game component with `dynamic(() => import(...), { ssr: false })`.

## 4. Repo layout

```
/app
  page.tsx              -> title screen + game
  classic/page.tsx      -> plain HTML portfolio (same content)
  layout.tsx            -> fonts, metadata, OG image
/game
  engine.ts             -> game loop, fixed timestep, camera, drawing
  input.ts              -> keyboard + touch D-pad
  player.ts             -> grid movement, facing
  player-sprite.ts      -> 4-direction walk frames
  room.ts               -> the bedroom: layout, collisions, what each object opens
  sections.ts           -> turns portfolio.ts into slides for each section
  tiles.ts, painter.ts  -> all room art, drawn in code
/components
  TitleScreen.tsx
  GameScreen.tsx        -> canvas plus whatever is on top of it
  DialogBox.tsx         -> typewriter text, A to advance
  SectionPanel.tsx      -> slides with arrows on each side
  MenuPanel.tsx         -> opens any section without walking
  TouchControls.tsx     -> D-pad and A/B for touch screens
  SkipButton.tsx
/content
  portfolio.ts          -> ALL portfolio text. Single source of truth
  visible.ts            -> hides unfinished TODO values
/public
  sprites/              -> original sprite and the small pixel copy
  title/                -> title screen art (scripts/make-title-art.mjs)
```

## 5. Game design

### 5.1 Flow

1. **Title screen.** Dark background, game title "Raul's Adventure", Raul's full sprite large on the right with a slow idle bob. Blinking "PRESS START" text. Buttons: Start (Enter / Space / tap) and "Skip to classic view".
2. **Wake up.** Fade into the bedroom. Player stands next to the bed. A short dialog sets the scene and explains the controls.
3. **Bedroom.** One room, 12×8 tiles. This is the whole game: there is no town. Walk up to an object, press A, and its section opens as slides.

| Object | Section |
|---|---|
| PC | Projects |
| Mirror | Experience |
| Bookshelf | Education |
| Trophy case (one trophy per achievement, six visible) | Achievements |
| TV | About me |
| Phone on the desk | Contact |

The bed, rug, plant and windows are decoration. When the player faces an object, a prompt names its section, e.g. "Experience: press Z or Enter".

### 5.2 Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys / WASD | On-screen D-pad (bottom left) |
| Interact / advance | Z, Enter, Space | A button (bottom right) |
| Close / back | X, Escape | B button |
| Open menu | M | Menu button (top right) |

The menu lists every section and opens any of them without walking. Closing a section opened this way goes back to the menu.

Touch controls appear on touch screens: under the game when upright, on each side when sideways.

### 5.3 Movement rules

- Grid based. Tile = 16 px. Render scale = largest integer that fits the viewport (min 2, usually 3 or 4).
- One step = one tile, tweened over 150 ms. Holding a direction keeps walking.
- Pressing a new direction first turns the player in place, then walks (like the handheld games).
- Collision per tile from the map's collision layer.
- Interact checks the tile the player is facing.

### 5.4 Player sprite

- **Title screen and panel header:** the full sprite (`public/sprites/trainer-sprite.png`), shown through a small pixel copy made by `scripts/make-sprite.mjs`.
- **In the room:** a small original sprite with stand and walk frames in 4 directions, and a 1 px bob while walking.
- Drawing sits behind a `PlayerSprite` interface so the art can change without touching movement code.

### 5.5 Dialog box

- Bottom of screen, white box with a thick dark border and rounded corners, pixel font.
- Typewriter effect, about 40 chars/sec. Pressing A during typing shows the full line. Pressing A after finishes it.
- Small blinking down-arrow when waiting for input.

### 5.6 Section panel

- Overlay styled like a game menu window. Movement is frozen while it's open.
- One slide per item: title, role/date, bullet points, tech tags, and link buttons.
- Arrows on each side switch slides, and a counter shows "2 / 4". Left/right keys and swiping work too. It loops around at both ends. Sections with one slide show no arrows.
- Closes with B / Escape / close button.

## 6. Art

### Palette (start here, adjust by eye)

```
outline     #2b2b2b
grass       #78c850  grass dark #58a838
path        #e8d8a0  path dark  #c8b070
water       #68a8f8
roof red    #e05048  roof blue  #5880d0
wall        #f8f0e0
wood floor  #c89058  wood dark  #a07040
UI white    #f8f8f8  UI border  #404858
```

### Tiles

All art is drawn in code as string grids where each character maps to a palette color, then pre-rendered once to an offscreen canvas. Room art: floor, walls, window, rug, bed, plant, desk, PC, phone, TV, bookshelf, mirror, trophy case.

## 7. Content (`/content/portfolio.ts`)

Typed objects. The game and the classic page both read from this file. Raul will verify every line before deploy. Items marked `TODO` need his input.

```ts
export const profile = {
  name: "Raul Rodriguez",
  title: "Computer Science @ UCF",
  focus: "Computer vision, machine learning, robotics software",
  location: "Orlando, FL",
  links: {
    github: "https://github.com/Raul001R",
    linkedin: "https://linkedin.com/in/raul-rodriguez-cs",
    email: "TODO",
    resume: "/resume.pdf", // TODO: add file
  },
  about: "TODO: 2-3 sentences in Raul's voice. Short plain sentences.",
};

export const education = [
  { school: "University of Central Florida", degree: "B.S. Computer Science", dates: "Expected Dec 2028", notes: ["Transferred via DirectConnect, Fall 2026"] },
  { school: "Valencia College", degree: "A.A.", dates: "2024 – 2026", notes: [] }, // TODO: confirm dates
];

export const experience = [
  {
    role: "Simulation & Software Intern",
    org: "UCF Institute for Simulation and Training (QUICKSTART Winterim)",
    dates: "Dec 2026 – Jan 2027",
    bullets: ["TODO: fill after the project is final (DOE / Y-12 sponsored proposal)"],
  },
  {
    role: "Engineering Intern",
    org: "Ventrop (MEP engineering, NYC)",
    dates: "Summer 2026",
    bullets: [
      "Built Python automation for TRACE 700 HVAC load data extraction, cutting daily reporting time by 92% (1 hour to about 5 minutes)",
      "Automation adopted by a team of 5 interns within a week",
      "HVAC load calculations, Bluebeam Revu takeoffs, AutoCAD and Revit",
    ],
  },
  {
    role: "Bonds and Dockets Specialist",
    org: "Osceola County Corrections Department",
    dates: "Mar 2024 – May 2026",
    bullets: [
      "Handled 40–70 calls a day and coordinated releases by email with multiple agencies",
      "Processed cash, checks and money orders daily by procedure",
      "Used the jail management system (JMS) for case and inmate lookups; FCIC/NCIC certified",
    ],
  },
  {
    role: "Front End Associate",
    org: "DICK'S Warehouse Sale",
    dates: "Oct 2022 – Feb 2024",
    bullets: ["Exceeded sales goals for store credit cards, rewards memberships and protection plans"],
  },
];

export const projects = [
  {
    name: "Hold Short — ATC Ground Control Suite",
    context: "Knight Hacks 2026 (36-hour hackathon), team of 4",
    bullets: [
      "Led the frontend and wrote the design spec (React + Vite, FastAPI backend)",
      "Interactive taxiway maps for Newark (KEWR) with A* route planning",
      "In-browser fatigue tracking with MediaPipe, cutting detection delay from about 3 s to real time",
      "Spoken collision alerts with ElevenLabs",
    ],
    tags: ["React", "MediaPipe", "FastAPI", "A*"],
    links: { github: "https://github.com/CaiusPelish/ATC-Software", demo: "https://atc-software.vercel.app" },
  },
  {
    name: "Parking Space Detector",
    bullets: ["Computer vision parking lot monitor using YOLOv8n and OpenCV", "Tracks occupancy across 20 parking spaces"],
    tags: ["Python", "YOLOv8", "OpenCV"],
    links: { github: "https://github.com/Raul001R/ParkingSpaceDetector-" },
  },
  {
    name: "Used Car Price Predictor",
    bullets: [
      "Random forest regressor on a Kaggle Craigslist used-car dataset",
      "Diagnosed a negative R² as a data problem (extreme outliers, placeholder listings)",
      "After cleaning: R² 0.67, MAE about $5,500",
    ],
    tags: ["Python", "scikit-learn", "pandas"],
    links: { github: "TODO" },
  },
  {
    name: "PerfectProfessor Extension",
    bullets: ["Chrome extension (Manifest V3): highlight a professor's name to see their ratings", "Used by friends to plan spring 2027 registration"],
    tags: ["JavaScript", "Chrome Extensions"],
    links: { github: "https://github.com/Raul001R/PerfectProffesorExtension" },
  },
];

export const achievements = [
  { title: "ColorStack Member", date: "Dec 2026" },
  { title: "Knight Hacks Member", date: "2026" },
  { title: "Knight Hacks 2026 Hackathon Participant", date: "Oct 2026" },
  // TODO: Raul adds more
];
```

## 8. Classic view (`/classic`)

- Plain, fast, readable one-page portfolio using the same content file.
- Same color palette and pixel font for headings only (body text in a normal readable font).
- Sections: About, Experience, Projects, Education, Achievements, Contact.
- This is the page search engines and screen readers get. Put real `<h1>`/`<h2>`, meta description and an Open Graph image (screenshot of the bedroom) on it.
- Link back: "Play the adventure version".

## 9. Responsive and accessibility

- Desktop: canvas centered, letterboxed, integer scale.
- Mobile portrait: canvas on top, D-pad and A/B buttons below it. Prevent page scroll and double-tap zoom while the game has focus.
- `prefers-reduced-motion`: turn off typewriter and screen fades.
- The section panel is real DOM with focusable buttons and an `aria-live` region for dialog text.
- Skip button always reachable by Tab.

## 10. Build phases

Stop after each phase and show the result.

**Phase 1 — Scaffold + title screen**
- [ ] Next.js + TS + Tailwind project runs with `npm run dev`
- [ ] Title screen with sprite, blinking PRESS START, skip button
- [ ] `content/portfolio.ts` created exactly as in Section 7

**Phase 2 — Engine + bedroom**
- [ ] Fixed-timestep loop, integer-scaled canvas, camera
- [ ] Bedroom map renders with collisions
- [ ] Grid movement with turn-in-place, walking bob, left flip
- [ ] Wake-up dialog, PC and bookshelf interactions work

**Phase 3 — Sections in the bedroom**
- [ ] Six objects, each opening its own section
- [ ] One slide per content item, generated from the content file (adding a project to `portfolio.ts` adds a slide automatically)
- [ ] Arrows, keys and swipe switch slides; all fields and links work

**Phase 4 — Menu, mobile, classic view**
- [ ] M menu that opens any section
- [ ] Touch D-pad + A/B, works on a phone in portrait
- [ ] `/classic` page complete with SEO metadata

**Phase 5 — Polish + deploy**
- [ ] Reduced-motion support
- [ ] Lighthouse: performance and accessibility both 90+ on `/classic`
- [ ] Deploy to Vercel

## 11. Later ideas (not v1)

- Optional chiptune music with a mute toggle (original or CC0 only).
- Downstairs room with a family NPC.
- Day/night tint based on the visitor's local time.
- A "Pokédex"-style tech stack page (named something original, like "Tech Index").
