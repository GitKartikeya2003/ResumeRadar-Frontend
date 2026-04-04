import React, { useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { ErrorBanner } from '../components/shared';
import Spinner from '../components/Spinner';
import ScoreArc from '../components/ScoreArc';
import TagSection from '../components/TagSection';

const AnalysisResult = React.memo(({ result }) => {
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
});

function AnalyzePage() {
    const { token } = useAuth();
    const [jd, setJd] = useState("");
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");
    const [drag, setDrag] = useState(false);
    const resultRef = useRef(null);

    const handleFile = useCallback((f) => {
        if (f?.type === "application/pdf") { setFile(f); setErr(""); }
        else setErr("Only PDF files are accepted.");
    }, []);

    const submit = useCallback(async () => {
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
    }, [jd, file, token]);

    const handleDragOver = useCallback((e) => { e.preventDefault(); setDrag(true); }, []);
    const handleDragLeave = useCallback(() => setDrag(false), []);
    const handleDrop = useCallback((e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }, [handleFile]);
    const handleContainerClick = useCallback(() => !file && document.getElementById("pdf-in").click(), [file]);
    const handleInputChange = useCallback((e) => handleFile(e.target.files[0]), [handleFile]);
    const handleRemoveFile = useCallback((e) => { e.stopPropagation(); setFile(null); }, []);
    const handleClear = useCallback(() => { setJd(""); setFile(null); setResult(null); setErr(""); }, []);
    const handleJdChange = useCallback((e) => setJd(e.target.value), []);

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
                            onChange={handleJdChange}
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
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={handleContainerClick}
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
                                onChange={handleInputChange} />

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
                                    <button className="btn-ghost" onClick={handleRemoveFile} style={{ fontSize: 12, padding: "6px 14px" }}>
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
                            <button className="btn-ghost" onClick={handleClear}>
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

export default React.memo(AnalyzePage);
