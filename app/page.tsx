"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { getApiUrl } from "@/app/lib/api";

const API_URL = getApiUrl();

type Project = {
  id: number;
  title: string;
  category: string;
  desc: string;
  tags: string[];
  flow: [name: string, detail: string][];
  links: [label: string, url: string][];
  featured?: boolean;
};

const PROJECTS: Project[] = [
  {
    id: 1,
    title: "Time-Travel Debugging Clinic",
    category: "AI workflows",
    desc: "A visual debugger for AI workflows, shown on a demo loan-screening graph. Every step is saved as a PostgreSQL checkpoint, so you can inspect past state, edit it, and replay from that point. Includes three bug postmortems with regression tests.",
    tags: ["AI", "Python", "FastAPI", "LangGraph", "PostgreSQL", "Gemini", "Docker"],
    flow: [["FastAPI", "Screening + replay API"], ["LangGraph", "Parallel checks + routing"], ["PostgreSQL", "Checkpoint history"]],
    links: [
      ["Live demo", "https://time-travel-debugging-clinic-production.up.railway.app/"],
      ["Source code", "https://github.com/soumyajana466/time-travel-debugging-clinic"],
    ],
    featured: true,
  },
  {
    id: 2,
    title: "AI Invoice Extractor",
    category: "AI document processing",
    desc: "Turns PDF and image invoices into structured data, including Indian GST details. Output is validated against a strict JSON Schema, and fields missing from the invoice are designed to return null instead of a guess. The backend has 66 automated tests.",
    tags: ["AI", "Python", "FastAPI", "Gemini", "React", "JSON Schema", "Docker"],
    flow: [["React", "Upload + review"], ["FastAPI", "Schema validation"], ["Gemini", "Document extraction"]],
    links: [
      ["Backend code", "https://github.com/soumyajana466/ai-invoice-extractor-backend"],
      ["Frontend code", "https://github.com/soumyajana466/ai-invoice-extractor-frontend"],
    ],
    featured: true,
  },
  {
    id: 3,
    title: "Expenses Tracker",
    category: "Full-stack",
    desc: "A group finance app for tracking contributions, expenses, and payments. Expense requests go through an approve or reject workflow, with member roles and an indexed PostgreSQL schema behind it.",
    tags: ["Ruby on Rails", "Ruby", "PostgreSQL", "SQL", "MVC"],
    flow: [["Browser", "Haml views"], ["Rails", "MVC + approvals"], ["PostgreSQL", "Indexed schema"]],
    links: [["Source code", "https://github.com/soumyajana466/expenses_tracker.git"]],
  },
  {
    id: 4,
    title: "Real Time Chat Application",
    category: "Full-stack",
    desc: "A messaging platform with live typing indicators and online status over Socket.io. Chat history, channels, and user relations are stored in PostgreSQL, with Firebase Storage for file sharing.",
    tags: ["React", "Node.js", "Socket.io", "PostgreSQL", "Firebase", "SQL"],
    flow: [["React", "Chat client"], ["Socket.io", "Live events"], ["PostgreSQL", "Chat history"]],
    links: [["Source code", "https://github.com/soumyajana466/real_time_chat_application"]],
  },
  {
    id: 5,
    title: "Job Finder Application",
    category: "Full-stack",
    desc: "A job board with filters for location, salary, and work experience. Signed-in users can post, edit, and delete their own listings through an Express REST API backed by MongoDB.",
    tags: ["React", "Node.js", "MongoDB", "Express", "REST API", "Firebase"],
    flow: [["React", "Job search"], ["Express", "REST API"], ["MongoDB", "Job listings"]],
    links: [["Source code", "https://github.com/soumyajana466/final-year-project-job-finder-using-react.git"]],
  },
];

