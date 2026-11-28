"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Shell from "./components/Shell";

export default function LandingPage() {
  const router = useRouter();
  const [checkedSession, setCheckedSession] = useState(false);
  const [authRequest, setAuthRequest] = useState(null);

  useEffect(() => {
    try {
      const current = localStorage.getItem("ctf_active_user");
      if (current) {
        router.replace("/activity");
        return;
      }
    } catch {
      // Ignore storage errors
    }
    setCheckedSession(true);
  }, [router]);

  if (!checkedSession) {
    return null;
  }

  return (
    <Shell
      solvedCount={0}
      userPoints={0}
      authRequest={authRequest}
      onClearAuthRequest={() => setAuthRequest(null)}
    >
      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#161e2d] via-[#182234] to-[#131a27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-24 md:pt-20 md:pb-28 grid lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Headline & Two Auth Buttons */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.12] text-white">
              Anyone can master smart contract security with{" "}
              <span className="text-[#a3ea2a]">BreakFix</span>
            </h1>

            <div className="flex items-center gap-3 text-sm text-slate-300">
              <div className="flex -space-x-2">
                <span className="h-7 w-7 rounded-full bg-emerald-500 border-2 border-[#161e2d] flex items-center justify-center text-[10px] font-bold text-[#161e2d]">
                  SR
                </span>
                <span className="h-7 w-7 rounded-full bg-sky-400 border-2 border-[#161e2d] flex items-center justify-center text-[10px] font-bold text-[#161e2d]">
                  0x
                </span>
                <span className="h-7 w-7 rounded-full bg-amber-400 border-2 border-[#161e2d] flex items-center justify-center text-[10px] font-bold text-[#161e2d]">
                  C4
                </span>
              </div>
              <span>Built for campus auditors &amp; Web3 security researchers</span>
            </div>

            <p className="text-slate-300 text-base sm:text-lg max-w-xl">
              Hands-on Solidity exploit &amp; remediation training through real-world DeFi &amp; EVM vulnerability scenarios. Log in to resume saved progress or sign in to create a password-protected account.
            </p>

            {/* TWO BUTTONS: LOG IN (EXISTING ACCOUNT) & SIGN IN (NEW ACCOUNT) */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() =>
                  setAuthRequest({ mode: "login", redirectTo: "/activity" })
                }
                className="bg-white hover:bg-slate-100 text-[#161e2d] font-extrabold px-6 py-3.5 rounded-md text-sm sm:text-base flex items-center gap-2 transition shadow-lg"
              >
                <span>Log In</span>
                <span>→</span>
              </button>

              <button
                onClick={() =>
                  setAuthRequest({ mode: "signup", redirectTo: "/activity" })
                }
                className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] font-extrabold px-6 py-3.5 rounded-md text-sm sm:text-base flex items-center gap-2 transition shadow-lg shadow-[#a3ea2a]/15"
              >
                <span>Sign In</span>
                <span>→</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <span className="text-[#a3ea2a] font-bold">✓</span> Resume saved progress with Log In
              </span>
              <span className="flex items-center gap-2">
                <span className="text-[#a3ea2a] font-bold">✓</span> New account + password via Sign In
              </span>
            </div>
          </div>

          {/* Right Cybersecurity Illustration: Analyst Holding Laptop + Security Nodes */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="w-full max-w-md bg-[#1d273b]/90 border border-slate-700/80 rounded-2xl p-5 shadow-2xl">
              <svg
                viewBox="0 0 420 340"
                className="w-full h-auto"
                role="img"
                aria-label="Cybersecurity researcher holding a glowing laptop with shield and code nodes"
              >
                <defs>
                  <radialGradient id="cyberGlow" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#a3ea2a" stopOpacity="0.22" />
                    <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#161e2d" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Ambient Backdrop */}
                <rect width="420" height="340" rx="16" fill="#131a27" />
                <circle cx="210" cy="165" r="145" fill="url(#cyberGlow)" />

                {/* Floating Shield Node (Top Left) */}
                <g className="animate-float-slow">
                  <rect
                    x="36"
                    y="38"
                    width="54"
                    height="54"
                    rx="12"
                    fill="#1d273b"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M63 49 L76 54.5 V65.5 C76 73.5 70.5 79.5 63 82 C55.5 79.5 50 73.5 50 65.5 V54.5 Z"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />
                  <path
                    d="M58.5 65 L61.8 68.5 L68 61.5"
                    fill="none"
                    stroke="#a3ea2a"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Floating Lock Node (Top Right) */}
                <g className="animate-float-delayed">
                  <rect
                    x="328"
                    y="44"
                    width="54"
                    height="54"
                    rx="12"
                    fill="#1d273b"
                    stroke="#a3ea2a"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="345"
                    y="67"
                    width="20"
                    height="15"
                    rx="3"
                    fill="none"
                    stroke="#a3ea2a"
                    strokeWidth="2"
                  />
                  <path
                    d="M349 67 V62 C349 58.5 351.8 56 355 56 C358.2 56 361 58.5 361 62 V67"
                    fill="none"
                    stroke="#a3ea2a"
                    strokeWidth="2"
                  />
                </g>

                {/* Floating Smart Contract / Audit Tag (Right Middle) */}
                <g className="animate-float-slow">
                  <rect
                    x="312"
                    y="152"
                    width="78"
                    height="36"
                    rx="9"
                    fill="#1d273b"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                  />
                  <text
                    x="351"
                    y="174"
                    textAnchor="middle"
                    fill="#fbbf24"
                    fontSize="11"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    0xAUDIT
                  </text>
                </g>

                {/* Researcher Figure */}
                {/* Head */}
                <circle cx="210" cy="112" r="28" fill="#d99b72" />
                {/* Hair */}
                <path
                  d="M182 108 C182 86, 238 86, 238 108 C236 98, 224 94, 210 94 C196 94, 184 98, 182 108 Z"
                  fill="#1e293b"
                />
                {/* Glasses */}
                <rect
                  x="191"
                  y="107"
                  width="15"
                  height="11"
                  rx="3"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <rect
                  x="214"
                  y="107"
                  width="15"
                  height="11"
                  rx="3"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <line
                  x1="206"
                  y1="112"
                  x2="214"
                  y2="112"
                  stroke="#0f172a"
                  strokeWidth="2"
                />

                {/* Hoodie / Jacket Torso */}
                <path
                  d="M156 265 C156 175, 175 148, 210 148 C245 148, 264 175, 264 265 Z"
                  fill="#1f2d46"
                  stroke="#334155"
                  strokeWidth="1.5"
                />

                {/* Laptop Held in Front */}
                {/* Screen Lid */}
                <rect
                  x="132"
                  y="164"
                  width="156"
                  height="98"
                  rx="8"
                  fill="#0f172a"
                  stroke="#a3ea2a"
                  strokeWidth="2"
                />
                {/* Code Lines on Screen */}
                <line
                  x1="146"
                  y1="184"
                  x2="215"
                  y2="184"
                  stroke="#a3ea2a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <line
                  x1="146"
                  y1="198"
                  x2="255"
                  y2="198"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="156"
                  y1="212"
                  x2="238"
                  y2="212"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="146"
                  y1="226"
                  x2="198"
                  y2="226"
                  stroke="#fbbf24"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="264" cy="242" r="5" fill="#a3ea2a" />

                {/* Laptop Base / Keyboard Deck */}
                <polygon
                  points="114,262 306,262 322,276 98,276"
                  fill="#334155"
                  stroke="#64748b"
                  strokeWidth="1.5"
                />

                {/* Hands Holding Laptop Edges */}
                <circle cx="126" cy="258" r="10" fill="#d99b72" />
                <circle cx="294" cy="258" r="10" fill="#d99b72" />

                {/* Bottom Status Caption */}
                <text
                  x="210"
                  y="308"
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  SMART CONTRACT EXPLOIT &amp; AUDIT LAB
                </text>
              </svg>
            </div>
          </div>
        </div>

        {/* Wireframe Wave Divider */}
        <svg
          className="w-full h-16 sm:h-24 text-sky-400/20 pointer-events-none block"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            d="M0,90 C240,10 480,120 720,60 C960,0 1200,110 1440,40"
          />
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            d="M0,105 C280,25 520,130 760,75 C1000,20 1220,120 1440,55"
          />
        </svg>

        {/* Bottom 4-Column Stats Bar */}
        <div className="bg-[#1b2436] border-y border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                8 Modules
              </div>
              <div className="text-xs sm:text-sm text-slate-400 mt-1">
                Vulnerable &amp; patched contracts
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                Zero to Auditor
              </div>
              <div className="text-xs sm:text-sm text-slate-400 mt-1">
                On one unified security lab
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                16 Suites
              </div>
              <div className="text-xs sm:text-sm text-slate-400 mt-1">
                Automated Foundry test proofs
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white">
                49 / 50 Score
              </div>
              <div className="text-xs sm:text-sm text-slate-400 mt-1">
                Code4rena PuppyRaffle blind audit
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3-STEP LEARNING PATHWAY ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-6">
            <span className="text-xs font-mono font-bold text-[#a3ea2a]">
              STEP 01 • BREAK-IT
            </span>
            <h2 className="text-lg font-bold mt-2">Exploit Vulnerable Solidity</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Study 8 vulnerable contracts and run adversarial attack contracts in Foundry to drain vaults, hijack storage, and manipulate prices.
            </p>
          </div>

          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-6">
            <span className="text-xs font-mono font-bold text-[#a3ea2a]">
              STEP 02 • FIX-IT
            </span>
            <h2 className="text-lg font-bold mt-2">Verify Hardened Defenses</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Compare patched code side-by-side—applying CEI,{" "}
              <code className="text-slate-200">nonReentrant</code>, domain nonces, Commit-Reveal, and virtual share offsets.
            </p>
          </div>

          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-6">
            <span className="text-xs font-mono font-bold text-[#a3ea2a]">
              STEP 03 • COMPETE &amp; RANK
            </span>
            <h2 className="text-lg font-bold mt-2">Submit Flags &amp; Climb Ranks</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Create a password-protected account with Sign In to tackle challenges, or click Log In anytime to resume saved progress.
            </p>
          </div>
        </div>
      </section>
    </Shell>
  );
}
