# Smart Contract Break-Fix Security Lab

A hands-on smart contract security laboratory built with Foundry demonstrating 6 critical Solidity vulnerabilities, their exploit vectors (**Break-It**), and their secure remediations (**Fix-It**).

## Project Structure

- `contracts/vulnerable/` — Intentionally vulnerable smart contracts
- `contracts/attacks/` — Exploit contracts demonstrating each vulnerability
- `contracts/fixed/` — Patched contracts implementing security best practices
- `contracts/test/` — Foundry unit tests verifying both the exploits and the fixes

## Covered Vulnerabilities

| # | Vulnerability | Vulnerable Contract | Security Remediation |
| :--- | :--- | :--- | :--- |
| 1 | **Reentrancy** | `ReentrancyVulnerable.sol` | Checks-Effects-Interactions (CEI) pattern & `nonReentrant` guard |
| 2 | **Broken Access Control** | `AccessControlVulnerable.sol` | Role/owner authorization checks (`onlyOwner`) |
| 3 | **Signature Replay** | `SignatureReplayVulnerable.sol` | Nonce tracking & domain separation (`chainid` + contract address) |
| 4 | **Insecure `delegatecall`** | `DelegateCallVulnerable.sol` | Trusted implementation contracts & matching storage layouts |
| 5 | **Front-Running** | `FrontRunningVulnerable.sol` | Commit-reveal scheme to conceal sensitive transaction data |
| 6 | **Oracle Manipulation** | `OracleManipulationVulnerable.sol` | Restricted price feed updates & trusted oracle validation |


