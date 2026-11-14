// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract OracleManipulationFixed {
    uint256 public tokenPrice;

    address public owner;

    constructor() {
        owner = msg.sender;
        tokenPrice = 1 ether;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    // FIX:
    // Only the trusted owner/oracle can update the price.
    function updatePrice(uint256 _newPrice) external onlyOwner {
        require(_newPrice > 0, "Invalid price");
        tokenPrice = _newPrice;
    }

    // Buy tokens using the current trusted price.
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
