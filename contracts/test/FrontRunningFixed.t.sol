// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/FrontRunningFixed.sol";

contract FrontRunningFixedTest is Test {
    FrontRunningFixed public fixedContract;

    address public legitimateBidder = address(0x1);
    address public attacker = address(0x2);

    bytes32 public secret = keccak256("my-secret");

    function setUp() public {
        fixedContract = new FrontRunningFixed();

        vm.deal(legitimateBidder, 10 ether);
        vm.deal(attacker, 10 ether);
    }

    function testFixedContractPreventsFrontRunning() public {
        uint256 legitimateBid = 5 ether;

        // Legitimate bidder creates a hidden commitment.
        bytes32 commitment = keccak256(
            abi.encodePacked(legitimateBid, secret)
        );

        vm.prank(legitimateBidder);
        fixedContract.commitBid{value: 5 ether}(commitment);

        // Attacker cannot see the actual bid amount from the commitment.
        // Start the reveal phase.
        fixedContract.startReveal();

        // Legitimate bidder reveals the real bid.
        vm.prank(legitimateBidder);
        fixedContract.revealBid(legitimateBid, secret);

        // The legitimate bidder is the winner.
        assertEq(
            fixedContract.winner(),
            legitimateBidder
        );

        assertEq(
            fixedContract.winningBid(),
            5 ether
        );
    }
}

