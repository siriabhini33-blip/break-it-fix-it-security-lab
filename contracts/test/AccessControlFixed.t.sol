// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/AccessControlFixed.sol";
import "../attacks/AccessControlAttackFixed.sol";

contract AccessControlFixedTest is Test {
    AccessControlFixed public fixedContract;
    AccessControlAttackFixed public attacker;

    address public owner = address(0x1);
    address public attackerUser = address(0x2);

    function setUp() public {
        // Deploy the fixed contract as the owner.
        vm.prank(owner);
        fixedContract = new AccessControlFixed();

        // Deploy the attacker against the fixed contract.
        attacker = new AccessControlAttackFixed(address(fixedContract));

        // Owner sets the legitimate initial value.
        vm.prank(owner);
        fixedContract.setSecretValue(12345);
    }

    function testFixedContractPreventsUnauthorizedChange() public {
        // Confirm the original value.
        assertEq(fixedContract.secretValue(), 12345);

        // Attacker tries the same attack.
        vm.prank(attackerUser);

        vm.expectRevert("Not authorized");

        attacker.attack(999999);

        // Value must remain unchanged.
        assertEq(fixedContract.secretValue(), 12345);
    }
}
