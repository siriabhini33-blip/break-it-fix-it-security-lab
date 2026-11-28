"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export default function Shell({ children, solvedCount = 0, userPoints = 0, onNameChange }) {
  const pathname = usePathname();
  const [playerName, setPlayerName] = useState("Junior_Hacker");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInput, setAuthInput] = useState("");

  useEffect(() => {
    try {
      const savedName = localStorage.getItem("ctf_player_name");
      if (savedName) {
        setPlayerName(savedName);
        setIsLoggedIn(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const cleanName = authInput.trim() || "Junior_Hacker";
    setPlayerName(cleanName);
    setIsLoggedIn(true);
    try {
      localStorage.setItem("ctf_player_name", cleanName);
    } catch {
      // Ignore storage errors
    }
    if (onNameChange) onNameChange(cleanName);
    setAuthModalOpen(false);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("ctf_player_name");
      localStorage.removeItem("ctf_solved_ids");
      window.dispatchEvent(new Event("ctf_session_reset"));
    } catch {
      // Ignore storage errors
    }
    setPlayerName("Junior_Hacker");
    setIsLoggedIn(false);
    setAuthInput("");
    if (onNameChange) onNameChange("Junior_Hacker");
    setAuthModalOpen(true);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#161e2d] text-white selection:bg-[#a3ea2a] selection:text-[#161e2d]">
      {/* ================= TOP HEADER ================= */}
      <header className="sticky top-0 z-50 bg-[#161e2d]/95 backdrop-blur border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo -> Landing Page */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="h-10 w-10 rounded-xl bg-[#1f293d] border border-slate-700 flex items-center justify-center">
              <span className="font-mono text-xs font-extrabold text-[#a3ea2a] leading-none text-center">
                10 10
                <br />
                0xBF
              </span>
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-base tracking-tight text-white">
                BreakFix
              </div>
              <div className="font-bold text-xs text-[#a3ea2a]">SecLab</div>
            </div>
          </Link>

          {/* Navigation Links Across Separated Pages */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
            <Link
              href="/"
              className={`flex flex-col items-center gap-1 transition ${
                pathname === "/" ? "text-[#a3ea2a]" : "text-slate-300 hover:text-[#a3ea2a]"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
              </svg>
              <span>Home</span>
            </Link>

            <Link
              href="/activity"
              className={`flex flex-col items-center gap-1 transition ${
                pathname === "/activity" ? "text-[#a3ea2a]" : "text-slate-300 hover:text-[#a3ea2a]"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
              </svg>
              <span>Activity Arena</span>
            </Link>

            <Link
              href="/scoreboard"
              className={`flex flex-col items-center gap-1 transition ${
                pathname === "/scoreboard" ? "text-[#a3ea2a]" : "text-slate-300 hover:text-[#a3ea2a]"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" />
              </svg>
              <span>Scoreboard</span>
            </Link>

            <a
              href="https://github.com/siriabhini33-blip/break-it-fix-it-security-lab"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-1 text-slate-300 hover:text-[#a3ea2a] transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
              </svg>
              <span>GitHub ↗</span>
            </a>
          </nav>

          {/* Right Handle, Log Out & Points Pill */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                setAuthInput(isLoggedIn ? playerName : "");
                setAuthModalOpen(true);
              }}
              className="border border-[#a3ea2a] text-[#a3ea2a] hover:bg-[#a3ea2a]/10 text-xs sm:text-sm font-semibold px-3 py-2 rounded-md transition"
            >
              {isLoggedIn ? `@${playerName}` : "New Account"}
            </button>

            {isLoggedIn && (
              <button
                onClick={handleLogout}
                className="bg-[#1d273b] hover:bg-rose-500/20 text-slate-200 hover:text-rose-300 border border-slate-700 hover:border-rose-500/50 text-xs sm:text-sm font-semibold px-3 py-2 rounded-md transition"
              >
                Log Out
              </button>
            )}

            <Link
              href="/scoreboard"
              className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] text-xs sm:text-sm font-bold px-3.5 py-2 rounded-md transition"
            >
              {userPoints} PTS ({solvedCount}/8)
            </Link>
          </div>
        </div>
      </header>

      {/* Page Body */}
      <div className="flex-1 flex flex-col">{children}</div>

      {/* ================= FOOTER ================= */}
      <footer className="bg-[#111723] border-t border-slate-800 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#1d273b] border border-slate-700 flex items-center justify-center font-mono text-xs font-bold text-[#a3ea2a]">
                0xBF
              </span>
              <span className="font-extrabold text-white text-base">
                BreakFix SecLab
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              An open-source Smart Contract Security &amp; Auditing training lab built with Solidity, Foundry, Slither, and Next.js.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-[#a3ea2a] transition">
                  Landing Overview
                </Link>
              </li>
              <li>
                <Link href="/activity" className="hover:text-[#a3ea2a] transition">
                  Activity Arena (8 Challenges)
                </Link>
              </li>
              <li>
                <Link href="/scoreboard" className="hover:text-[#a3ea2a] transition">
                  Campus CTF Scoreboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Security Reports
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://github.com/siriabhini33-blip/break-it-fix-it-security-lab/blob/main/audit-reports/AUDIT_WRITEUP.md"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#a3ea2a] transition"
                >
                  8-Contract Audit Write-Up ↗
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/siriabhini33-blip/break-it-fix-it-security-lab/blob/main/audit-reports/code4rena-puppy-raffle/AUDIT_REPORT.md"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#a3ea2a] transition"
                >
                  Code4rena PuppyRaffle Audit ↗
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/siriabhini33-blip/break-it-fix-it-security-lab/tree/main/audit-reports"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#a3ea2a] transition"
                >
                  Slither Static Analysis Logs ↗
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Source Code
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://github.com/siriabhini33-blip/break-it-fix-it-security-lab"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#a3ea2a] transition"
                >
                  GitHub Repository ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 py-5 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              © {new Date().getFullYear()} BreakFix SecLab — Smart Contract Security Laboratory
            </span>
            <span>Built with Solidity • Foundry • Slither • Next.js</span>
          </div>
        </div>
      </footer>

      {/* Create / Set Hacker Handle Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d273b] border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">
                {isLoggedIn ? "Switch Hacker Handle" : "Create New Hacker Account"}
              </h3>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Enter a new player or team handle to start fresh on the Activity Arena and Scoreboard.
            </p>
            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="e.g. CyberNewbie_02"
                value={authInput}
                onChange={(e) => setAuthInput(e.target.value)}
                className="w-full bg-[#141c2b] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#a3ea2a]"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] font-bold px-5 py-2 rounded-md text-xs"
                >
                  Create &amp; Save Handle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
