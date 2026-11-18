// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../vulnerable/FrontRunningVulnerable.sol";

contract FrontRunningAttack {
    FrontRunningVulnerable public target;

    constructor(address _target) {
        target = FrontRunningVulnerable(_target);
    }

    function attack() external payable {
        require(msg.value > 0, "Send ETH");

        target.placeBid{value: msg.value}();
    }

    function getWinner() external view returns (address) {
        return target.winner();
    }

    function getWinningBid() external view returns (uint256) {
        return target.winningBid();
    }
}
