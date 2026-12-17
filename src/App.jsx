import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import { TypeAnimation } from "react-type-animation";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import { motion, AnimatePresence, useMotionValue, useSpring, useInView } from "framer-motion";
import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID = "service_yzqo6fb";
const EMAILJS_TEMPLATE_ID = "template_e0b4g1r";
const EMAILJS_PUBLIC_KEY = "Htw_v46FX3sac9au4";

const NAV_ITEMS = ["About", "Experience", "Skills", "Projects", "Contact"];
const PROJECT_FILTERS = ["All", "Full-Stack", "Next.js", "AI & UI"];
const MARQUEE_TECH = [
  "React.js", "Next.js", "Node.js", "Express.js", "MongoDB", "Redux Toolkit",
  "Tailwind CSS", "Three.js", "Socket.IO", "REST APIs", "JWT Auth", "C++", "Vercel"
];

/* ── THEME ─────────────────────────────────────────────── */
const T = {
  bg: "#07090f", surface: "#0c101b", card: "#111624",
  border: "#1e293b", beige: "#cbd5e1", beigeLight: "#f1f5f9",
  beigeDim: "#94a3b8", cyan: "#00e5ff", purple: "#a78bfa",
  accent: "#f5b041", text: "#f1f5f9", muted: "#64748b",
};

/* ── RESPONSIVE HOOK ─────────────────────────────────────── */
function useBreakpoint() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const fn = () => setW(window.innerWidth);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return { isMobile: w < 768, isTablet: w >= 768 && w < 1024, isDesktop: w >= 1024, w };
}

