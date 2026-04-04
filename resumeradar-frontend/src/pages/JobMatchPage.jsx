import React, { useState, useRef, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { ErrorBanner } from '../components/shared';
import Spinner from '../components/Spinner';

const JobMatchCard = React.memo(({ job, index }) => {
    const { title, company_name, Stipend, location, url, matchPercentage, reason } = job;
    // Parse matchPercentage if it comes as "85" or "85%"
    const scoreRaw = useMemo(() => parseInt(matchPercentage?.toString().replace(/\D/g, '') || "0", 10), [matchPercentage]);
    const color = useMemo(() => scoreRaw >= 80 ? "var(--accent)" : scoreRaw >= 50 ? "var(--warn)" : "var(--danger)", [scoreRaw]);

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
});

function JobMatchPage() {
    const { token } = useAuth();
    const [file, setFile] = useState(null);
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");
    const [drag, setDrag] = useState(false);
    const resultRef = useRef(null);

    const handleFile = useCallback((f) => {
        if (f?.type === "application/pdf") { setFile(f); setErr(""); }
        else setErr("Only PDF files are accepted.");
    }, []);

    const submit = useCallback(async () => {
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
    }, [file, token]);

    const handleDragOver = useCallback((e) => { e.preventDefault(); setDrag(true); }, []);
    const handleDragLeave = useCallback(() => setDrag(false), []);
    const handleDrop = useCallback((e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }, [handleFile]);
    const handleContainerClick = useCallback(() => !file && document.getElementById("jobmatch-pdf-in").click(), [file]);
    const handleInputChange = useCallback((e) => handleFile(e.target.files[0]), [handleFile]);
    const handleRemoveFile = useCallback((e) => { e.stopPropagation(); setFile(null); }, []);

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
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={handleContainerClick}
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
                                        <div style={{ fontFamily: "var(--fh)", fontWeight: 800, color: "var(--accent2)", fontSize: 15 }}>{file.name}</div>
                                        <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 4 }}>{(file.size / 1024).toFixed(1)} KB</div>
                                    </div>
                                    <button className="btn-ghost" onClick={handleRemoveFile} style={{ fontSize: 12, padding: "6px 14px", marginTop: 8 }}>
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

export default React.memo(JobMatchPage);
