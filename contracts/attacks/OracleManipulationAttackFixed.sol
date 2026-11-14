// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../fixed/OracleManipulationFixed.sol";

contract OracleManipulationAttackFixed {
    OracleManipulationFixed public target;

    constructor(address payable _target) {
        target = OracleManipulationFixed(_target);
    }

    // Attempts the same price manipulation against the fixed contract.
    function attack(uint256 _fakePrice) external payable {
        target.updatePrice(_fakePrice);
    }

    function getPrice() external view returns (uint256) {
        return target.getPrice();
    }
}
