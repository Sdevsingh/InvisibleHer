import { useEffect, useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Landing from "@/pages/Landing";
import Simulator from "@/pages/Simulator";
import Scanner from "@/pages/Scanner";
import Mirrors from "@/pages/Mirrors";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;
export const ax = axios.create({ baseURL: API });

function Nav() {
  return (
    <nav data-testid="top-nav" className="relative z-20 flex items-center justify-between px-8 md:px-14 py-6 border-b border-[var(--line)]">
      <Link to="/" className="font-display text-2xl tracking-tight" data-testid="nav-logo">
        Invisible<span className="italic" style={{color: "var(--coral)"}}>Her</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] ml-2 align-middle text-[var(--ink-2)]">v0.1</span>
      </Link>
      <div className="flex items-center gap-1 md:gap-2 font-mono text-[11px] uppercase tracking-[0.15em]">
        <Link to="/simulator" data-testid="nav-simulator" className="px-3 py-2 hover:text-[var(--coral)] transition-colors">Simulator</Link>
        <Link to="/scanner"   data-testid="nav-scanner"   className="px-3 py-2 hover:text-[var(--coral)] transition-colors">BiasLens</Link>
        <Link to="/mirrors"   data-testid="nav-mirrors"   className="px-3 py-2 hover:text-[var(--coral)] transition-colors">Mirror Library</Link>
      </div>
    </nav>
  );
}

function Layout({ children }) {
  return (
    <div className="grain min-h-screen flex flex-col">
      <Nav />
      <main className="relative z-10 flex-1">{children}</main>
      <footer className="relative z-10 border-t border-[var(--line)] px-8 md:px-14 py-6 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--ink-2)] flex flex-wrap gap-4 justify-between">
        <span>Built for the 2026 Women in STEM: Education Hackathon</span>
        <span>The bias you can't see is the bias that leaks the pipeline.</span>
      </footer>
    </div>
  );
}

function App() {
  // health ping (kept simple — original boilerplate pattern)
  useEffect(() => { ax.get("/").catch(() => {}); }, []);
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"          element={<Landing   />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/scanner"   element={<Scanner   />} />
          <Route path="/mirrors"   element={<Mirrors   />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
