// ALL portfolio text lives here. The game and the classic page both read it.
// Values starting with "TODO" are hidden from visitors; `npm run check:content` lists them.

export type Links = Record<string, string>;

export type Education = { school: string; degree: string; dates: string; notes: string[] };
export type Experience = { role: string; org: string; dates: string; bullets: string[]; links?: Links };
export type Project = { name: string; context?: string; bullets: string[]; tags: string[]; links: Links };
export type Achievement = { title: string; date: string };

export const profile = {
  name: "Raul Rodriguez",
  title: "Computer Science @ UCF",
  focus: "Computer vision, machine learning, robotics software",
  location: "Orlando, FL",
  links: {
    github: "https://github.com/Raul001R",
    linkedin: "https://linkedin.com/in/raul-rodriguez-cs",
    email: "raulrodriguez161026@gmail.com",
    resume: "TODO: add public/resume.pdf, then set this to /resume.pdf",
  },
  about:
    "I'm a computer science student at UCF. I like building software that can see and react to the real world, so I focus on computer vision, machine learning and robotics. I've built a parking space detector, a taxiway safety tool at a hackathon, and automation that saved my team about an hour a day.",
};

export const education: Education[] = [
  {
    school: "University of Central Florida",
    degree: "B.S. Computer Science",
    dates: "Expected Dec 2028",
    notes: ["Transferred via DirectConnect, Fall 2026"],
  },
  { school: "Valencia College", degree: "A.A.", dates: "2024 – 2026", notes: [] },
];

export const experience: Experience[] = [
  {
    role: "Simulation & Software Intern",
    org: "UCF Institute for Simulation and Training (QUICKSTART Winterim)",
    dates: "Dec 2026 – Jan 2027",
    bullets: ["Contributing to a simulation and software proposal sponsored by DOE / Y-12"],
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
    links: { github: "https://github.com/Raul001R/LoadCalcLoggingAutomation" },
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

export const projects: Project[] = [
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
    bullets: [
      "Computer vision parking lot monitor using YOLOv8n and OpenCV",
      "Tracks occupancy across 20 parking spaces",
    ],
    tags: ["Python", "YOLOv8", "OpenCV"],
    links: { github: "https://github.com/Raul001R/ParkingSpaceDetector" },
  },
  {
    name: "Used Car Price Predictor",
    bullets: [
      "Random forest regressor on a Kaggle Craigslist used-car dataset",
      "Diagnosed a negative R² as a data problem (extreme outliers, placeholder listings)",
      "After cleaning: R² 0.67, MAE about $5,500",
    ],
    tags: ["Python", "scikit-learn", "pandas"],
    links: { github: "https://github.com/Raul001R/CarPricePredictionApp" },
  },
  {
    name: "PerfectProfessor Extension",
    bullets: [
      "Chrome extension (Manifest V3): highlight a professor's name to see their ratings",
      "Used by friends to plan spring 2027 registration",
    ],
    tags: ["JavaScript", "Chrome Extensions"],
    links: { github: "https://github.com/Raul001R/PerfectProffesorExtension" },
  },
];

export const achievements: Achievement[] = [
  { title: "ColorStack Member", date: "Dec 2026" },
  { title: "Knight Hacks Member", date: "2026" },
  { title: "Knight Hacks 2026 Hackathon Participant", date: "Oct 2026" },
  // Raul: add more here.
];