/* ── 3D ARC REACTOR + HELIX ───────────────────────────────── */
function HelixOrb() {
  const groupRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const ring3Ref = useRef();
  const cageRef = useRef();
  const t = useRef(0);
  useFrame((state, delta) => {
    t.current += delta * 0.45;
    if (groupRef.current) {
      const targetY = t.current * 0.32 + state.pointer.x * 0.5;
      const targetX = -state.pointer.y * 0.35;
      groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.06;
      groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.06;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += delta * 0.45;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= delta * 0.32;
    if (ring3Ref.current) ring3Ref.current.rotation.x += delta * 0.28;
    if (cageRef.current) {
      cageRef.current.rotation.y -= delta * 0.4;
      cageRef.current.rotation.z += delta * 0.2;
    }
  });
  const rings = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const y = (i / 18) * 3.8 - 1.9;
    const r = 1.05 + Math.sin(i * 0.7) * 0.18;
    return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, col: ["#00e5ff", "#a78bfa", "#f5b041", "#e2e8f0"][i % 4], i };
  });
  const innerRings = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + Math.PI;
    const y = (i / 18) * 3.8 - 1.9;
    const r = 1.05 + Math.sin(i * 0.7 + 2) * 0.18;
    return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, i };
  });
  return (
    <group ref={groupRef}>
      {/* Arc Reactor Plasma Core */}
      <Sphere args={[0.38, 32, 32]}>
        <MeshDistortMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={2.1} distort={0.42} speed={2.5} roughness={0} metalness={0.2} />
      </Sphere>
      {/* Wireframe Reactor Containment Cage */}
      <mesh ref={cageRef}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color="#f5b041" emissive="#f5b041" emissiveIntensity={1.4} wireframe transparent opacity={0.65} />
      </mesh>
      {/* Counter-rotating Stark Energy Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[1.55, 0.018, 16, 100]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={2} transparent opacity={0.8} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 3, -0.4, 0]}>
        <torusGeometry args={[1.88, 0.014, 16, 100]} />
        <meshStandardMaterial color="#f5b041" emissive="#f5b041" emissiveIntensity={1.7} transparent opacity={0.7} />
      </mesh>
      <mesh ref={ring3Ref} rotation={[Math.PI / 2, 0.6, 0]}>
        <torusGeometry args={[2.18, 0.01, 16, 100]} />
        <meshStandardMaterial color="#a78bfa" emissive="#a78bfa" emissiveIntensity={1.5} transparent opacity={0.55} />
      </mesh>
      {rings.map(({ x, y, z, col, i }) => (
        <mesh key={"a" + i} position={[x, y, z]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.6} roughness={0} />
        </mesh>
      ))}
      {innerRings.map(({ x, y, z, i }) => (
        <mesh key={"b" + i} position={[x, y, z]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color="#cbd5e1" emissive="#00e5ff" emissiveIntensity={1.6} roughness={0} />
        </mesh>
      ))}
      {rings.filter((_, i) => i % 3 === 0).map(({ x, y, z, i }) => {
        const opp = innerRings[i]; if (!opp) return null;
        return (
          <mesh key={"c" + i} position={[(x + opp.x) / 2, (y + opp.y) / 2, (z + opp.z) / 2]}>
            <boxGeometry args={[Math.abs(x - opp.x) + 0.02, 0.028, 0.028]} />
            <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.4} />
          </mesh>
        );
      })}
      {[0, 60, 120, 180, 240, 300].map((deg, i) => {
        const rad = deg * Math.PI / 180;
        return (
          <Float key={i} speed={1.6 + i * 0.2} floatIntensity={0.65}>
            <mesh position={[Math.cos(rad) * 2.15, Math.sin(rad * 0.5) * 0.8, Math.sin(rad) * 2.15]}>
              <octahedronGeometry args={[0.13, 0]} />
              <meshStandardMaterial color={i % 2 === 0 ? "#00e5ff" : "#f5b041"} emissive={i % 2 === 0 ? "#00e5ff" : "#f5b041"} emissiveIntensity={1.8} wireframe={i % 3 === 0} />
            </mesh>
          </Float>
        );
      })}
    </group>
  );
}

function createParticlePositions(count) {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < arr.length; i++) {
    const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    arr[i] = ((s - Math.floor(s)) - 0.5) * 12;
  }
  return arr;
}

function ParticlesField({ count = 60 }) {
  const ref = useRef();
  const positions = useMemo(() => createParticlePositions(count), [count]);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.04;
      ref.current.rotation.x = state.clock.elapsedTime * 0.02;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#d4c5a9" transparent opacity={0.5} />
    </points>
  );
}

/* ── DATA ─────────────────────────────────────────────────── */
const skillGroups = [
  { icon: "⬡", label: "Frontend", color: T.cyan, skills: ["React.js", "Tailwind CSS", "Redux Toolkit", "Responsive Design"], desc: "Reusable, performant UIs with modern tooling" },
  { icon: "◈", label: "Backend", color: T.purple, skills: ["Node.js", "Express.js", "REST APIs", "JWT Authentication"], desc: "Scalable server-side logic & auth systems" },
  { icon: "◎", label: "Languages", color: T.accent, skills: ["JavaScript", "C++", "HTML5", "CSS3"], desc: "Core programming & web fundamentals" },
  { icon: "◆", label: "DB & Tools", color: T.beige, skills: ["MongoDB", "Git / GitHub", "Postman", "Vercel"], desc: "Database design, API testing & deployment" },
];

const experiences = [
  {
    role: "MERN Stack Developer Intern",
    company: "Cozmotec",
    mode: "On-site",
    period: "September 2026 – Present",
    color: T.cyan,
    points: [
      "Developed and maintained full-stack web applications using MongoDB, Express.js, React.js, and Node.js.",
      "Built and integrated REST APIs, implemented backend business logic, and connected frontend components with database services.",
      "Worked on authentication, CRUD operations, API integration, and debugging to improve application functionality and reliability.",
    ],
  },
  {
    role: "MERN Stack Developer Intern",
    company: "DB Vertex",
    period: "February 2026 – August 2026",
    color: T.purple,
    points: [
      "Developed responsive and scalable web applications using React.js, JavaScript, HTML, and CSS.",
      "Worked with REST APIs, authentication systems, and backend-integrated web applications.",
      "Collaborated with the development team using Git, GitHub, and agile development practices.",
    ],
  },
  {
    role: "Frontend Developer Intern",
    company: "Value Vertex",
    mode: "Remote",
    period: "June 2025 – August 2025",
    color: T.accent,
    points: [
      "Developed responsive user interfaces using React.js, HTML, CSS, and JavaScript.",
      "Built Login and Signup forms with frontend validation and error handling.",
      "Integrated frontend applications with REST APIs for dynamic data rendering.",
      "Collaborated with the development team using Git and GitHub.",
    ],
  },
];

const education = [
  {
    school: "Gyan Ganga College of Technology",
    degree: "B.Tech in Computer Science and Engineering",
    location: "Jabalpur, Madhya Pradesh",
    period: "Aug 2021 – May 2025",
    color: T.cyan,
  },
  {
    school: "Govt Senior Secondary School Kushner",
    degree: "Higher Secondary (PCM) – 80%",
    location: "Jabalpur, Madhya Pradesh",
    period: "2020 – 2021",
    color: T.accent,
  },
];

const certifications = [
  { name: "IT Essentials: PC Hardware and Software", issuer: "Cisco Networking Academy", color: T.cyan },
  { name: "Networking Essentials", issuer: "Cisco Networking Academy", color: T.purple },
];

const projects = [
  {
    title: "OS Clinic Management System",
    tag: "Full-Stack · 2026",
    stack: ["React.js", "Redux Toolkit", "Tailwind CSS", "Node.js", "MongoDB", "Socket.IO"],
    desc: "Clinic management platform with Admin/User panels, appointment booking, patient & doctor management, role-based authorization, Socket.IO real-time chat, Cloudinary uploads, and Razorpay payments.",
    link: "https://pearlines-frontend-admin-tdhr.onrender.com",
    color: T.cyan
  },
  {
    title: "DevConnect",
    tag: "Developer Platform · 2026",
    stack: ["React.js", "Next.js", "Node.js", "Express.js", "MongoDB"],
    desc: "Developer platform for personalized profiles and professional/social links with dynamic Next.js routing, protected routes, Axios integration, and performance optimization using React.memo, useMemo, and useCallback.",
    link: "https://dev-connect-wheat.vercel.app/",
    color: T.purple
  },
  {
    title: "Car Rental System",
    tag: "Full-Stack · 2025",
    stack: ["MongoDB", "Express.js", "React.js", "Node.js", "JWT"],
    desc: "Full-stack rental platform with booking management, REST APIs, JWT authentication, CRUD operations, dynamic search, Mongoose schemas, and ImageKit.io image optimization.",
    color: T.accent
  },
  {
    title: "Restaurant Web App",
    tag: "Full-Stack",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    desc: "A full-stack restaurant web application featuring menu browsing, smooth ordering flows, and a responsive dining interface.",
    link: "https://restaurant-frontend-5zdk.onrender.com/",
    color: T.cyan
  },
  {
    title: "Company Testimonials",
    tag: "Full-Stack",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    desc: "A testimonial management platform for showcasing verified client feedback and company reviews with a clean, responsive layout.",
    link: "https://company-testimonial.onrender.com/",
    color: T.purple
  },
  {
    title: "Service Booking App",
    tag: "Full-Stack",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    desc: "A complete service booking platform where users can browse services, book appointments, and manage bookings.",
    link: "https://service-app-new.vercel.app/",
    color: T.accent
  },
  {
    title: "Todo App (Next.js)",
    tag: "Next.js",
    stack: ["Next.js", "React", "API Routes"],
    desc: "A modern Todo application built using Next.js with API routes, dynamic rendering, and efficient state management.",
    link: "https://todo-using-next-js.vercel.app/",
    color: T.cyan
  },
  {
    title: "AI Trip Planner",
    tag: "AI-Powered",
    stack: ["React", "OpenAI API", "Node.js"],
    desc: "Intelligent travel itinerary generator with geo-aware recommendations and dynamic routing.",
    color: T.purple
  },
  {
    title: "Spotify Clone",
    tag: "UI/UX",
    stack: ["React", "Context API", "CSS3"],
    desc: "Feature-complete music player UI with queue management, animated playback controls and search.",
    color: T.accent
  },
];

/* ── TILT CARD (with cursor spotlight) ─────────────────────── */
function TiltCard({ children, style = {}, className = "" }) {
  const ref = useRef();
  const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

  const onMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
    if (isTouch) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `translateY(-6px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) scale(1.015)`;
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "translateY(0) rotateX(0) rotateY(0) scale(1)";
  };
  return (
    <div
      ref={ref}
      className={"card-3d " + className}
      style={{ transition: "transform .2s ease, box-shadow .35s ease", ...style }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </div>
  );
}

/* ── CONTACT FORM ────────────────────────────────────────── */
function ContactForm({ isMobile }) {
  const [fields, setFields] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFields(prev => ({ ...prev, [name]: value }));
    if (status === "error" || status === "success") setStatus("idle");
  };

  const validate = () => {
    if (!fields.name.trim()) return "Please enter your name.";
    if (!fields.email.trim()) return "Please enter your email.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return "Please enter a valid email.";
    if (!fields.message.trim()) return "Please enter a message.";
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) { setErrorMsg(err); setStatus("error"); return; }
    setStatus("sending");
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: fields.name.trim(),
          from_email: fields.email.trim(),
          message: fields.message.trim(),
          to_email: "kewataditya31@gmail.com",
        },
        EMAILJS_PUBLIC_KEY
      );
      setStatus("success");
      setFields({ name: "", email: "", message: "" });
    } catch {
      setErrorMsg("Unable to send message right now. Please try again or email directly.");
      setStatus("error");
    }
  };

  const btnLabel = status === "sending" ? "Sending…" : status === "success" ? "✓ Sent!" : "Send Message ↗";
  const btnBg = status === "success"
    ? "linear-gradient(135deg,#4ade80,#22c55e)"
    : `linear-gradient(135deg,${T.accent},${T.cyan}88)`;

  return (
    <div className="card-3d contact-card" style={{ padding: isMobile ? 22 : 28 }}>
      <div className="corner-deco corner-tl" />
      <div className="corner-deco corner-br" />
      <h3 style={{ fontSize: "1rem", fontWeight: 700, color: T.beigeLight, marginBottom: 18, fontFamily: "Syne" }}>
        Send a message
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input className="contact-input" placeholder="Your name" name="name" maxLength={100}
          value={fields.name} onChange={handleChange} disabled={status === "sending"} autoComplete="name" />
        <input className="contact-input" placeholder="Your email" type="email" name="email" maxLength={150}
          value={fields.email} onChange={handleChange} disabled={status === "sending"} autoComplete="email" />
        <textarea className="contact-input" placeholder="Your message..." name="message" maxLength={2000}
          value={fields.message} onChange={handleChange} disabled={status === "sending"}
          rows={isMobile ? 3 : 4} style={{ resize: "vertical" }} />
        {status === "error" && (
          <div style={{ padding: "10px 14px", borderRadius: 8, background: "#ef444418", border: "1px solid #ef444444", color: "#fca5a5", fontSize: ".8rem", lineHeight: 1.5 }}>
            ⚠ {errorMsg}
          </div>
        )}
        {status === "success" && (
          <div style={{ padding: "10px 14px", borderRadius: 8, background: "#4ade8018", border: "1px solid #4ade8044", color: "#86efac", fontSize: ".8rem", lineHeight: 1.5 }}>
            ✓ Message sent! I'll get back to you soon.
          </div>
        )}
        <button className="btn-glow" onClick={handleSubmit} disabled={status === "sending"}
          style={{ width: "100%", justifyContent: "center", fontSize: ".84rem", background: btnBg, color: status === "success" ? "#052e12" : T.bg, fontWeight: 700, opacity: status === "sending" ? 0.7 : 1, cursor: status === "sending" ? "not-allowed" : "pointer" }}>
          {status === "sending" && (
            <span style={{ width: 14, height: 14, borderRadius: "50%", border: `2px solid ${T.bg}44`, borderTop: `2px solid ${T.bg}`, animation: "spin .7s linear infinite", display: "inline-block" }} />
          )}
          {btnLabel}
        </button>
        <p style={{ color: T.muted, fontSize: ".72rem", textAlign: "center", lineHeight: 1.6 }}>
          Or email directly:{" "}
          <a href="mailto:kewataditya31@gmail.com" style={{ color: T.accent, textDecoration: "none" }}>kewataditya31@gmail.com</a>
        </p>
      </div>
    </div>
  );
}

