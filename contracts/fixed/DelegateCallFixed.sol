// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DelegateCallFixed {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    // FIX:
    // Do not allow arbitrary delegatecall targets.
    // Only the owner can execute approved logic.
    function execute(address _target, bytes calldata _data) external onlyOwner {
        require(_target == address(this), "Target not allowed");

        (bool success, ) = _target.delegatecall(_data);

        require(success, "Delegatecall failed");
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }
}
