// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SignatureReplayVulnerable {
    address public signer;

    mapping(address => uint256) public balances;

    constructor(address _signer) {
        signer = _signer;
    }

    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }

    // VULNERABLE:
    // The same signature can be submitted repeatedly.
    function withdrawWithSignature(
        address _user,
        uint256 _amount,
        bytes32 _messageHash,
        bytes memory _signature
    ) external {
        require(
            recoverSigner(_messageHash, _signature) == signer,
            "Invalid signature"
        );

        require(balances[_user] >= _amount, "Insufficient balance");

        balances[_user] -= _amount;

        (bool success, ) = payable(_user).call{value: _amount}("");

        require(success, "Transfer failed");
    }

    function recoverSigner(
        bytes32 _messageHash,
        bytes memory _signature
    ) public pure returns (address) {
        require(_signature.length == 65, "Invalid signature length");

        bytes32 r;
        bytes32 s;
        uint8 v;

        assembly {
            r := mload(add(_signature, 32))
            s := mload(add(_signature, 64))
            v := byte(0, mload(add(_signature, 96)))
        }

        return ecrecover(_messageHash, v, r, s);
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
