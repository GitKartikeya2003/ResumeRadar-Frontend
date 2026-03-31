import { useState, useEffect, createContext, useContext, useRef } from "react";


/* ── Auth Context ─────────────────────────────────────────────────────────── */
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem("rr_tok"));
  const login = t => { sessionStorage.setItem("rr_tok", t); setToken(t); };
  const logout = () => { sessionStorage.removeItem("rr_tok"); setToken(null); };
  return <AuthCtx.Provider value={{ token, login, logout, isAuth: !!token }}>{children}</AuthCtx.Provider>;
}

/* ── API ──────────────────────────────────────────────────────────────────── */
const BASE = "http://localhost:8080/api";
async function api(path, opts = {}, token = null) {
  const headers = { ...(opts.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.errorMsg || data.message || `Error ${res.status}`);
  return data;
}

/* ── Shared components ────────────────────────────────────────────────────── */
const Spinner = ({ size = 20, color = "#06060a" }) => (
  <span style={{
    display: "inline-block", width: size, height: size, flexShrink: 0,
    border: `2.5px solid ${color}30`, borderTopColor: color,
    borderRadius: "50%", animation: "spin .65s linear infinite",
  }} />
);

const Label = ({ children }) => (
  <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text3)", fontFamily: "var(--fh)" }}>
    {children}
  </label>
);

const Field = ({ label, error, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
    {label && <Label>{label}</Label>}
    {children}
    {error && <span style={{ fontSize: 12, color: "var(--danger)" }}>{error}</span>}
  </div>
);

const ErrorBanner = ({ msg }) => (
  <div style={{
    padding: "11px 16px", borderRadius: 10,
    background: "#ff4d6a12", border: "1px solid #ff4d6a30",
    color: "var(--danger)", fontSize: 13, display: "flex", alignItems: "center", gap: 8,
  }}>
    <span>⚠</span> {msg}
  </div>
);

const SuccessBanner = ({ msg }) => (
  <div style={{
    padding: "11px 16px", borderRadius: 10,
    background: "#b4ff6e12", border: "1px solid #b4ff6e30",
    color: "var(--accent)", fontSize: 13, display: "flex", alignItems: "center", gap: 8,
  }}>
    <span>✓</span> {msg}
  </div>
);

/* ── Score Arc ────────────────────────────────────────────────────────────── */
function ScoreArc({ score, size = 120 }) {
  const r = size * 0.38, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 70 ? "var(--accent)" : score >= 40 ? "var(--warn)" : "var(--danger)";
  const label = score >= 70 ? "Great" : score >= 40 ? "Fair" : "Low";

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      {/* Background Glow */}
      <div style={{
        position: "absolute", inset: "10%", borderRadius: "50%",
        background: `radial-gradient(circle at center, ${color}35 0%, transparent 70%)`,
        animation: "pulseBg 4s ease-in-out infinite", willChange: "transform, opacity"
      }} />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)", position: "relative", zIndex: 1 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round" strokeDasharray={`${dash} ${circ}`}
          style={{
            transition: "stroke-dasharray 1.5s cubic-bezier(0.16, 1, 0.3, 1)",
            filter: `drop-shadow(0 0 8px ${color}60)`
          }} />
      </svg>
      <div style={{
        position: "absolute", inset: 0, zIndex: 2,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: size * .26, color, lineHeight: 1, letterSpacing: "-.02em" }}>{score}</span>
        <span style={{ fontSize: size * .11, color, fontWeight: 700, letterSpacing: ".06em", marginTop: 2, textTransform: "uppercase" }}>{label}</span>
      </div>
    </div>
  );
}

