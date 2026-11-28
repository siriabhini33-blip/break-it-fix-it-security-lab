"use client";

import { useState, useEffect } from "react";
import { CHALLENGES } from "./challenges";

const INITIAL_LEADERBOARD = [
  { name: "Swayam (Lab Author)", solved: 8, points: 1700, badge: "Auditor" },
  { name: "Team_0xShadow", solved: 5, points: 800, badge: "Hunter" },
  { name: "ByteBreakers", solved: 3, points: 400, badge: "Apprentice" },
];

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

export default function Home() {
  const [playerName, setPlayerName] = useState("Junior_Hacker");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInput, setAuthInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [solvedIds, setSolvedIds] = useState([]);
  const [flagInputs, setFlagInputs] = useState({});
  const [statusMsg, setStatusMsg] = useState({});
  const [activeHint, setActiveHint] = useState({});
  const [inspectChallenge, setInspectChallenge] = useState(null);
  const [codeTab, setCodeTab] = useState("vulnerable");

  // Persist progress dynamically in browser localStorage
  useEffect(() => {
    try {
      const savedSolved = localStorage.getItem("ctf_solved_ids");
      const savedName = localStorage.getItem("ctf_player_name");
      if (savedSolved) setSolvedIds(JSON.parse(savedSolved));
      if (savedName) {
        setPlayerName(savedName);
        setIsLoggedIn(true);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const saveProgress = (nextSolved, nextName) => {
    try {
      localStorage.setItem("ctf_solved_ids", JSON.stringify(nextSolved));
      if (nextName) localStorage.setItem("ctf_player_name", nextName);
    } catch {
      // Ignore storage errors
    }
  };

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
      setSolvedIds(updated);
      saveProgress(updated, playerName);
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

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const cleanName = authInput.trim() || "Junior_Hacker";
    setPlayerName(cleanName);
    setIsLoggedIn(true);
    saveProgress(solvedIds, cleanName);
    setAuthModalOpen(false);
  };

  const resetProgress = () => {
    setSolvedIds([]);
    setStatusMsg({});
    saveProgress([], playerName);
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

  const userBadge =
    solvedIds.length === 8
      ? "Lead Auditor"
      : solvedIds.length >= 4
      ? "Exploit Hunter"
      : "Cadet";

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
    <div id="top" className="min-h-screen flex flex-col bg-[#161e2d] text-white selection:bg-[#a3ea2a] selection:text-[#161e2d]">
      {/* ================= TOP HEADER (TRYHACKME STYLE) ================= */}
      <header className="sticky top-0 z-50 bg-[#161e2d]/95 backdrop-blur border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a href="#top" className="flex items-center gap-3 shrink-0">
            <div className="h-10 w-10 rounded-xl bg-[#1f293d] border border-slate-700 flex items-center justify-center relative">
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
          </a>

          {/* Icon-Stacked Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-medium text-slate-300">
            <a
              href="#learn"
              className="flex flex-col items-center gap-1 hover:text-[#a3ea2a] transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span>Learn</span>
            </a>

            <a
              href="#challenges"
              className="flex flex-col items-center gap-1 hover:text-[#a3ea2a] transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
              </svg>
              <span>Practice</span>
            </a>

            <a
              href="#leaderboard"
              className="flex flex-col items-center gap-1 hover:text-[#a3ea2a] transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" />
              </svg>
              <span>Compete</span>
            </a>

            <a
              href="#audits"
              className="flex flex-col items-center gap-1 hover:text-[#a3ea2a] transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
              <span>Audits</span>
            </a>

            <a
              href="https://github.com/siriabhini33-blip/break-it-fix-it-security-lab"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-1 hover:text-[#a3ea2a] transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
              </svg>
              <span>GitHub</span>
            </a>
          </nav>

          {/* Right Auth & Search Controls */}
          <div className="flex items-center gap-3">
            <a
              href="#challenges"
              title="Search Challenges"
              className="p-2 text-slate-300 hover:text-[#a3ea2a] transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </a>

            <button
              onClick={() => {
                setAuthInput(playerName);
                setAuthModalOpen(true);
              }}
              className="border border-[#a3ea2a] text-[#a3ea2a] hover:bg-[#a3ea2a]/10 text-xs sm:text-sm font-semibold px-4 py-2 rounded-md transition"
            >
              {isLoggedIn ? `@${playerName}` : "Log In"}
            </button>

            <button
              onClick={() => {
                setAuthInput("");
                setAuthModalOpen(true);
              }}
              className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] text-xs sm:text-sm font-bold px-4 py-2 rounded-md transition shadow-sm"
            >
              {isLoggedIn ? `${userPoints} PTS` : "Join for FREE"}
            </button>
          </div>
        </div>
      </header>

      {/* ================= HERO SECTION WITH WIREFRAME WAVE ================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#161e2d] via-[#182234] to-[#131a27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-24 md:pt-20 md:pb-28 grid lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Left Headline & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.12] text-white">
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
              Hands-on Solidity exploit &amp; remediation training through real-world DeFi &amp; EVM vulnerability scenarios.
            </p>

            {/* Primary Lime CTA + Secondary White Button */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#challenges"
                className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] font-bold px-6 py-3 rounded-md text-sm transition shadow-lg shadow-[#a3ea2a]/10"
              >
                Start Hacking for FREE
              </a>

              <a
                href="https://github.com/siriabhini33-blip/break-it-fix-it-security-lab"
                target="_blank"
                rel="noreferrer"
                className="bg-white hover:bg-slate-100 text-[#161e2d] font-semibold px-5 py-3 rounded-md text-sm flex items-center gap-2.5 transition"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
                <span>Open GitHub Repository</span>
              </a>
            </div>

            {/* Checkmark Highlights */}
            <div className="flex flex-wrap items-center gap-6 pt-1 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <span className="text-[#a3ea2a] font-bold">✓</span> Foundry PoC exploits
              </span>
              <span className="flex items-center gap-2">
                <span className="text-[#a3ea2a] font-bold">✓</span> Patched contracts &amp; Slither audits
              </span>
            </div>
          </div>

          {/* Right Dynamic Visual Graphic (Floating Security Icons + Interactive Terminal Card) */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Floating Cyber Icons Around Center Card */}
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

            <div className="hidden sm:flex animate-float-delayed absolute -bottom-5 left-2 h-12 w-12 rounded-xl bg-purple-500/20 border border-purple-400/40 items-center justify-center text-purple-400 shadow-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
              </svg>
            </div>

            <div className="hidden sm:flex animate-float-slow absolute -bottom-4 right-4 h-12 w-12 rounded-xl bg-[#a3ea2a]/20 border border-[#a3ea2a]/50 items-center justify-center text-[#a3ea2a] shadow-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>

            {/* Interactive Live Terminal / Arena Status Card */}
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
                  <div className="text-[11px] text-slate-400">Your Arena Progress</div>
                  <div className="text-sm font-bold text-white">
                    {solvedIds.length} / 8 Vulnerabilities Exploited
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#a3ea2a]">
                    {userPoints} pts
                  </div>
                  <div className="text-[11px] text-slate-400">{userBadge}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wireframe Cyber Terrain Wave SVG Divider */}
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
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            d="M0,115 C320,45 560,135 800,90 C1040,45 1240,125 1440,70"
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

      {/* ================= LEARN PATHWAY SECTION ================= */}
      <section id="learn" className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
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

          <div id="audits" className="bg-[#1d273b] border border-slate-800 rounded-xl p-6">
            <span className="text-xs font-mono font-bold text-[#a3ea2a]">
              STEP 03 • STATIC ANALYSIS
            </span>
            <h2 className="text-lg font-bold mt-2">Slither &amp; Code4rena Audits</h2>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              Review automated Slither static analysis outputs alongside our structured write-up and blind contest audit of Code4rena&apos;s <code className="text-slate-200">PuppyRaffle.sol</code>.
            </p>
          </div>
        </div>
      </section>

      {/* ================= DYNAMIC CTF CHALLENGES & SCOREBOARD ================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pb-20 space-y-14">
        {/* Interactive Filter + Search Bar + Challenges Grid */}
        <section id="challenges" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-[#a3ea2a]">
                Interactive Practice Rooms
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
                Smart Contract CTF Challenges
              </h2>
            </div>

            {/* Dynamic Search & Difficulty Filter Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vulnerability or .sol..."
                className="bg-[#1d273b] border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#a3ea2a]"
              />
              <div className="flex rounded-lg bg-[#1d273b] p-1 border border-slate-800">
                {["All", "Easy", "Medium", "Hard"].map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficultyFilter(level)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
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

                    <h3 className="text-lg font-bold mt-3 text-white">{ch.title}</h3>
                    <p className="text-xs font-mono text-amber-400 mt-1">
                      Contract: {ch.contract}
                    </p>
                    <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                      {ch.description}
                    </p>

                    {/* Hint & Code Diff Action Row */}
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

                  {/* Flag Submission Form */}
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
        </section>

        {/* Live Campus Leaderboard */}
        <section
          id="leaderboard"
          className="bg-[#1d273b] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <span className="text-xs font-mono uppercase text-[#a3ea2a]">
                Real-Time Rankings
              </span>
              <h2 className="text-2xl font-extrabold mt-0.5">
                Campus CTF Leaderboard
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setAuthInput(playerName);
                  setAuthModalOpen(true);
                }}
                className="bg-[#141c2b] hover:bg-slate-900 border border-slate-700 text-xs font-semibold px-3.5 py-2 rounded-md transition"
              >
                Edit Handle (@{playerName})
              </button>
              {solvedIds.length > 0 && (
                <button
                  onClick={resetProgress}
                  className="text-xs text-rose-400 hover:underline px-2"
                >
                  Reset My Progress
                </button>
              )}
            </div>
          </div>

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
      </main>

      {/* ================= FOOTER SECTION ================= */}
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
              Training Rooms
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#challenges" className="hover:text-[#a3ea2a] transition">
                  Reentrancy &amp; Access Control
                </a>
              </li>
              <li>
                <a href="#challenges" className="hover:text-[#a3ea2a] transition">
                  Signature Replay &amp; Delegatecall
                </a>
              </li>
              <li>
                <a href="#challenges" className="hover:text-[#a3ea2a] transition">
                  ERC-4626 Inflation &amp; Oracle Attacks
                </a>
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
              Platform
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#leaderboard" className="hover:text-[#a3ea2a] transition">
                  Campus Scoreboard
                </a>
              </li>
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

      {/* ================= DYNAMIC MODAL 1: PLAYER JOIN / LOGIN ================= */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d273b] border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">
                Register Hacker Handle
              </h3>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Choose your handle to track solved flags and rank on the Campus CTF leaderboard.
            </p>
            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="e.g. 0xSwayam"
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
                  Save &amp; Enter Arena
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DYNAMIC MODAL 2: VULNERABLE VS FIXED CODE INSPECTOR ================= */}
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
    </div>
  );
}
