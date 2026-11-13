// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/ReentrancyFixed.sol";
import "../attacks/ReentrancyAttackFixed.sol";

contract ReentrancyFixedTest is Test {
    ReentrancyFixed public fixedContract;
    ReentrancyAttackFixed public attacker;

    address public victim = address(0x1);
    address public attackerUser = address(0x2);

    function setUp() public {
        fixedContract = new ReentrancyFixed();

        attacker = new ReentrancyAttackFixed(
            address(fixedContract)
        );

        // Victim receives 10 ETH.
        vm.deal(victim, 10 ether);

        // Attacker receives 1 ETH.
        vm.deal(attackerUser, 1 ether);

        // Victim deposits 10 ETH.
        vm.prank(victim);
        fixedContract.deposit{value: 10 ether}();
    }

    function testFixedContractPreventsReentrancy() public {
        // The fixed contract initially contains 10 ETH.
        assertEq(address(fixedContract).balance, 10 ether);

        // Start the reentrancy attack with 1 ETH.
        vm.prank(attackerUser);

        vm.expectRevert("Transfer failed");

        attacker.attack{value: 1 ether}();

        // Victim's 10 ETH must still be inside the contract.
        assertEq(address(fixedContract).balance, 10 ether);

        // Attacker must not have received the victim's funds.
        assertEq(address(attacker).balance, 0);
    }
}
