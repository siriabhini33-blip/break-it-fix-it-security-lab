// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AccessControlVulnerable {
    address public owner;
    uint256 public secretValue;

    constructor() {
        owner = msg.sender;
    }

    // VULNERABLE:
    // Anyone can call this function and change the secret value.
    function setSecretValue(uint256 _value) external {
        secretValue = _value;
    }

    function getSecretValue() external view returns (uint256) {
        return secretValue;
    }
}
