// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SignatureReplayFixed {
    mapping(address => uint256) public balances;
    mapping(address => uint256) public nonces;

    address public signer;

    constructor(address _signer) {
        signer = _signer;
    }

    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }

    function withdrawWithSignature(
        address _user,
        uint256 _amount,
        uint256 _nonce,
        bytes32 _messageHash,
        bytes memory _signature
    ) external {
        require(_nonce == nonces[_user], "Invalid nonce");

        bytes32 ethSignedMessageHash =
            keccak256(
                abi.encodePacked(
                    "\x19Ethereum Signed Message:\n32",
                    _messageHash
                )
            );

        require(
            recoverSigner(ethSignedMessageHash, _signature) == signer,
            "Invalid signature"
        );

        // FIX:
        // Consume the nonce before completing the withdrawal.
        nonces[_user]++;

        require(balances[_user] >= _amount, "Insufficient balance");

        balances[_user] -= _amount;

        (bool success, ) = payable(_user).call{value: _amount}("");

        require(success, "Transfer failed");
    }

    function getNonce(address _user) external view returns (uint256) {
        return nonces[_user];
    }

    function recoverSigner(
        bytes32 _hash,
        bytes memory _signature
    ) internal pure returns (address) {
        require(_signature.length == 65, "Invalid signature length");

        bytes32 r;
        bytes32 s;
        uint8 v;

        assembly {
            r := mload(add(_signature, 32))
            s := mload(add(_signature, 64))
            v := byte(0, mload(add(_signature, 96)))
        }

        return ecrecover(_hash, v, r, s);
    }
}