/* ── CUSTOM SPRING CURSOR ──────────────────────────────────── */
function CustomCursor() {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  const ringX = useSpring(mx, { stiffness: 260, damping: 24, mass: 0.5 });
  const ringY = useSpring(my, { stiffness: 260, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    const onMove = (e) => {
      mx.set(e.clientX);
      my.set(e.clientY);
      setVisible(true);
      const interactive = e.target?.closest?.("a, button, input, textarea, [role='tab']");
      setHovered(Boolean(interactive));
    };
    const onLeave = () => setVisible(false);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [mx, my]);

  if (!visible) return null;
  return (
    <>
      <motion.div
        className="cursor-ring"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{ scale: hovered ? 1.55 : 1, borderColor: hovered ? "rgba(94,196,196,0.85)" : "rgba(200,169,110,0.55)" }}
        transition={{ duration: 0.18 }}
      />
      <motion.div
        className="cursor-dot"
        style={{ x: mx, y: my, translateX: "-50%", translateY: "-50%" }}
        animate={{ scale: hovered ? 0.5 : 1 }}
        transition={{ duration: 0.15 }}
      />
    </>
  );
}

/* ── ANIMATED STAT COUNTER ─────────────────────────────────── */
function AnimatedStat({ target, suffix = "", label, color, isMobile }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView || typeof target !== "number") return;
    let frame;
    const duration = 900;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <TiltCard style={{ padding: isMobile ? 16 : 22 }}>
      <div ref={ref} style={{ fontSize: isMobile ? "1.5rem" : "2.1rem", fontWeight: 800, color, marginBottom: 4, fontFamily: "Syne" }}>
        {typeof target === "number" ? `${val}${suffix}` : target}
      </div>
      <div style={{ color: T.beigeDim, fontSize: ".78rem", letterSpacing: ".04em" }}>{label}</div>
    </TiltCard>
  );
}

