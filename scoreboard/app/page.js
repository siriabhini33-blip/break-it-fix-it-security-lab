"use client";

import { useState } from "react";
import { CHALLENGES } from "./challenges";

const INITIAL_LEADERBOARD = [
  { name: "Swayam (Lab Author)", solved: 8, points: 1700 },
  { name: "Team_0xShadow", solved: 5, points: 800 },
  { name: "ByteBreakers", solved: 3, points: 400 },
];

export default function Home() {
  const [playerName, setPlayerName] = useState("Junior_Hacker");
  const [solvedIds, setSolvedIds] = useState([]);
  const [flagInputs, setFlagInputs] = useState({});
  const [statusMsg, setStatusMsg] = useState({});
  const [activeHint, setActiveHint] = useState({});

  const userPoints = CHALLENGES.filter((c) => solvedIds.includes(c.id)).reduce(
    (sum, c) => sum + c.points,
    0
  );

  const handleFlagSubmit = (challenge) => {
    const entered = (flagInputs[challenge.id] || "").trim();
    if (entered === challenge.flag) {
      if (!solvedIds.includes(challenge.id)) {
        setSolvedIds([...solvedIds, challenge.id]);
      }
      setStatusMsg({
        ...statusMsg,
        [challenge.id]: { ok: true, text: `Correct! +${challenge.points} pts` },
      });
    } else {
      setStatusMsg({
        ...statusMsg,
        [challenge.id]: { ok: false, text: "Invalid flag. Exploit the contract first!" },
      });
    }
  };

  const leaderboard = [
    ...INITIAL_LEADERBOARD,
    { name: playerName || "Anonymous", solved: solvedIds.length, points: userPoints },
  ].sort((a, b) => b.points - a.points);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 gap-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
              Smart Contract Security Lab • Campus CTF
            </span>
            <h1 className="text-3xl font-bold mt-1">Break-It / Fix-It Security Arena</h1>
            <p className="text-slate-400 text-sm mt-1">
              Exploit the vulnerable Solidity contracts in Foundry or Sepolia and submit flags below.
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center gap-4">
            <div>
              <label className="block text-xs text-slate-400">Player Handle</label>
              <input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-sm mt-1 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Your Score</div>
              <div className="text-2xl font-bold text-emerald-400">{userPoints} pts</div>
              <div className="text-xs text-slate-400">
                {solvedIds.length} / {CHALLENGES.length} Solved
              </div>
            </div>
          </div>
        </header>

        {/* Live Scoreboard */}
        <section className="bg-slate-900/70 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Live Campus Scoreboard</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2">Rank</th>
                  <th className="py-2">Team / Student</th>
                  <th className="py-2">Challenges Solved</th>
                  <th className="py-2 text-right">Score</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, idx) => (
                  <tr key={idx} className="border-b border-slate-800/50">
                    <td className="py-2.5 font-mono text-emerald-400">#{idx + 1}</td>
                    <td className="py-2.5 font-medium">{entry.name}</td>
                    <td className="py-2.5 text-slate-300">{entry.solved} / 8</td>
                    <td className="py-2.5 text-right font-bold">{entry.points} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Challenge Cards */}
        <section className="grid md:grid-cols-2 gap-6">
          {CHALLENGES.map((ch) => {
            const isSolved = solvedIds.includes(ch.id);
            return (
              <div
                key={ch.id}
                className={`rounded-xl border p-5 transition ${
                  isSolved
                    ? "bg-emerald-950/20 border-emerald-600/60"
                    : "bg-slate-900 border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {ch.category} • {ch.difficulty}
                  </span>
                  <span className="text-sm font-bold text-emerald-400">{ch.points} pts</span>
                </div>

                <h3 className="text-lg font-semibold mt-3">{ch.title}</h3>
                <p className="text-xs font-mono text-amber-400 mt-1">Target: {ch.contract}</p>
                <p className="text-sm text-slate-300 mt-2">{ch.description}</p>

                <div className="mt-3">
                  <button
                    onClick={() =>
                      setActiveHint({ ...activeHint, [ch.id]: !activeHint[ch.id] })
                    }
                    className="text-xs text-sky-400 hover:underline"
                  >
                    {activeHint[ch.id] ? "Hide Hint" : "Show Hint"}
                  </button>
                  {activeHint[ch.id] && (
                    <p className="text-xs text-slate-400 bg-slate-950 p-2.5 rounded mt-1.5 border border-slate-800">
                      {ch.hint}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    placeholder="CTF{...}"
                    value={flagInputs[ch.id] || ""}
                    onChange={(e) =>
                      setFlagInputs({ ...flagInputs, [ch.id]: e.target.value })
                    }
                    className="flex-1 bg-slate-950 border border-slate-700 rounded px-3 py-1.5 text-sm font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={() => handleFlagSubmit(ch)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-1.5 rounded"
                  >
                    Submit
                  </button>
                </div>

                {statusMsg[ch.id] && (
                  <p
                    className={`text-xs mt-2 ${
                      statusMsg[ch.id].ok ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {statusMsg[ch.id].text}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}
