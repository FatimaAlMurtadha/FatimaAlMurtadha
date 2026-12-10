import type { Messages } from "../types";

export const en: Messages = {
  meta: {
    title: "Fatima Al‑Murtadha | AI Software Developer",
  },
  header: {
    skipToContent: "Skip to main content",
    brandName: "FATIMA",
    mainNavigation: "Main navigation",
    languageSwitcher: "Language",
    darkTheme: "Dark theme",
    qamariyaDesign: "Qamariya design",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuTitle: "Menu",
    menuFooterText: "Let's create something amazing together",
  },
  nav: {
    hero: "Home",
    about: "About",
    skills: "Skills",
    projects: "Projects",
    career: "Career",
    documents: "Certificates",
    contact: "Contact",
  },
  common: {
    opensInNewTab: "(opens in a new tab)",
  },
  socialLinks: {
    email: "Email",
    linkedin: "LinkedIn",
    github: "GitHub",
  },
  hero: {
    name: "Fatima Al‑Murtadha",
    role: "AI‑Focused Full‑Stack Developer",
    subtitle: "Bridging Law, Education, AI and Technology",
    tagline: "Dedicated, creative, and driven by growth.",
    quote:
      "“I bring a unique blend of analytical thinking, pedagogical clarity, and technical precision. My journey from law and education to software development has shaped a developer who understands systems—both human and technical—and thrives in collaborative environments where structure, curiosity, and shared problem‑solving drive the work forward.”",
    callToAction: "View My Portfolio",
    portraitAlt: "Portrait of Fatima Al‑Murtadha",
    portraitCaption: "AI, Law, Software & Education in one journey",
  },
  about: {
    title: "About Me",
    paragraphs: [
      "I am an analytical and structured aspiring full‑stack developer specializing in AI. I have a strong foundation in backend development, databases, and system architecture, and I am expanding my skills in frontend development (JavaScript, React).",
      "I learn quickly, adapt easily, and thrive in collaborative environments where quality, communication, and continuous improvement are central.",
    ],
    noteTitle: "Personal Note",
    noteText:
      "“My journey across countries, disciplines, and roles has taught me resilience, adaptability, and the power of continuous learning.”",
  },
  skills: {
    title: "Skills Matrix",
    groups: {
      backend: {
        title: "Programming & Backend",
        items: [
          "C#, ASP.NET, Java, Python",
          "API design: .NET Minimal API, REST APIs, SignalR, SSE",
          "System architecture",
          "Object‑oriented programming",
        ],
      },
      databases: {
        title: "Databases & SQL",
        items: ["SQL Server", "ER modeling", "Normalization", "SQL queries", "Data modeling"],
      },
      frontend: {
        title: "Frontend",
        items: ["React", "TypeScript, JavaScript", "HTML, CSS, SCSS", "UI/UX awareness"],
      },
      testing: {
        title: "Testing & Quality",
        items: ["xUnit, TDD", "Postman/Newman", "Playwright E2E, BDD", "Integration Testing"],
      },
      tools: {
        title: "DevOps & Tools",
        items: [
          "VS Code",
          "Rider",
          "Postman",
          "NetBeans",
          "PyCharm",
          "Git & GitHub",
          "GitHub Actions & CI/CD & Docker",
        ],
      },
      agile: {
        title: "Agile Work",
        items: ["SCRUM", "Kanban", "Documentation"],
      },
    },
  },
  projects: {
    title: "Projects",
    contributionsHeading: "Key Contributions",
    technologiesHeading: "Technical Focus",
    repositoryLink: "GitHub",
    items: {
      "ecommerce-purchase-prediction": {
        title: "Customer Purchase Prediction — E-commerce ML System",
        summary:
          "An end-to-end machine learning system that analyzes e-commerce user-session events, such as product clicks, cart activity, and orders, to estimate purchase intent. The project combines data preparation, exploratory data analysis, feature engineering, model training and evaluation, and integration of the trained model into an API-connected Streamlit interface.",
        contributions: [
          "Data Preparation & Feature Engineering: Analyzed the OTTO Recommender Systems Dataset and created a manageable subset. Performed exploratory data analysis and transformed raw event data into session-level features suitable for machine learning.",
          "Model Development & Evaluation: Investigated data leakage risks, improved the separation of target information and data transformations, and compared candidate models. Selected a model based on validation results and analyzed feature importance, confusion matrices, and individual predictions.",
          "ML Pipeline Architecture: Refactored a large training script into modular components for configuration, data processing, model training, evaluation, and model artifact management, improving readability, testability, and maintainability.",
          "Experiment Tracking: Improved model logging to capture trained models, hyperparameters, evaluation metrics, and timestamps, making experiments more traceable and model comparisons more systematic.",
          "Frontend & Backend Integration: Restructured the Streamlit frontend into dedicated modules and connected it to the actual backend API. Replaced hardcoded model information with real predictions and metadata from the running system.",
          "Testing & Quality Assurance: Developed configuration, model-flow, and API integration tests to verify model loading, prediction behavior, output formatting, and communication between system components. Integrated testing into the CI/CD workflow.",
          "Prediction Explanations: Implemented an explanation layer that presents risk levels, summaries, and observable session signals alongside predictions. Designed the output to help users interpret model results without presenting correlations as proven causes of customer behavior.",
          "Docker & CI/CD: Worked on Docker-based deployment and GitHub Actions to support consistent development environments, reproducible execution, automated testing, and more reliable integration.",
        ],
      },
      filmvisarna: {
        title: "Filmvisarna AB — Real-Time Cinema Booking System",
        summary:
          "A fullstack cinema booking application built with React, TypeScript, C#, .NET Minimal API and SQL Server. The system supports realtime seat synchronization, dynamic seat rendering, booking and cancellation flows, email confirmation handling and admin functionality.",
        contributions: [
          "Implemented realtime seat synchronization using Server-Sent Events (SSE)",
          "Designed dynamic seat rendering based on database-driven hall layouts",
          "Improved API structure, validation and frontend/backend synchronization",
          "Worked with SQL normalization, JOIN optimization and database views",
          "Developed booking and cancellation workflows with email confirmation logic",
          "Reduced unnecessary fetch calls and improved data flow consistency",
          "Built GDPR-oriented cookie management system",
          "Participated actively in architecture discussions and sprint planning",
        ],
      },
      wordmaster: {
        title: "WordMaster — Multiplayer Real-Time Word Game",
        summary:
          "A multiplayer word game developed with React, TypeScript, ASP.NET and SignalR, with strong focus on testability, realtime synchronization, CI/CD and scalable frontend architecture.",
        contributions: [
          "Refactored a large frontend component into modular hooks and service layers",
          "Built reusable game orchestration logic using custom React hooks",
          "Structured realtime communication with SignalR providers",
          "Developed unit, integration, API and E2E testing strategies",
          "Implemented BDD workflows using Playwright-BDD",
          "Built CI/CD pipelines using GitHub Actions",
          "Improved deployment stability and automated testing workflows",
          "Solved complex multiplayer synchronization and state-management issues",
        ],
      },
      "trading-platform": {
        title: "Trading Platform (C#)",
        summary: "A trading platform with persistent data storage and structured system logic.",
      },
      "travel-agency": {
        title: "Travel Agency – Group Project (C#)",
        summary: "A booking system where users can create and combine custom travel packages.",
      },
      "patient-journal-db": {
        title: "Patient Journal DB (SQL)",
        summary: "A healthcare journal system with role‑based access for doctors and nurses.",
      },
      "healthcare-system": {
        title: "Healthcare System – Group Project (C#)",
        summary:
          "A healthcare management system focused on data modeling and information handling.",
      },
    },
  },
  career: {
    title: "Career Journey",
    entries: {
      "studentlitteratur-intern": {
        period: "2026",
        role: "Software Development Intern (LIA)",
        description:
          "LIA internship at Studentlitteratur AB in Lund, contributing to the company's web applications across frontend and backend.",
        highlights: [
          "Developed and improved existing web applications with React, TypeScript and CSS.",
          "Worked on the Go backend, making changes to APIs and data flows.",
          "Worked with accessibility, regression testing and user experience.",
          "Collaborated in a Scrum team using Git, Docker and code reviews.",
          "Initiated a technical pre-study for a standalone Design Playground for the company's design system.",
        ],
      },
      "nbi-student": {
        period: "2025 – Present",
        role: "Software Developer Student (AI Specialization)",
        description:
          "Studying programming, databases, agile development, and AI with Python at NBI Handelsakademin, Malmö. Includes two LIA internships.",
      },
      "sanaa-lecturer": {
        period: "2020 – 2022",
        role: "Lecturer in Law",
        description:
          "Delivered lectures, developed structured teaching materials, and created an engaging learning environment at Sana’a University, Yemen.",
      },
      "cambridge-teacher": {
        period: "2016 – 2018",
        role: "Teacher",
        description:
          "Taught and supported students at Cambridge International School, adapting lessons to diverse learning needs.",
      },
      "volunteer-teacher": {
        period: "2012 – 2013",
        role: "Volunteer Teacher",
        description: "Provided educational support at Khoolah Bent Alazwar School, Amran.",
      },
    },
  },
  documents: {
    title: "Certificates & Documents",
    cardTitles: {
      cv: "CV",
      recommendations: "Recommendations",
      sweden: "Sweden Documents",
      yemen: "Yemen Documents",
    },
    groupTitles: {
      "sweden-recognition": "Recognition Statement",
      "sweden-languages": "Languages",
      "sweden-request": "More Courses in Sweden",
      "yemen-experience": "Experiences",
      "yemen-languages": "Languages",
      "yemen-request": "More / University / School",
    },
    fileLabels: {
      "cv-english": "English",
      "cv-swedish": "Swedish",
      "recommendation-english": "English",
      "recommendation-arabic": "Arabic",
      "recognition-university": "University",
      "recognition-high-school": "High School",
      "swedish-sva3": "Swedish as a second language SVA3",
      "english-6": "English 6",
      "cambridge-english": "English",
      "cambridge-arabic": "Arabic",
      "arabic-academic": "Arabic as a mother language “Academic”",
    },
    requestButton: "Request Private Documents",
    requestEmailSubject: "Requesting Documents",
  },
  contact: {
    title: "Contact & Languages",
    contactTitle: "Contact",
    addressLabel: "Address:",
    address: "Malmö, Sweden",
    emailLabel: "Email:",
    languagesTitle: "Languages",
    languages: ["Arabic — Native", "English — Fluent", "Swedish — Advanced"],
    connectTitle: "Connect",
  },
  footer: {
    copyrightName: "Fatima Al-Murtadha",
  },
  assistant: {
    launcherLabel: "Ask the AI assistant",
    title: "AI assistant",
    subtitle: "Questions about Fatima's skills, projects and experience",
    welcome:
      "Hi! I'm an AI assistant. Ask me anything about Fatima's background, skills or projects — or ask me to help you write her an email.",
    suggestions: [
      "What are Fatima's strongest skills?",
      "Which projects show her AI and machine learning work?",
      "I'd like to contact Fatima about a job opportunity.",
    ],
    inputLabel: "Your question",
    inputPlaceholder: "Ask a question…",
    inputHint: "Press Enter to send, Shift+Enter for a new line.",
    send: "Send",
    expand: "Larger chat window",
    close: "Close the assistant",
    newConversation: "Start a new conversation",
    jumpToLatest: "Jump to the latest message",
    typing: "The assistant is writing…",
    visitorLabel: "You:",
    assistantLabel: "Assistant:",
    truncated: "The answer was cut short — ask me to continue.",
    disclaimer: "AI answers can contain mistakes. Please confirm important details with Fatima.",
    retry: "Try again",
    errors: {
      invalid_request: "That message couldn't be sent. Please shorten it and try again.",
      forbidden_origin: "The assistant isn't available on this website.",
      rate_limited: "Lots of questions right now. Please wait a minute and try again.",
      not_configured: "The assistant isn't available yet. You can email Fatima instead.",
      unavailable: "The assistant is temporarily unavailable. Please try again shortly.",
      refused: "I can't help with that. Try asking about Fatima's work instead.",
      internal: "Something went wrong. Please try again.",
      network: "Couldn't reach the assistant. Check your connection and try again.",
    },
    emailDraft: {
      title: "Email draft",
      intro: "Here's a draft you can review.",
      to: "To",
      subject: "Subject",
      message: "Message",
      openEmailApp: "Open in my email app",
      note: "Nothing is sent until you send it from your own email app.",
    },
  },
};
