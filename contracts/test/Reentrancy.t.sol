// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../vulnerable/ReentrancyVulnerable.sol";
import "../attacks/ReentrancyAttack.sol";

contract ReentrancyTest is Test {
    ReentrancyVulnerable public vulnerable;
    ReentrancyAttack public attacker;

    address public victim = address(0x1);
    address public attackerUser = address(0x2);

    function setUp() public {
        vulnerable = new ReentrancyVulnerable();

        attacker = new ReentrancyAttack(
            payable(address(vulnerable))
        );

        // Give victim 10 ETH.
        vm.deal(victim, 10 ether);

        // Give attacker 1 ETH.
        vm.deal(attackerUser, 1 ether);

        // Victim deposits 10 ETH.
        vm.prank(victim);
        vulnerable.deposit{value: 10 ether}();
    }

    function testReentrancyAttack() public {
        uint256 balanceBefore = address(vulnerable).balance;

        assertEq(balanceBefore, 10 ether);

        // Start the attack with 1 ETH.
        vm.prank(attackerUser);
        attacker.attack{value: 1 ether}();

        uint256 balanceAfter = address(vulnerable).balance;

        // Vulnerable contract has been drained.
        assertEq(balanceAfter, 0);

        // Attacker received the victim's 10 ETH
        // plus its original 1 ETH.
        assertEq(address(attacker).balance, 11 ether);
    }
}
