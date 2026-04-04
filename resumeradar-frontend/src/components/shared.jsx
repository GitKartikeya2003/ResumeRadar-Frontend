import React from 'react';

export const Label = React.memo(({ children }) => (
    <label style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text3)", fontFamily: "var(--fh)" }}>
        {children}
    </label>
));

export const Field = React.memo(({ label, error, children }) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {label && <Label>{label}</Label>}
        {children}
        {error && <span style={{ fontSize: 12, color: "var(--danger)" }}>{error}</span>}
    </div>
));

export const ErrorBanner = React.memo(({ msg }) => (
    <div style={{
        padding: "11px 16px", borderRadius: 10,
        background: "#ff4d6a12", border: "1px solid #ff4d6a30",
        color: "var(--danger)", fontSize: 13, display: "flex", alignItems: "center", gap: 8,
    }}>
        <span>⚠</span> {msg}
    </div>
));

export const SuccessBanner = React.memo(({ msg }) => (
    <div style={{
        padding: "11px 16px", borderRadius: 10,
        background: "#b4ff6e12", border: "1px solid #b4ff6e30",
        color: "var(--accent)", fontSize: 13, display: "flex", alignItems: "center", gap: 8,
    }}>
        <span>✓</span> {msg}
    </div>
));

export const AuthShell = React.memo(({ children }) => (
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
));
