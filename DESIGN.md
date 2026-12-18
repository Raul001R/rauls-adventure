# Raul's Adventure — Pixel Art Portfolio Design Doc

This is the build spec for Claude Code. Read the whole file before writing code. Build one phase at a time, stop at the end of each phase, and check every acceptance item before going on.

## 1. What this is

A personal portfolio site played like a top-down, handheld-era monster-catching RPG. The visitor presses Start, Raul's sprite wakes up in his bedroom, and the visitor walks him through a small town. Each building holds one section of the portfolio: Projects, Experience, Education, Achievements, Contact.

It replaces the old trainer card at https://rauls-trainer-card.vercel.app.

### Goals

- Recruiters can reach every piece of info in under 30 seconds, even if they never play.
- It feels like a real game: grid movement, dialog boxes, door transitions.
- All portfolio text lives in one content file so updating the resume never touches game code.
- Works on desktop and phone.

### Non-goals (v1)

- No battles, catching, inventory, save files, sound, or NPC pathfinding.
- No backend. Static site only.

## 2. Hard rules

1. **Original art only.** Do not use ripped Nintendo/Game Freak sprites, tilesets, fonts, music, logos, or any real Pokémon characters. The style is "inspired by" the 4th-gen handheld look: 16×16 tiles, warm palette, thick outlines. Use either tiles drawn in code (Section 6) or a CC0 tileset such as Kenney's "Tiny Town" (confirm the license file says CC0 before using it, and credit it in the footer anyway).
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
  engine.ts             -> game loop, fixed timestep, camera
  input.ts              -> keyboard + touch D-pad
  player.ts             -> grid movement, facing, walk animation
  maps/
    bedroom.ts
    town.ts
    interiors.ts        -> one small map per building
  tiles.ts              -> tile ids, collision flags, how each tile is drawn
  warps.ts              -> doors and stairs between maps
  triggers.ts           -> interactable tiles (signs, PCs, bookshelves)
/components
  TitleScreen.tsx
  DialogBox.tsx         -> typewriter text, A to advance
  InfoPanel.tsx         -> full section view (project cards etc.)
  DPad.tsx              -> mobile controls
  SkipButton.tsx
/content
  portfolio.ts          -> ALL portfolio text. Single source of truth
/public
  sprites/trainer-sprite.png   -> provided, transparent background
