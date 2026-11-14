// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DelegateCallVulnerable {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    // VULNERABLE:
    // Anyone can provide an implementation contract.
    // delegatecall executes that contract's code
    // using this contract's storage.
    function execute(address _implementation, bytes calldata _data) external {
        (bool success, ) = _implementation.delegatecall(_data);

        require(success, "Delegatecall failed");
    }
}
