// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../fixed/AccessControlFixed.sol";

contract AccessControlAttackFixed {
    AccessControlFixed public target;

    constructor(address _target) {
        target = AccessControlFixed(_target);
    }

    function attack(uint256 _maliciousValue) external {
        target.setSecretValue(_maliciousValue);
    }

    function getSecretValue() external view returns (uint256) {
        return target.secretValue();
    }
}
