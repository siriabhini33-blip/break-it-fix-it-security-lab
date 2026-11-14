// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../vulnerable/AccessControlVulnerable.sol";
import "../attacks/AccessControlAttack.sol";

contract AccessControlTest is Test {
    AccessControlVulnerable public vulnerable;
    AccessControlAttack public attacker;

    address public owner = address(0x1);
    address public attackerUser = address(0x2);

    function setUp() public {
        // Deploy the vulnerable contract as the owner.
        vm.prank(owner);
        vulnerable = new AccessControlVulnerable();

        // Deploy the attacker against the vulnerable contract.
        attacker = new AccessControlAttack(address(vulnerable));

        // Set an initial secret value as the owner.
        vm.prank(owner);
        vulnerable.setSecretValue(12345);
    }

    function testAccessControlAttack() public {
        // Confirm the initial value.
        assertEq(vulnerable.secretValue(), 12345);

        // The attacker changes the protected value.
        vm.prank(attackerUser);
        attacker.attack(999999);

        // The value has been changed by an unauthorized user.
        assertEq(vulnerable.secretValue(), 999999);
    }
}