/* ── Tag list section ─────────────────────────────────────────────────────── */
function TagSection({ title, icon, items = [], color }) {
  return (
    <div style={{
      background: `${color}06`, border: `1px solid ${color}20`,
      borderRadius: 14, padding: "20px 22px", flex: 1,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span style={{ fontFamily: "var(--fh)", fontWeight: 800, fontSize: 12, color, letterSpacing: ".07em", textTransform: "uppercase" }}>
          {title}
        </span>
        <span style={{
          marginLeft: "auto", background: `${color}20`, color, borderRadius: 100,
          padding: "1px 8px", fontSize: 11, fontWeight: 700,
        }}>{items.length}</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {items.length
          ? items.map((it, i) => (
            <span key={i} className="tag" style={{
              background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
              border: `1px solid ${color}30`, color,
              boxShadow: `0 4px 12px ${color}10`,
              animation: `tagIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both`,
              animationDelay: `${i * 0.04}s`
            }}>{it}</span>
          ))
          : <span style={{ fontSize: 13, color: "var(--text3)" }}>None identified</span>}
      </div>
    </div>
  );
}

/* ── Nav ──────────────────────────────────────────────────────────────────── */
function Nav({ page, setPage }) {
  const { logout } = useAuth();

  return (
    <header style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
      height: 70, display: "flex", alignItems: "center",
      padding: "0 40px",
      background: "rgba(5, 5, 10, 0.7)",
      backdropFilter: "blur(24px) saturate(1.8)",
      borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 48 }}>
        <div className="logo-block" style={{
          width: 30, height: 30, borderRadius: 8,
          background: "linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%)",
          fontSize: 15, fontWeight: 900,
        }}>R</div>
        <span style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 17, letterSpacing: "-.02em" }}>
          Resume<span style={{ color: "var(--accent)" }}>Raadar</span>
        </span>
      </div>

      {/* Nav links */}
      <nav style={{ display: "flex", gap: 4 }}>
        {[{ id: "analyze", label: "⚡ Analyze" }, { id: "match", label: "🎯 Get recommended jobs" }, { id: "history", label: "📋 History" }].map(({ id, label }) => (
          <button key={id} className="nav-link" onClick={() => setPage(id)} style={{
            color: page === id ? "var(--accent)" : "var(--text2)",
            background: page === id ? "#b4ff6e12" : "none",
          }}>
            {label}
          </button>
        ))}
      </nav>

      {/* Right side */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 7,
          background: "#b4ff6e10", border: "1px solid #b4ff6e25",
          borderRadius: 100, padding: "5px 14px 5px 10px",
        }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent)", animation: "glow 2s ease infinite", display: "inline-block" }} />
          <span style={{ fontSize: 12, color: "var(--accent)", fontWeight: 600 }}>AI Online</span>
        </div>
        <button className="btn-ghost" onClick={logout} style={{ padding: "7px 16px", fontSize: 12 }}>
          Sign out
        </button>
      </div>
    </header>
  );
}

