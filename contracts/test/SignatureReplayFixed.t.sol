// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/SignatureReplayFixed.sol";

contract SignatureReplayFixedTest is Test {
    SignatureReplayFixed public fixedContract;

    uint256 public signerPrivateKey = 0xA11CE;
    address public signer;

    address public user = address(0x2);

    function setUp() public {
        signer = vm.addr(signerPrivateKey);

        fixedContract = new SignatureReplayFixed(signer);

        // Give the user 10 ETH.
        vm.deal(user, 10 ether);

        // User deposits 10 ETH.
        vm.prank(user);
        fixedContract.deposit{value: 10 ether}();
    }

    function testFixedContractPreventsSignatureReplay() public {
        uint256 amount = 2 ether;

        // Create the message that the signer approves.
        bytes32 messageHash = keccak256(
            abi.encodePacked(user, amount)
        );

        // The fixed contract applies the Ethereum Signed Message
        // prefix before recovering the signer.
        bytes32 ethSignedMessageHash = keccak256(
            abi.encodePacked(
                "\x19Ethereum Signed Message:\n32",
                messageHash
            )
        );

        // Sign the exact hash expected by the fixed contract.
        (uint8 v, bytes32 r, bytes32 s) =
            vm.sign(signerPrivateKey, ethSignedMessageHash);

        bytes memory signature = abi.encodePacked(r, s, v);

        // Initial nonce must be 0.
        assertEq(fixedContract.nonces(user), 0);

        // First withdrawal using nonce 0 should succeed.
        vm.prank(user);

        fixedContract.withdrawWithSignature(
            user,
            amount,
            0,
            messageHash,
            signature
        );

        // User should have 8 ETH remaining.
        assertEq(fixedContract.balances(user), 8 ether);

        // Nonce must now be 1.
        assertEq(fixedContract.nonces(user), 1);

        // Try to replay the exact same authorization.
        vm.prank(user);

        vm.expectRevert("Invalid nonce");

        fixedContract.withdrawWithSignature(
            user,
            amount,
            0,
            messageHash,
            signature
        );

        // Balance must remain unchanged.
        assertEq(fixedContract.balances(user), 8 ether);

        // Nonce must remain 1.
        assertEq(fixedContract.nonces(user), 1);
    }
}
