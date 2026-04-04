import React, { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { AuthShell, Field, ErrorBanner } from '../components/shared';
import Spinner from '../components/Spinner';

function RegisterPage({ onSwitch }) {
    const { login } = useAuth();
    const [f, setF] = useState({ name: "", email: "", password: "" });
    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = useCallback(async () => {
        if (!f.name || !f.email || !f.password) return setErr("Please fill in all fields.");
        setErr(""); setLoading(true);
        try {
            await api("/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
            const d = await api("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.email, password: f.password }) });
            login(d.token);
        } catch (e) { setErr(e.message); }
        finally { setLoading(false); }
    }, [f, login]);

    const handleChange = useCallback((e, field) => {
        setF(p => ({ ...p, [field]: e.target.value }));
    }, []);

    const handleKeyDown = useCallback((e) => {
        if (e.key === "Enter") submit();
    }, [submit]);

    return (
        <AuthShell>
            <div className="anim-0">
                <h2 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 26, marginBottom: 6, letterSpacing: "-.02em" }}>Create account</h2>
                <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 32 }}>Start your AI-powered job search today</p>

                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    {err && <ErrorBanner msg={err} />}

                    <Field label="Full Name">
                        <input className="input-field" placeholder="John Doe"
                            value={f.name} onChange={e => handleChange(e, 'name')} />
                    </Field>

                    <Field label="Email Address">
                        <input className="input-field" type="email" placeholder="you@company.com"
                            value={f.email} onChange={e => handleChange(e, 'email')} />
                    </Field>

                    <Field label="Password">
                        <input className="input-field" type="password" placeholder="Min. 8 characters"
                            value={f.password} onChange={e => handleChange(e, 'password')}
                            onKeyDown={handleKeyDown} />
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

export default React.memo(RegisterPage);
