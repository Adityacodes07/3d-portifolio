import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import { TypeAnimation } from "react-type-animation";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID  = "service_yzqo6fb";
const EMAILJS_TEMPLATE_ID = "template_e0b4g1r";
const EMAILJS_PUBLIC_KEY  = "Htw_v46FX3sac9au4";

const NAV_ITEMS = ["About", "Experience", "Skills", "Projects", "Contact"];
const PROJECT_FILTERS = ["All", "Full-Stack", "Next.js", "AI & UI"];

/* ── THEME ─────────────────────────────────────────────── */
const T = {
  bg: "#0c0b09", surface: "#131210", card: "#1a1814",
  border: "#2a2720", beige: "#d4c5a9", beigeLight: "#e8ddd0",
  beigeDim: "#8a7d6b", cyan: "#5ec4c4", purple: "#9b7fe8",
  accent: "#c8a96e", accentGlow: "#c8a96e33", text: "#e8ddd0",
  muted: "#6b6259",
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

/* ── 3D HELIX ─────────────────────────────────────────────── */
function HelixOrb() {
  const groupRef = useRef();
  const t = useRef(0);
  useFrame((_, delta) => {
    t.current += delta * 0.4;
    if (groupRef.current) groupRef.current.rotation.y = t.current * 0.3;
  });
  const rings = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const y = (i / 18) * 4 - 2;
    const r = 1.1 + Math.sin(i * 0.7) * 0.2;
    return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, col: ["#5ec4c4","#9b7fe8","#c8a96e","#d4c5a9"][i%4], i };
  });
  const innerRings = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + Math.PI;
    const y = (i / 18) * 4 - 2;
    const r = 1.1 + Math.sin(i * 0.7 + 2) * 0.2;
    return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, i };
  });
  return (
    <group ref={groupRef}>
      <Sphere args={[0.35, 32, 32]}>
        <MeshDistortMaterial color="#c8a96e" emissive="#c8a96e" emissiveIntensity={1.5} distort={0.45} speed={2} roughness={0} metalness={0.3} />
      </Sphere>
      {rings.map(({ x, y, z, col, i }) => (
        <mesh key={"a"+i} position={[x, y, z]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={2.5} roughness={0} />
        </mesh>
      ))}
      {innerRings.map(({ x, y, z, i }) => (
        <mesh key={"b"+i} position={[x, y, z]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color="#d4c5a9" emissive="#d4c5a9" emissiveIntensity={1.8} roughness={0} />
        </mesh>
      ))}
      {rings.filter((_, i) => i % 3 === 0).map(({ x, y, z, i }) => {
        const opp = innerRings[i]; if (!opp) return null;
        return (
          <mesh key={"c"+i} position={[(x+opp.x)/2,(y+opp.y)/2,(z+opp.z)/2]}>
            <boxGeometry args={[Math.abs(x-opp.x)+0.02, 0.03, 0.03]} />
            <meshStandardMaterial color="#5ec4c4" emissive="#5ec4c4" emissiveIntensity={1.2} />
          </mesh>
        );
      })}
      {[0,60,120,180,240,300].map((deg, i) => {
        const rad = deg * Math.PI / 180;
        return (
          <Float key={i} speed={1.5+i*0.2} floatIntensity={0.6}>
            <mesh position={[Math.cos(rad)*2.2, Math.sin(rad*0.5)*0.8, Math.sin(rad)*2.2]}>
              <boxGeometry args={[0.18,0.18,0.18]} />
              <meshStandardMaterial color={i%2===0?"#9b7fe8":"#c8a96e"} emissive={i%2===0?"#9b7fe8":"#c8a96e"} emissiveIntensity={1.5} wireframe={i%3===0} />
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

function ParticlesField() {
  const ref = useRef();
  const count = 60;
  const positions = useMemo(() => createParticlePositions(count), []);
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
  { icon:"⬡", label:"Frontend",  color:T.cyan,   skills:["React.js","Tailwind CSS","Redux Toolkit","Responsive Design"], desc:"Reusable, performant UIs with modern tooling" },
  { icon:"◈", label:"Backend",   color:T.purple, skills:["Node.js","Express.js","REST APIs","JWT Authentication"],    desc:"Scalable server-side logic & auth systems" },
  { icon:"◎", label:"Languages", color:T.accent, skills:["JavaScript","C++","HTML5","CSS3"],                          desc:"Core programming & web fundamentals" },
  { icon:"◆", label:"DB & Tools",color:T.beige,  skills:["MongoDB","Git / GitHub","Postman","Vercel"],                desc:"Database design, API testing & deployment" },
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
    title:"OS Clinic Management System",
    tag:"Full-Stack · 2026",
    stack:["React.js","Redux Toolkit","Tailwind CSS","Node.js","MongoDB","Socket.IO"],
    desc:"Clinic management platform with Admin/User panels, appointment booking, patient & doctor management, role-based authorization, Socket.IO real-time chat, Cloudinary uploads, and Razorpay payments.",
    link:"https://pearlines-frontend-admin-tdhr.onrender.com",
    color:T.cyan
  },

  { 
    title:"DevConnect",
    tag:"Developer Platform · 2026",
    stack:["React.js","Next.js","Node.js","Express.js","MongoDB"],
    desc:"Developer platform for personalized profiles and professional/social links with dynamic Next.js routing, protected routes, Axios integration, and performance optimization using React.memo, useMemo, and useCallback.",
    link:"https://dev-connect-wheat.vercel.app/",
    color:T.purple
  },

  { 
    title:"Car Rental System",
    tag:"Full-Stack · 2025",
    stack:["MongoDB","Express.js","React.js","Node.js","JWT"],
    desc:"Full-stack rental platform with booking management, REST APIs, JWT authentication, CRUD operations, dynamic search, Mongoose schemas, and ImageKit.io image optimization.",
    color:T.accent
  },

  { 
    title:"Restaurant Web App",
    tag:"Full-Stack",
    stack:["React","Node.js","Express","MongoDB"],
    desc:"A full-stack restaurant web application featuring menu browsing, smooth ordering flows, and a responsive dining interface.",
    link:"https://restaurant-frontend-5zdk.onrender.com/",
    color:T.cyan
  },

  { 
    title:"Company Testimonials",
    tag:"Full-Stack",
    stack:["React","Node.js","Express","MongoDB"],
    desc:"A testimonial management platform for showcasing verified client feedback and company reviews with a clean, responsive layout.",
    link:"https://company-testimonial.onrender.com/",
    color:T.purple
  },

  { 
    title:"Service Booking App",
    tag:"Full-Stack",
    stack:["React","Node.js","Express","MongoDB"],
    desc:"A complete service booking platform where users can browse services, book appointments, and manage bookings.",
    link:"https://service-app-new.vercel.app/",
    color:T.accent
  },

  { 
    title:"Todo App (Next.js)",
    tag:"Next.js",
    stack:["Next.js","React","API Routes"],
    desc:"A modern Todo application built using Next.js with API routes, dynamic rendering, and efficient state management.",
    link:"https://todo-using-next-js.vercel.app/",
    color:T.cyan
  },

  { 
    title:"AI Trip Planner",
    tag:"AI-Powered",
    stack:["React","OpenAI API","Node.js"],
    desc:"Intelligent travel itinerary generator with geo-aware recommendations and dynamic routing.",
    color:T.purple
  },

  { 
    title:"Spotify Clone",
    tag:"UI/UX",
    stack:["React","Context API","CSS3"],
    desc:"Feature-complete music player UI with queue management, animated playback controls and search.",
    color:T.accent
  },
];
/* ── TILT CARD ────────────────────────────────────────────── */
// ✅ FIXED: only ONE style prop — previously had style={} style={} duplicate which React silently ignores the second
function TiltCard({ children, style = {}, className = "" }) {
  const ref = useRef();
  const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
  const onMove = (e) => {
    if (isTouch || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `translateY(-6px) rotateX(${-y*10}deg) rotateY(${x*10}deg) scale(1.02)`;
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "translateY(0) rotateX(0) rotateY(0) scale(1)";
  };
  return (
    <div
      ref={ref}
      className={"card-3d " + className}
      style={{ transition: "transform 0.15s ease, box-shadow 0.4s ease, border-color 0.4s ease", ...style }}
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
    if (!fields.name.trim())    return "Please enter your name.";
    if (!fields.email.trim())   return "Please enter your email.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return "Please enter a valid email.";
    if (!fields.message.trim()) return "Please enter a message.";
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) {
      setErrorMsg(err);
      setStatus("error");
      return;
    }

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

  // ✅ FIXED: single style prop on TiltCard — no className="no-3d" duplicate style conflict
  return (
   
     <div className="card-3d contact-card  " style={{ padding: isMobile ? 22 : 26 }}>
  <div className="corner-deco corner-tl" />
  <div className="corner-deco corner-br" />

  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: T.beigeLight, marginBottom: 18 }}>
    Send a message
  </h3>

  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

    <input
      className="contact-input"
      placeholder="Your name"
      name="name"
      maxLength={100}
      value={fields.name}
      onChange={handleChange}
      disabled={status === "sending"}
      autoComplete="name"
    />

    <input
      className="contact-input"
      placeholder="Your email"
      type="email"
      name="email"
      maxLength={150}
      value={fields.email}
      onChange={handleChange}
      disabled={status === "sending"}
      autoComplete="email"
    />

    <textarea
      className="contact-input"
      placeholder="Your message..."
      name="message"
      maxLength={2000}
      value={fields.message}
      onChange={handleChange}
      disabled={status === "sending"}
      rows={isMobile ? 3 : 4}
      style={{ resize: "vertical", fontFamily: "Syne, sans-serif" }}
    />

    {status === "error" && (
      <div style={{
        padding: "10px 14px",
        borderRadius: 8,
        background: "#ef444418",
        border: "1px solid #ef444444",
        color: "#fca5a5",
        fontSize: ".8rem",
        lineHeight: 1.5
      }}>
        ⚠ {errorMsg}
      </div>
    )}

    {status === "success" && (
      <div style={{
        padding: "10px 14px",
        borderRadius: 8,
        background: "#4ade8018",
        border: "1px solid #4ade8044",
        color: "#86efac",
        fontSize: ".8rem",
        lineHeight: 1.5
      }}>
        ✓ Message sent! I'll get back to you soon.
      </div>
    )}

    <button
      className="btn-glow"
      onClick={handleSubmit}
      disabled={status === "sending"}
      style={{
        width: "100%",
        justifyContent: "center",
        fontSize: ".84rem",
        background: btnBg,
        color: T.bg,
        fontWeight: 700,
        opacity: status === "sending" ? 0.7 : 1,
        cursor: status === "sending" ? "not-allowed" : "pointer",
      }}
    >
      {status === "sending" && (
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            border: `2px solid ${T.bg}44`,
            borderTop: `2px solid ${T.bg}`,
            animation: "spin .7s linear infinite",
            display: "inline-block",
          }}
        />
      )}
      {btnLabel}
    </button>

    <p style={{ color: T.muted, fontSize: ".72rem", textAlign: "center", lineHeight: 1.6 }}>
      Or email directly:{" "}
      <a href="mailto:kewataditya31@gmail.com" style={{ color: T.accent, textDecoration: "none" }}>
        kewataditya31@gmail.com
      </a>
    </p>

  </div>
</div>
    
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
  const [mousePos, setMousePos] = useState({ x:-999, y:-999 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [scrollPct, setScrollPct] = useState(0);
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

      let current = "about";
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.toLowerCase());
        if (el && el.getBoundingClientRect().top <= 160) {
          current = item.toLowerCase();
        }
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

  const px    = isMobile ? "20px" : isTablet ? "36px" : "60px";
  const secPY = isMobile ? "72px" : isTablet ? "90px" : "110px";
  const h2sz  = isMobile ? "2rem" : isTablet ? "2.3rem" : "2.7rem";

  return (
    <div onMouseMove={onMouseMove} style={{ minHeight:"100vh", position:"relative" }}>

      {/* Scroll progress bar */}
      <div className="scroll-progress" style={{ width: `${scrollPct}%` }} />

      {/* Cursor spotlight */}
      {!isMobile && (
        <div style={{
          position: "fixed", left: mousePos.x, top: mousePos.y,
          width: 360, height: 360, borderRadius: "50%",
          background: `radial-gradient(circle,${T.accent}0d 0%,transparent 70%)`,
          transform: "translate(-50%,-50%)", pointerEvents: "none",
          zIndex: -1, transition: "left .07s,top .07s",
        }} />
      )}

      {/* Drawer overlay */}
      <div className={"drawer-overlay"+(isDrawerOpen?" open":"")} onClick={() => setDrawerOpen(false)} />

      {/* Mobile drawer */}
      <div className={"mobile-drawer"+(isDrawerOpen?" open":"")}>
        <button aria-label="Close menu" onClick={() => setDrawerOpen(false)} style={{ position:"absolute", top:18, right:18, background:"none", border:"none", color:T.beige, fontSize:22, cursor:"pointer", lineHeight:1 }}>✕</button>
        {NAV_ITEMS.map(item => (
          <a key={item} href={"#"+item.toLowerCase()} className={"nav-link"+(activeSection===item.toLowerCase()?" active":"")} onClick={() => setDrawerOpen(false)}>{item}</a>
        ))}
        <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:8 }}>
          <span className="dot-pulse" /><span className="mono" style={{ fontSize:".68rem", color:T.beigeDim }}>available</span>
        </div>
        <div style={{ marginTop:"auto", display:"flex", gap:10 }}>
          <a aria-label="GitHub" href="https://github.com/Adityacodes07" target="_blank" rel="noreferrer" className="social-icon si-github"><FaGithub /></a>
          <a aria-label="LinkedIn" href="https://www.linkedin.com/in/aditya-kewat-bb2b38228/" target="_blank" rel="noreferrer" className="social-icon si-linkedin"><FaLinkedin /></a>
          <a aria-label="Email" href="#contact" onClick={() => setDrawerOpen(false)} className="social-icon si-email"><FaEnvelope /></a>
        </div>
      </div>

      {/* ════ NAVBAR ════ */}
      <nav style={{ position:"sticky", top:0, zIndex:200, display:"flex", justifyContent:"space-between", alignItems:"center", padding:`14px ${px}`, background:`${T.bg}d0`, backdropFilter:"blur(20px)", borderBottom:`1px solid ${T.border}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:9 }}>
          <div style={{ width:30, height:30, borderRadius:8, background:`linear-gradient(135deg,${T.accent},${T.cyan})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:800, color:T.bg, flexShrink:0 }}>A</div>
          <span style={{ fontWeight:700, fontSize:".98rem", color:T.beigeLight, letterSpacing:".04em" }}>Aditya<span style={{ color:T.accent }}>.dev</span></span>
        </div>
        {!isMobile && (
          <div style={{ display:"flex", gap:isTablet?24:36 }}>
            {NAV_ITEMS.map(item => (
              <a key={item} href={"#"+item.toLowerCase()} className={"nav-link"+(activeSection===item.toLowerCase()?" active":"")}>{item}</a>
            ))}
          </div>
        )}
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          {!isMobile && (
            <div style={{ display:"flex", alignItems:"center", gap:7 }}>
              <span className="dot-pulse" />
              <span className="mono" style={{ fontSize:".68rem", color:T.beigeDim }}>available</span>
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
      <section id="hero" className="grid-bg" style={{ minHeight:"100svh", display:"flex", flexDirection:"column", justifyContent:"center", padding:`${isMobile?"28px":secPY} ${px}`, position:"relative", overflow:"hidden" }}>
        <div className="orb-a" style={{ position:"absolute", top:"6%", left:"2%", width:isMobile?160:280, height:isMobile?160:280, borderRadius:"50%", background:`radial-gradient(circle,${T.accent}18,transparent 70%)`, pointerEvents:"none", zIndex:0 }} />
        <div className="orb-b" style={{ position:"absolute", bottom:"10%", right:"2%", width:isMobile?120:220, height:isMobile?120:220, borderRadius:"50%", background:`radial-gradient(circle,${T.cyan}18,transparent 70%)`, pointerEvents:"none", zIndex:0 }} />
        <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr":"1fr 1fr", alignItems:"center", gap: isMobile?0:32, position:"relative", zIndex:1 }}>
          {isMobile && (
            <motion.div initial={{ opacity:0, scale:.85 }} animate={{ opacity:1, scale:1 }} transition={{ duration:1 }} style={{ height:280, marginBottom:16 }}>
              <Canvas camera={{ position:[0,0,7], fov:45 }} dpr={[1,1.2]}>
                <ambientLight intensity={1.5} /><pointLight position={[5,5,5]} intensity={5} color={T.cyan} /><pointLight position={[-5,-3,5]} intensity={4} color={T.purple} /><pointLight position={[0,-5,-5]} intensity={3} color={T.accent} />
                <HelixOrb /><ParticlesField /><OrbitControls autoRotate autoRotateSpeed={0.8} enableZoom={false} enablePan={false} />
              </Canvas>
            </motion.div>
          )}
          <motion.div initial={{ opacity:0, x: isMobile?0:-50 }} animate={{ opacity:1, x:0 }} transition={{ duration:.9, ease:[.23,1,.32,1] }} style={{ display:"flex", flexDirection:"column", alignItems: isMobile?"center":"flex-start", textAlign: isMobile?"center":"left" }}>
            <span className="section-label">// Full-Stack Engineer</span>
            <h1 style={{ fontSize: isMobile?"2.3rem": isTablet?"3rem":"3.9rem", fontWeight:800, lineHeight:1.1, marginBottom:14 }}>Hi, I'm{" "}<span className="grad-beige">Aditya<br />Kewat</span></h1>
            <div style={{ marginBottom:18, minHeight:44, display:"flex", alignItems:"center" }}>
              <span className="mono" style={{ color:T.cyan, fontSize:".95rem" }}>$ </span>
              <TypeAnimation sequence={["MERN Stack Developer",2200,"Node.js Engineer",2200,"React Developer",2200]} speed={55} repeat={Infinity} wrapper="span" className="mono" style={{ color:T.beigeLight, fontSize: isMobile?".9rem":"1rem", marginLeft:6 }} />
            </div>
            <p style={{ color:T.beigeDim, lineHeight:1.8, maxWidth:440, marginBottom:26, fontSize: isMobile?".86rem":".92rem" }}>MERN Stack Developer Intern at Cozmotec, based in Indore, Madhya Pradesh. Building scalable full-stack web applications with clean REST APIs, secure authentication, and responsive UIs.</p>
            <div style={{ display:"flex", gap:10, marginBottom:24, flexWrap:"wrap", justifyContent: isMobile?"center":"flex-start" }}>
              <a href="/Aditya_Resume.pdf" download className="btn-glow btn-primary"><span>↓</span> Resume</a>
              <a href="#projects" className="btn-glow btn-outline">Projects →</a>
            </div>
            <div style={{ display:"flex", gap:10, justifyContent: isMobile?"center":"flex-start" }}>
              <a href="https://github.com/Adityacodes07" target="_blank" rel="noreferrer" className="social-icon si-github"><FaGithub /></a>
              <a href="https://www.linkedin.com/in/aditya-kewat-bb2b38228/" target="_blank" rel="noreferrer" className="social-icon si-linkedin"><FaLinkedin /></a>
              <a href="#contact" className="social-icon si-email"><FaEnvelope /></a>
            </div>
          </motion.div>
          {!isMobile && (
            <motion.div initial={{ opacity:0, scale:.85 }} animate={{ opacity:1, scale:1 }} transition={{ duration:1.1, delay:.2 }} style={{ height: isTablet?420:540 }}>
              <Canvas camera={{ position:[0,0,7], fov:45 }} dpr={[1,1.5]}>
                <ambientLight intensity={1.5} /><pointLight position={[5,5,5]} intensity={5} color={T.cyan} /><pointLight position={[-5,-3,5]} intensity={4} color={T.purple} /><pointLight position={[0,-5,-5]} intensity={3} color={T.accent} />
                <HelixOrb /><ParticlesField /><OrbitControls autoRotate autoRotateSpeed={0.8} enableZoom={false} enablePan={false} />
              </Canvas>
            </motion.div>
          )}
        </div>
      </section>

      {/* ════ ABOUT ════ */}
      <section id="about" style={{ padding:`${secPY} ${px}` }}>
        <motion.div initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.8 }}>
          <span className="section-label">// 01. who am I</span>
          <h2 style={{ fontSize:h2sz, fontWeight:800, marginBottom:32 }}><span className="grad-beige">About Me</span></h2>
          <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr":"1fr 1fr", gap:18 }}>
            <TiltCard style={{ padding: isMobile?22:30, gridRow: isMobile?"auto":"1 / 3" }}>
              <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
              <div style={{ width:56, height:56, borderRadius:14, background:`linear-gradient(135deg,${T.accent}33,${T.cyan}33)`, border:`1px solid ${T.accent}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, marginBottom:18 }}>👨‍💻</div>
              <h3 style={{ fontSize:"1.15rem", fontWeight:700, marginBottom:12, color:T.beigeLight }}>MERN Stack Developer</h3>
              <p style={{ color:T.beigeDim, lineHeight:1.9, marginBottom:14, fontSize:".88rem" }}>I'm a B.Tech CSE graduate from Gyan Ganga College of Technology, based in Indore, Madhya Pradesh. Currently working as a MERN Stack Developer Intern at Cozmotec, I build full-stack web applications, REST APIs, and authentication systems across MongoDB, Express.js, React.js, and Node.js.</p>
              <p style={{ color:T.beigeDim, lineHeight:1.9, fontSize:".88rem" }}>Across three internships — Cozmotec, DB Vertex, and Value Vertex — I've delivered responsive interfaces, real-time features, CRUD workflows, and API-integrated apps using clean, maintainable code.</p>
              <div style={{ marginTop:20, display:"flex", gap:7, flexWrap:"wrap" }}>
                {["MERN Stack","REST APIs","Authentication","Agile Collaboration","Fast Learner"].map(t => (
                  <span key={t} className="chip" style={{ color:T.accent, borderColor:`${T.accent}44`, background:`${T.accent}0d` }}>{t}</span>
                ))}
              </div>
            </TiltCard>
            <div style={{ display:"grid", gridTemplateColumns: isMobile?"repeat(3,1fr)":"1fr", gap:14 }}>
              {[{ value:"3", label:"Internships", color:T.cyan },{ value:"9+", label:"Projects", color:T.purple },{ value:"MERN", label:"Core Stack", color:T.accent }].map(({ value, label, color }) => (
                <TiltCard key={label} style={{ padding: isMobile?16:22 }}>
                  <div style={{ fontSize: isMobile?"1.5rem":"2.1rem", fontWeight:800, color, marginBottom:4 }}>{value}</div>
                  <div style={{ color:T.beigeDim, fontSize:".78rem", letterSpacing:".04em" }}>{label}</div>
                </TiltCard>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ════ EXPERIENCE & EDUCATION ════ */}
      <section id="experience" style={{ padding:`${secPY} ${px}`, background:`${T.surface}88` }}>
        <motion.div initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.8 }}>
          <span className="section-label">// 02. career & education</span>
          <h2 style={{ fontSize:h2sz, fontWeight:800, marginBottom:32 }}><span className="grad-cyan">Experience</span></h2>
          <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr": isTablet?"1fr":"repeat(3,1fr)", gap:18, marginBottom:48 }}>
            {experiences.map(({ role, company, mode, period, color, points }, i) => (
              <motion.div key={company+period} initial={{ opacity:0, y:50 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.6, delay:i*.1 }}>
                <TiltCard style={{ padding: isMobile?22:26, height:"100%", display:"flex", flexDirection:"column" }}>
                  <div className="project-glow" style={{ background:`radial-gradient(circle at 30% 30%,${color}14,transparent)` }} />
                  <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8, marginBottom:12, flexWrap:"wrap" }}>
                    {mode && <span className="chip mono" style={{ color, borderColor:`${color}44`, background:`${color}12`, padding:"3px 10px" }}>{mode}</span>}
                    <span className="mono" style={{ fontSize:".68rem", color:T.muted }}>{period}</span>
                  </div>
                  <h3 style={{ fontSize:"1.02rem", fontWeight:700, color:T.beigeLight, marginBottom:4 }}>{role}</h3>
                  <div className="mono" style={{ fontSize:".78rem", color:T.accent, marginBottom:14 }}>{company}</div>
                  <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:9, padding:0, margin:0, flex:1 }}>
                    {points.map(pt => (
                      <li key={pt} style={{ color:T.beigeDim, fontSize:".82rem", lineHeight:1.7, display:"flex", gap:8 }}>
                        <span style={{ color, flexShrink:0 }}>–</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </motion.div>
            ))}
          </div>

          <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr":"1.3fr 1fr", gap:18 }}>
            <div>
              <span className="section-label">// education</span>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {education.map(({ school, degree, location, period, color }) => (
                  <TiltCard key={school} style={{ padding: isMobile?20:22 }}>
                    <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12, flexWrap:"wrap", marginBottom:6 }}>
                      <h3 style={{ fontSize:".98rem", fontWeight:700, color:T.beigeLight }}>{school}</h3>
                      <span className="mono" style={{ fontSize:".68rem", color }}>{period}</span>
                    </div>
                    <p style={{ color:T.beigeDim, fontSize:".84rem", marginBottom:4 }}>{degree}</p>
                    <span className="mono" style={{ fontSize:".7rem", color:T.muted }}>{location}</span>
                  </TiltCard>
                ))}
              </div>
            </div>

            <div>
              <span className="section-label">// certifications</span>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                {certifications.map(({ name, issuer, color }) => (
                  <TiltCard key={name} style={{ padding: isMobile?20:22 }}>
                    <div style={{ display:"flex", alignItems:"flex-start", gap:12 }}>
                      <span style={{ color, fontSize:"1.1rem", lineHeight:1.3 }}>◆</span>
                      <div>
                        <h3 style={{ fontSize:".92rem", fontWeight:700, color:T.beigeLight, marginBottom:4 }}>{name}</h3>
                        <span className="mono" style={{ fontSize:".72rem", color:T.muted }}>{issuer}</span>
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
      <section id="skills" style={{ padding:`${secPY} ${px}` }}>
        <motion.div initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.8 }}>
          <span className="section-label">// 03. what I work with</span>
          <h2 style={{ fontSize:h2sz, fontWeight:800, marginBottom:32 }}><span className="grad-beige">Skills</span></h2>
          <div className="perspective-container" style={{ display:"grid", gridTemplateColumns: isMobile?"1fr": isTablet?"repeat(2,1fr)":"repeat(4,1fr)", gap:16 }}>
            {skillGroups.map(({ icon, label, color, skills, desc }, i) => (
              <motion.div key={label} initial={{ opacity:0, y:50 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.6, delay:i*.1 }}>
                <TiltCard style={{ padding:22, height:"100%" }}>
                  <div className="project-glow" style={{ background:`radial-gradient(circle,${color}12,transparent)` }} />
                  <div style={{ fontSize:22, marginBottom:12, color, textShadow:`0 0 16px ${color}66` }}>{icon}</div>
                  <h3 style={{ fontSize:".98rem", fontWeight:700, color:T.beigeLight, marginBottom:4 }}>{label}</h3>
                  <p style={{ color:T.muted, fontSize:".74rem", marginBottom:16, lineHeight:1.6 }}>{desc}</p>
                  <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
                    {skills.map((s, si) => (
                      <div key={s}>
                        <span className="mono" style={{ fontSize:".74rem", color:T.beigeDim }}>{s}</span>
                        <div style={{ height:3, background:T.border, borderRadius:2, marginTop:4 }}>
                          <div style={{ height:"100%", borderRadius:2, background:`linear-gradient(90deg,${color},${color}44)`, width:`${72+si*6}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
          <div style={{ marginTop:30, display:"flex", gap:9, flexWrap:"wrap" }}>
            {["React.js","Next.js","Node.js","Express.js","MongoDB","Redux Toolkit","Tailwind CSS","JavaScript","C++","REST APIs","JWT Auth","Socket.IO","Cloudinary","Razorpay","ImageKit.io","Git","GitHub","Antigravity","VS Code","Postman","Vercel","OOP","CRUD Operations","File Handling"].map(tech => (
              <span key={tech} className="chip mono" style={{ padding:"5px 12px", color:T.beigeDim, borderColor:T.border, background:T.card, cursor:"default", transition:"all .2s" }}
                onMouseEnter={e => { e.target.style.color=T.beigeLight; e.target.style.borderColor=`${T.accent}66`; e.target.style.transform="translateY(-2px)"; }}
                onMouseLeave={e => { e.target.style.color=T.beigeDim; e.target.style.borderColor=T.border; e.target.style.transform="translateY(0)"; }}
              >{tech}</span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ════ PROJECTS ════ */}
      <section id="projects" style={{ padding:`${secPY} ${px}`, background:`${T.surface}88` }}>
        <motion.div initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.8 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", gap:16, flexWrap:"wrap", marginBottom:28 }}>
            <div>
              <span className="section-label">// 04. what I've built</span>
              <h2 style={{ fontSize:h2sz, fontWeight:800 }}><span className="grad-cyan">Projects</span></h2>
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }} role="tablist" aria-label="Filter projects">
              {PROJECT_FILTERS.map(f => {
                const count = projects.filter(p => matchesFilter(p, f)).length;
                return (
                  <button
                    key={f}
                    role="tab"
                    aria-selected={projectFilter === f}
                    className={"filter-pill"+(projectFilter===f?" active":"")}
                    onClick={() => setProjectFilter(f)}
                  >
                    {f} <span style={{ opacity:0.65, fontSize:".66rem" }}>({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr": isTablet?"repeat(2,1fr)":"repeat(3,1fr)", gap:18 }}>
            {filteredProjects.map(({ title, tag, stack, desc, color, link }, i) => (
              <motion.div key={title} layout initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.5, delay:i*.05 }}
                style={{ ...(isTablet && filteredProjects.length % 2 === 1 && i === filteredProjects.length - 1 ? { gridColumn:"1 / -1", maxWidth:"50%", margin:"0 auto", width:"100%" } : {}) }}>
                <TiltCard style={{ padding: isMobile?22:26, display:"flex", flexDirection:"column", height:"100%", minHeight:250 }}>
                  <div className="project-glow" style={{ background:`radial-gradient(circle at 30% 30%,${color}14,transparent)` }} />
                  <div className="corner-deco corner-tl" /><div className="corner-deco corner-br" />
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
                    <span className="chip mono" style={{ color, borderColor:`${color}44`, background:`${color}12`, padding:"3px 10px" }}>{tag}</span>
                    {link && (
                      <a aria-label={`Open ${title} live demo`} href={link} target="_blank" rel="noreferrer" style={{ color:T.muted, fontSize:"1.1rem", textDecoration:"none", transition:"color .2s" }} onMouseEnter={e=>e.target.style.color=T.accent} onMouseLeave={e=>e.target.style.color=T.muted}>↗</a>
                    )}
                  </div>
                  <h3 style={{ fontSize:"1.1rem", fontWeight:700, color:T.beigeLight, marginBottom:10 }}>{title}</h3>
                  <p style={{ color:T.beigeDim, fontSize:".85rem", lineHeight:1.8, flex:1, marginBottom:18 }}>{desc}</p>
                  <div style={{ marginTop:"auto", display:"flex", flexDirection:"column", gap:10 }}>
                    <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                      {stack.map(s => (
                        <span key={s} className="chip mono" style={{ fontSize:".65rem", padding:"2px 7px", color:T.beigeDim, borderColor:T.border, background:T.surface }}>{s}</span>
                      ))}
                    </div>
                    {link && (
                      <div>
                        <a href={link} target="_blank" rel="noreferrer" className="btn-glow btn-outline" style={{ fontSize:".72rem", padding:"6px 12px" }}>Live Demo ↗</a>
                      </div>
                    )}
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ════ CONTACT ════ */}
      <section id="contact" style={{ padding:`${secPY} ${px}` }}>
        <motion.div initial={{ opacity:0, y:40 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:.8 }}>
          <span className="section-label">// 05. get in touch</span>
          <h2 style={{ fontSize:h2sz, fontWeight:800, marginBottom:12 }}><span className="grad-beige">Contact</span></h2>
          <p style={{ color:T.beigeDim, marginBottom:32, maxWidth:460, lineHeight:1.8, fontSize:".88rem" }}>
            Open to full-time roles, freelance projects, and interesting collaborations.
          </p>
          <div style={{ display:"grid", gridTemplateColumns: isMobile?"1fr":"1fr 1fr", gap:18 }}>
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {[
                { icon:"✉", label:"Email",    val:"kewataditya31@gmail.com", href:"mailto:kewataditya31@gmail.com", color:T.purple },
                { icon:"⌥", label:"GitHub",   val:"Adityacodes07",           href:"https://github.com/Adityacodes07",                    color:T.beige },
                { icon:"◈", label:"LinkedIn", val:"aditya-kewat",            href:"https://www.linkedin.com/in/aditya-kewat-bb2b38228/", color:T.cyan },
                { icon:"◎", label:"Location", val:"Indore, Madhya Pradesh",  href:null,                                                  color:T.accent },
              ].map(({ icon, label, val, href, color }) => (
                <TiltCard key={label} style={{ padding:18 }}>
                  {href ? (
                    <a href={href} target="_blank" rel="noreferrer" style={{ display:"flex", alignItems:"center", gap:14, textDecoration:"none" }}>
                      <div style={{ width:40, height:40, borderRadius:10, background:`${color}1a`, border:`1px solid ${color}33`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, color, flexShrink:0 }}>{icon}</div>
                      <div style={{ minWidth:0, flex:1 }}>
                        <div style={{ fontSize:".66rem", color:T.muted, marginBottom:2, letterSpacing:".1em", textTransform:"uppercase" }}>{label}</div>
                        <div className="mono" style={{ color:T.beige, fontSize:".8rem", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{val}</div>
                      </div>
                      <span style={{ color:T.muted, fontSize:15, flexShrink:0 }}>→</span>
                    </a>
                  ) : (
                    <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                      <div style={{ width:40, height:40, borderRadius:10, background:`${color}1a`, border:`1px solid ${color}33`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, color, flexShrink:0 }}>{icon}</div>
                      <div style={{ minWidth:0, flex:1 }}>
                        <div style={{ fontSize:".66rem", color:T.muted, marginBottom:2, letterSpacing:".1em", textTransform:"uppercase" }}>{label}</div>
                        <div className="mono" style={{ color:T.beige, fontSize:".8rem", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{val}</div>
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
      <footer style={{ padding:`24px ${px}`, borderTop:`1px solid ${T.border}`, background:T.bg }}>
        <div style={{ display:"flex", flexDirection: isMobile?"column":"row", justifyContent:"space-between", alignItems:"center", gap: isMobile?14:0, textAlign: isMobile?"center":"left" }}>
          <div style={{ display:"flex", alignItems:"center", gap:9 }}>
            <div style={{ width:22, height:22, borderRadius:6, background:`linear-gradient(135deg,${T.accent},${T.cyan})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:800, color:T.bg }}>A</div>
            <span className="mono" style={{ color:T.beigeDim, fontSize:".74rem" }}>Aditya Kewat · {new Date().getFullYear()}</span>
          </div>
          <span className="mono" style={{ color:T.muted, fontSize:".66rem" }}>React · Three.js · Framer Motion</span>
          <div style={{ display:"flex", gap:18 }}>
            <a href="https://github.com/Adityacodes07" target="_blank" rel="noreferrer" className="footer-link">GitHub</a>
            <a href="https://www.linkedin.com/in/aditya-kewat-bb2b38228/" target="_blank" rel="noreferrer" className="footer-link">LinkedIn</a>
            <a href="mailto:kewataditya31@gmail.com" className="footer-link">Email</a>
          </div>
        </div>
      </footer>
      {/* ════ BACK TO TOP ════ */}
      {showTop && (
        <button
          aria-label="Back to top"
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          ↑
        </button>
      )}
    </div>
  );
}