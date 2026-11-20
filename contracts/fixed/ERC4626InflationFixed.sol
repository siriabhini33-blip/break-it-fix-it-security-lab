// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ERC4626InflationFixed {
    uint256 public totalSupply;
    uint256 public internalAssets;
    mapping(address => uint256) public balanceOf;

    // Virtual offset prevents first-depositor share price manipulation
    uint256 private constant VIRTUAL_SHARES = 1e3;
    uint256 private constant VIRTUAL_ASSETS = 1;

    function totalAssets() public view returns (uint256) {
        return internalAssets;
    }

    function deposit() external payable returns (uint256 shares) {
        require(msg.value > 0, "Zero deposit");

        // Uses virtual shares/assets and internal accounting immune to direct ETH donations
        shares = (msg.value * (totalSupply + VIRTUAL_SHARES)) / (internalAssets + VIRTUAL_ASSETS);
        require(shares > 0, "Zero shares minted");

        internalAssets += msg.value;
        totalSupply += shares;
        balanceOf[msg.sender] += shares;
    }

    function withdraw(uint256 shares) external returns (uint256 assets) {
        require(balanceOf[msg.sender] >= shares, "Insufficient shares");

        assets = (shares * (internalAssets + VIRTUAL_ASSETS)) / (totalSupply + VIRTUAL_SHARES);
        require(assets > 0, "Zero assets withdrawn");

        balanceOf[msg.sender] -= shares;
        totalSupply -= shares;
        internalAssets -= assets;

        (bool ok, ) = msg.sender.call{value: assets}("");
        require(ok, "ETH transfer failed");
    }
}
