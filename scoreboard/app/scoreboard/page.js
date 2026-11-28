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
  const [activeUser, setActiveUser] = useState(null);
  const [checkedAuth, setCheckedAuth] = useState(false);
  const [solvedIds, setSolvedIds] = useState([]);
  const [allUsersLeaderboard, setAllUsersLeaderboard] = useState([]);

  const getBadge = (count) =>
    count === 8 ? "Lead Auditor" : count >= 4 ? "Exploit Hunter" : "Cadet";

  const calcPoints = (ids) =>
    CHALLENGES.filter((c) => ids.includes(c.id)).reduce((sum, c) => sum + c.points, 0);

  const syncScoreboard = () => {
    try {
      const current = localStorage.getItem("ctf_active_user");
      if (!current) {
        setActiveUser(null);
        setSolvedIds([]);
        setCheckedAuth(true);
        router.replace("/");
        return;
      }

      const usersMap = JSON.parse(localStorage.getItem("ctf_users") || "{}");
      setActiveUser(current);
      setSolvedIds(usersMap[current]?.solvedIds || []);

      const savedEntries = Object.entries(usersMap).map(([username, data]) => {
        const ids = data?.solvedIds || [];
        return {
          name: username === current ? `${username} (You)` : username,
          solved: ids.length,
          points: calcPoints(ids),
          badge: getBadge(ids.length),
          isCurrentUser: username === current,
        };
      });

      const merged = [...INITIAL_LEADERBOARD, ...savedEntries].sort(
        (a, b) => b.points - a.points
      );
      setAllUsersLeaderboard(merged);
      setCheckedAuth(true);
    } catch {
      router.replace("/");
    }
  };

  useEffect(() => {
    syncScoreboard();
    window.addEventListener("ctf_auth_updated", syncScoreboard);
    return () => window.removeEventListener("ctf_auth_updated", syncScoreboard);
  }, []);

  if (!checkedAuth || !activeUser) {
    return null;
  }

  const userPoints = calcPoints(solvedIds);
  const userBadge = getBadge(solvedIds.length);

  return (
    <Shell solvedCount={solvedIds.length} userPoints={userPoints} onAuthChange={syncScoreboard}>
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
              All registered players and their saved scores appear below.
            </p>
          </div>

          <Link
            href="/activity"
            className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] font-bold px-4 py-2.5 rounded-md text-xs sm:text-sm transition self-start sm:self-auto"
          >
            ← Back to Activity Arena
          </Link>
        </div>

        {/* Summary Stat Cards */}
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-5">
            <div className="text-xs font-mono text-slate-400">ACTIVE HANDLE</div>
            <div className="text-2xl font-extrabold text-white mt-1">
              @{activeUser}
            </div>
            <div className="text-xs text-[#a3ea2a] mt-1">Badge: {userBadge}</div>
          </div>

          <div className="bg-[#1d273b] border border-slate-800 rounded-xl p-5">
            <div className="text-xs font-mono text-slate-400">TOTAL SCORE</div>
            <div className="text-2xl font-extrabold text-[#a3ea2a] mt-1">
              {userPoints} / 1700 PTS
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Saved to @{activeUser}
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

        {/* Leaderboard Table */}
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
                {allUsersLeaderboard.map((entry, idx) => (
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

        {/* Per-Challenge Status Matrix */}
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
