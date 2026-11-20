// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ERC4626InflationVulnerable {
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;

    // Track total underlying ETH held by the vault (vulnerable to direct ETH donations)
    function totalAssets() public view returns (uint256) {
        return address(this).balance;
    }

    // VULNERABLE:
    // First depositor can mint 1 share, donate ETH directly to inflate share price,
    // and cause subsequent depositors' shares to round down to 0.
    function deposit() external payable returns (uint256 shares) {
        require(msg.value > 0, "Zero deposit");

        uint256 supply = totalSupply;
        // Subtract msg.value because address(this).balance already includes msg.value in payable calls
        uint256 assetsBefore = totalAssets() - msg.value;

        if (supply == 0) {
            shares = msg.value;
        } else {
            shares = (msg.value * supply) / assetsBefore;
        }

        totalSupply += shares;
        balanceOf[msg.sender] += shares;
    }

    function withdraw(uint256 shares) external returns (uint256 assets) {
        require(balanceOf[msg.sender] >= shares, "Insufficient shares");

        assets = (shares * totalAssets()) / totalSupply;

        balanceOf[msg.sender] -= shares;
        totalSupply -= shares;

        (bool ok, ) = msg.sender.call{value: assets}("");
        require(ok, "ETH transfer failed");
    }

    // Allows direct ETH donation to inflate totalAssets() without minting shares
    receive() external payable {}
}
