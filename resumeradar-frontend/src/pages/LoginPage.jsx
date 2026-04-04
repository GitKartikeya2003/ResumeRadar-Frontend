import React, { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import { AuthShell, Field, ErrorBanner } from '../components/shared';
import Spinner from '../components/Spinner';

function LoginPage({ onSwitch }) {
    const { login } = useAuth();
    const [f, setF] = useState({ email: "", password: "" });
    const [err, setErr] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = useCallback(async () => {
        if (!f.email || !f.password) return setErr("Please fill in all fields.");
        setErr(""); setLoading(true);
        try {
            const d = await api("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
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
                <h2 style={{ fontFamily: "var(--fh)", fontWeight: 900, fontSize: 26, marginBottom: 6, letterSpacing: "-.02em" }}>Welcome back</h2>
                <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 32 }}>Sign in to continue analyzing resumes</p>

                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    {err && <ErrorBanner msg={err} />}

                    <Field label="Email Address">
                        <input className="input-field" type="email" placeholder="you@company.com"
                            value={f.email} onChange={e => handleChange(e, 'email')} />
                    </Field>

                    <Field label="Password">
                        <input className="input-field" type="password" placeholder="Your password"
                            value={f.password} onChange={e => handleChange(e, 'password')}
                            onKeyDown={handleKeyDown} />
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

export default React.memo(LoginPage);
