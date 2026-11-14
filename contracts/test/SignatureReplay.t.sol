// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../vulnerable/SignatureReplayVulnerable.sol";
import "../attacks/SignatureReplayAttack.sol";

contract SignatureReplayTest is Test {
    SignatureReplayVulnerable public vulnerable;
    SignatureReplayAttack public attacker;

    uint256 public signerPrivateKey = 0xA11CE;
    address public signer;

    address public user = address(0x2);

    function setUp() public {
        signer = vm.addr(signerPrivateKey);

        vulnerable = new SignatureReplayVulnerable(signer);

        attacker = new SignatureReplayAttack(
            address(vulnerable)
        );

        // Give the user 10 ETH.
        vm.deal(user, 10 ether);

        // User deposits 10 ETH into the vulnerable contract.
        vm.prank(user);
        vulnerable.deposit{value: 10 ether}();
    }

    function testSignatureReplayAttack() public {
        uint256 amount = 2 ether;

        // Create the message that the trusted signer approves.
        bytes32 messageHash = keccak256(
            abi.encodePacked(user, amount)
        );

        // Sign the message using the trusted signer's private key.
        (uint8 v, bytes32 r, bytes32 s) =
            vm.sign(signerPrivateKey, messageHash);

        bytes memory signature = abi.encodePacked(r, s, v);

        // Verify the initial balance.
        assertEq(vulnerable.balances(user), 10 ether);

        // Attacker reuses the same signature twice.
        vm.prank(user);
        attacker.attack(
            user,
            amount,
            messageHash,
            signature
        );

        // The same authorization was accepted twice.
        assertEq(vulnerable.balances(user), 6 ether);

        // The attacker contract received 4 ETH.
        assertEq(user.balance, 4 ether);
    }
}