/* ── PROJECT CATEGORY HELPER ──────────────────────────────── */
function matchesFilter(project, filter) {
  if (filter === "All") return true;
  if (filter === "Full-Stack") return project.tag.includes("Full-Stack") || project.tag.includes("Developer Platform");
  if (filter === "Next.js") return project.tag.includes("Next.js") || project.stack.some(s => s.toLowerCase().includes("next"));
  if (filter === "AI & UI") return project.tag.includes("AI") || project.tag.includes("UI/UX");
  return true;
}

/* ── APP ──────────────────────────────────────────────────── */
export default function App() {
  const [mousePos, setMousePos] = useState({ x: -999, y: -999 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [scrollPct, setScrollPct] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [projectFilter, setProjectFilter] = useState("All");
  const { isMobile, isTablet } = useBreakpoint();

  const isDrawerOpen = isMobile && drawerOpen;

  useEffect(() => {
    document.body.style.overflow = isDrawerOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isDrawerOpen]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(max > 0 ? Math.min(100, (y / max) * 100) : 0);
      setShowTop(y > 500);
      setScrolled(y > 40);

      let current = "about";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.toLowerCase());
        if (el && el.getBoundingClientRect().top <= 160) current = item.toLowerCase();
      }
      setActiveSection(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredProjects = useMemo(
    () => projects.filter(p => matchesFilter(p, projectFilter)),
    [projectFilter]
  );

  const onMouseMove = useCallback((e) => {
    if (!isMobile) setMousePos({ x: e.clientX, y: e.clientY });
  }, [isMobile]);

  const px = isMobile ? "20px" : isTablet ? "36px" : "60px";
  const secPY = isMobile ? "72px" : isTablet ? "90px" : "110px";
  const h2sz = isMobile ? "2rem" : isTablet ? "2.3rem" : "2.7rem";

  const particleCount = isMobile ? 30 : 60;

  const renderScene = (dpr) => (
    <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} dpr={dpr}>
      <ambientLight intensity={1.5} />
      <pointLight position={[5, 5, 5]} intensity={5} color={T.cyan} />
      <pointLight position={[-5, -3, 5]} intensity={4} color={T.purple} />
      <pointLight position={[0, -5, -5]} intensity={3} color={T.accent} />
      <HelixOrb /><ParticlesField count={particleCount} />
      <OrbitControls autoRotate autoRotateSpeed={0.8} enableZoom={false} enablePan={false} />
    </Canvas>
  );

  return (
    <div onMouseMove={onMouseMove} style={{ minHeight: "100vh", position: "relative" }}>

      <div className="noise-overlay" />
      {!isMobile && <CustomCursor />}

      {/* Scroll progress bar */}
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} />

      {/* Cursor spotlight */}
      {!isMobile && (
        <div style={{
          position: "fixed", left: mousePos.x, top: mousePos.y,
          width: 380, height: 380, borderRadius: "50%",
          background: `radial-gradient(circle,${T.accent}0e 0%,transparent 70%)`,
          transform: "translate(-50%,-50%)", pointerEvents: "none",
          zIndex: 1, transition: "left .07s,top .07s",
        }} />
      )}

      {/* Drawer overlay */}
      <div className={"drawer-overlay" + (isDrawerOpen ? " open" : "")} onClick={() => setDrawerOpen(false)} />

      {/* Mobile drawer */}
      <div className={"mobile-drawer" + (isDrawerOpen ? " open" : "")}>
        <button aria-label="Close menu" onClick={() => setDrawerOpen(false)} style={{ position: "absolute", top: 18, right: 18, background: "none", border: "none", color: T.beige, fontSize: 22, cursor: "pointer", lineHeight: 1 }}>✕</button>
        {NAV_ITEMS.map(item => (
          <a key={item} href={"#" + item.toLowerCase()} className={"nav-link" + (activeSection === item.toLowerCase() ? " active" : "")} onClick={() => setDrawerOpen(false)}>{item}</a>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
          <span className="dot-pulse" /><span className="mono" style={{ fontSize: ".68rem", color: T.beigeDim }}>available</span>
        </div>
        <div style={{ marginTop: "auto", display: "flex", gap: 10 }}>
          <a aria-label="GitHub" href="https://github.com/Adityacodes07" target="_blank" rel="noreferrer" className="social-icon si-github"><FaGithub /></a>
          <a aria-label="LinkedIn" href="https://www.linkedin.com/in/aditya-kewat-bb2b38228/" target="_blank" rel="noreferrer" className="social-icon si-linkedin"><FaLinkedin /></a>
          <a aria-label="Email" href="#contact" onClick={() => setDrawerOpen(false)} className="social-icon si-email"><FaEnvelope /></a>
        </div>
      </div>

      {/* ════ NAVBAR ════ */}
      <nav className={"nav-shell" + (scrolled ? " nav-scrolled" : "")}
        style={{ position: "sticky", top: 0, zIndex: 200, display: "flex", justifyContent: "space-between", alignItems: "center", padding: `16px ${px}`, background: `${T.bg}d0`, backdropFilter: "blur(20px)", borderBottom: `1px solid ${scrolled ? T.accent + "33" : T.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: `linear-gradient(135deg,${T.accent},${T.cyan})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: T.bg, flexShrink: 0, fontFamily: "Syne" }}>A</div>
          <span style={{ fontWeight: 700, fontSize: ".98rem", color: T.beigeLight, letterSpacing: ".04em" }}>Aditya<span style={{ color: T.accent }}>.dev</span></span>
        </div>
        {!isMobile && (
          <div style={{ display: "flex", gap: isTablet ? 24 : 36 }}>
            {NAV_ITEMS.map(item => (
              <a key={item} href={"#" + item.toLowerCase()} className={"nav-link" + (activeSection === item.toLowerCase() ? " active" : "")}>{item}</a>
            ))}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {!isMobile && (
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span className="dot-pulse" />
              <span className="mono" style={{ fontSize: ".68rem", color: T.beigeDim }}>available</span>
            </div>
          )}
          {isMobile && (
            <button className="hamburger" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
              <span /><span /><span />
            </button>
          )}
        </div>
      </nav>

      {/* ════ HERO ════ */}
      <section id="hero" className="grid-bg" style={{ minHeight: isMobile ? "auto" : "calc(100svh - 64px)", display: "flex", flexDirection: "column", justifyContent: "center", padding: `${isMobile ? "20px" : "18px"} ${px} ${isMobile ? "64px" : "56px"}`, position: "relative", overflow: "hidden" }}>
        <div className="orb-a" style={{ position: "absolute", top: "6%", left: "2%", width: isMobile ? 160 : 280, height: isMobile ? 160 : 280, borderRadius: "50%", background: `radial-gradient(circle,${T.accent}18,transparent 70%)`, pointerEvents: "none", zIndex: 0 }} />
        <div className="orb-b" style={{ position: "absolute", bottom: "10%", right: "2%", width: isMobile ? 140 : 260, height: isMobile ? 140 : 260, borderRadius: "50%", background: `radial-gradient(circle,${T.cyan}20,transparent 70%)`, pointerEvents: "none", zIndex: 0 }} />

        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.05fr 0.95fr", alignItems: "center", gap: isMobile ? 12 : 28, position: "relative", zIndex: 1, maxWidth: 1280, width: "100%", margin: "0 auto" }}>
          {isMobile && (
            <motion.div initial={{ opacity: 0, scale: .85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} style={{ height: 250, marginBottom: 8 }}>
              {renderScene([1, 1.2])}
            </motion.div>
          )}
          <motion.div initial={{ opacity: 0, x: isMobile ? 0 : -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .9, ease: [.23, 1, .32, 1] }}
            style={{ display: "flex", flexDirection: "column", alignItems: isMobile ? "center" : "flex-start", textAlign: isMobile ? "center" : "left" }}>

            <div className="hero-badge" style={{ marginBottom: 14 }}><span className="dot-pulse" /> SYS ONLINE // OPEN TO OPPORTUNITIES</div>

            <span className="section-label">// Full-Stack Engineer</span>
            <h1 style={{ fontSize: isMobile ? "2.25rem" : isTablet ? "2.8rem" : "3.45rem", fontWeight: 800, lineHeight: 1.06, marginBottom: 10 }}>
              Hi, I'm{" "}<span className="grad-shimmer">Aditya<br />Kewat</span>
            </h1>

            <div style={{ marginBottom: 12, minHeight: 34, display: "flex", alignItems: "center" }}>
              <span className="mono" style={{ color: T.cyan, fontSize: ".92rem" }}>$ </span>
              <TypeAnimation sequence={["MERN Stack Developer", 2200, "Node.js Engineer", 2200, "React Developer", 2200]} speed={55} repeat={Infinity} wrapper="span"
                className="mono" style={{ color: T.beigeLight, fontSize: isMobile ? ".88rem" : ".96rem", marginLeft: 6 }} />
              <span className="cursor-blink" />
            </div>

            <p style={{ color: T.beigeDim, lineHeight: 1.72, maxWidth: 460, marginBottom: 18, fontSize: isMobile ? ".84rem" : ".9rem" }}>
              MERN Stack Developer Intern at Cozmotec, based in Indore, Madhya Pradesh. Building scalable full-stack web applications with clean REST APIs, secure authentication, and responsive UIs.
            </p>

            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", justifyContent: isMobile ? "center" : "flex-start" }}>
              <a href="/Aditya_Resume.pdf" download className="btn-glow btn-primary"><span>↓</span> Resume</a>
              <a href="#projects" className="btn-glow btn-outline">Projects <span>→</span></a>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: isMobile ? "center" : "flex-start" }}>
              <a aria-label="GitHub" href="https://github.com/Adityacodes07" target="_blank" rel="noreferrer" className="social-icon si-github"><FaGithub /></a>
              <a aria-label="LinkedIn" href="https://www.linkedin.com/in/aditya-kewat-bb2b38228/" target="_blank" rel="noreferrer" className="social-icon si-linkedin"><FaLinkedin /></a>
              <a aria-label="Email" href="#contact" className="social-icon si-email"><FaEnvelope /></a>
            </div>

            {!isMobile && (
              <div className="code-window">
                <div className="code-header">
                  <span className="dot r" /><span className="dot y" /><span className="dot g" />
                  <span className="code-title">aditya.config.js</span>
                </div>
                <pre className="code-body"><code>
                  <span className="tok-k">const</span> <span className="tok-v">developer</span> = {"{"}
                  {"\n"}  stack: [<span className="tok-s">"MongoDB"</span>, <span className="tok-s">"Express"</span>, <span className="tok-s">"React"</span>, <span className="tok-s">"Node"</span>],
                  {"\n"}  focus: <span className="tok-s">"scalable full-stack apps"</span>,
                  {"\n"}  location: <span className="tok-s">"Indore, India"</span>,
                  {"\n"}  openToWork: <span className="tok-k">true</span>,
                  {"\n"}{"}"};
                </code></pre>
              </div>
            )}
          </motion.div>

          {!isMobile && (
            <motion.div
              initial={{ opacity: 0, scale: .88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: .15 }}
              style={{ position: "relative", height: isTablet ? 400 : 490, width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <div style={{
                position: "absolute", inset: "14% 18%", borderRadius: "50%",
                background: `radial-gradient(circle, ${T.cyan}26 0%, ${T.purple}18 48%, transparent 72%)`,
                filter: "blur(26px)", pointerEvents: "none"
              }} />
              <div className="hud-ring-outer" />
              <div className="hud-ring" />
              {renderScene([1, 1.5])}
            </motion.div>
          )}
        </div>

        <a href="#about" className="scroll-hint">
          <div className="mouse"><div className="wheel" /></div>
          SCROLL
        </a>
      </section>

      {/* ════ TECH MARQUEE ════ */}
      <div className="marquee-wrap" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_TECH, ...MARQUEE_TECH].map((item, idx) => (
            <span key={item + idx} className="marquee-item">
              <span style={{ color: idx % 3 === 0 ? T.cyan : idx % 3 === 1 ? T.accent : T.purple }}>◆</span>
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ════ ABOUT ════ */}
      <section id="about" style={{ padding: `${secPY} ${px}` }}>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8 }}>
          <span className="section-label">// 01. who am I</span>
          <h2 style={{ fontSize: h2sz, fontWeight: 800 }}><span className="grad-beige">About Me</span></h2>
          <div className="sec-divider" />
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 18 }}>
            <TiltCard style={{ padding: isMobile ? 22 : 30, gridRow: isMobile ? "auto" : "1 / 3" }}>
              <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
              <div style={{ width: 56, height: 56, borderRadius: 14, background: `linear-gradient(135deg,${T.accent}33,${T.cyan}33)`, border: `1px solid ${T.accent}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 18 }}>👨‍💻</div>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: 12, color: T.beigeLight }}>MERN Stack Developer</h3>
              <p style={{ color: T.beigeDim, lineHeight: 1.9, marginBottom: 14, fontSize: ".88rem" }}>I'm a B.Tech CSE graduate from Gyan Ganga College of Technology, based in Indore, Madhya Pradesh. Currently working as a MERN Stack Developer Intern at Cozmotec, I build full-stack web applications, REST APIs, and authentication systems across MongoDB, Express.js, React.js, and Node.js.</p>
              <p style={{ color: T.beigeDim, lineHeight: 1.9, fontSize: ".88rem" }}>Across three internships — Cozmotec, DB Vertex, and Value Vertex — I've delivered responsive interfaces, real-time features, CRUD workflows, and API-integrated apps using clean, maintainable code.</p>
              <div style={{ marginTop: 20, display: "flex", gap: 7, flexWrap: "wrap" }}>
                {["MERN Stack", "REST APIs", "Authentication", "Agile Collaboration", "Fast Learner"].map(t => (
                  <span key={t} className="chip" style={{ color: T.accent, borderColor: `${T.accent}44`, background: `${T.accent}0d` }}>{t}</span>
                ))}
              </div>
            </TiltCard>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(3,1fr)" : "1fr", gap: 14 }}>
              <AnimatedStat target={3} label="Internships" color={T.cyan} isMobile={isMobile} />
              <AnimatedStat target={9} suffix="+" label="Projects" color={T.purple} isMobile={isMobile} />
              <AnimatedStat target="MERN" label="Core Stack" color={T.accent} isMobile={isMobile} />
            </div>
          </div>
        </motion.div>
      </section>

      {/* ════ EXPERIENCE & EDUCATION ════ */}
      <section id="experience" style={{ padding: `${secPY} ${px}`, background: `${T.surface}88` }}>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8 }}>
          <span className="section-label">// 02. career & education</span>
          <h2 style={{ fontSize: h2sz, fontWeight: 800 }}><span className="grad-cyan">Experience</span></h2>
          <div className="sec-divider" />

          {/* Timeline */}
          <div className="timeline">
            {experiences.map(({ role, company, mode, period, color, points }, i) => (
              <motion.div key={company + period} className="tl-item"
                initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: .6, delay: i * .08 }}>
                <span className="tl-dot" style={{ background: color, boxShadow: `0 0 14px ${color}` }} />
                <TiltCard style={{ padding: isMobile ? 22 : 26 }}>
                  <div className="project-glow" style={{ background: `radial-gradient(circle at 30% 30%,${color}14,transparent)` }} />
                  <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <h3 style={{ fontSize: "1.02rem", fontWeight: 700, color: T.beigeLight, margin: 0 }}>{role}</h3>
                      {mode && <span className="chip mono" style={{ color, borderColor: `${color}44`, background: `${color}12`, padding: "3px 10px" }}>{mode}</span>}
                    </div>
                    <span className="mono" style={{ fontSize: ".68rem", color: T.muted }}>{period}</span>
                  </div>
                  <div className="mono" style={{ fontSize: ".78rem", color: T.accent, marginBottom: 14 }}>{company}</div>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8, padding: 0, margin: 0 }}>
                    {points.map(pt => (
                      <li key={pt} style={{ color: T.beigeDim, fontSize: ".82rem", lineHeight: 1.7, display: "flex", gap: 8 }}>
                        <span style={{ color, flexShrink: 0 }}>–</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </motion.div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.3fr 1fr", gap: 18 }}>
            <div>
              <span className="section-label">// education</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {education.map(({ school, degree, location, period, color }) => (
                  <TiltCard key={school} style={{ padding: isMobile ? 20 : 22 }}>
                    <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap", marginBottom: 6 }}>
                      <h3 style={{ fontSize: ".98rem", fontWeight: 700, color: T.beigeLight, margin: 0 }}>{school}</h3>
                      <span className="mono" style={{ fontSize: ".68rem", color }}>{period}</span>
                    </div>
                    <p style={{ color: T.beigeDim, fontSize: ".84rem", marginBottom: 4 }}>{degree}</p>
                    <span className="mono" style={{ fontSize: ".7rem", color: T.muted }}>{location}</span>
                  </TiltCard>
                ))}
              </div>
            </div>
            <div>
              <span className="section-label">// certifications</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {certifications.map(({ name, issuer, color }) => (
                  <TiltCard key={name} style={{ padding: isMobile ? 20 : 22 }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <span style={{ color, fontSize: "1.1rem", lineHeight: 1.3 }}>◆</span>
                      <div>
                        <h3 style={{ fontSize: ".92rem", fontWeight: 700, color: T.beigeLight, marginBottom: 4 }}>{name}</h3>
                        <span className="mono" style={{ fontSize: ".72rem", color: T.muted }}>{issuer}</span>
                      </div>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ════ SKILLS ════ */}
      <section id="skills" style={{ padding: `${secPY} ${px}` }}>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8 }}>
          <span className="section-label">// 03. what I work with</span>
          <h2 style={{ fontSize: h2sz, fontWeight: 800 }}><span className="grad-beige">Skills</span></h2>
          <div className="sec-divider" />
          <div className="perspective-container" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : isTablet ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: 16 }}>
            {skillGroups.map(({ icon, label, color, skills, desc }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .6, delay: i * .1 }}>
                <TiltCard style={{ padding: 22, height: "100%" }}>
                  <div className="project-glow" style={{ background: `radial-gradient(circle,${color}12,transparent)` }} />
                  <div style={{ fontSize: 22, marginBottom: 12, color, textShadow: `0 0 16px ${color}66` }}>{icon}</div>
                  <h3 style={{ fontSize: ".98rem", fontWeight: 700, color: T.beigeLight, marginBottom: 4 }}>{label}</h3>
                  <p style={{ color: T.muted, fontSize: ".74rem", marginBottom: 16, lineHeight: 1.6 }}>{desc}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {skills.map((s, si) => (
                      <motion.span
                        key={s}
                        initial={{ opacity: 0, scale: 0.85 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.35, delay: i * 0.08 + si * 0.05 }}
                        className="chip mono skill-pill"
                      >
                        {s}
                      </motion.span>
                    ))}
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
          <div style={{ marginTop: 30, display: "flex", gap: 9, flexWrap: "wrap" }}>
            {["React.js", "Next.js", "Node.js", "Express.js", "MongoDB", "Redux Toolkit", "Tailwind CSS", "JavaScript", "C++", "REST APIs", "JWT Auth", "Socket.IO", "Cloudinary", "Razorpay", "ImageKit.io", "Git", "GitHub", "Antigravity", "VS Code", "Postman", "Vercel", "OOP", "CRUD Operations", "File Handling"].map(tech => (
              <span key={tech} className="chip mono skill-pill">{tech}</span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ════ PROJECTS ════ */}
      <section id="projects" style={{ padding: `${secPY} ${px}`, background: `${T.surface}88` }}>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 28 }}>
            <div>
              <span className="section-label">// 04. what I've built</span>
              <h2 style={{ fontSize: h2sz, fontWeight: 800 }}><span className="grad-cyan">Projects</span></h2>
              <div className="sec-divider" style={{ marginBottom: 0 }} />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="tablist" aria-label="Filter projects">
              {PROJECT_FILTERS.map(f => {
                const count = projects.filter(p => matchesFilter(p, f)).length;
                return (
                  <button key={f} role="tab" aria-selected={projectFilter === f}
                    className={"filter-pill" + (projectFilter === f ? " active" : "")}
                    onClick={() => setProjectFilter(f)}>
                    {f} <span style={{ opacity: 0.65, fontSize: ".66rem" }}>({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div layout style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : isTablet ? "repeat(2,1fr)" : "repeat(3,1fr)", gap: 18 }}>
            <AnimatePresence mode="popLayout">
              {filteredProjects.map(({ title, tag, stack, desc, color, link }, i) => {
                const featured = projectFilter === "All" && i === 0;
                return (
                  <motion.div key={title} layout
                    initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .92 }}
                    transition={{ duration: .45, delay: i * .04 }}
                    style={featured ? { gridColumn: "1 / -1" } : (isTablet && filteredProjects.length % 2 === 1 && i === filteredProjects.length - 1 ? { gridColumn: "1 / -1", maxWidth: "50%", margin: "0 auto", width: "100%" } : {})}>

                    {featured ? (
                      /* ── FEATURED PROJECT ── */
                      <TiltCard style={{ padding: 0 }}>
                        <div className="project-glow" style={{ background: `radial-gradient(circle at 20% 20%,${color}12,transparent)` }} />
                        <div className="featured-inner">
                          <div className="featured-info">
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                              <span className="chip mono" style={{ color, borderColor: `${color}44`, background: `${color}12`, padding: "3px 10px" }}>★ FEATURED</span>
                              <span className="chip mono" style={{ color, borderColor: `${color}44`, background: `${color}12`, padding: "3px 10px" }}>{tag}</span>
                            </div>
                            <h3 style={{ fontSize: "1.5rem", fontWeight: 700, color: T.beigeLight, marginBottom: 12, fontFamily: "Syne" }}>{title}</h3>
                            <p style={{ color: T.beigeDim, fontSize: ".88rem", lineHeight: 1.85, flex: 1, marginBottom: 18 }}>{desc}</p>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
                              {stack.map(s => (
                                <span key={s} className="chip mono" style={{ fontSize: ".65rem", padding: "2px 7px", color: T.beigeDim, borderColor: T.border, background: T.surface }}>{s}</span>
                              ))}
                            </div>
                            {link && (
                              <div>
                                <a href={link} target="_blank" rel="noreferrer" className="btn-glow btn-outline" style={{ fontSize: ".78rem", padding: "9px 18px" }}>Live Demo <span>→</span></a>
                              </div>
                            )}
                          </div>
                          <div className="featured-visual">
                            <div className="terminal">
                              <div className="code-header">
                                <span className="dot r" /><span className="dot y" /><span className="dot g" />
                                <span className="code-title">zsh — clinic-platform</span>
                              </div>
                              <div className="terminal-body">
                                <div><span className="tl-cmd">$</span> git clone os-clinic-platform</div>
                                <div><span className="tl-cmd">$</span> npm run dev</div>
                                <div><span className="tl-ok">✓</span> Server ready on port 5000</div>
                                <div><span className="tl-ok">✓</span> MongoDB connected</div>
                                <div><span className="tl-ok">✓</span> Socket.IO chat active</div>
                                <div><span className="tl-ok">✓</span> Razorpay payments enabled</div>
                                <div><span className="tl-info">►</span> Admin & User panels live<span className="cursor-blink" /></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </TiltCard>
                    ) : (
                      /* ── NORMAL PROJECT CARD ── */
                      <TiltCard style={{ padding: isMobile ? 22 : 26, display: "flex", flexDirection: "column", height: "100%", minHeight: 250 }}>
                        <div className="project-glow" style={{ background: `radial-gradient(circle at 30% 30%,${color}14,transparent)` }} />
                        <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                          <span className="chip mono" style={{ color, borderColor: `${color}44`, background: `${color}12`, padding: "3px 10px" }}>{tag}</span>
                          {link && (
                            <a aria-label={`Open ${title} live demo`} href={link} target="_blank" rel="noreferrer"
                              style={{ color: T.muted, fontSize: "1.1rem", textDecoration: "none", transition: "color .2s, transform .2s" }}
                              onMouseEnter={e => { e.target.style.color = T.accent; e.target.style.transform = "translate(2px,-2px)"; }}
                              onMouseLeave={e => { e.target.style.color = T.muted; e.target.style.transform = "none"; }}>↗</a>
                          )}
                        </div>
                        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: T.beigeLight, marginBottom: 10 }}>{title}</h3>
                        <p style={{ color: T.beigeDim, fontSize: ".85rem", lineHeight: 1.8, flex: 1, marginBottom: 18 }}>{desc}</p>
                        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            {stack.map(s => (
                              <span key={s} className="chip mono" style={{ fontSize: ".65rem", padding: "2px 7px", color: T.beigeDim, borderColor: T.border, background: T.surface }}>{s}</span>
                            ))}
                          </div>
                          {link && (
                            <div>
                              <a href={link} target="_blank" rel="noreferrer" className="btn-glow btn-outline" style={{ fontSize: ".72rem", padding: "6px 12px" }}>Live Demo <span>→</span></a>
                            </div>
                          )}
                        </div>
                      </TiltCard>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </section>

      {/* ════ CONTACT ════ */}
      <section id="contact" style={{ padding: `${secPY} ${px}` }}>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8 }}>
          <span className="section-label">// 05. get in touch</span>
          <h2 className="contact-big">
            Let's build<br /><span className="grad-beige">something great</span>
          </h2>
          <p style={{ color: T.beigeDim, marginBottom: 36, maxWidth: 480, lineHeight: 1.8, fontSize: ".9rem" }}>
            Open to full-time roles, freelance projects, and interesting collaborations. My inbox is always open — I'll get back to you as soon as I can.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 18 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { icon: "✉", label: "Email", val: "kewataditya31@gmail.com", href: "mailto:kewataditya31@gmail.com", color: T.purple },
                { icon: "⌥", label: "GitHub", val: "Adityacodes07", href: "https://github.com/Adityacodes07", color: T.beige },
                { icon: "◈", label: "LinkedIn", val: "aditya-kewat", href: "https://www.linkedin.com/in/aditya-kewat-bb2b38228/", color: T.cyan },
                { icon: "◎", label: "Location", val: "Indore, Madhya Pradesh", href: null, color: T.accent },
              ].map(({ icon, label, val, href, color }) => (
                <TiltCard key={label} style={{ padding: 18 }}>
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 14, textDecoration: "none" }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}1a`, border: `1px solid ${color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, color, flexShrink: 0 }}>{icon}</div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: ".66rem", color: T.muted, marginBottom: 2, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
                        <div className="mono" style={{ color: T.beige, fontSize: ".8rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{val}</div>
                      </div>
                      <span style={{ color: T.muted, fontSize: 15, flexShrink: 0, transition: "transform .25s, color .25s" }}>→</span>
                    </a>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}1a`, border: `1px solid ${color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, color, flexShrink: 0 }}>{icon}</div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: ".66rem", color: T.muted, marginBottom: 2, letterSpacing: ".1em", textTransform: "uppercase" }}>{label}</div>
                        <div className="mono" style={{ color: T.beige, fontSize: ".8rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{val}</div>
                      </div>
                    </div>
                  )}
                </TiltCard>
              ))}
            </div>
            <ContactForm isMobile={isMobile} />
          </div>
        </motion.div>
      </section>

      {/* ════ FOOTER ════ */}
      <footer style={{ position: "relative", overflow: "hidden", borderTop: `1px solid ${T.border}`, background: T.bg }}>
        <div className="footer-watermark">ADITYA</div>
        <div style={{ position: "relative", zIndex: 1, padding: `28px ${px} 60px`, display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: "center", gap: isMobile ? 14 : 0, textAlign: isMobile ? "center" : "left" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: `linear-gradient(135deg,${T.accent},${T.cyan})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: T.bg, fontFamily: "Syne" }}>A</div>
            <span className="mono" style={{ color: T.beigeDim, fontSize: ".74rem" }}>Aditya Kewat · {new Date().getFullYear()}</span>
          </div>
          <span className="mono" style={{ color: T.muted, fontSize: ".66rem" }}>React · Three.js · Framer Motion</span>
          <div style={{ display: "flex", gap: 18 }}>
            <a href="https://github.com/Adityacodes07" target="_blank" rel="noreferrer" className="footer-link">GitHub</a>
            <a href="https://www.linkedin.com/in/aditya-kewat-bb2b38228/" target="_blank" rel="noreferrer" className="footer-link">LinkedIn</a>
            <a href="mailto:kewataditya31@gmail.com" className="footer-link">Email</a>
          </div>
        </div>
      </footer>

      {/* ════ BACK TO TOP ════ */}
      {showTop && (
        <button aria-label="Back to top" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          ↑
        </button>
      )}
    </div>
  );
}