// Shown as a JSON response in the hero card
const API_PROFILE = [
  ["role", '"Software Engineer"'],
  ["company", '"GEOGO TechSolutions"'],
  ["stack", '["Node.js", "Python", "Rails"]'],
  ["database", '"PostgreSQL"'],
  ["focus", '["Manufacturing", "AI"]'],
  ["openToWork", "true"],
];

// The theme lives on <body>, set before first paint by the script in layout.tsx
type Theme = "dark" | "light";
const subscribeTheme = (onChange: () => void) => {
  window.addEventListener("themechange", onChange);
  return () => window.removeEventListener("themechange", onChange);
};
const getTheme = (): Theme =>
  document.body.classList.contains("light") ? "light" : "dark";
const getServerTheme = (): Theme => "dark";

export default function HomePage() {
  const [navOpen, setNavOpen] = useState(false);
  const [status, setStatus] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [activeSection, setActiveSection] = useState("about");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  // Visitor UI States
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);
  const [projectSearch, setProjectSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("All");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Easter egg jokes list
  const devJokes = [
    "Why do programmers wear glasses? Because they can't C#! 🤓",
    "There are 10 types of people: those who understand binary, and those who don't. 🤖",
    "How many programmers does it take to change a light bulb? None, it's a hardware problem! 💡",
    "['hip', 'hip'] (hip hip array!) 🍕",
    "A SQL query walks into a bar, walks up to two tables and asks, 'Can I join you?' 📊",
    "Why did the database administrator leave his wife? She had too many foreign keys. 🔑",
    "An optimist says the glass is half full. A pessimist says it's half empty. A programmer says it's twice as large as it needs to be. 🥤"
  ];

  const [avatarSpin, setAvatarSpin] = useState(false);
  const [activeJoke, setActiveJoke] = useState<string | null>(null);

  // References to handle click timeouts consecutively without timer overlapping
  const spinTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const jokeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Typewriter effect states
  const words = ["Software Engineer", "Backend Developer", "Manufacturing Tech Builder", "AI Automation Developer"];
  const [wordIndex, setWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState(words[0]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(150);

  // Scroll timeline state
  const [scrollProgress, setScrollProgress] = useState(0);

  const currentYear = new Date().getFullYear();

  // Track scroll position for navbar effects
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Detect active section
      const sections = ["about", "skills", "experience", "projects", "contact"];
      const scrollPosition = window.scrollY + window.innerHeight / 2;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = document.getElementById(sections[i]);
        if (section) {
          const sectionTop = section.offsetTop;
          const sectionHeight = section.offsetHeight;

          if (
            scrollPosition >= sectionTop &&
            scrollPosition < sectionTop + sectionHeight
          ) {
            setActiveSection(sections[i]);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scroll hint: hide on scroll, show again once scrolling has stopped
  useEffect(() => {
    let idleTimer: NodeJS.Timeout;
    const handleScroll = () => {
      setShowScrollHint(false);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        const contact = document.getElementById("contact");
        const reachedContact =
          !!contact && contact.getBoundingClientRect().top < window.innerHeight * 0.8;
        setShowScrollHint(!reachedContact);
      }, 600);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Track visit analytics on page mount
  useEffect(() => {
    const logVisit = async () => {
      try {
        const api = API_URL;
        await fetch(`${api}/api/analytics/visit`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            path: window.location.pathname,
            referrer: document.referrer || "Direct",
          }),
        });
      } catch (err) {
        console.warn("Visit not recorded:", err);
      }
    };
    logVisit();
  }, []);

  // Fetch avatar url on page mount
  useEffect(() => {
    const fetchAvatar = async () => {
      try {
        const api = API_URL;
        const res = await fetch(`${api}/api/admin/avatar`);
        const data = await res.json();
        if (data && data.url) {
          setAvatarUrl(data.url);
        }
      } catch (err) {
        console.warn("Avatar not loaded:", err);
      }
    };
    fetchAvatar();
  }, []);

  // Typewriter loop
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: NodeJS.Timeout;
    const handleType = () => {
      const fullWord = words[wordIndex];
      if (!isDeleting) {
        setCurrentText(fullWord.substring(0, currentText.length + 1));
        setTypingSpeed(90);
        if (currentText === fullWord) {
          timer = setTimeout(() => setIsDeleting(true), 2200);
          return;
        }
      } else {
        setCurrentText(fullWord.substring(0, currentText.length - 1));
        setTypingSpeed(45);
        if (currentText === "") {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % words.length);
          setTypingSpeed(150);
          return;
        }
      }
      timer = setTimeout(handleType, typingSpeed);
    };

    timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [currentText, isDeleting, wordIndex]);

  // Scroll tracking for Experience Timeline
  useEffect(() => {
    const handleScroll = () => {
      const timelineEl = document.getElementById("experience-timeline-track");
      if (!timelineEl) return;

      const rect = timelineEl.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      const totalHeight = rect.height;
      const scrolledPast = Math.max(0, (windowHeight / 2) - rect.top);
      const percentage = Math.min(1, scrolledPast / totalHeight);
      setScrollProgress(percentage * 100);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.body.classList.toggle("light", next === "light");
    localStorage.setItem("theme", next);
    window.dispatchEvent(new Event("themechange"));
  };

  // Filtered projects calculation
  const filteredProjects = PROJECTS.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.desc.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(projectSearch.toLowerCase()));

    const matchesFilter =
      projectFilter === "All" ||
      p.tags.some((t) => {
        if (projectFilter === "AI") return t === "AI";
        if (projectFilter === "Ruby on Rails") return t.toLowerCase().includes("rails");
        return t.toLowerCase().includes(projectFilter.toLowerCase());
      });

    return matchesSearch && matchesFilter;
  });


  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty("--mouse-x", `${x}px`);
    card.style.setProperty("--mouse-y", `${y}px`);
  };

  const triggerAvatarEasterEgg = () => {
    // Clear any pending animations/timers so they can be clicked infinitely
    if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
    if (jokeTimeoutRef.current) clearTimeout(jokeTimeoutRef.current);

    setAvatarSpin(false);
    
    // Tiny timeout to reset animation frames
    setTimeout(() => {
      const randomJoke = devJokes[Math.floor(Math.random() * devJokes.length)];
      setActiveJoke(randomJoke);
      setAvatarSpin(true);

      spinTimeoutRef.current = setTimeout(() => {
        setAvatarSpin(false);
      }, 1000);

      jokeTimeoutRef.current = setTimeout(() => {
        setActiveJoke(null);
      }, 4500);
    }, 10);
  };

  const scrollToNextSection = () => {
    const next = Array.from(
      document.querySelectorAll<HTMLElement>("main section[id]")
    ).find((section) => section.offsetTop - 96 > window.scrollY + 10);
    if (next) {
      window.scrollTo({ top: next.offsetTop - 96, behavior: "smooth" });
    }
  };

  const handleNavLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    id: string
  ) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      // offsetTop ignores the reveal animation's transform; 96px clears the navbar
      window.scrollTo({ top: el.offsetTop - 96, behavior: "smooth" });
    }
    setNavOpen(false);
  };

  const createConfettiBurst = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;

    const colors = ["#38bdf8", "#818cf8", "#34d399", "#fb7185", "#fbbf24", "#a78bfa"];
    const icons = ["📄", "✨", "🎉", "🔥", "🚀", "❤️"];

    for (let i = 0; i < 35; i++) {
      const particle = document.createElement("span");
      
      if (Math.random() > 0.5) {
        particle.innerText = icons[Math.floor(Math.random() * icons.length)];
        particle.style.fontSize = `${Math.random() * 12 + 10}px`;
      } else {
        particle.style.width = `${Math.random() * 8 + 6}px`;
        particle.style.height = particle.style.width;
        particle.style.borderRadius = "50%";
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
      }

      particle.style.position = "fixed";
      particle.style.left = `${btnCenterX}px`;
      particle.style.top = `${btnCenterY}px`;
      particle.style.pointerEvents = "none";
      particle.style.zIndex = "9999";
      particle.style.transition = "transform 1s cubic-bezier(0.1, 0.8, 0.3, 1), opacity 1s ease-out";
      
      document.body.appendChild(particle);

      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 140 + 80;
      const targetX = Math.cos(angle) * distance;
      const targetY = Math.sin(angle) * distance;
      const rotation = Math.random() * 360 + 180;

      void particle.offsetWidth; // force reflow

      particle.style.transform = `translate(${targetX}px, ${targetY}px) rotate(${rotation}deg) scale(0.2)`;
      particle.style.opacity = "0";

      setTimeout(() => {
        particle.remove();
      }, 1000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Sending...");

    try {
      const api = API_URL;
      const response = await fetch(`${api}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("Message sent successfully! I'll get back to you soon.");
        setFormData({ name: "", email: "", message: "" });
      } else {
        setStatus(data.message || "Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setStatus("Failed to send message. Please try again later.");
    }

    setTimeout(() => {
      setStatus("");
    }, 5000);
  };

  const onChangeField =
    (field: "name" | "email" | "message") =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    };

  return (
    <div>
      {/* NAVBAR */}
      <header className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
        <div className="nav-inner">
          <div className="nav-left">
            <div className="nav-avatar" style={{ overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="SJ" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                "SJ"
              )}
            </div>
            <div className="nav-title">
              <span className="nav-title-main">Soumya Jana</span>
              <span className="nav-title-sub">Backend Engineer</span>
            </div>
          </div>
          <nav>
            <button
              className={`nav-menu-toggle ${
                navOpen ? "nav-menu-toggle-open" : ""
              }`}
              aria-label="Toggle navigation"
              onClick={() => setNavOpen((open) => !open)}
            >
              <span></span>
            </button>
            {navOpen && (
              <div className="nav-backdrop" onClick={() => setNavOpen(false)} />
            )}
            <div className={`nav-links ${navOpen ? "nav-links-open" : ""}`}>
              <a
                href="#about"
                className={`nav-link ${
                  activeSection === "about" ? "nav-link-active" : ""
                }`}
                onClick={(e) => handleNavLinkClick(e, "about")}
              >
                About
              </a>
              <a
                href="#skills"
                className={`nav-link ${
                  activeSection === "skills" ? "nav-link-active" : ""
                }`}
                onClick={(e) => handleNavLinkClick(e, "skills")}
              >
                Skills
              </a>
              <a
                href="#experience"
                className={`nav-link ${
                  activeSection === "experience" ? "nav-link-active" : ""
                }`}
                onClick={(e) => handleNavLinkClick(e, "experience")}
              >
                Experience
              </a>
              <a
                href="#projects"
                className={`nav-link ${
                  activeSection === "projects" ? "nav-link-active" : ""
                }`}
                onClick={(e) => handleNavLinkClick(e, "projects")}
              >
                Projects
              </a>
              <a
                href="#contact"
                className={`nav-link ${
                  activeSection === "contact" ? "nav-link-active" : ""
                }`}
                onClick={(e) => handleNavLinkClick(e, "contact")}
              >
                Contact
              </a>
              <a
                href="https://www.linkedin.com/in/soumya-jana-740096290"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-link"
              >
                LinkedIn
              </a>

              {/* Theme Toggle Switcher */}
              <button
                onClick={toggleTheme}
                className="theme-toggle-btn"
                aria-label="Toggle theme"
              >
                <span className="theme-toggle-label" style={{ display: navOpen ? "inline-block" : "none", fontSize: "13px", fontWeight: 500 }}>
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </span>
                {theme === "dark" ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                  </svg>
                )}
              </button>

              <a
                href="/Soumya_Jana_CV.pdf"
                className="nav-link-primary"
                download
                onClick={(e) => createConfettiBurst(e)}
              >
                Download CV
              </a>
            </div>
          </nav>
        </div>
      </header>

      {/* Ambient Backdrop Orbs */}
      <div className="ambient-orbs" aria-hidden="true">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      {/* Hides while scrolling, returns when the visitor stops */}
      <button
        type="button"
        className={`scroll-indicator ${showScrollHint ? "" : "scroll-indicator-hidden"}`}
        aria-label="Scroll to next section"
        onClick={scrollToNextSection}
      >
        <span className="scroll-indicator-mouse">
          <span className="scroll-indicator-wheel"></span>
        </span>
      </button>

      {/* PAGE CONTENT */}
      <div className="page">
        {/* HERO */}
        <main>
          <section className="hero">
            <div>
              <div className="pill">
                <span className="pill-dot"></span>
                <span>Open to interesting backend work</span>
              </div>
              <h1 className="hero-title">Soumya Jana</h1>
              <p className="hero-role">
                <span className="sr-only">Software Engineer, Backend</span>
                <span aria-hidden="true">
                  {currentText}
                  <span className="typewriter-cursor">|</span>
                </span>
              </p>
              <p className="hero-subtitle">
                I build scalable backend systems, REST APIs, and AI-powered
                automation for manufacturing and other real-world industries.
              </p>

              <div className="hero-ctas">
                <a
                  href="#projects"
                  className="btn btn-primary"
                  onClick={(e) => handleNavLinkClick(e, "projects")}
                >
                  View my projects
                </a>
                <a
                  href="#contact"
                  className="btn btn-ghost"
                  onClick={(e) => handleNavLinkClick(e, "contact")}
                >
                  Get in touch
                </a>
              </div>

              <p className="hero-meta">
                Currently Software Engineer at <strong>GEOGO TechSolutions</strong>
              </p>
            </div>

            <article className="card-profile">
              <header className="api-bar">
                <span className="api-method">GET</span>
                <span className="api-path">/api/soumya-jana</span>
                <span className="api-status">200 OK</span>
              </header>
              <div className="profile-main">
                <button
                  type="button"
                  className={`profile-photo ${avatarSpin ? "spin-roll" : ""}`}
                  onClick={triggerAvatarEasterEgg}
                  title="Click for a programmer joke!"
                  aria-label="Show a programmer joke"
                >
                  {avatarUrl ? <img src={avatarUrl} alt="" /> : "SJ"}
                </button>
                {activeJoke && (
                  <div className="joke-bubble" role="status">
                    <div className="joke-arrow"></div>
                    {activeJoke}
                  </div>
                )}
                <div className="profile-text">
                  <p className="profile-name">Soumya Jana</p>
                  <p>Software Engineer · Backend</p>
                </div>
              </div>
              <pre className="api-body">
                <code>
                  {"{\n"}
                  {API_PROFILE.map(([key, value], i) => (
                    <React.Fragment key={key}>
                      {"  "}
                      <span className="json-key">{`"${key}"`}</span>
                      {": "}
                      <span className="json-value">{value}</span>
                      {i < API_PROFILE.length - 1 ? ",\n" : "\n"}
                    </React.Fragment>
                  ))}
                  {"}"}
                </code>
              </pre>
              <footer className="profile-footer">
                <a
                  href="https://github.com/soumyajana466"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
                <a
                  href="https://www.linkedin.com/in/soumya-jana-740096290"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn ↗
                </a>
              </footer>
            </article>
          </section>

          {/* ABOUT */}
          <section id="about" className="reveal">
            <div className="section-header">
              <h2 className="section-title">About</h2>
              <p className="section-kicker">Who I am and how I work</p>
            </div>
            <div className="section-body">
              <div className="about-grid">
                <div>
                  <p className="about-text">
                    I’m a Software Engineer specializing in backend engineering,
                    manufacturing technology, and AI-driven solutions. I build
                    scalable backend systems, REST APIs, database architectures,
                    and automation using Node.js, Express.js, Python, FastAPI,
                    and Ruby on Rails.
                    <br />
                    <br />
                    My experience includes manufacturing-focused software:
                    preventive maintenance scheduling, machine management,
                    digital workflows, industrial reporting, and AI-powered
                    automation.
                  </p>
                  <p className="about-highlight">
                    I’m passionate about solving real-world engineering problems,
                    building reliable software, and exploring how AI can
                    transform industrial applications.
                  </p>
                </div>
                <aside className="about-meta">
                  <div className="about-meta-row">
                    <span className="about-meta-label">Focus</span>
                    <span>Backend engineering</span>
                  </div>
                  <div className="about-meta-row">
                    <span className="about-meta-label">Industry</span>
                    <span>Manufacturing technology</span>
                  </div>
                  <div className="about-meta-row">
                    <span className="about-meta-label">Backend</span>
                    <span>Node.js · Express · FastAPI · Rails</span>
                  </div>
                  <div className="about-meta-row">
                    <span className="about-meta-label">Languages</span>
                    <span>JavaScript · Python · Ruby · SQL</span>
                  </div>
                  <div className="about-meta-row">
                    <span className="about-meta-label">Learning</span>
                    <span>NestJS · Agentic AI · Forward Deployed Engineering</span>
                  </div>
                </aside>
              </div>
            </div>
          </section>

          {/* SKILLS */}
          <section id="skills" className="reveal">
            <div className="section-header">
              <h2 className="section-title">Skills</h2>
              <p className="section-kicker">
                Technologies I’m comfortable with
              </p>
            </div>
            <div className="section-body">
              <div className="skills-grid">
                <div className="skills-card skill-node">
                  <div className="skills-card-title">Backend &amp; runtime</div>
                  <div className="skills-tags">
                    <span className="skills-tag">Node.js</span>
                    <span className="skills-tag">Express</span>
                    <span className="skills-tag">FastAPI</span>
                    <span className="skills-tag">Ruby on Rails</span>
                    <span className="skills-tag">REST APIs</span>
                    <span className="skills-tag">Authentication</span>
                  </div>
                </div>
                <div className="skills-card skill-database">
                  <div className="skills-card-title">Databases</div>
                  <div className="skills-tags">
                    <span className="skills-tag">PostgreSQL</span>
                    <span className="skills-tag">SQL</span>
                    <span className="skills-tag">Relational schema design</span>
                    <span className="skills-tag">Queries &amp; Joins</span>
                    <span className="skills-tag">Migrations</span>
                  </div>
                </div>
                <div className="skills-card skill-languages">
                  <div className="skills-card-title">
                    Languages &amp; tooling
                  </div>
                  <div className="skills-tags">
                    <span className="skills-tag">JavaScript</span>
                    <span className="skills-tag">TypeScript (learning)</span>
                    <span className="skills-tag">Git &amp; GitHub</span>
                    <span className="skills-tag">Python</span>
                    <span className="skills-tag">Ruby</span>
                  </div>
                </div>
                <div className="skills-card skill-frontend">
                  <div className="skills-card-title">Frontend</div>
                  <div className="skills-tags">
                    <span className="skills-tag">React</span>
                    <span className="skills-tag">HTML</span>
                    <span className="skills-tag">CSS</span>
                    <span className="skills-tag">Haml</span>
                  </div>
                </div>
                <div className="skills-card skill-industry">
                  <div className="skills-card-title">Manufacturing &amp; AI</div>
                  <div className="skills-tags">
                    <span className="skills-tag">Preventive maintenance</span>
                    <span className="skills-tag">Machine management</span>
                    <span className="skills-tag">Digital workflows</span>
                    <span className="skills-tag">Industrial reporting</span>
                    <span className="skills-tag">AI automation</span>
                    <span className="skills-tag">LangGraph</span>
                  </div>
                </div>
                <div className="skills-card">
                  <div className="skills-card-title">Learning &amp; exploring</div>
                  <div className="skills-tags">
                    <span className="skills-tag">NestJS</span>
                    <span className="skills-tag">Agentic AI</span>
                    <span className="skills-tag">Forward Deployed Engineering</span>
                    <span className="skills-tag">SDK development</span>
                    <span className="skills-tag">Real-time audio</span>
                    <span className="skills-tag">Opus decoding</span>
                    <span className="skills-tag">Voice Activity Detection</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* EXPERIENCE */}
          <section id="experience" className="reveal">
            <div className="section-header">
              <h2 className="section-title">Experience</h2>
              <p className="section-kicker">
                Where I’ve been putting things into practice
              </p>
            </div>
            <div className="section-body">
              <div className="timeline">
                <article className="timeline-item">
                  <div className="timeline-axis" id="experience-timeline-track" aria-hidden="true">
                    <div className="timeline-axis-filled" style={{ height: `${scrollProgress}%` }}></div>
                  </div>
                  <div className="timeline-dot timeline-dot-current" aria-hidden="true"></div>
                  <div className="timeline-main">
                    <h3>Software Engineer · Backend</h3>
                    <h4>GEOGO TechSolutions</h4>
                    <p>Building backend modules and REST APIs for manufacturing and enterprise applications with Node.js and PostgreSQL.</p>
                    <ul>
                      <li>Develop manufacturing software for preventive maintenance scheduling, machine management, and digital workflows.</li>
                      <li>Build AI-powered automation for manufacturing workflows.</li>
                      <li>Optimize SQL queries and database indexes to improve API performance.</li>
                      <li>Implement authentication, role-based access control (RBAC), reusable middleware, and request validation.</li>
                      <li>Contribute to notification emails, data exports, and external API integrations.</li>
                      <li>Build industrial reporting features, including Excel exports and PDF reports.</li>
                      <li>Debug backend issues and improve API consistency with the team.</li>
                    </ul>
                  </div>
                  <div className="timeline-date timeline-date-current">
                    <span>Jun 2025 – Present</span>
                  </div>
                </article>

                <article className="timeline-item">
                  <div className="timeline-dot" aria-hidden="true"></div>
                  <div className="timeline-main">
                    <h3>Backend Intern</h3>
                    <h4>GEOGO TechSolutions</h4>
                    <p>Supported backend API development and PostgreSQL integration.</p>
                    <ul>
                      <li>Improved validation and error handling, and helped troubleshoot backend defects.</li>
                      <li>Contributed to API standardization and backend stability improvements.</li>
                    </ul>
                  </div>
                  <div className="timeline-date">
                    <span>Jan 2025 – May 2025</span>
                  </div>
                </article>
              </div>
            </div>
          </section>

          {/* PROJECTS */}
          <section id="projects" className="reveal">
            <div className="section-header">
              <h2 className="section-title">Projects</h2>
              <p className="section-kicker">
                Concrete examples of what I build
              </p>
            </div>
            <div className="section-body">
              {/* Project Search and Filters */}
              <div className="projects-controls">
                <div className="project-filters">
                  {["All", "AI", "Python", "React", "Node.js", "Ruby on Rails", "SQL"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setProjectFilter(filter)}
                      aria-pressed={projectFilter === filter}
                      className={`filter-btn ${
                        projectFilter === filter ? "filter-btn-active" : ""
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
                <div className="project-search-box">
                    <input
                    type="text"
                    placeholder="Search projects"
                    aria-label="Search projects"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                  />
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--muted)", fontSize: "14px" }}>
                  No projects match your search or filter criteria.
                </div>
              ) : (
                <div className="projects-grid">
                  {filteredProjects.map((project) => (
                    <article key={project.id} className={`project-card ${project.featured ? "project-card-featured" : ""}`} onMouseMove={handleMouseMove}>
                      <div
                        className="project-flow"
                        role="img"
                        aria-label={`Architecture: ${project.flow.map(([name]) => name).join(" to ")}`}
                      >
                        {project.flow.map(([name, detail], i) => (
                          <React.Fragment key={name}>
                            {i > 0 && <span className="flow-link"></span>}
                            <span className="flow-node">
                              <strong>{name}</strong>
                              <small>{detail}</small>
                            </span>
                          </React.Fragment>
                        ))}
                      </div>
                      <span className="project-pill">{project.category}</span>
                      <h3 className="project-title">{project.title}</h3>
                      <p className="project-desc">{project.desc}</p>
                      <div className="project-meta">
                        <div className="project-tags">
                          {project.tags.map((tag) => (
                            <span key={tag} className="project-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="project-links">
                        {project.links.map(([label, url]) => (
                          <a
                            key={url}
                            href={url}
                            className="project-link"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${label}: ${project.title}`}
                          >
                            {label} <span aria-hidden="true">↗</span>
                          </a>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* EDUCATION */}
          <section id="education" className="reveal">
            <div className="section-header">
              <h2 className="section-title">Education</h2>
              <p className="section-kicker">My academic background</p>
            </div>
            <article className="timeline-item">
              <div className="timeline-main">
                <h3>Bachelor of Computer Applications (BCA)</h3>
                <h4>University of Burdwan</h4>
                <p>Percentage: 68.8%</p>
              </div>
              <div className="timeline-date">
                <span>2021 – 2024</span>
              </div>
            </article>
          </section>

          {/* CONTACT */}
          <section id="contact" className="reveal">
            <div className="section-header">
              <h2 className="section-title">Contact</h2>
              <p className="section-kicker">Fastest ways to reach me</p>
            </div>
            <div className="section-body">
              <div className="contact-layout">
                <div className="contact-details">
                  <p>
                    Interested in working together or just want to say hi?
                    <br />
                    Reach out using any of the channels below or send a message
                    through the form.
                  </p>
                  <div className="contact-items">
                    <div className="contact-item">
                      <div>
                        <div className="contact-label">Email</div>
                        <a href="mailto:soumyajana466@gmail.com">
                          soumyajana466@gmail.com
                        </a>
                      </div>
                    </div>
                    <div className="contact-item">
                      <div>
                        <div className="contact-label">LinkedIn</div>
                        <a
                          href="https://www.linkedin.com/in/soumya-jana-740096290"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          linkedin.com/in/soumya-jana-740096290
                        </a>
                      </div>
                    </div>
                    <div className="contact-item">
                      <div>
                        <div className="contact-label">GitHub</div>
                        <a
                          href="https://github.com/soumyajana466"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          github.com/soumyajana466
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <form className="contact-form" onSubmit={handleSubmit}>
                  <div className="field">
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      name="name"
                      placeholder="Your name"
                      required
                      value={formData.name}
                      onChange={onChangeField("name")}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      required
                      value={formData.email}
                      onChange={onChangeField("email")}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="message">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      placeholder="Tell me a bit about what you have in mind…"
                      required
                      value={formData.message}
                      onChange={onChangeField("message")}
                    />
                  </div>
                  <p className="contact-note">
                    Your message will be sent securely and I’ll respond as soon
                    as possible.
                  </p>
                  <div className="submit-row">
                    <button type="submit" className="btn btn-primary">
                      Send message
                    </button>
                    <span className="submit-status" role="status">{status}</span>
                  </div>
                </form>
              </div>
            </div>
          </section>
        </main>

        {/* FOOTER */}
        <footer>
          <span>© {currentYear} Soumya Jana. All rights reserved.</span>
        </footer>
      </div>
    </div>
  );
}
