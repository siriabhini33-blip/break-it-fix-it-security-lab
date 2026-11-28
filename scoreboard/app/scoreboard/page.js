"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { CHALLENGES } from "../challenges";
import Shell from "../components/Shell";

const INITIAL_LEADERBOARD = [
  { name: "Swayam (Lab Author)", solved: 8, points: 1700, badge: "Lead Auditor" },
  { name: "Team_0xShadow", solved: 5, points: 800, badge: "Exploit Hunter" },
  { name: "ByteBreakers", solved: 3, points: 400, badge: "Cadet" },
];

export default function ScoreboardPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [solvedIds, setSolvedIds] = useState([]);

  useEffect(() => {
    const checkSession = () => {
      try {
        const activeUser = localStorage.getItem("ctf_active_user") || "";
        if (!activeUser) {
          setIsLoggedIn(false);
          setPlayerName("");
          setSolvedIds([]);
          router.replace("/");
          return;
        }
        setIsLoggedIn(true);
        setPlayerName(activeUser);
        const savedSolved = JSON.parse(localStorage.getItem("ctf_solved_ids") || "[]");
        setSolvedIds(savedSolved);
      } catch {
        router.replace("/");
      }
    };

    checkSession();
    window.addEventListener("ctf_auth_changed", checkSession);
    return () => window.removeEventListener("ctf_auth_changed", checkSession);
  }, [router]);

  const userPoints = CHALLENGES.filter((c) => solvedIds.includes(c.id)).reduce(
    (sum, c) => sum + c.points,
    0
  );

  const userBadge =
    solvedIds.length === 8
      ? "Lead Auditor"
      : solvedIds.length >= 4
      ? "Exploit Hunter"
      : "Cadet";

  const resetProgress = () => {
    setSolvedIds([]);
    try {
      localStorage.setItem("ctf_solved_ids", JSON.stringify([]));
      if (playerName) {
        const rawDb = localStorage.getItem("ctf_accounts_db");
        const db = rawDb ? JSON.parse(rawDb) : {};
        db[playerName] = { solvedIds: [], points: 0 };
        localStorage.setItem("ctf_accounts_db", JSON.stringify(db));
      }
    } catch {
      // Ignore storage errors
    }
  };

  if (!isLoggedIn) {
    return null;
  }

  const leaderboard = [
    ...INITIAL_LEADERBOARD,
    {
      name: `${playerName} (You)`,
      solved: solvedIds.length,
      points: userPoints,
      badge: userBadge,
      isCurrentUser: true,
    },
  ].sort((a, b) => b.points - a.points);

  return (
    <Shell
      solvedCount={solvedIds.length}
      userPoints={userPoints}
      isLoggedIn={isLoggedIn}
      playerName={playerName}
      onAuthChange={(name, loggedIn) => {
        setPlayerName(name);
        setIsLoggedIn(loggedIn);
        if (!loggedIn) setSolvedIds([]);
      }}
    >
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <Link href="/" className="hover:text-[#a3ea2a]">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#a3ea2a]">Scoreboard</span>
            </div>
            <h1 className="text-3xl font-extrabold mt-1">
              Campus CTF Live Scoreboard
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Real-time rankings synced from your Activity Arena flag submissions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {solvedIds.length > 0 && (
              <button
                onClick={resetProgress}
                className="text-xs text-rose-400 hover:underline px-2"
              >
                Reset Progress
              </button>
            )}
            <Link
              href="/activity"
              className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] font-bold px-4 py-2.5 rounded-md text-xs sm:text-sm transition"
            >
              ← Back to Activity Arena
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-5">
            <div className="text-xs font-mono text-slate-400">ACTIVE HANDLE</div>
            <div className="text-2xl font-extrabold text-white mt-1">
              @{playerName}
            </div>
            <div className="text-xs text-[#a3ea2a] mt-1">Badge: {userBadge}</div>
          </div>

          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-5">
            <div className="text-xs font-mono text-slate-400">TOTAL SCORE</div>
            <div className="text-2xl font-extrabold text-[#a3ea2a] mt-1">
              {userPoints} / 1700 PTS
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Across 8 EVM vulnerability rooms
            </div>
          </div>

          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-5">
            <div className="text-xs font-mono text-slate-400">COMPLETION</div>
            <div className="text-2xl font-extrabold text-white mt-1">
              {solvedIds.length} / 8 Solved
            </div>
            <div className="w-full bg-[#141c2b] h-2 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-[#a3ea2a] h-full transition-all"
                style={{ width: `${(solvedIds.length / 8) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <section className="bg-[#1d273b] border border-slate-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold mb-4">Standings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase">
                  <th className="py-3">Rank</th>
                  <th className="py-3">Hacker / Team</th>
                  <th className="py-3">Badge</th>
                  <th className="py-3">Rooms Solved</th>
                  <th className="py-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-slate-800/60 ${
                      entry.isCurrentUser ? "bg-[#a3ea2a]/10" : ""
                    }`}
                  >
                    <td className="py-3.5 font-mono font-bold text-[#a3ea2a]">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 font-semibold text-white">
                      {entry.name}
                    </td>
                    <td className="py-3.5">
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#141c2b] border border-slate-700 text-slate-300">
                        {entry.badge}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-300">{entry.solved} / 8</td>
                    <td className="py-3.5 text-right font-extrabold text-white">
                      {entry.points} pts
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-[#1d273b] border border-slate-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold mb-4">Your Challenge Checklist</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CHALLENGES.map((ch) => {
              const isSolved = solvedIds.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`p-4 rounded-xl border text-xs ${
                    isSolved
                      ? "bg-emerald-950/30 border-[#a3ea2a]/60 text-white"
                      : "bg-[#141c2b] border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono mb-1">
                    <span>#{ch.id}</span>
                    <span className={isSolved ? "text-[#a3ea2a] font-bold" : ""}>
                      {isSolved ? "✓ CAPTURED" : `${ch.points} PTS`}
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-white">{ch.category}</div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </Shell>
  );
}
