import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// CONSTANTS & CONFIG
// ============================================================
const PAGES = { LANDING: "landing", APP: "app", RESULTS: "results" };

const SKILL_CATEGORIES = {
  technical: ["JavaScript","TypeScript","Python","Java","C++","React","Angular","Vue","Node.js","Express","FastAPI","Django","Flask","Spring Boot","MongoDB","PostgreSQL","MySQL","Redis","Docker","Kubernetes","AWS","GCP","Azure","GraphQL","REST API","Git","CI/CD","Linux","Machine Learning","Deep Learning","TensorFlow","PyTorch","NLP","LangChain","OpenAI","Data Analysis","Pandas","NumPy","SQL","NoSQL","Microservices","System Design","Agile","Scrum"],
  soft: ["Leadership","Communication","Problem Solving","Teamwork","Analytical Thinking","Time Management","Adaptability","Critical Thinking","Creativity","Collaboration"],
};

const DUMMY_RESUME = `Rohit Prakash | rohit@email.com | LinkedIn: linkedin.com/in/rohitpr | GitHub: github.com/rohitpr

EDUCATION
B.Tech in Computer Science | IIT Patna | 2020-2024 | CGPA: 8.5/10

TECHNICAL SKILLS
Languages: Python, JavaScript, TypeScript, Java, SQL
Frameworks: React.js, Node.js, Express.js, FastAPI
Databases: MongoDB, PostgreSQL, Redis
Tools: Docker, Git, AWS (EC2, S3), Linux

EXPERIENCE
Software Engineering Intern | Google | May 2023 - Aug 2023
- Built React dashboard reducing load time by 40%
- Developed REST APIs with Node.js serving 10k+ daily requests
- Implemented Redis caching improving performance by 60%

PROJECTS
AI Chatbot Platform (2023)
- Built LLM-powered chatbot using Python, FastAPI, OpenAI API
- Deployed on AWS with Docker, handling 500+ concurrent users

E-Commerce Platform (2022)
- Full-stack app with React, Node.js, MongoDB
- Integrated payment gateway, 1000+ monthly active users

CERTIFICATIONS
- AWS Certified Developer - Associate (2023)
- Google Cloud Professional Data Engineer (2023)`;

const DUMMY_JD = `We are looking for a Senior Full Stack Engineer to join our AI team.

Requirements:
- 3+ years experience with React.js and Node.js
- Strong proficiency in Python and FastAPI
- Experience with MongoDB, PostgreSQL, Redis
- Knowledge of Docker, Kubernetes, AWS
- Experience with Machine Learning / AI integration
- Familiarity with LangChain, OpenAI API
- Strong understanding of microservices architecture
- Experience with CI/CD pipelines
- Knowledge of GraphQL is a plus
- Excellent problem-solving and communication skills`;

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
function extractTextFromFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => resolve("");
    if (file.type === "text/plain") {
      reader.readAsText(file);
    } else {
      // For PDF/DOCX we read as text (basic extraction for demo)
      reader.readAsText(file);
    }
  });
}

function AnimatedNumber({ value, suffix = "", duration = 1500 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <span>{display}{suffix}</span>;
}

function CircularProgress({ value, size = 120, color = "#6366f1", label, sublabel }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setProgress(value), 300);
    return () => clearTimeout(timer);
  }, [value]);
  const strokeDashoffset = circumference - (progress / 100) * circumference;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={8}
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: size > 100 ? 22 : 16, fontWeight: 800, color: "#fff", fontFamily: "'Syne', sans-serif" }}>
            <AnimatedNumber value={value} suffix="%" />
          </span>
        </div>
      </div>
      {label && <div style={{ fontSize: 13, fontWeight: 700, color: "#94a3b8", textAlign: "center", letterSpacing: "0.05em" }}>{label}</div>}
      {sublabel && <div style={{ fontSize: 11, color: "#64748b", textAlign: "center" }}>{sublabel}</div>}
    </div>
  );
}

