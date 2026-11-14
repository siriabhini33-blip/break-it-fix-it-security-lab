// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract OracleManipulationVulnerable {
    uint256 public tokenPrice;

    constructor() {
        tokenPrice = 1 ether;
    }

    // VULNERABLE:
    // Anyone can directly change the price.
    function updatePrice(uint256 _newPrice) external {
        tokenPrice = _newPrice;
    }

    // Buy tokens using the current price.
    function buyTokens() external payable returns (uint256) {
        require(msg.value > 0, "Send ETH");

        uint256 tokens = msg.value / tokenPrice;

        require(tokens > 0, "Insufficient payment");

        return tokens;
    }

    function getPrice() external view returns (uint256) {
        return tokenPrice;
    }
}
