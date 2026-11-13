# Break-it/Fix-it Security Lab

A hands-on Ethereum smart contract security laboratory built with
Solidity, Foundry and Ethereum Virtual Machine (EVM) testing.

The lab follows a simple **Break-it → Understand-it → Fix-it → Test-it**
approach. Each challenge contains a vulnerable smart contract, an
attacker contract, an exploit test, and a secured version of the contract.

---

## Project Objectives

The main objectives of this project are:

- Identify common smart contract vulnerabilities.
- Demonstrate how vulnerabilities can be exploited.
- Develop secure versions of vulnerable contracts.
- Verify security fixes using automated Foundry tests.
- Perform static security analysis.
- Compare vulnerable and fixed implementations.
- Provide a practical security learning environment.

---

# Challenge 1: Reentrancy

## 1. Vulnerability

The first challenge demonstrates a **Reentrancy vulnerability**.

A reentrancy attack occurs when a smart contract makes an external call
before updating its internal state. The called contract can call back into
the original contract before the first execution has completed.

### Vulnerable contract

Location:

```text
vulnerable/ReentrancyVulnerable.sol
