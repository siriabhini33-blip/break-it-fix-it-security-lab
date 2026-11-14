// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/OracleManipulationFixed.sol";
import "../attacks/OracleManipulationAttackFixed.sol";

contract OracleManipulationFixedTest is Test {
    OracleManipulationFixed public fixedContract;
    OracleManipulationAttackFixed public attacker;

    address public attackerUser = address(0x2);

    function setUp() public {
        fixedContract = new OracleManipulationFixed();

        attacker = new OracleManipulationAttackFixed(
            payable(address(fixedContract))
        );

        vm.deal(attackerUser, 10 ether);
    }

    function testFixedContractPreventsOracleManipulation() public {
        uint256 priceBefore = fixedContract.getPrice();

        // Fixed contract starts at 1 ETH.
        assertEq(priceBefore, 1 ether);

        vm.prank(attackerUser);

        // Attacker tries to change the price to 200.
        vm.expectRevert("Not authorized");

        attacker.attack{value: 10 ether}(200);

        uint256 priceAfter = fixedContract.getPrice();

        // Price must remain unchanged.
        assertEq(priceAfter, 1 ether);
    }
}
