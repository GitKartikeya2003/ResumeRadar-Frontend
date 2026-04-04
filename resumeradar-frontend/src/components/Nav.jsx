import React, { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

function Nav({ page, setPage }) {
    const { logout } = useAuth();

    const handleNav = useCallback((id) => setPage(id), [setPage]);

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
                    <button key={id} className="nav-link" onClick={() => handleNav(id)} style={{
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

export default React.memo(Nav);