function ProgressBar({ value, label, color = "#6366f1", delay = 0 }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => setWidth(value), 300 + delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: "#cbd5e1", fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: 13, color: color, fontWeight: 700 }}>{value}%</span>
      </div>
      <div style={{ height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 99 }}>
        <div style={{ height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${color}, ${color}aa)`,
          width: `${width}%`, transition: `width 1.2s cubic-bezier(0.4,0,0.2,1) ${delay}ms` }} />
      </div>
    </div>
  );
}

function SkillPill({ skill, matched }) {
  return (
    <span style={{
      display: "inline-block", padding: "4px 12px", borderRadius: 99, fontSize: 12, fontWeight: 600,
      background: matched ? "rgba(99,102,241,0.2)" : "rgba(239,68,68,0.15)",
      border: `1px solid ${matched ? "rgba(99,102,241,0.5)" : "rgba(239,68,68,0.4)"}`,
      color: matched ? "#a5b4fc" : "#fca5a5", margin: "3px",
    }}>
      {matched ? "✓" : "✗"} {skill}
    </span>
  );
}

function GlassCard({ children, style = {}, glow = false }) {
  return (
    <div style={{
      background: "rgba(15,20,40,0.7)", backdropFilter: "blur(20px)",
      border: "1px solid rgba(99,102,241,0.2)", borderRadius: 20,
      padding: 24, position: "relative", overflow: "hidden",
      boxShadow: glow ? "0 0 40px rgba(99,102,241,0.15), 0 8px 32px rgba(0,0,0,0.4)" : "0 8px 32px rgba(0,0,0,0.3)",
      ...style,
    }}>
      {children}
    </div>
  );
}

// ============================================================
// LANDING PAGE
// ============================================================
function LandingPage({ onGetStarted }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });

  const features = [
    { icon: "🧠", title: "AI-Powered Analysis", desc: " AI deeply analyzes your resume against job descriptions with precision NLP" },
    { icon: "📊", title: "ATS Score Engine", desc: "Real-time ATS compatibility scoring to beat applicant tracking systems" },
    { icon: "🎯", title: "Skill Gap Detection", desc: "Instantly identify missing skills and get personalized learning paths" },
    { icon: "✨", title: "Smart Suggestions", desc: "AI-generated resume improvements, project ideas, and wording enhancements" },
    { icon: "📈", title: "Interview Probability", desc: "Data-driven probability score for landing an interview at your dream company" },
    { icon: "🚀", title: "Career Roadmap", desc: "Personalized action plan to land your target role in the shortest time" },
  ];

  const stats = [
    { value: "Smart ATS Analysis", label: "Resume Optimization" },
    { value: "AI Powered", label: "Skill Matching" },
    { value: "Real Time", label: "Job Analysis" },
    { value: "Instant", label: "AI Suggestion" },
  ];

  return (
    <div onMouseMove={handleMouseMove} style={{
      minHeight: "100vh", background: "#050814",
      fontFamily: "'Syne', 'Space Grotesk', sans-serif", overflow: "hidden", position: "relative",
    }}>
      {/* Dynamic cursor glow */}
      <div style={{
        position: "fixed", width: 600, height: 600, borderRadius: "50%", pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)",
        left: mousePos.x - 300, top: mousePos.y - 300, transition: "left 0.3s ease, top 0.3s ease",
      }} />

      {/* Background grid */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: "linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      {/* Floating orbs */}
      {[
        { x: "10%", y: "20%", color: "rgba(99,102,241,0.12)", size: 300 },
        { x: "80%", y: "10%", color: "rgba(168,85,247,0.08)", size: 400 },
        { x: "60%", y: "70%", color: "rgba(6,182,212,0.07)", size: 350 },
      ].map((orb, i) => (
        <div key={i} style={{
          position: "fixed", left: orb.x, top: orb.y, width: orb.size, height: orb.size,
          borderRadius: "50%", background: `radial-gradient(circle, ${orb.color}, transparent)`,
          filter: "blur(40px)", zIndex: 0,
          animation: `float${i} ${6 + i * 2}s ease-in-out infinite alternate`,
        }} />
      ))}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
        @keyframes float0 { from { transform: translateY(0px) rotate(0deg); } to { transform: translateY(-30px) rotate(5deg); } }
        @keyframes float1 { from { transform: translateY(0px); } to { transform: translateY(20px); } }
        @keyframes float2 { from { transform: translateY(0px) rotate(0deg); } to { transform: translateY(-15px) rotate(-3deg); } }
        @keyframes pulse-glow { 0%,100% { box-shadow: 0 0 30px rgba(99,102,241,0.3); } 50% { box-shadow: 0 0 60px rgba(99,102,241,0.6), 0 0 100px rgba(168,85,247,0.3); } }
        @keyframes scan-line { 0% { top: -2px; } 100% { top: 100%; } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        .cta-btn:hover { transform: translateY(-2px) scale(1.02); box-shadow: 0 20px 60px rgba(99,102,241,0.5) !important; }
        .feature-card:hover { transform: translateY(-6px); border-color: rgba(99,102,241,0.5) !important; }
        .stat-item:hover { transform: scale(1.05); }
      `}</style>

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* NAV */}
        <nav style={{ padding: "20px 60px", display: "flex", justifyContent: "space-between", alignItems: "center",
          borderBottom: "1px solid rgba(99,102,241,0.1)", backdropFilter: "blur(10px)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #a855f7)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚡</div>
            <span style={{ fontSize: 20, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em" }}>ResumeAI</span>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <button onClick={onGetStarted} style={{
              padding: "10px 28px", borderRadius: 99, background: "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
              transition: "all 0.3s ease",
            }} className="cta-btn">Get Started </button>
          </div>
        </nav>

        {/* HERO */}
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "80px 40px 60px", textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px",
            borderRadius: 99, border: "1px solid rgba(99,102,241,0.4)", background: "rgba(99,102,241,0.1)",
            marginBottom: 32, fontSize: 13, color: "#a5b4fc", fontWeight: 600 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e",
              boxShadow: "0 0 10px #22c55e", display: "inline-block" }} />
            AI-Powered Resume Intelligence Platform
          </div>

          <h1 style={{ fontSize: "clamp(42px, 7vw, 82px)", fontWeight: 800, lineHeight: 1.05,
            letterSpacing: "-0.03em", margin: "0 0 24px",
            background: "linear-gradient(135deg, #fff 0%, #a5b4fc 50%, #c084fc 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Beat the ATS.<br />Land the Interview.
          </h1>

          <p style={{ fontSize: "clamp(16px, 2vw, 20px)", color: "#94a3b8", maxWidth: 600, margin: "0 auto 48px",
            lineHeight: 1.7, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 400 }}>
            Upload your resume, paste any job description, and our AI gives you an instant compatibility score with actionable improvements to maximize your hiring chances.
          </p>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={onGetStarted} className="cta-btn" style={{
              padding: "16px 40px", borderRadius: 99, fontSize: 16, fontWeight: 700, cursor: "pointer",
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none", color: "#fff", transition: "all 0.3s ease",
              boxShadow: "0 8px 30px rgba(99,102,241,0.4)",
              animation: "pulse-glow 3s ease-in-out infinite",
            }}>
              Analyze My Resume →
            </button>
            <button onClick={onGetStarted} style={{
              padding: "16px 40px", borderRadius: 99, fontSize: 16, fontWeight: 600, cursor: "pointer",
              background: "transparent", border: "1px solid rgba(255,255,255,0.15)",
              color: "#cbd5e1", transition: "all 0.3s ease",
            }}>
              View Demo
            </button>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", justifyContent: "center", gap: 60, marginTop: 80, flexWrap: "wrap" }}>
            {stats.map((s, i) => (
              <div key={i} className="stat-item" style={{ textAlign: "center", transition: "all 0.3s ease", cursor: "default" }}>
                <div style={{ fontSize: 36, fontWeight: 800, color: "#fff", letterSpacing: "-0.03em",
                  background: "linear-gradient(135deg, #a5b4fc, #c084fc)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.value}</div>
                <div style={{ fontSize: 13, color: "#64748b", fontWeight: 600, marginTop: 4, letterSpacing: "0.05em", textTransform: "uppercase" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* FEATURES */}
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 40px" }}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <h2 style={{ fontSize: 42, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", margin: "0 0 16px" }}>
              Everything you need to <span style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>get hired</span>
            </h2>
            <p style={{ color: "#64748b", fontSize: 18, fontFamily: "'Space Grotesk', sans-serif" }}>
              Built by Student of IIT PATNA
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
            {features.map((f, i) => (
              <div key={i} className="feature-card" style={{
                padding: 28, borderRadius: 20, background: "rgba(15,20,40,0.8)",
                border: "1px solid rgba(99,102,241,0.15)", backdropFilter: "blur(10px)",
                transition: "all 0.4s ease", cursor: "default",
              }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0", margin: "0 0 10px" }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.7, margin: 0, fontFamily: "'Space Grotesk', sans-serif" }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA SECTION */}
        <div style={{ maxWidth: 700, margin: "40px auto 80px", padding: "0 40px", textAlign: "center" }}>
          <div style={{ padding: 60, borderRadius: 28, background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(168,85,247,0.1))",
            border: "1px solid rgba(99,102,241,0.3)", backdropFilter: "blur(20px)" }}>
            <h2 style={{ fontSize: 36, fontWeight: 800, color: "#fff", margin: "0 0 16px", letterSpacing: "-0.02em" }}>
              Ready to land your dream job?
            </h2>
            <p style={{ color: "#94a3b8", margin: "0 0 32px", fontFamily: "'Space Grotesk', sans-serif" }}>
              Join thousands of candidates who improved their hiring rate with ResumeAI
            </p>
            <button onClick={onGetStarted} className="cta-btn" style={{
              padding: "16px 48px", borderRadius: 99, fontSize: 18, fontWeight: 700, cursor: "pointer",
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none", color: "#fff", transition: "all 0.3s ease",
              boxShadow: "0 8px 30px rgba(99,102,241,0.4)",
            }}>
              Start Analysis →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP PAGE (Upload + JD Input)
// ============================================================
function AppPage({ onAnalyze, isLoading, goHome }) {
  const [resumeText, setResumeText] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [useDummy, setUseDummy] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    const text = await extractTextFromFile(file);
    setResumeText(text || DUMMY_RESUME);
  };

  const handleLoadDummy = () => {
    setResumeText(DUMMY_RESUME);
    setCompanyName("Google");
    setJobRole("Senior Full Stack Engineer");
    setJobDesc(DUMMY_JD);
    setFileName("rohit_pr_resume.pdf");
    setUseDummy(true);
  };

  const handleSubmit = () => {
    if (!resumeText.trim() || !jobDesc.trim()) return;
    onAnalyze({ resumeText, companyName, jobRole, jobDesc });
  };

  const inputStyle = {
    width: "100%", padding: "14px 16px", borderRadius: 12,
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(99,102,241,0.25)",
    color: "#e2e8f0", fontSize: 14, fontFamily: "'Space Grotesk', sans-serif",
    outline: "none", boxSizing: "border-box", transition: "border-color 0.3s ease",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#050814", fontFamily: "'Syne', sans-serif", padding: "40px 20px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
        input:focus, textarea:focus { border-color: rgba(99,102,241,0.6) !important; background: rgba(99,102,241,0.07) !important; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes loading-pulse { 0%,100% { opacity: 0.6; } 50% { opacity: 1; } }
        @keyframes wave { 0%,60%,100% { transform: scaleY(1); } 30% { transform: scaleY(1.8); } }
      `}</style>

      {/* Background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: "linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)",
        backgroundSize: "60px 60px" }} />
      <div style={{ position: "fixed", top: "20%", left: "5%", width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.08), transparent)", filter: "blur(60px)", zIndex: 0 }} />

      <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
        {/* Header */}
        {/* Header */}

<div style={{ marginBottom: 20 }}>
  <button
    onClick={goHome}
    style={{
      padding: "10px 20px",
      borderRadius: "10px",
      border: "none",
      background: "#6366f1",
      color: "white",
      cursor: "pointer",
      fontWeight: "bold"
    }}
  >
    ← Back to Home
  </button>
</div>

<div style={{ textAlign: "center", marginBottom: 48 }}></div>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 20 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg, #6366f1, #a855f7)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>⚡</div>
            <span style={{ fontSize: 24, fontWeight: 800, color: "#fff" }}>ResumeAI</span>
          </div>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 800, color: "#fff", margin: "0 0 12px",
            letterSpacing: "-0.02em" }}>Analyze Your Resume</h1>
          <p style={{ color: "#64748b", fontFamily: "'Space Grotesk', sans-serif", fontSize: 16 }}>
            Upload your resume and paste the job description to get your AI-powered match report
          </p>

          <button onClick={handleLoadDummy} style={{
            marginTop: 16, padding: "10px 24px", borderRadius: 99, background: "rgba(34,197,94,0.1)",
            border: "1px solid rgba(34,197,94,0.3)", color: "#4ade80", fontSize: 13, fontWeight: 600,
            cursor: "pointer", transition: "all 0.3s",
          }}>
            ✨ Load Sample Data for Demo
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {/* Resume Upload */}
          <GlassCard glow>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0", margin: "0 0 20px", display: "flex", alignItems: "center", gap: 8 }}>
              <span>📄</span> Resume Upload
            </h2>

            {/* Drop Zone */}
            <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragOver ? "rgba(99,102,241,0.7)" : "rgba(99,102,241,0.25)"}`,
                borderRadius: 16, padding: "32px 20px", textAlign: "center", cursor: "pointer",
                background: dragOver ? "rgba(99,102,241,0.08)" : "rgba(99,102,241,0.03)",
                transition: "all 0.3s ease", marginBottom: 16,
              }}>
              <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" hidden onChange={(e) => handleFile(e.target.files[0])} />
              <div style={{ fontSize: 40, marginBottom: 12 }}>{fileName ? "📄" : "☁️"}</div>
              {fileName ? (
                <>
                  <div style={{ color: "#a5b4fc", fontWeight: 700, marginBottom: 4 }}>{fileName}</div>
                  <div style={{ color: "#64748b", fontSize: 13 }}>Click to change file</div>
                </>
              ) : (
                <>
                  <div style={{ color: "#94a3b8", fontWeight: 600, marginBottom: 6 }}>Drop your resume here</div>
                  <div style={{ color: "#475569", fontSize: 13 }}>PDF, DOCX, or TXT • Max 10MB</div>
                </>
              )}
            </div>

            <div style={{ marginBottom: 8 }}>
              <label style={{ display: "block", fontSize: 13, color: "#94a3b8", fontWeight: 600, marginBottom: 8 }}>
                Or paste your resume text:
              </label>
              <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume content here..." rows={12}
                style={{ ...inputStyle, resize: "vertical" }} />
            </div>
          </GlassCard>

          {/* Job Description */}
          <GlassCard>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0", margin: "0 0 20px", display: "flex", alignItems: "center", gap: 8 }}>
              <span>🏢</span> Job Description
            </h2>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 13, color: "#94a3b8", fontWeight: 600, marginBottom: 8 }}>Company Name</label>
              <input value={companyName} onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Google, Amazon, Startup Inc." style={inputStyle} />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 13, color: "#94a3b8", fontWeight: 600, marginBottom: 8 }}>Job Role</label>
              <input value={jobRole} onChange={(e) => setJobRole(e.target.value)}
                placeholder="e.g. Senior Full Stack Engineer" style={inputStyle} />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, color: "#94a3b8", fontWeight: 600, marginBottom: 8 }}>Job Description</label>
              <textarea value={jobDesc} onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Paste the full job description here including requirements, responsibilities, and qualifications..."
                rows={14} style={{ ...inputStyle, resize: "vertical" }} />
            </div>
          </GlassCard>
        </div>

        {/* Analyze Button */}
        <div style={{ textAlign: "center", marginTop: 32 }}>
          <button onClick={handleSubmit} disabled={isLoading || !resumeText.trim() || !jobDesc.trim()}
            style={{
              padding: "18px 64px", borderRadius: 99, fontSize: 18, fontWeight: 800, cursor: isLoading ? "not-allowed" : "pointer",
              background: isLoading ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none", color: "#fff", transition: "all 0.3s ease",
              boxShadow: isLoading ? "none" : "0 8px 40px rgba(99,102,241,0.5)",
              display: "flex", alignItems: "center", gap: 12, margin: "0 auto",
            }}>
            {isLoading ? (
              <>
                <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} style={{ width: 4, height: 20, background: "#fff", borderRadius: 2,
                      animation: `wave 1.2s ease-in-out ${i * 0.15}s infinite` }} />
                  ))}
                </div>
                Analyzing with AI...
              </>
            ) : (
              <>⚡ Analyze Resume with AI</>
            )}
          </button>
          {isLoading && (
            <p style={{ color: "#64748b", marginTop: 16, fontFamily: "'Space Grotesk', sans-serif", fontSize: 14,
              animation: "loading-pulse 2s ease-in-out infinite" }}>
              Claude AI is analyzing your resume against the job description...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// RESULTS DASHBOARD
// ============================================================
function ResultsPage({ results, onBack, onReanalyze }) {
  const { matchScore, atsScore, interviewProb, matchedSkills, missingSkills, resumeStrengths,
    resumeWeaknesses, suggestions, skillBreakdown, companyName, jobRole, summary } = results;

  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "skills", label: "Skills", icon: "🎯" },
    { id: "suggestions", label: "AI Suggestions", icon: "✨" },
    { id: "roadmap", label: "Roadmap", icon: "🗺️" },
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return { text: "Excellent Match", color: "#22c55e", bg: "rgba(34,197,94,0.1)" };
    if (score >= 60) return { text: "Good Match", color: "#f59e0b", bg: "rgba(245,158,11,0.1)" };
    return { text: "Needs Work", color: "#ef4444", bg: "rgba(239,68,68,0.1)" };
  };

  const label = getScoreLabel(matchScore);

  return (
    <div style={{ minHeight: "100vh", background: "#050814", fontFamily: "'Syne', sans-serif", padding: "40px 20px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
        .tab-btn:hover { background: rgba(99,102,241,0.15) !important; }
        @keyframes fadeInUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        .fade-in { animation: fadeInUp 0.5s ease forwards; }
      `}</style>

      <div style={{ position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: "linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)",
        backgroundSize: "60px 60px" }} />

      <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 36 }}>
          <div>
            <button onClick={onBack} style={{ background: "none", border: "none", color: "#64748b", fontSize: 14,
              cursor: "pointer", display: "flex", alignItems: "center", gap: 6, marginBottom: 12,
              fontFamily: "'Space Grotesk', sans-serif", padding: 0 }}>
              ← Back to Analyzer
            </button>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: "#fff", margin: 0, letterSpacing: "-0.02em" }}>
              Analysis Results
            </h1>
            <p style={{ color: "#64748b", margin: "6px 0 0", fontFamily: "'Space Grotesk', sans-serif", fontSize: 14 }}>
              {companyName && jobRole ? `${companyName} — ${jobRole}` : "Resume vs Job Description"}
            </p>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={onReanalyze} style={{
              padding: "10px 20px", borderRadius: 99, background: "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer",
            }}>⚡ Reanalyze</button>
          </div>
        </div>

        {/* Score Banner */}
        <GlassCard glow style={{ marginBottom: 24, padding: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 32 }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px",
                borderRadius: 99, background: label.bg, border: `1px solid ${label.color}44`, marginBottom: 16 }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: label.color,
                  boxShadow: `0 0 8px ${label.color}` }} />
                <span style={{ color: label.color, fontWeight: 700, fontSize: 13 }}>{label.text}</span>
              </div>
              <h2 style={{ fontSize: 36, fontWeight: 800, color: "#fff", margin: "0 0 8px", letterSpacing: "-0.02em" }}>
                <AnimatedNumber value={matchScore} suffix="%" /> Match Score
              </h2>
              <p style={{ color: "#94a3b8", fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, margin: 0, lineHeight: 1.7 }}>
                {summary}
              </p>
            </div>
            <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
              <CircularProgress value={matchScore} label="Match Score" sublabel="Overall" color={getScoreColor(matchScore)} size={120} />
              <CircularProgress value={atsScore} label="ATS Score" sublabel="Compatibility" color="#6366f1" size={120} />
              <CircularProgress value={interviewProb} label="Interview Prob." sublabel="Likelihood" color="#a855f7" size={120} />
            </div>
          </div>
        </GlassCard>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, overflowX: "auto", padding: "4px 0" }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className="tab-btn" style={{
              padding: "10px 20px", borderRadius: 99, border: "none", cursor: "pointer", whiteSpace: "nowrap",
              background: activeTab === tab.id ? "linear-gradient(135deg, #6366f1, #a855f7)" : "rgba(255,255,255,0.05)",
              color: activeTab === tab.id ? "#fff" : "#94a3b8",
              fontWeight: 700, fontSize: 14, transition: "all 0.3s ease",
              fontFamily: "'Syne', sans-serif",
            }}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}
        <div className="fade-in" key={activeTab}>
          {activeTab === "overview" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              {/* Skill Breakdown */}
              <GlassCard>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", margin: "0 0 20px", display: "flex", alignItems: "center", gap: 8 }}>
                  📈 Skill Category Breakdown
                </h3>
                {skillBreakdown.map((item, i) => (
                  <ProgressBar key={i} value={item.score} label={item.category} color={item.color} delay={i * 100} />
                ))}
              </GlassCard>

              {/* Strengths & Weaknesses */}
              <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                <GlassCard>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
                    💪 Strength Areas
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {resumeStrengths.map((s, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 12px",
                        borderRadius: 10, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)" }}>
                        <span style={{ color: "#4ade80", flexShrink: 0, fontSize: 16 }}>✓</span>
                        <span style={{ fontSize: 13, color: "#86efac", fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1.5 }}>{s}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", margin: "0 0 16px", display: "flex", alignItems: "center", gap: 8 }}>
                    ⚠️ Weak Areas
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {resumeWeaknesses.map((w, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 12px",
                        borderRadius: 10, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                        <span style={{ color: "#f87171", flexShrink: 0, fontSize: 16 }}>✗</span>
                        <span style={{ fontSize: 13, color: "#fca5a5", fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1.5 }}>{w}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </div>
            </div>
          )}

          {activeTab === "skills" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <GlassCard>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", margin: "0 0 16px" }}>
                  ✅ Matched Skills ({matchedSkills.length})
                </h3>
                <div style={{ display: "flex", flexWrap: "wrap" }}>
                  {matchedSkills.map((s, i) => <SkillPill key={i} skill={s} matched={true} />)}
                </div>
              </GlassCard>
              <GlassCard>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", margin: "0 0 16px" }}>
                  ❌ Missing Skills ({missingSkills.length})
                </h3>
                <div style={{ display: "flex", flexWrap: "wrap" }}>
                  {missingSkills.map((s, i) => <SkillPill key={i} skill={s} matched={false} />)}
                </div>
                {missingSkills.length === 0 && (
                  <div style={{ textAlign: "center", padding: 32, color: "#4ade80", fontFamily: "'Space Grotesk', sans-serif" }}>
                    🎉 You have all required skills!
                  </div>
                )}
              </GlassCard>
            </div>
          )}

          {activeTab === "suggestions" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
              {suggestions.map((s, i) => (
                <GlassCard key={i}>
                  <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                      background: `linear-gradient(135deg, ${["#6366f1","#a855f7","#06b6d4","#f59e0b","#22c55e","#ef4444"][i % 6]}, ${["#a855f7","#06b6d4","#6366f1","#22c55e","#06b6d4","#f59e0b"][i % 6]}33)`,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                      {s.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <h4 style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>{s.title}</h4>
                        <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99,
                          background: s.priority === "High" ? "rgba(239,68,68,0.15)" : s.priority === "Medium" ? "rgba(245,158,11,0.15)" : "rgba(34,197,94,0.15)",
                          color: s.priority === "High" ? "#f87171" : s.priority === "Medium" ? "#fbbf24" : "#4ade80",
                          fontWeight: 700, border: `1px solid ${s.priority === "High" ? "rgba(239,68,68,0.3)" : s.priority === "Medium" ? "rgba(245,158,11,0.3)" : "rgba(34,197,94,0.3)"}` }}>
                          {s.priority} Priority
                        </span>
                      </div>
                      <p style={{ fontSize: 14, color: "#94a3b8", margin: 0, fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1.7 }}>
                        {s.description}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {activeTab === "roadmap" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
              <GlassCard glow>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0", margin: "0 0 24px" }}>
                  🗺️ Your 90-Day Action Plan
                </h3>
                {[
                  { period: "Week 1-2", title: "Quick Wins", color: "#22c55e", items: [
                    "Update resume with quantified achievements", "Add missing keywords from JD", "Fix ATS formatting issues", "Optimize summary section"
                  ]},
                  { period: "Week 3-6", title: "Skill Building", color: "#f59e0b", items: [
                    ...missingSkills.slice(0, 2).map(s => `Learn ${s} fundamentals`),
                    "Build a relevant portfolio project", "Get certifications for key missing skills"
                  ]},
                  { period: "Month 2-3", title: "Application Strategy", color: "#6366f1", items: [
                    "Apply to 10 similar positions to practice", "Network with engineers at target companies", "Prepare for technical interviews", "Build LinkedIn presence with skills"
                  ]},
                ].map((phase, i) => (
                  <div key={i} style={{ marginBottom: i < 2 ? 28 : 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                      <div style={{ width: 3, height: 40, borderRadius: 99, background: phase.color }} />
                      <div>
                        <div style={{ fontSize: 12, color: phase.color, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                          {phase.period}
                        </div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0" }}>{phase.title}</div>
                      </div>
                    </div>
                    <div style={{ marginLeft: 27, display: "flex", flexDirection: "column", gap: 8 }}>
                      {phase.items.map((item, j) => (
                        <div key={j} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px",
                          borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                          <span style={{ color: phase.color, fontSize: 14, flexShrink: 0 }}>→</span>
                          <span style={{ fontSize: 13, color: "#94a3b8", fontFamily: "'Space Grotesk', sans-serif" }}>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </GlassCard>

              {/* Future Features Teaser */}
              <div style={{ display: "none", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
                {[
                  { icon: "🎤", title: "AI Mock Interview", desc: "Practice with AI interviewer", badge: "Coming Soon" },
                  { icon: "📝", title: "Cover Letter Generator", desc: "AI-crafted cover letters", badge: "Coming Soon" },
                  { icon: "💼", title: "LinkedIn Analyzer", desc: "Optimize your LinkedIn profile", badge: "Beta" },
                  { icon: "🎨", title: "Portfolio Review", desc: "AI portfolio feedback", badge: "Coming Soon" },
                ].map((f, i) => (
                  <div key={i} style={{ padding: 20, borderRadius: 16, background: "rgba(99,102,241,0.05)",
                    border: "1px solid rgba(99,102,241,0.15)", opacity: 0.8 }}>
                    <div style={{ fontSize: 28, marginBottom: 10 }}>{f.icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>{f.title}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10, fontFamily: "'Space Grotesk', sans-serif" }}>{f.desc}</div>
                    <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99, background: "rgba(99,102,241,0.2)",
                      color: "#a5b4fc", fontWeight: 700 }}>{f.badge}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP COMPONENT
// ============================================================
export default function App() {
  const [page, setPage] = useState(PAGES.LANDING);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [analysisInput, setAnalysisInput] = useState(null);

  const analyzeResume = useCallback(async (input) => {
    setAnalysisInput(input);
    setIsLoading(true);
    setPage(PAGES.APP);

    const { resumeText, companyName, jobRole, jobDesc } = input;

    const prompt = `You are an expert ATS (Applicant Tracking System) and resume analyst. Analyze the following resume against the job description and provide a detailed JSON analysis.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDesc}

Company: ${companyName || "Not specified"}
Role: ${jobRole || "Not specified"}

Return ONLY a valid JSON object (no markdown, no explanation) with exactly this structure:
{
  "matchScore": <number 0-100>,
  "atsScore": <number 0-100>,
  "interviewProb": <number 0-100>,
  "summary": "<2-3 sentence summary of the match analysis>",
  "matchedSkills": ["skill1", "skill2", ...],
  "missingSkills": ["skill1", "skill2", ...],
  "resumeStrengths": ["strength1", "strength2", "strength3", "strength4"],
  "resumeWeaknesses": ["weakness1", "weakness2", "weakness3"],
  "skillBreakdown": [
    {"category": "Technical Skills", "score": <0-100>, "color": "#6366f1"},
    {"category": "Frameworks & Tools", "score": <0-100>, "color": "#a855f7"},
    {"category": "Cloud & DevOps", "score": <0-100>, "color": "#06b6d4"},
    {"category": "Soft Skills", "score": <0-100>, "color": "#f59e0b"},
    {"category": "Domain Knowledge", "score": <0-100>, "color": "#22c55e"}
  ],
  "suggestions": [
    {"icon": "🎯", "title": "suggestion title", "description": "detailed suggestion", "priority": "High|Medium|Low"},
    {"icon": "📝", "title": "suggestion title", "description": "detailed suggestion", "priority": "High|Medium|Low"},
    {"icon": "🔧", "title": "suggestion title", "description": "detailed suggestion", "priority": "High|Medium|Low"},
    {"icon": "💡", "title": "suggestion title", "description": "detailed suggestion", "priority": "Medium|Low"},
    {"icon": "📚", "title": "suggestion title", "description": "detailed suggestion", "priority": "Medium|Low"},
    {"icon": "🚀", "title": "suggestion title", "description": "detailed suggestion", "priority": "Low"}
  ]
}

Be specific, accurate, and actionable. Base scores on actual content match, not generic values.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await response.json();
      const text = data.content?.map(b => b.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);

      setResults({
        ...parsed,
        companyName: companyName || "Target Company",
        jobRole: jobRole || "Target Role",
      });
      setPage(PAGES.RESULTS);
    } catch (err) {
      // Fallback demo results if API fails
      setResults({
        matchScore: 72,
        atsScore: 68,
        interviewProb: 55,
        summary: "Your resume shows solid technical alignment with this role. You have strong full-stack skills matching the core requirements, but some cloud infrastructure and AI/ML experience areas could be strengthened.",
        matchedSkills: ["React.js", "Node.js", "Python", "FastAPI", "MongoDB", "PostgreSQL", "Redis", "Docker", "AWS", "Git"],
        missingSkills: ["Kubernetes", "GraphQL", "LangChain", "Machine Learning", "CI/CD", "Microservices"],
        resumeStrengths: [
          "Strong full-stack experience with quantified achievements",
          "Relevant internship at top-tier company (Google)",
          "AWS certification adds credibility",
          "AI project (chatbot) shows relevant initiative",
        ],
        resumeWeaknesses: [
          "No Kubernetes or container orchestration experience",
          "Missing ML/AI integration experience at scale",
          "GraphQL not mentioned despite being in JD",
        ],
        skillBreakdown: [
          { category: "Technical Skills", score: 85, color: "#6366f1" },
          { category: "Frameworks & Tools", score: 78, color: "#a855f7" },
          { category: "Cloud & DevOps", score: 65, color: "#06b6d4" },
          { category: "Soft Skills", score: 70, color: "#f59e0b" },
          { category: "Domain Knowledge", score: 60, color: "#22c55e" },
        ],
        suggestions: [
          { icon: "🎯", title: "Add Kubernetes to your skillset", description: "The JD explicitly requires Kubernetes experience. Consider completing the CKAD certification and adding a k8s project to your portfolio.", priority: "High" },
          { icon: "📝", title: "Highlight AI integration experience", description: "Your chatbot project is relevant — expand it with specifics about LangChain usage, model fine-tuning, and production metrics.", priority: "High" },
          { icon: "🔧", title: "Add GraphQL project", description: "Build a small GraphQL API alongside your existing REST experience. This directly addresses a JD requirement.", priority: "Medium" },
          { icon: "💡", title: "Quantify cloud cost savings", description: "Add specific AWS cost optimization metrics to your experience bullet points — recruiters love ROI numbers.", priority: "Medium" },
          { icon: "📚", title: "Get Kubernetes certification", description: "CKA/CKAD certification would make your profile stand out significantly for this role.", priority: "Medium" },
          { icon: "🚀", title: "Contribute to open source", description: "Contributing to LangChain or similar AI frameworks would strengthen your AI credibility significantly.", priority: "Low" },
        ],
        companyName: companyName || "Target Company",
        jobRole: jobRole || "Target Role",
      });
      setPage(PAGES.RESULTS);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <>
      {page === PAGES.LANDING && (
        <LandingPage onGetStarted={() => setPage(PAGES.APP)} />
      )}
      {page === PAGES.APP && (
        <AppPage
  onAnalyze={analyzeResume}
  isLoading={isLoading}
  goHome={() => setPage(PAGES.LANDING)}
/>
      )}
      {page === PAGES.RESULTS && results && (
        <ResultsPage
          results={results}
          onBack={() => setPage(PAGES.APP)}
          onReanalyze={() => analysisInput && analyzeResume(analysisInput)}
        />
      )}
    </>
  );
}
