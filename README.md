# Smart Contract Break-Fix Security Lab & Campus CTF

A hands-on smart contract security laboratory and Campus CTF built with **Solidity**, **Foundry**, **Slither**, and **Next.js**, covering 8 critical Solidity vulnerabilities, exploit proof-of-concepts (**Break-It**), patched implementations (**Fix-It**), static analysis reports, and an interactive CTF scoreboard.

## Project Structure

- `contracts/vulnerable/` — 8 intentionally vulnerable smart contracts
- `contracts/attacks/` — 8 exploit contracts demonstrating each attack vector
- `contracts/fixed/` — 8 patched contracts implementing security remediations
- `contracts/test/` — 16 Foundry test suites verifying all exploits and fixes
- `audit-reports/` — Slither static analysis outputs and structured security audit write-up
- `scoreboard/` — Next.js Campus CTF arena and live leaderboard

## Covered Vulnerabilities

| # | Vulnerability | Vulnerable Contract | Security Remediation |
| :--- | :--- | :--- | :--- |
| 1 | **Reentrancy** | `ReentrancyVulnerable.sol` | Checks-Effects-Interactions (CEI) pattern & `nonReentrant` lock |
| 2 | **Broken Access Control** | `AccessControlVulnerable.sol` | `onlyOwner` caller authorization checks |
| 3 | **Signature Replay** | `SignatureReplayVulnerable.sol` | Per-user nonces & domain binding (`chainid` + contract address) |
| 4 | **Insecure `delegatecall`** | `DelegateCallVulnerable.sol` | Trusted implementation address & aligned storage slots |
| 5 | **Front-Running** | `FrontRunningVulnerable.sol` | Two-phase Commit-Reveal scheme |
| 6 | **Oracle Manipulation** | `OracleManipulationVulnerable.sol` | Restricted price updates & trusted oracle validation |
| 7 | **ERC-4626 Inflation** | `ERC4626InflationVulnerable.sol` | Virtual shares/assets offset & internal asset accounting |
| 8 | **Denial of Service (DoS)** | `DenialOfServiceVulnerable.sol` | Pull-over-Push (`pendingReturns`) withdrawal pattern |

## Running the Lab & Scoreboard

### 1. Run Foundry Exploit & Patch Tests
```bash
cd contracts
forge build
forge test -vv
