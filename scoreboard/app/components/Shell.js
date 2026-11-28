"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Shell({
  children,
  solvedCount = 0,
  userPoints = 0,
  onAuthChange,
  authRequest = null,
  onClearAuthRequest,
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [activeUser, setActiveUser] = useState(null);
  // mode: "login" (returning user) | "signup" (new user) | null
  const [modalMode, setModalMode] = useState(null);
  const [redirectTarget, setRedirectTarget] = useState(null);
  const [handleInput, setHandleInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [savedAccounts, setSavedAccounts] = useState([]);

  const refreshAccountState = () => {
    try {
      const current = localStorage.getItem("ctf_active_user");
      const usersMap = JSON.parse(localStorage.getItem("ctf_users") || "{}");
      setActiveUser(current || null);
      setSavedAccounts(Object.keys(usersMap));
    } catch {
      setActiveUser(null);
      setSavedAccounts([]);
    }
  };

  useEffect(() => {
    refreshAccountState();
    window.addEventListener("ctf_auth_updated", refreshAccountState);
    return () => window.removeEventListener("ctf_auth_updated", refreshAccountState);
  }, []);

  useEffect(() => {
    if (authRequest?.mode) {
      setModalMode(authRequest.mode);
      setRedirectTarget(authRequest.redirectTo || "/activity");
      setHandleInput("");
      setAuthError("");
      if (onClearAuthRequest) onClearAuthRequest();
    }
  }, [authRequest, onClearAuthRequest]);

  const openModal = (mode, destination = null) => {
    refreshAccountState();
    setModalMode(mode);
    setRedirectTarget(destination);
    setHandleInput("");
    setAuthError("");
  };

  const closeModal = () => {
    setModalMode(null);
    setRedirectTarget(null);
    setHandleInput("");
    setAuthError("");
  };

  const completeSessionLogin = (username) => {
    try {
      localStorage.setItem("ctf_active_user", username);
    } catch {
      // Ignore storage errors
    }
    setActiveUser(username);
    const dest = redirectTarget;
    closeModal();
    window.dispatchEvent(new Event("ctf_auth_updated"));
    if (onAuthChange) onAuthChange(username);
    if (dest) {
      router.push(dest);
    }
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    const cleanName = handleInput.trim();
    if (!cleanName) {
      setAuthError("Please enter a player or team handle.");
      return;
    }

    try {
      const usersMap = JSON.parse(localStorage.getItem("ctf_users") || "{}");
      const existingKeys = Object.keys(usersMap);
      const matchedExisting = existingKeys.find(
        (k) => k.toLowerCase() === cleanName.toLowerCase()
      );

      if (modalMode === "login") {
        if (!matchedExisting) {
          setAuthError(
            `No saved account found for "${cleanName}". Use Sign In / Create Account for a new user.`
          );
          return;
        }
        completeSessionLogin(matchedExisting);
        return;
      }

      if (modalMode === "signup") {
        if (matchedExisting) {
          setAuthError(
            `Handle "${matchedExisting}" already exists. Click Log In to resume that account or choose a new name.`
          );
          return;
        }
        usersMap[cleanName] = { solvedIds: [] };
        localStorage.setItem("ctf_users", JSON.stringify(usersMap));
        completeSessionLogin(cleanName);
      }
    } catch {
      setAuthError("Unable to access browser storage.");
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("ctf_active_user");
    } catch {
      // Ignore storage errors
    }
    setActiveUser(null);
    window.dispatchEvent(new Event("ctf_auth_updated"));
    if (onAuthChange) onAuthChange(null);
    router.push("/");
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[#161e2d] text-white selection:bg-[#a3ea2a] selection:text-[#161e2d]"
    >
      {/* ================= TOP HEADER ================= */}
      <header className="sticky top-0 z-50 bg-[#161e2d]/95 backdrop-blur border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo -> Home */}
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

          {/* Navigation Links: Only Home is visible while logged out */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
            <Link
              href="/"
              className={`flex flex-col items-center gap-1 transition ${
                pathname === "/"
                  ? "text-[#a3ea2a]"
                  : "text-slate-300 hover:text-[#a3ea2a]"
              }`}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                />
              </svg>
              <span>Home</span>
            </Link>

            {activeUser && (
              <>
                <Link
                  href="/activity"
                  className={`flex flex-col items-center gap-1 transition ${
                    pathname === "/activity"
                      ? "text-[#a3ea2a]"
                      : "text-slate-300 hover:text-[#a3ea2a]"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z"
                    />
                  </svg>
                  <span>Activity Arena</span>
                </Link>

                <Link
                  href="/scoreboard"
                  className={`flex flex-col items-center gap-1 transition ${
                    pathname === "/scoreboard"
                      ? "text-[#a3ea2a]"
                      : "text-slate-300 hover:text-[#a3ea2a]"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0"
                    />
                  </svg>
                  <span>Scoreboard</span>
                </Link>
              </>
            )}
          </nav>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5">
            {activeUser ? (
              <>
                <span className="border border-[#a3ea2a] text-[#a3ea2a] text-xs sm:text-sm font-semibold px-3 py-2 rounded-md">
                  @{activeUser}
                </span>

                <button
                  onClick={handleLogout}
                  className="bg-[#1d273b] hover:bg-rose-500/20 text-slate-200 hover:text-rose-300 border border-slate-700 hover:border-rose-500/50 text-xs sm:text-sm font-semibold px-3 py-2 rounded-md transition"
                >
                  Log Out
                </button>

                <Link
                  href="/scoreboard"
                  className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] text-xs sm:text-sm font-bold px-3.5 py-2 rounded-md transition"
                >
                  {userPoints} PTS ({solvedCount}/8)
                </Link>
              </>
            ) : (
              <>
                <button
                  onClick={() => openModal("login")}
                  className="border border-[#a3ea2a] text-[#a3ea2a] hover:bg-[#a3ea2a]/10 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-md transition"
                >
                  Log In
                </button>
                <button
                  onClick={() => openModal("signup")}
                  className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] text-xs sm:text-sm font-bold px-3.5 py-2 rounded-md transition"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Page Body */}
      <div className="flex-1 flex flex-col">{children}</div>

      {/* ================= FOOTER ================= */}
      <footer className="bg-[#111723] border-t border-slate-800 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#1d273b] border border-slate-700 flex items-center justify-center font-mono text-[11px] font-bold text-[#a3ea2a]">
              0xBF
            </span>
            <span className="font-bold text-white">BreakFix SecLab</span>
            <span className="text-slate-500">
              • Smart Contract Security &amp; CTF Arena
            </span>
          </div>

          <div className="text-slate-500">
            © {new Date().getFullYear()} BreakFix SecLab • Built with Solidity,
            Foundry &amp; Next.js
          </div>
        </div>
      </footer>

      {/* ================= LOG IN / SIGN IN MODAL ================= */}
      {modalMode && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1d273b] border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">
                {modalMode === "login"
                  ? "Log In to Saved Account"
                  : "Sign In & Create New Account"}
              </h3>
              <button
                onClick={closeModal}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {modalMode === "login"
                ? "Select a previous account below or enter your handle to resume your saved challenges and points."
                : "Choose a new player handle to create a fresh account starting at 0 points."}
            </p>

            {modalMode === "login" && savedAccounts.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-slate-400">
                  PREVIOUS ACCOUNTS ON THIS BROWSER:
                </div>
                <div className="flex flex-wrap gap-2">
                  {savedAccounts.map((acc) => {
                    let accSolvedCount = 0;
                    try {
                      const map = JSON.parse(
                        localStorage.getItem("ctf_users") || "{}"
                      );
                      accSolvedCount = map[acc]?.solvedIds?.length || 0;
                    } catch {
                      accSolvedCount = 0;
                    }
                    return (
                      <button
                        key={acc}
                        type="button"
                        onClick={() => completeSessionLogin(acc)}
                        className="text-xs font-mono px-3 py-1.5 rounded-md bg-[#141c2b] border border-slate-700 hover:border-[#a3ea2a] text-slate-200 transition"
                      >
                        @{acc}{" "}
                        <span className="text-[#a3ea2a]">
                          ({accSolvedCount}/8)
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <input
                type="text"
                placeholder={
                  modalMode === "login"
                    ? "Enter existing handle..."
                    : "Choose a new handle (e.g. Auditor_09)..."
                }
                value={handleInput}
                onChange={(e) => {
                  setHandleInput(e.target.value);
                  setAuthError("");
                }}
                className="w-full bg-[#141c2b] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#a3ea2a]"
                autoFocus
              />

              {authError && (
                <p className="text-xs text-rose-400 font-medium">{authError}</p>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setModalMode(modalMode === "login" ? "signup" : "login")
                  }
                  className="text-xs text-sky-400 hover:underline"
                >
                  {modalMode === "login"
                    ? "Need a new account? Sign In"
                    : "Already played? Log In"}
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-3.5 py-2 text-xs text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#a3ea2a] hover:bg-[#b5f542] text-[#161e2d] font-bold px-4 py-2 rounded-md text-xs"
                  >
                    {modalMode === "login" ? "Resume Session" : "Create Account"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
