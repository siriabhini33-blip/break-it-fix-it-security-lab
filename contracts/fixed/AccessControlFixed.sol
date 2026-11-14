// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AccessControlFixed {
    address public owner;
    uint256 public secretValue;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    // FIXED:
    // Only the contract owner can change the secret value.
    function setSecretValue(uint256 _value) external onlyOwner {
        secretValue = _value;
    }

    function getSecretValue() external view returns (uint256) {
        return secretValue;
    }
}
