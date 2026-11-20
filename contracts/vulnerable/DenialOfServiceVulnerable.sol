// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DenialOfServiceVulnerable {
    address public highestBidder;
    uint256 public highestBid;

    // VULNERABLE:
    // Pushes ETH refund directly to the previous highestBidder inside bid().
    // If highestBidder is a contract that reverts on ETH receipt, all future bids fail.
    function bid() external payable {
        require(msg.value > highestBid, "Bid too low");

        if (highestBidder != address(0)) {
            (bool ok, ) = payable(highestBidder).call{value: highestBid}("");
            require(ok, "Refund failed");
        }

        highestBidder = msg.sender;
        highestBid = msg.value;
    }
}