```

## 5. Game design

### 5.1 Flow

1. **Title screen.** Dark background, game title "Raul's Adventure", Raul's full sprite large on the right with a slow idle bob. Blinking "PRESS START" text. Buttons: Start (Enter / Space / tap) and "Skip to classic view".
2. **Wake up.** Fade into the bedroom. Player stands next to the bed. Dialog: "RAUL woke up. Today's the day to show the world what he can build." Then control is given to the visitor.
3. **Bedroom.** Bed, desk with PC, TV, bookshelf, rug, plant, stairs down. Interactables:
   - PC: "Boot up the PC?" opens a quick summary (name, school, focus: computer vision / ML / robotics software, links).
   - Bookshelf: short "About me" blurb.
   - Stairs: warp to the town (skip a downstairs room in v1).
4. **Town.** One screen-ish map, about 30×24 tiles, camera follows the player. Paths lead to five buildings, each with a sign out front:

| Building | Section | Sign text |
|---|---|---|
| Lab (big white building) | Projects | "RESEARCH LAB — Projects inside" |
| Office tower | Experience | "WORK HQ — Experience" |
| School | Education | "ACADEMY — Education" |
| Hall with trophy on roof | Achievements | "HALL OF BADGES — Achievements" |
| Red-roof Center | Contact | "TRAINER CENTER — Contact Raul" |

5. **Building interiors.** Each is a small room (about 10×8 tiles). Each item in that section is a physical object you walk up to and interact with:
   - Lab: one table/terminal per project.
   - Work HQ: one desk per job.
   - Academy: one chalkboard per school.
   - Hall of Badges: one pedestal per achievement.
   - Trainer Center: front-desk NPC (a simple original sprite) who shows contact links.
   Interacting shows a short dialog line, then opens the InfoPanel for that item.
6. **Exit.** Door tile at the bottom of each interior warps back to the town in front of that building.

### 5.2 Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys / WASD | On-screen D-pad (bottom left) |
| Interact / advance | Z, Enter, Space | A button (bottom right) |
| Close / back | X, Escape | B button |
| Open menu | M | Menu button (top right) |

The menu lists every section so a visitor can fast-travel (warp straight into a building).

### 5.3 Movement rules

- Grid based. Tile = 16 px. Render scale = largest integer that fits the viewport (min 2, usually 3 or 4).
- One step = one tile, tweened over 150 ms. Holding a direction keeps walking.
- Pressing a new direction first turns the player in place, then walks (like the handheld games).
- Collision per tile from the map's collision layer.
- Interact checks the tile the player is facing.

### 5.4 Player sprite

Only one front-facing pose exists right now (`public/sprites/trainer-sprite.png`, 1138×1258, transparent).

- **Title screen and InfoPanel header:** use the full sprite scaled down, nearest-neighbor.
- **Overworld:** draw the sprite scaled to fit roughly 1 tile wide by 1.5–2 tiles tall, anchored at the feet. While walking, add a 1–2 px vertical bob each step. Facing left = flip horizontally. Facing up = same image (acceptable for v1).
- Keep the drawing code behind a `PlayerSprite` interface so a real 4-direction walk sheet (3 frames × 4 directions, about 16×24 px each) can be dropped in later without touching movement code.

### 5.5 Dialog box

- Bottom of screen, white box with a thick dark border and rounded corners, pixel font.
- Typewriter effect, about 40 chars/sec. Pressing A during typing shows the full line. Pressing A after finishes it.
- Small blinking down-arrow when waiting for input.

### 5.6 InfoPanel

- Overlay that covers most of the screen, styled like a game menu window.
- Shows the content item: title, role/date, bullet points, tech tags, and link buttons (GitHub, live demo).
- Closes with B / Escape / close button. Movement is frozen while it's open.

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

If not using a CC0 tileset, define each 16×16 tile as a string grid where each character maps to a palette color, then pre-render every tile once to an offscreen canvas at load. Needed tiles at minimum: grass, tall-grass decoration, path, flowers, tree (2×2), fence, water, house walls/roofs/doors (per building color), sign, wood floor, wall, bed (1×2), desk, PC, TV, bookshelf, rug, plant, stairs, table, pedestal with trophy, chalkboard, counter.

Buildings must look different enough from each other to read at a glance (different roof colors and a roof icon: flask, briefcase, book, trophy, plus sign).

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
- This is the page search engines and screen readers get. Put real `<h1>`/`<h2>`, meta description and an Open Graph image (screenshot of the town) on it.
- Link back: "Play the adventure version".

## 9. Responsive and accessibility

- Desktop: canvas centered, letterboxed, integer scale.
- Mobile portrait: canvas on top, D-pad and A/B buttons below it. Prevent page scroll and double-tap zoom while the game has focus.
- `prefers-reduced-motion`: turn off typewriter and screen fades.
- Every InfoPanel is real DOM with focusable buttons and an `aria-live` region for dialog text.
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

**Phase 3 — Town**
- [ ] Stairs warp to the town with a fade
- [ ] Five distinct buildings, signs readable via interact
- [ ] Camera follows player and clamps to map edges

**Phase 4 — Interiors + InfoPanel**
- [ ] Each door warps into its interior and back out to the correct spot
- [ ] One interactable object per content item, generated from the content file (adding a project to `portfolio.ts` adds a table in the Lab automatically)
- [ ] InfoPanel shows all fields and working links

**Phase 5 — Menu, mobile, classic view**
- [ ] M menu with fast travel
- [ ] Touch D-pad + A/B, works on a phone in portrait
- [ ] `/classic` page complete with SEO metadata

**Phase 6 — Polish + deploy**
- [ ] Reduced-motion support
- [ ] Lighthouse: performance and accessibility both 90+ on `/classic`
- [ ] Deploy to Vercel; footer credits any CC0 assets used

## 11. Later ideas (not v1)

- Real 4-direction walk sheet for the player.
- Optional chiptune music with a mute toggle (original or CC0 only).
- Downstairs room with a family NPC.
- Day/night tint based on the visitor's local time.
- A "Pokédex"-style tech stack page (named something original, like "Tech Index").
