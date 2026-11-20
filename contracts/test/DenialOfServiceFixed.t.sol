// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/DenialOfServiceFixed.sol";

contract RejectingBidder {
    DenialOfServiceFixed public auction;

    constructor(address _auction) {
        auction = DenialOfServiceFixed(_auction);
    }

    function placeBid() external payable {
        auction.bid{value: msg.value}();
    }

    receive() external payable {
        revert("Rejecting ETH");
    }
}

contract DenialOfServiceFixedTest is Test {
    DenialOfServiceFixed public auction;
    RejectingBidder public attacker;

    address bob = address(0x2);
    address hacker = address(0x3);

    function setUp() public {
        auction = new DenialOfServiceFixed();
        attacker = new RejectingBidder(address(auction));

        vm.deal(bob, 10 ether);
        vm.deal(hacker, 10 ether);
    }

    function testFixedContractPreventsDenialOfService() public {
        // 1. Malicious contract places a 2 ETH bid
        vm.prank(hacker);
        attacker.placeBid{value: 2 ether}();
        assertEq(auction.highestBidder(), address(attacker));

        // 2. Bob outbids with 3 ETH — succeeds without being blocked by attacker
        vm.prank(bob);
        auction.bid{value: 3 ether}();

        assertEq(auction.highestBidder(), bob);
        assertEq(auction.highestBid(), 3 ether);
        assertEq(auction.pendingReturns(address(attacker)), 2 ether);
    }
}
