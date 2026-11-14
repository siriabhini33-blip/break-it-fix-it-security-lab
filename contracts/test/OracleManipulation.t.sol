// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../vulnerable/OracleManipulationVulnerable.sol";
import "../attacks/OracleManipulationAttack.sol";

contract OracleManipulationTest is Test {
    OracleManipulationVulnerable public vulnerable;
    OracleManipulationAttack public attacker;

    address public attackerUser = address(0x2);

    function setUp() public {
        vulnerable = new OracleManipulationVulnerable();

        attacker = new OracleManipulationAttack(
            payable(address(vulnerable))
        );

        vm.deal(attackerUser, 10 ether);
    }

    function testOracleManipulationAttack() public {
        // Initial price is 1 ETH.
        uint256 priceBefore = vulnerable.getPrice();

        assertEq(priceBefore, 1 ether);

        // Attacker manipulates the oracle.
        vm.prank(attackerUser);
        attacker.attack{value: 10 ether}();

        uint256 priceAfter = vulnerable.getPrice();

        // Price was manipulated downward.
        assertLt(priceAfter, priceBefore);

        // The attacker changed the price to 100 wei.
        assertEq(priceAfter, 100);
    }
}
