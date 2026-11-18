// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FrontRunningVulnerable {
    address public winner;
    uint256 public winningBid;

    function placeBid() external payable {
        require(msg.value > winningBid, "Bid too low");

        // VULNERABLE:
        // The bid amount is visible in the transaction
        // before it is confirmed.
        winningBid = msg.value;
        winner = msg.sender;
    }

    function getWinner() external view returns (address) {
        return winner;
    }

    function getWinningBid() external view returns (uint256) {
        return winningBid;
    }
}
