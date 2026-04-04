import React, { useState, Suspense, lazy } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Nav from "./components/Nav";
import Spinner from "./components/Spinner";

const AnalyzePage = lazy(() => import("./pages/AnalyzePage"));
const JobMatchPage = lazy(() => import("./pages/JobMatchPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));

function AppInner() {
  const { isAuth } = useAuth();
  const [page, setPage] = useState("analyze");
  const [authMode, setAuthMode] = useState("login");

  if (!isAuth) {
    return (
      <Suspense fallback={<div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><Spinner size={40} color="var(--accent)" /></div>}>
        {authMode === "login"
          ? <LoginPage onSwitch={() => setAuthMode("register")} />
          : <RegisterPage onSwitch={() => setAuthMode("login")} />
        }
      </Suspense>
    );
  }

  return (
    <>
      <Nav page={page} setPage={setPage} />
      <Suspense fallback={<div style={{ paddingTop: 100, display: "flex", justifyContent: "center" }}><Spinner size={40} color="var(--accent)" /></div>}>
        {page === "analyze" ? <AnalyzePage /> : page === "match" ? <JobMatchPage /> : <HistoryPage />}
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
