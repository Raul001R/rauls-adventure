// ALL portfolio text lives here. The game and the classic page both read it.
// Values starting with "TODO" are hidden from visitors; `npm run check:content` lists them.

export type Links = Record<string, string>;

export type Education = { school: string; degree: string; dates: string; notes: string[] };
export type Experience = { role: string; org: string; dates: string; bullets: string[]; tags?: string[]; links?: Links };
export type Project = { name: string; context?: string; bullets: string[]; tags: string[]; links: Links };
export type Achievement = { title: string; date: string; details: string[] };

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

export const skills: { group: string; items: string }[] = [
  { group: "Languages", items: "Python, C++, C, C#, Java, JavaScript, TypeScript, SQL, MATLAB" },
  { group: "Computer vision & ML", items: "OpenCV, YOLOv8, MediaPipe, scikit-learn, pandas, NumPy" },
  { group: "Robotics & estimation", items: "Kalman filters, particle filters, Unity, Tello drone telemetry" },
  { group: "AI coding tools", items: "Claude Code, Codex CLI" },
  { group: "Tools", items: "Linux (Ubuntu), Git, GitHub, React, Streamlit, Vercel" },
];

export const education: Education[] = [
  {
    school: "University of Central Florida",
    degree: "B.S. Computer Science",
    dates: "Aug 2026 – Expected Dec 2028",
    notes: [
      "Transferred via DirectConnect, Fall 2026",
      "Simulation and software intern at UCF's Institute for Simulation and Training",
      "Member of Knight Hacks and ColorStack",
    ],
  },
  {
    school: "Valencia College",
    degree: "A.A. Computer Science",
    dates: "Aug 2024 – May 2026",
    notes: [
      "Computer Science I (in C)",
      "Object-Oriented Programming",
      "Discrete Structures",
      "Computer Logic and Organization",
      "Statistics",
      "Worked at the Osceola County Corrections Department while earning the degree",
    ],
  },
];

export const experience: Experience[] = [
  {
    role: "Simulation & Software Intern",
    org: "UCF Institute for Simulation and Training (QUICKSTART Winterim)",
    dates: "Nov 2026 – Present",
    // Raul asked to keep the DOE / Y-12 work light on detail.
    bullets: [
      "Building a digital twin of a Tello drone in Python and Unity, sponsored by DOE / Y-12",
      "Using a Kalman filter to keep the twin synced with the real drone when the signal drops",
      "Testing in simulation before trusting results on real hardware",
      "Selected as 1 of 20 interns from 120 applicants",
    ],
    tags: ["Python", "Unity", "Kalman filters", "Tello"],
  },
  {
    role: "Engineering Intern",
    org: "Ventrop (MEP engineering, NYC)",
    dates: "May 2026 – Aug 2026",
    bullets: [
      "Spotted a slow daily routine and built a Python tool for it, cutting HVAC load reporting from 1 hour to 5 minutes",
      "Worked out an undocumented TRACE 700 export format from its repeating patterns, then wrote a parser for it",
      "Moves 3 daily reports into Excel, formatted to paste straight into the team's template",
      "Got all 5 interns on the team using it within a week by asking for feedback and improving it",
      "Also did HVAC load calculations, Bluebeam Revu takeoffs, AutoCAD and Revit",
    ],
    tags: ["Python", "openpyxl", "Excel", "TRACE 700"],
    links: { github: "https://github.com/Raul001R/LoadCalcLoggingAutomation" },
  },
  {
    role: "Bonds and Dockets Specialist",
    org: "Osceola County Corrections Department",
    dates: "Mar 2024 – May 2026",
    bullets: [
      "Reviewed 10–20 financial and ID records a day with no errors, where a mistake could delay someone's release",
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
      "A ground control tool that helps air traffic controllers move planes safely around Newark airport (KEWR)",
      "Led the frontend and wrote the design spec (React + Vite, FastAPI backend)",
      "Interactive taxiway maps with A* route planning",
      "Spots signs of a tired controller from webcam video; moving face tracking into the browser with MediaPipe cut a 3-second delay to real time",
      "Spoken collision alerts with ElevenLabs",
    ],
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "MediaPipe", "FastAPI", "A*"],
    links: { github: "https://github.com/CaiusPelish/ATC-Software", demo: "https://atc-software.vercel.app" },
  },
  {
    name: "Parking Space Detector",
    context: "Independent project",
    bullets: [
      "Shows which of 20 parking spaces are open in video, using YOLOv8 and OpenCV",
      "Handles an angled camera by mapping each space as a four-point shape instead of a rectangle",
      "Draws open spaces in green and taken ones in red, updated on every frame",
      "Next up: a live camera feed and a text message when a space opens",
    ],
    tags: ["Python", "YOLOv8", "OpenCV", "NumPy"],
    links: { github: "https://github.com/Raul001R/ParkingSpaceDetector" },
  },
  {
    name: "Used Car Price Predictor",
    context: "Independent project",
    bullets: [
      "Web app that estimates a used car's price from its year, make, model and mileage",
      "The first model scored worse than guessing (R² of −107); traced it to bad listings like $1 cars",
      "After cleaning the data, the random forest is within about $5,500 on average (R² 0.67)",
      "Separate classes for loading, cleaning, training and scoring, so each step is easy to change",
    ],
    tags: ["Python", "scikit-learn", "pandas", "Streamlit"],
    links: {
      github: "https://github.com/Raul001R/CarPricePredictionApp",
      demo: "https://carpricepredictionapp-gha6cn7zqp5vqtavh7kvbk.streamlit.app/",
    },
  },
  {
    name: "PerfectProfessor Extension",
    context: "Independent project",
    bullets: [
      "Chrome extension (Manifest V3): highlight a professor's name on any page to see their ratings",
      "Shows star rating, difficulty and how many students would take them again",
      "Saves switching between tabs while registering for classes",
      "Used by friends to plan spring 2027 registration",
    ],
    tags: ["JavaScript", "Chrome Extensions", "GraphQL"],
    links: { github: "https://github.com/Raul001R/PerfectProffesorExtension" },
  },
  {
    name: "StudyGate",
    context: "Independent project",
    bullets: [
      "Windows desktop app built by directing an AI coding agent",
      "Wrote a detailed AGENTS.md spec and answered the agent's questions before it built anything",
      "Checked the agent's work with a \"grill me\" review step",
    ],
    tags: ["Python", "tkinter", "Claude Code"],
    links: {},
  },
];

export const achievements: Achievement[] = [
  {
    title: "Selected for QUICKSTART Winterim",
    date: "2026",
    details: [
      "1 of 20 chosen from 120 applicants",
      "Internship at UCF's Institute for Simulation and Training",
      "Ends with a pitch to Department of Energy sponsors in January 2027",
    ],
  },
  {
    title: "Knight Hacks 2026 Hackathon Participant",
    date: "Oct 2026",
    details: [
      "Built Hold Short, an air traffic ground control tool, in 36 hours",
      "Led the frontend on a team of 4",
    ],
  },
  {
    title: "Knight Hacks Member",
    date: "2026",
    details: ["UCF's student hackathon and software development club"],
  },
  {
    title: "ColorStack Member",
    date: "Dec 2026",
    details: ["Nonprofit community that supports Black and Latinx computer science students"],
  },
  // Raul: add more here.
];
