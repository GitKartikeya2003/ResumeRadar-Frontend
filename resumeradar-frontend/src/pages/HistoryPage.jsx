import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { ErrorBanner } from '../components/shared';
import TagSection from '../components/TagSection';

const HistoryCard = React.memo(({ item, index, open, onToggle }) => {
    const { score, summary, strengths = [], gaps = [], suggestions = [], jobDescription, createdAt } = item;

    const { color, label } = useMemo(() => {
        const color = score >= 70 ? "var(--accent)" : score >= 40 ? "var(--warn)" : "var(--danger)";
        const label = score >= 70 ? "Strong" : score >= 40 ? "Fair" : "Low";
        return { color, label };
    }, [score]);

    return (
        <div className={`card anim-${Math.min(index, 5)}`} style={{
            overflow: "hidden",
            border: `1px solid ${open ? "var(--border2)" : "var(--border)"}`,
            transition: "border-color .2s",
        }}>
            {/* Header */}
            <div onClick={() => onToggle(index)} style={{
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
});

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
    }, [token]);

    const toggleExpanded = useCallback((idx) => {
        setExpanded(prev => prev === idx ? null : idx);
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
                            open={expanded === i} onToggle={toggleExpanded} />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default React.memo(HistoryPage);
