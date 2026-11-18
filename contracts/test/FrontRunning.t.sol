// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../vulnerable/FrontRunningVulnerable.sol";
import "../attacks/FrontRunningAttack.sol";

contract FrontRunningTest is Test {
    FrontRunningVulnerable public vulnerable;
    FrontRunningAttack public attacker;

    address public legitimateBidder = address(0x1);
    address public attackerUser = address(0x2);

    function setUp() public {
        vulnerable = new FrontRunningVulnerable();

        attacker = new FrontRunningAttack(
            address(vulnerable)
        );

        vm.deal(legitimateBidder, 10 ether);
        vm.deal(attackerUser, 10 ether);
    }

    function testFrontRunningAttack() public {
        // Legitimate bidder places a 5 ETH bid.
        vm.prank(legitimateBidder);
        vulnerable.placeBid{value: 5 ether}();

        assertEq(vulnerable.winningBid(), 5 ether);
        assertEq(vulnerable.winner(), legitimateBidder);

        // Attacker sees the 5 ETH bid and submits a higher bid.
        vm.prank(attackerUser);
        attacker.attack{value: 6 ether}();

        // Attacker becomes the new winner.
        assertEq(vulnerable.winningBid(), 6 ether);
        assertEq(vulnerable.winner(), address(attacker));
    }
}
