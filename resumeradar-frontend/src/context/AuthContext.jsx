import { useState, useCallback, useMemo, createContext, useContext } from "react";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => sessionStorage.getItem("rr_tok"));

    const login = useCallback(t => {
        sessionStorage.setItem("rr_tok", t);
        setToken(t);
    }, []);

    const logout = useCallback(() => {
        sessionStorage.removeItem("rr_tok");
        setToken(null);
    }, []);

    const value = useMemo(() => ({ token, login, logout, isAuth: !!token }), [token, login, logout]);

    return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