/* ── Auth Shell ───────────────────────────────────────────────────────────── */
function AuthShell({ children }) {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", overflow: "hidden", position: "relative"
    }}>
      <div className="grid-bg" />
      <div className="noise" />
      <div className="ambient-orb orb-1" />
      <div className="ambient-orb orb-2" />

      {/* Left panel */}
      <div style={{
        width: "50%", display: "flex", flexDirection: "column",
        justifyContent: "center", padding: "80px 80px",
        position: "relative", zIndex: 1,
      }}>
        <div className="anim-0" style={{ marginBottom: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 48 }}>
            <div className="logo-block" style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%)",
              fontFamily: "var(--fh)", fontWeight: 900, fontSize: 18, color: "#06060a",
            }}>R</div>
            <span style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 20, letterSpacing: "-.02em" }}>
              Resume<span style={{ color: "var(--accent)" }}>Raadar</span>
            </span>
          </div>

          <h1 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 48, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-.03em" }}>
            Land your<br />
            <span style={{ color: "var(--accent)" }}>dream role</span><br />
            faster.
          </h1>
          <p style={{ color: "var(--text2)", fontSize: 16, lineHeight: 1.7, maxWidth: 380 }}>
            AI-powered resume analysis that scores your fit, identifies gaps, and gives you actionable steps to stand out.
          </p>
        </div>

        {/* Stats */}
        <div className="anim-1" style={{ display: "flex", gap: 32 }}>
          {[["AI Scoring", "0–100"], ["Skill Gaps", "Identified"], ["Suggestions", "Actionable"]].map(([label, value]) => (
            <div key={label}>
              <div style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 22, color: "var(--accent)" }}>{value}</div>
              <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel – form */}
      <div style={{
        width: "50%", display: "flex", alignItems: "center", justifyContent: "center",
        padding: "80px 80px", position: "relative", zIndex: 1,
      }}>
        <div style={{
          width: "100%", maxWidth: 420,
          background: "var(--surface)",
          border: "1px solid var(--border2)",
          borderRadius: 20, padding: "44px 40px",
          boxShadow: "0 32px 80px #00000070, 0 0 0 1px #ffffff05",
        }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ══ LOGIN ════════════════════════════════════════════════════════════════════ */
function LoginPage({ onSwitch }) {
  const { login } = useAuth();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!f.email || !f.password) return setErr("Please fill in all fields.");
    setErr(""); setLoading(true);
    try {
      const d = await api("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      login(d.token);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="anim-0">
        <h2 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 26, marginBottom: 6, letterSpacing: "-.02em" }}>Welcome back</h2>
        <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 32 }}>Sign in to continue analyzing resumes</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {err && <ErrorBanner msg={err} />}

          <Field label="Email Address">
            <input className="input-field" type="email" placeholder="you@company.com"
              value={f.email} onChange={e => setF(p => ({ ...p, email: e.target.value }))} />
          </Field>

          <Field label="Password">
            <input className="input-field" type="password" placeholder="Your password"
              value={f.password} onChange={e => setF(p => ({ ...p, password: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && submit()} />
          </Field>

          <button className="btn-primary" onClick={submit} disabled={loading} style={{ width: "100%", marginTop: 6 }}>
            {loading ? <Spinner /> : "Sign In →"}
          </button>

          <div style={{ textAlign: "center", fontSize: 13, color: "var(--text3)" }}>
            New here?{" "}
            <button onClick={onSwitch} style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
              Create an account
            </button>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}

/* ══ REGISTER ════════════════════════════════════════════════════════════════ */
function RegisterPage({ onSwitch }) {
  const { login } = useAuth();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!f.name || !f.email || !f.password) return setErr("Please fill in all fields.");
    setErr(""); setLoading(true);
    try {
      await api("/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const d = await api("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.email, password: f.password }) });
      login(d.token);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="anim-0">
        <h2 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 26, marginBottom: 6, letterSpacing: "-.02em" }}>Create account</h2>
        <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 32 }}>Start your AI-powered job search today</p>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {err && <ErrorBanner msg={err} />}

          <Field label="Full Name">
            <input className="input-field" placeholder="John Doe"
              value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} />
          </Field>

          <Field label="Email Address">
            <input className="input-field" type="email" placeholder="you@company.com"
              value={f.email} onChange={e => setF(p => ({ ...p, email: e.target.value }))} />
          </Field>

          <Field label="Password">
            <input className="input-field" type="password" placeholder="Min. 8 characters"
              value={f.password} onChange={e => setF(p => ({ ...p, password: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && submit()} />
          </Field>

          <button className="btn-primary" onClick={submit} disabled={loading} style={{ width: "100%", marginTop: 6 }}>
            {loading ? <Spinner /> : "Get Started →"}
          </button>

          <div style={{ textAlign: "center", fontSize: 13, color: "var(--text3)" }}>
            Already have an account?{" "}
            <button onClick={onSwitch} style={{ background: "none", border: "none", color: "var(--accent)", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}

/* ══ ANALYZE PAGE ════════════════════════════════════════════════════════════ */
function AnalyzePage() {
  const { token } = useAuth();
  const [jd, setJd] = useState("");
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const resultRef = useRef(null);

  const handleFile = f => {
    if (f?.type === "application/pdf") { setFile(f); setErr(""); }
    else setErr("Only PDF files are accepted.");
  };

  const submit = async () => {
    if (!jd.trim()) return setErr("Job description cannot be empty.");
    if (!file) return setErr("Please upload your resume as a PDF.");
    setErr(""); setLoading(true); setResult(null);
    const fd = new FormData();
    fd.append("jobDescription", jd);
    fd.append("resume", file);
    try {
      const d = await api("/ai/analyze", { method: "POST", body: fd }, token);
      setResult(d);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ paddingTop: 70, minHeight: "100vh", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div className="grid-bg" />
      <div className="noise" />
      <div className="ambient-orb orb-1" />
      <div className="ambient-orb orb-2" />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, width: "100%", margin: "0 auto", padding: "48px 48px" }}>

        {/* Page header */}
        <div className="anim-0" style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
            <div style={{
              background: "#b4ff6e18", border: "1px solid #b4ff6e30",
              borderRadius: 8, padding: "6px 14px",
              fontFamily: "var(--fh)", fontWeight: 800, fontSize: 11,
              color: "var(--accent)", letterSpacing: ".08em", textTransform: "uppercase",
            }}>
              AI-Powered
            </div>
          </div>
          <h1 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 36, letterSpacing: "-.03em", marginBottom: 8 }}>
            Resume Analyzer
          </h1>
          <p style={{ color: "var(--text2)", fontSize: 15 }}>
            Paste a job description and upload your resume — get a detailed match score in seconds.
          </p>
        </div>

        {/* Input area */}
        <div className="anim-1" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>

          {/* Job Description */}
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "#6ef0ff14", border: "1px solid #6ef0ff25", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>📋</div>
              <div>
                <div style={{ fontFamily: "var(--fh)", fontWeight: 800, fontSize: 14 }}>Job Description</div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>Paste the full posting</div>
              </div>
              <div style={{ marginLeft: "auto", fontSize: 11, color: jd.length > 9000 ? "var(--danger)" : "var(--text3)" }}>
                {jd.length} / 10,000
              </div>
            </div>
            <textarea
              className="input-field"
              value={jd}
              onChange={e => setJd(e.target.value)}
              placeholder="Paste the complete job description here, including required skills, responsibilities, and qualifications..."
              rows={14}
              maxLength={10000}
            />
          </div>

          {/* PDF Upload */}
          <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "#b4ff6e14", border: "1px solid #b4ff6e25", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>📄</div>
              <div>
                <div style={{ fontFamily: "var(--fh)", fontWeight: 800, fontSize: 14 }}>Your Resume</div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>PDF format only</div>
              </div>
            </div>

            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => !file && document.getElementById("pdf-in").click()}
              style={{
                flex: 1, minHeight: 280,
                border: `2px dashed ${drag ? "var(--accent)" : file ? "var(--accent2)" : "var(--border2)"}`,
                borderRadius: 12,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                cursor: file ? "default" : "pointer", gap: 14, padding: 32,
                background: drag ? "#b4ff6e06" : file ? "#6ef0ff06" : "transparent",
                transition: "all .2s",
              }}
            >
              <input id="pdf-in" type="file" accept=".pdf" style={{ display: "none" }}
                onChange={e => handleFile(e.target.files[0])} />

              {file ? (
                <>
                  <div style={{
                    width: 64, height: 64, borderRadius: 14,
                    background: "#6ef0ff14", border: "1px solid #6ef0ff30",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28,
                    animation: "float 3s ease infinite",
                  }}>📄</div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "var(--fh)", fontWeight: 800, color: "var(--accent2)", fontSize: 14 }}>{file.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button className="btn-ghost" onClick={e => { e.stopPropagation(); setFile(null); }} style={{ fontSize: 12, padding: "6px 14px" }}>
                    Remove file
                  </button>
                </>
              ) : (
                <>
                  <div style={{
                    width: 64, height: 64, borderRadius: 14,
                    background: "var(--border)", border: "1px solid var(--border2)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, opacity: .6,
                  }}>⬆</div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>Drop your PDF here</div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>or click to browse files</div>
                  </div>
                  <div style={{
                    display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center",
                  }}>
                    {["PDF only", "Max 10MB", "Text-based"].map(t => (
                      <span key={t} style={{ fontSize: 11, color: "var(--text3)", background: "var(--border)", padding: "3px 10px", borderRadius: 100 }}>{t}</span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Error + CTA */}
        <div className="anim-2">
          {err && <div style={{ marginBottom: 16 }}><ErrorBanner msg={err} /></div>}

          <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 16 }}>
            {(jd || file) && (
              <button className="btn-ghost" onClick={() => { setJd(""); setFile(null); setResult(null); setErr(""); }}>
                Clear all
              </button>
            )}
            <button className="btn-primary" onClick={submit} disabled={loading} style={{ padding: "13px 40px", fontSize: 15 }}>
              {loading ? <><Spinner color="#06060a" size={18} /> Analyzing resume…</> : "Analyze Resume →"}
            </button>
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="anim-0" style={{ marginTop: 40 }}>
            <div className="card" style={{ padding: 40, textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
                <Spinner size={40} color="var(--accent)" />
              </div>
              <div style={{ fontFamily: "var(--fh)", fontWeight: 800, fontSize: 18, marginBottom: 8 }}>
                Analyzing your resume…
              </div>
              <div style={{ color: "var(--text2)", fontSize: 13 }}>
                AI is reading your resume against the job description. This takes 5–15 seconds.
              </div>
              {/* Skeleton bars */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 28, textAlign: "left" }}>
                {[80, 60, 90, 50].map((w, i) => (
                  <div key={i} className="skeleton" style={{ height: 14, width: `${w}%`, borderRadius: 6 }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Result */}
        {result && !loading && (
          <div ref={resultRef} className="anim-0" style={{ marginTop: 40 }}>
            <AnalysisResult result={result} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Analysis Result ──────────────────────────────────────────────────────── */
function AnalysisResult({ result }) {
  const { score, summary, strengths = [], gaps = [], suggestions = [] } = result;
  const color = score >= 70 ? "var(--accent)" : score >= 40 ? "var(--warn)" : "var(--danger)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Divider */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        <span style={{ fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase" }}>Analysis Results</span>
        <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
      </div>

      {/* Score + Summary row */}
      <div className="card" style={{ padding: "32px 36px", display: "flex", gap: 40, alignItems: "center" }}>
        <ScoreArc score={score} size={130} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <span style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 22, letterSpacing: "-.02em" }}>Match Score</span>
            <span style={{
              background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
              border: `1px solid ${color}30`,
              color, borderRadius: 100, padding: "4px 16px",
              fontSize: 13, fontWeight: 700,
              boxShadow: `0 4px 12px ${color}10`
            }}>
              {score >= 70 ? "Strong Match" : score >= 40 ? "Partial Match" : "Low Match"}
            </span>
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.75, color: "var(--text2)", maxWidth: 680 }}>
            {summary || "No summary available."}
          </p>
        </div>
      </div>

      {/* Three columns */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
        <TagSection title="Strengths" icon="✦" items={strengths} color="var(--accent)" />
        <TagSection title="Skill Gaps" icon="△" items={gaps} color="var(--danger)" />
        <TagSection title="Suggestions" icon="→" items={suggestions} color="var(--accent2)" />
      </div>
    </div>
  );
}

/* ══ HISTORY PAGE ════════════════════════════════════════════════════════════ */
function HistoryPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api("/history", {}, token)
      .then(d => setItems(Array.isArray(d) ? d : []))
      .catch(e => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ paddingTop: 70, minHeight: "100vh", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div className="grid-bg" />
      <div className="noise" />
      <div className="ambient-orb orb-1" />
      <div className="ambient-orb orb-2" />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1000, width: "100%", margin: "0 auto", padding: "48px 48px" }}>

        <div className="anim-0" style={{ marginBottom: 40, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 36, letterSpacing: "-.03em", marginBottom: 8 }}>
              Analysis History
            </h1>
            <p style={{ color: "var(--text2)", fontSize: 15 }}>
              All your past resume analyses, most recent first.
            </p>
          </div>
          {items.length > 0 && (
            <div style={{
              background: "#b4ff6e18", border: "1px solid #b4ff6e30",
              borderRadius: 10, padding: "10px 20px", textAlign: "center",
            }}>
              <div style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 24, color: "var(--accent)" }}>{items.length}</div>
              <div style={{ fontSize: 11, color: "var(--text3)" }}>Total Analyses</div>
            </div>
          )}
        </div>

        {loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[1, 2, 3].map(i => (
              <div key={i} className="card" style={{ padding: "20px 24px", display: "flex", gap: 16, alignItems: "center" }}>
                <div className="skeleton" style={{ width: 52, height: 52, borderRadius: 12, flexShrink: 0 }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="skeleton" style={{ height: 14, width: "70%" }} />
                  <div className="skeleton" style={{ height: 11, width: "35%" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {err && <ErrorBanner msg={err} />}

        {!loading && !err && items.length === 0 && (
          <div className="card" style={{ padding: "72px 40px", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16, opacity: .4 }}>📋</div>
            <div style={{ fontFamily: "var(--fh)", fontWeight: 800, fontSize: 20, marginBottom: 8 }}>No analyses yet</div>
            <div style={{ color: "var(--text2)", fontSize: 14 }}>Go to the Analyze tab to get started.</div>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((item, i) => (
            <HistoryCard key={i} item={item} index={i}
              open={expanded === i} onToggle={() => setExpanded(expanded === i ? null : i)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function HistoryCard({ item, index, open, onToggle }) {
  const { score, summary, strengths = [], gaps = [], suggestions = [], jobDescription, createdAt } = item;
  const color = score >= 70 ? "var(--accent)" : score >= 40 ? "var(--warn)" : "var(--danger)";
  const label = score >= 70 ? "Strong" : score >= 40 ? "Fair" : "Low";

  return (
    <div className={`card anim-${Math.min(index, 5)}`} style={{
      overflow: "hidden",
      border: `1px solid ${open ? "var(--border2)" : "var(--border)"}`,
      transition: "border-color .2s",
    }}>
      {/* Header */}
      <div onClick={onToggle} style={{
        display: "flex", alignItems: "center", gap: 18,
        padding: "20px 28px", cursor: "pointer",
      }}>
        {/* Score badge */}
        <div style={{
          width: 56, height: 56, borderRadius: 14, flexShrink: 0,
          background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
          border: `1px solid ${color}30`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          boxShadow: `0 4px 12px ${color}10`, position: "relative"
        }}>
          {/* Subtle glow behind score */}
          <div style={{ position: "absolute", inset: 0, background: color, filter: "blur(12px)", opacity: 0.15, borderRadius: 14 }} />
          <span style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 22, color, lineHeight: 1, position: "relative", zIndex: 1 }}>{score}</span>
          <span style={{ fontSize: 10, color, fontWeight: 700, letterSpacing: ".06em", marginTop: 2, textTransform: "uppercase", position: "relative", zIndex: 1 }}>{label}</span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            fontWeight: 500, fontSize: 14,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            marginBottom: 4, color: "var(--text)",
          }}>
            {jobDescription?.slice(0, 100)}…
          </p>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            {createdAt && (
              <span style={{ fontSize: 12, color: "var(--text3)" }}>
                {new Date(createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            )}
            <span style={{ fontSize: 12, color: "var(--text3)" }}>
              {strengths.length} strengths · {gaps.length} gaps
            </span>
          </div>
        </div>

        <div style={{
          width: 28, height: 28, borderRadius: 8,
          background: "var(--border)", display: "flex", alignItems: "center", justifyContent: "center",
          transform: open ? "rotate(180deg)" : "none", transition: "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
          fontSize: 12, color: "var(--text2)",
        }}>▾</div>
      </div>

      {/* Expanded */}
      <div style={{
        display: "grid",
        gridTemplateRows: open ? "1fr" : "0fr",
        transition: "grid-template-rows 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
      }}>
        <div style={{ overflow: "hidden" }}>
          <div style={{
            borderTop: "1px solid var(--border)",
            padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20,
            opacity: open ? 1 : 0, transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
            transform: open ? "translateY(0)" : "translateY(-10px)"
          }}>
            {summary && (
              <p style={{ fontSize: 13, lineHeight: 1.75, color: "var(--text2)", maxWidth: 760 }}>{summary}</p>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              <TagSection title="Strengths" icon="✦" items={strengths} color="var(--accent)" />
              <TagSection title="Skill Gaps" icon="△" items={gaps} color="var(--danger)" />
              <TagSection title="Suggestions" icon="→" items={suggestions} color="var(--accent2)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══ JOB MATCH PAGE ══════════════════════════════════════════════════════════ */
function JobMatchPage() {
  const { token } = useAuth();
  const [file, setFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const resultRef = useRef(null);

  const handleFile = f => {
    if (f?.type === "application/pdf") { setFile(f); setErr(""); }
    else setErr("Only PDF files are accepted.");
  };

  const submit = async () => {
    if (!file) return setErr("Please upload your resume as a PDF.");
    setErr(""); setLoading(true); setResults(null);
    const fd = new FormData();
    fd.append("resume", file);
    try {
      const d = await api("/jobs/match", { method: "POST", body: fd }, token);
      setResults(Array.isArray(d) ? d : []);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ paddingTop: 70, minHeight: "100vh", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div className="grid-bg" />
      <div className="noise" />
      <div className="ambient-orb orb-1" />
      <div className="ambient-orb orb-2" />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 900, width: "100%", margin: "0 auto", padding: "48px 48px" }}>

        {/* Page header */}
        <div className="anim-0" style={{ marginBottom: 40, textAlign: "center" }}>
          <div style={{ display: "inline-block", background: "#b4ff6e18", border: "1px solid #b4ff6e30", borderRadius: 8, padding: "6px 14px", fontFamily: "var(--fh)", fontWeight: 800, fontSize: 11, color: "var(--accent)", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 16 }}>
            AI Job Matching
          </div>
          <h1 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 36, letterSpacing: "-.03em", marginBottom: 8 }}>
            Get Recommended Jobs
          </h1>
          <p style={{ color: "var(--text2)", fontSize: 15, maxWidth: 500, margin: "0 auto" }}>
            Upload your resume and our AI will instantly find the best tailored job opportunities for your profile.
          </p>
        </div>

        {/* Input area */}
        <div className="anim-1" style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
          {/* PDF Upload */}
          <div className="card" style={{ padding: 36, display: "flex", flexDirection: "column", width: "100%", maxWidth: 600 }}>
            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => !file && document.getElementById("jobmatch-pdf-in").click()}
              style={{
                flex: 1, minHeight: 280,
                border: `2px dashed ${drag ? "var(--accent)" : file ? "var(--accent2)" : "var(--border2)"}`,
                borderRadius: 14,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                cursor: file ? "default" : "pointer", gap: 14, padding: 32,
                background: drag ? "#b4ff6e06" : file ? "#6ef0ff06" : "rgba(15,15,25,0.4)",
                transition: "all .2s",
              }}
            >
              <input id="jobmatch-pdf-in" type="file" accept=".pdf" style={{ display: "none" }}
                onChange={e => handleFile(e.target.files[0])} />

              {file ? (
                <>
                  <div style={{
                    width: 64, height: 64, borderRadius: 14,
                    background: "#6ef0ff14", border: "1px solid #6ef0ff30",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28,
                    animation: "float 3s ease infinite",
                  }}>📄</div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "var(--fh)", fontWeight: 800, color: "var(--accent2)", fontSize: 15 }}>{file.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button className="btn-ghost" onClick={e => { e.stopPropagation(); setFile(null); }} style={{ fontSize: 12, padding: "6px 14px", marginTop: 8 }}>
                    Remove file
                  </button>
                </>
              ) : (
                <>
                  <div style={{
                    width: 64, height: 64, borderRadius: 14,
                    background: "var(--surface)", border: "1px solid var(--border2)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, opacity: .8,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.2)"
                  }}>⬆</div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>Drop your resume here</div>
                    <div style={{ fontSize: 13, color: "var(--text3)" }}>Click to browse files (PDF only)</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action / Error */}
        <div className="anim-2" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          {err && <div style={{ width: "100%", maxWidth: 600 }}><ErrorBanner msg={err} /></div>}

          <button className="btn-primary" onClick={submit} disabled={loading || !file} style={{ padding: "14px 44px", fontSize: 15, width: "100%", maxWidth: 300 }}>
            {loading ? <><Spinner color="#06060a" size={18} /> Finding matches…</> : "Find Dream Jobs ✦"}
          </button>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="anim-0" style={{ marginTop: 48, width: "100%" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[1, 2].map(i => (
                <div key={i} className="card" style={{ padding: "24px 30px", display: "flex", gap: 20, alignItems: "center" }}>
                  <div className="skeleton" style={{ width: 60, height: 60, borderRadius: 14, flexShrink: 0 }} />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
                    <div className="skeleton" style={{ height: 18, width: "60%" }} />
                    <div className="skeleton" style={{ height: 12, width: "40%" }} />
                    <div className="skeleton" style={{ height: 12, width: "80%" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {results && !loading && (
          <div ref={resultRef} className="anim-0" style={{ marginTop: 56, width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
              <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
              <span style={{ fontSize: 12, color: "var(--text)", fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase" }}>
                Found {results.length} Matches
              </span>
              <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
            </div>

            {results.length === 0 ? (
              <div className="card" style={{ padding: "40px", textAlign: "center" }}>
                <p style={{ color: "var(--text2)" }}>No matches found for this resume. Try updating your profile or skills.</p>
              </div>
            ) : (
              results.map((job, idx) => <JobMatchCard key={idx} job={job} index={idx} />)
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function JobMatchCard({ job, index }) {
  const { title, company_name, Stipend, location, url, matchPercentage, reason } = job;
  // Parse matchPercentage if it comes as "85" or "85%"
  const scoreRaw = parseInt(matchPercentage?.toString().replace(/\D/g, '') || "0", 10);
  const color = scoreRaw >= 80 ? "var(--accent)" : scoreRaw >= 50 ? "var(--warn)" : "var(--danger)";

  return (
    <div className={`card anim-${Math.min(index, 5)}`} style={{ padding: "28px 32px", display: "flex", gap: 24, alignItems: "flex-start", position: "relative", overflow: "hidden" }}>
      {/* Background glow matching the score */}
      <div style={{ position: "absolute", top: -50, right: -50, width: 150, height: 150, background: color, filter: "blur(80px)", opacity: 0.08, borderRadius: "50%", pointerEvents: "none" }} />

      {/* Score Badge */}
      <div style={{
        width: 72, height: 72, borderRadius: 16, flexShrink: 0,
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        border: `1px solid ${color}30`,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        boxShadow: `0 8px 24px ${color}15`, position: "relative"
      }}>
        <div style={{ position: "absolute", inset: 0, background: color, filter: "blur(16px)", opacity: 0.15, borderRadius: 16 }} />
        <span style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 24, color, lineHeight: 1, position: "relative", zIndex: 1, letterSpacing: "-.03em" }}>
          {scoreRaw}<span style={{ fontSize: 14 }}>%</span>
        </span>
        <span style={{ fontSize: 10, color, fontWeight: 700, letterSpacing: ".06em", marginTop: 2, textTransform: "uppercase", position: "relative", zIndex: 1 }}>Match</span>
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 12, position: "relative", zIndex: 2 }}>
        <div>
          <h3 style={{ fontSize: 20, fontFamily: "var(--fh)", fontWeight: 800, color: "var(--text)", marginBottom: 4, lineHeight: 1.2 }}>
            {title}
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--accent2)" }}>{company_name}</span>
            {location && (
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--text3)" }}>
                📍 {location}
              </span>
            )}
            {Stipend && String(Stipend).toLowerCase() !== "null" && String(Stipend).trim() !== "" && (
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--text3)", background: "var(--border)", padding: "4px 10px", borderRadius: 100 }}>
                💰 {Stipend}
              </span>
            )}
          </div>
        </div>

        {reason && (
          <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.6, background: "rgba(0,0,0,0.2)", padding: "12px 16px", borderRadius: 10, borderLeft: `2px solid ${color}` }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text)", textTransform: "uppercase", letterSpacing: ".05em", display: "block", marginBottom: 4 }}>Why it's a match</span>
            {reason}
          </p>
        )}
      </div>

      {/* Apply Button */}
      {url && String(url) !== "null" && String(url).trim() !== "" && (
        <a href={url} target="_blank" rel="noreferrer" style={{ textDecoration: "none", alignSelf: "center", flexShrink: 0, position: "relative", zIndex: 2 }}>
          <button className="btn-ghost" style={{ padding: "10px 20px", fontSize: 13 }}>
            View Job ↗
          </button>
        </a>
      )}
    </div>
  );
}

/* ══ ROOT ═════════════════════════════════════════════════════════════════════ */
function AppInner() {
  const { isAuth } = useAuth();
  const [page, setPage] = useState("analyze");
  const [authMode, setAuthMode] = useState("login");

  if (!isAuth) {
    return authMode === "login"
      ? <LoginPage onSwitch={() => setAuthMode("register")} />
      : <RegisterPage onSwitch={() => setAuthMode("login")} />;
  }

  return (
    <>
      <Nav page={page} setPage={setPage} />
      {page === "analyze" ? <AnalyzePage /> : page === "match" ? <JobMatchPage /> : <HistoryPage />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
