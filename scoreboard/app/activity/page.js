"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { CHALLENGES } from "../challenges";
import Shell from "../components/Shell";

const CONTRACT_SNIPPETS = {
  1: {
    vulnerable: `function withdraw() external {
    uint256 bal = balances[msg.sender];
    require(bal > 0);
    (bool ok, ) = msg.sender.call{value: bal}("");
    require(ok);
    balances[msg.sender] = 0; // Updated AFTER external call!
}`,
    fixed: `function withdraw() external nonReentrant {
    uint256 bal = balances[msg.sender];
    require(bal > 0);
    balances[msg.sender] = 0; // Checks-Effects-Interactions
    (bool ok, ) = msg.sender.call{value: bal}("");
    require(ok);
}`,
  },
  2: {
    vulnerable: `function setSecretValue(uint256 _val) external {
    // Missing onlyOwner authorization check!
    secretValue = _val;
}`,
    fixed: `function setSecretValue(uint256 _val) external onlyOwner {
    secretValue = _val;
}`,
  },
  3: {
    vulnerable: `function withdrawWithSignature(address _user, uint256 _amt, bytes32 _hash, bytes memory _sig) external {
    require(recoverSigner(_hash, _sig) == signer);
    // No nonce or usedSignatures check!
    payable(_user).transfer(_amt);
}`,
    fixed: `function withdrawWithSignature(uint256 _nonce, uint256 _amt, bytes memory _sig) external {
    require(_nonce == nonces[msg.sender]++, "Invalid nonce");
    bytes32 digest = keccak256(abi.encodePacked(address(this), block.chainid, msg.sender, _nonce, _amt));
    require(recoverSigner(digest, _sig) == signer);
    payable(msg.sender).transfer(_amt);
}`,
  },
  4: {
    vulnerable: `fallback() external payable {
    // Executes arbitrary target code in caller's storage layout
    (bool ok, ) = implementation.delegatecall(msg.data);
    require(ok);
}`,
    fixed: `function executeSafe(bytes calldata data) external onlyOwner {
    // Restricted to trusted immutable library with matching storage layout
    (bool ok, ) = trustedLibrary.delegatecall(data);
    require(ok);
}`,
  },
  5: {
    vulnerable: `function solve(string memory answer) external {
    // Answer visible in public mempool before block inclusion
    require(keccak256(bytes(answer)) == answerHash);
    payable(msg.sender).transfer(reward);
}`,
    fixed: `function commitAnswer(bytes32 commitHash) external {
    commits[msg.sender] = Commit(commitHash, block.number);
}
function revealAnswer(string memory answer, bytes32 secret) external {
    require(block.number > commits[msg.sender].blockNum);
    require(keccak256(abi.encodePacked(answer, secret, msg.sender)) == commits[msg.sender].hash);
}`,
  },
  6: {
    vulnerable: `function updatePrice(uint256 _newPrice) external {
    // Anyone can manipulate tokenPrice!
    tokenPrice = _newPrice;
}`,
    fixed: `function updatePrice(uint256 _newPrice) external onlyOracle {
    require(_newPrice > 0, "Invalid price");
    tokenPrice = _newPrice;
}`,
  },
  7: {
    vulnerable: `function deposit() external payable {
    // First depositor can mint 1 wei share & donate ETH to inflate rate
    uint256 shares = totalSupply == 0 ? msg.value : (msg.value * totalSupply) / address(this).balance;
}`,
    fixed: `function deposit() external payable {
    uint256 shares = (msg.value * (totalSupply + 1e3)) / (internalAssets + 1);
    require(shares > 0, "Zero shares");
    internalAssets += msg.value;
}`,
  },
  8: {
    vulnerable: `function bid() external payable {
    require(msg.value > highestBid);
    // Push refund reverts entire auction if highestBidder rejects ETH
    (bool ok, ) = highestBidder.call{value: highestBid}("");
    require(ok);
}`,
    fixed: `function bid() external payable {
    require(msg.value > highestBid);
    // Pull-over-Push: store refund safely for manual withdrawal
    pendingReturns[highestBidder] += highestBid;
    highestBidder = msg.sender;
    highestBid = msg.value;
}`,
  },
};

