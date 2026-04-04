import React, { useMemo } from 'react';

function ScoreArc({ score, size = 120 }) {
    const { r, cx, cy, circ, dash, color, label } = useMemo(() => {
        const r = size * 0.38, cx = size / 2, cy = size / 2;
        const circ = 2 * Math.PI * r;
        const dash = (score / 100) * circ;
        const color = score >= 70 ? "var(--accent)" : score >= 40 ? "var(--warn)" : "var(--danger)";
        const label = score >= 70 ? "Great" : score >= 40 ? "Fair" : "Low";
        return { r, cx, cy, circ, dash, color, label };
    }, [score, size]);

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

export default React.memo(ScoreArc);
