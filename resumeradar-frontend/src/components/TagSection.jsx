import React from 'react';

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

export default React.memo(TagSection);
