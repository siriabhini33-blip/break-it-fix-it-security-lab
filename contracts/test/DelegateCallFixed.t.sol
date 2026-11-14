// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/DelegateCallFixed.sol";
import "../attacks/DelegateCallAttack.sol";

contract DelegateCallFixedTest is Test {
    DelegateCallFixed public fixedContract;
    DelegateCallAttack public attacker;

    address public owner = address(0x1);
    address public attackerUser = address(0x2);

    function setUp() public {
        // Deploy the fixed contract as the owner.
        vm.prank(owner);
        fixedContract = new DelegateCallFixed();

        // Deploy the attacker contract.
        attacker = new DelegateCallAttack();
    }

    function testFixedContractPreventsDelegateCallAttack() public {
        // Confirm the original owner.
        assertEq(fixedContract.owner(), owner);

        // Attacker tries to execute malicious delegatecall.
        vm.prank(attackerUser);

        vm.expectRevert("Not authorized");

        fixedContract.execute(
            address(attacker),
            abi.encodeWithSelector(
                DelegateCallAttack.becomeOwner.selector
            )
        );

        // Owner must remain unchanged.
        assertEq(fixedContract.owner(), owner);
    }
}
