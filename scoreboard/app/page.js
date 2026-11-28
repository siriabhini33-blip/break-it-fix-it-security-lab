k"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { CHALLENGES } from "./challenges";
import Shell from "./components/Shell";

export default function LandingPage() {
  const [solvedIds, setSolvedIds] = useState([]);

  useEffect(() => {
    try {
      const savedSolved = localStorage.getItem("ctf_solved_ids");
      if (savedSolved) setSolvedIds(JSON.parse(savedSolved));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const userPoints = CHALLENGES.filter((c) => solvedIds.includes(c.id)).reduce(
    (sum, c) => sum + c.points,
    0
  );

  return (
    <Shell solvedCount={solvedIds.length} userPoints={userPoints}>
      {/* ================= HERO SECTION WITH 2 DEDICATED PAGE BUTTONS ================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#161e2d] via-[#182234] to-[#131a27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-24 md:pt-20 md:pb-28 grid lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Headline & Two Primary Navigation Buttons */}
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
              Hands-on Solidity exploit &amp; remediation training through real-world DeFi &amp; EVM vulnerability scenarios. Jump into the practice arena or check live rankings below.
            </p>

            {/* TWO MAIN BUTTONS: ACTIVITY PAGE & SCOREBOARD PAGE */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/activity"
                className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] font-extrabold px-6 py-3.5 rounded-md text-sm sm:text-base flex items-center gap-2 transition shadow-lg shadow-[#a3ea2a]/15"
              >
                <span>Go to Activity Arena</span>
                <span>→</span>
              </Link>

              <Link
                href="/scoreboard"
                className="bg-white hover:bg-slate-100 text-[#161e2d] font-extrabold px-6 py-3.5 rounded-md text-sm sm:text-base flex items-center gap-2 transition shadow-lg"
              >
                <span>View Live Scoreboard</span>
                <span>→</span>
              </Link>
            </div>

            {/* Checkmark Highlights */}
            <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <span className="text-[#a3ea2a] font-bold">✓</span> 8 Foundry PoC exploits
              </span>
              <span className="flex items-center gap-2">
                <span className="text-[#a3ea2a] font-bold">✓</span> Patched contracts &amp; Slither audits
              </span>
            </div>
          </div>

          {/* Right Dynamic Visual Graphic */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="hidden sm:flex animate-float-slow absolute -top-6 left-4 h-12 w-12 rounded-xl bg-sky-500/20 border border-sky-400/40 items-center justify-center text-sky-400 shadow-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>

            <div className="hidden sm:flex animate-float-delayed absolute -top-4 right-8 h-12 w-12 rounded-xl bg-amber-500/20 border border-amber-400/40 items-center justify-center text-amber-400 shadow-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
              </svg>
            </div>

            <div className="w-full bg-[#1d273b] border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-700/80 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-rose-500" />
                  <span className="h-3 w-3 rounded-full bg-amber-400" />
                  <span className="h-3 w-3 rounded-full bg-[#a3ea2a]" />
                  <span className="text-xs font-mono text-slate-400 ml-2">
                    forge-exploit-lab
                  </span>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#a3ea2a]/15 text-[#a3ea2a]">
                  16/16 PASSING
                </span>
              </div>

              <div className="font-mono text-xs space-y-2 text-slate-300">
                <p className="text-[#a3ea2a]">$ forge test -vv</p>
                <p className="text-slate-400">Compiling 24 files with Solc 0.8.20</p>
                <p>[PASS] testReentrancyAttack() (gas: 174576)</p>
                <p>[PASS] testERC4626InflationAttack() (gas: 218940)</p>
                <p>[PASS] testDenialOfServiceAttack() (gas: 227361)</p>
                <p>[PASS] testFixedContractsPreventAll() (gas: 196513)</p>
              </div>

              <div className="bg-[#141c2b] rounded-xl p-3.5 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400">Current Session</div>
                  <div className="text-sm font-bold text-white">
                    {solvedIds.length} / 8 Challenges Solved
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#a3ea2a]">
                    {userPoints} pts
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wireframe Cyber Terrain Wave */}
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
              Study 8 vulnerable contracts in <code className="text-slate-200">contracts/vulnerable/</code> and run adversarial attack contracts in Foundry to drain vaults, hijack storage, and manipulate prices.
            </p>
          </div>

          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-6">
            <span className="text-xs font-mono font-bold text-[#a3ea2a]">
              STEP 02 • FIX-IT
            </span>
            <h2 className="text-lg font-bold mt-2">Verify Hardened Defenses</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Inspect <code className="text-slate-200">contracts/fixed/</code> to compare patched code side-by-side—applying CEI, <code className="text-slate-200">nonReentrant</code>, domain nonces, Commit-Reveal, and virtual share offsets.
            </p>
          </div>

          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-6">
            <span className="text-xs font-mono font-bold text-[#a3ea2a]">
              STEP 03 • COMPETE &amp; RANK
            </span>
            <h2 className="text-lg font-bold mt-2">Submit Flags &amp; Climb Ranks</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Capture flags inside the <Link href="/activity" className="text-[#a3ea2a] underline">Activity Arena</Link> and track your live rank and badges on the <Link href="/scoreboard" className="text-[#a3ea2a] underline">Scoreboard</Link>.
            </p>
          </div>
        </div>
      </section>
    </Shell>
  );
}