export default function ActivityPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [solvedIds, setSolvedIds] = useState([]);
  const [flagInputs, setFlagInputs] = useState({});
  const [statusMsg, setStatusMsg] = useState({});
  const [activeHint, setActiveHint] = useState({});
  const [inspectChallenge, setInspectChallenge] = useState(null);
  const [codeTab, setCodeTab] = useState("vulnerable");

  useEffect(() => {
    const checkSession = () => {
      try {
        const activeUser = localStorage.getItem("ctf_active_user") || "";
        if (!activeUser) {
          setIsLoggedIn(false);
          setPlayerName("");
          setSolvedIds([]);
          setStatusMsg({});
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

  const handleFlagSubmit = (challenge) => {
    const entered = (flagInputs[challenge.id] || "").trim();
    if (entered === challenge.flag) {
      const updated = solvedIds.includes(challenge.id)
        ? solvedIds
        : [...solvedIds, challenge.id];
      const nextPoints = CHALLENGES.filter((c) => updated.includes(c.id)).reduce(
        (sum, c) => sum + c.points,
        0
      );
      setSolvedIds(updated);

      try {
        localStorage.setItem("ctf_solved_ids", JSON.stringify(updated));
        if (playerName) {
          const rawDb = localStorage.getItem("ctf_accounts_db");
          const db = rawDb ? JSON.parse(rawDb) : {};
          db[playerName] = { solvedIds: updated, points: nextPoints };
          localStorage.setItem("ctf_accounts_db", JSON.stringify(db));
        }
      } catch {
        // Ignore storage errors
      }

      setStatusMsg({
        ...statusMsg,
        [challenge.id]: { ok: true, text: `Flag captured! +${challenge.points} pts` },
      });
    } else {
      setStatusMsg({
        ...statusMsg,
        [challenge.id]: { ok: false, text: "Incorrect flag. Exploit the contract in Foundry first!" },
      });
    }
  };

  const filteredChallenges = CHALLENGES.filter((ch) => {
    const matchesDiff =
      difficultyFilter === "All" || ch.difficulty === difficultyFilter;
    const matchesQuery =
      ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.contract.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDiff && matchesQuery;
  });

  if (!isLoggedIn) {
    return null;
  }

  return (
    <Shell
      solvedCount={solvedIds.length}
      userPoints={userPoints}
      isLoggedIn={isLoggedIn}
      playerName={playerName}
      onAuthChange={(name, loggedIn) => {
        setPlayerName(name);
        setIsLoggedIn(loggedIn);
        if (!loggedIn) {
          setSolvedIds([]);
          setStatusMsg({});
        }
      }}
    >
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <Link href="/" className="hover:text-[#a3ea2a]">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#a3ea2a]">Activity Arena</span>
            </div>
            <h1 className="text-3xl font-extrabold mt-1">
              Smart Contract CTF Challenges
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Inspect vulnerable contracts, exploit them in Foundry, and submit captured flags below.
            </p>
          </div>

          <Link
            href="/scoreboard"
            className="bg-[#1d273b] hover:bg-slate-800 border border-[#a3ea2a]/50 text-[#a3ea2a] font-bold px-4 py-2.5 rounded-md text-xs sm:text-sm transition self-start sm:self-auto"
          >
            View Live Scoreboard →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vulnerability or .sol contract..."
            className="w-full sm:w-80 bg-[#1d273b] border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#a3ea2a]"
          />

          <div className="flex rounded-lg bg-[#1d273b] p-1 border border-slate-800">
            {["All", "Easy", "Medium", "Hard"].map((level) => (
              <button
                key={level}
                onClick={() => setDifficultyFilter(level)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition ${
                  difficultyFilter === level
                    ? "bg-[#a3ea2a] text-[#161e2d]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filteredChallenges.map((ch) => {
            const isSolved = solvedIds.includes(ch.id);
            return (
              <div
                key={ch.id}
                className={`rounded-xl border p-6 transition flex flex-col justify-between ${
                  isSolved
                    ? "bg-emerald-950/25 border-[#a3ea2a]/70"
                    : "bg-[#1d273b] border-slate-800 hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#161e2d] text-slate-300 border border-slate-700/70">
                      {ch.category} • {ch.difficulty}
                    </span>
                    <span className="text-sm font-extrabold text-[#a3ea2a]">
                      {isSolved ? "✓ SOLVED • " : ""}
                      {ch.points} PTS
                    </span>
                  </div>

                  <h2 className="text-lg font-bold mt-3 text-white">{ch.title}</h2>
                  <p className="text-xs font-mono text-amber-400 mt-1">
                    Contract: {ch.contract}
                  </p>
                  <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                    {ch.description}
                  </p>

                  <div className="mt-4 flex items-center gap-4">
                    <button
                      onClick={() =>
                        setActiveHint({ ...activeHint, [ch.id]: !activeHint[ch.id] })
                      }
                      className="text-xs font-semibold text-sky-400 hover:underline"
                    >
                      {activeHint[ch.id] ? "Hide Hint" : "Show Exploit Hint"}
                    </button>

                    <button
                      onClick={() => {
                        setInspectChallenge(ch);
                        setCodeTab("vulnerable");
                      }}
                      className="text-xs font-semibold text-[#a3ea2a] hover:underline"
                    >
                      Inspect Break / Fix Code
                    </button>
                  </div>

                  {activeHint[ch.id] && (
                    <p className="text-xs text-slate-300 bg-[#141c2b] p-3 rounded-lg mt-2.5 border border-slate-800">
                      {ch.hint}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="CTF{...}"
                      value={flagInputs[ch.id] || ""}
                      onChange={(e) =>
                        setFlagInputs({ ...flagInputs, [ch.id]: e.target.value })
                      }
                      className="flex-1 bg-[#141c2b] border border-slate-700 rounded-md px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#a3ea2a]"
                    />
                    <button
                      onClick={() => handleFlagSubmit(ch)}
                      className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] text-sm font-bold px-4 py-2 rounded-md transition"
                    >
                      Submit
                    </button>
                  </div>

                  {statusMsg[ch.id] && (
                    <p
                      className={`text-xs mt-2 font-medium ${
                        statusMsg[ch.id].ok ? "text-[#a3ea2a]" : "text-rose-400"
                      }`}
                    >
                      {statusMsg[ch.id].text}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {inspectChallenge && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d273b] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div>
                <span className="text-xs font-mono text-[#a3ea2a]">
                  {inspectChallenge.contract}
                </span>
                <h3 className="text-lg font-bold text-white">
                  {inspectChallenge.title}
                </h3>
              </div>
              <button
                onClick={() => setInspectChallenge(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setCodeTab("vulnerable")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition ${
                  codeTab === "vulnerable"
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/50"
                    : "bg-[#141c2b] text-slate-400"
                }`}
              >
                Break-It (Vulnerable)
              </button>
              <button
                onClick={() => setCodeTab("fixed")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition ${
                  codeTab === "fixed"
                    ? "bg-[#a3ea2a]/20 text-[#a3ea2a] border border-[#a3ea2a]/50"
                    : "bg-[#141c2b] text-slate-400"
                }`}
              >
                Fix-It (Patched)
              </button>
            </div>

            <pre className="bg-[#111723] border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
              <code>
                {CONTRACT_SNIPPETS[inspectChallenge.id]?.[codeTab] ||
                  "// View full contract in GitHub repository"}
              </code>
            </pre>

            <div className="flex justify-end">
              <button
                onClick={() => setInspectChallenge(null)}
                className="bg-[#a3ea2a] text-[#161e2d] font-bold px-4 py-1.5 rounded-md text-xs"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
