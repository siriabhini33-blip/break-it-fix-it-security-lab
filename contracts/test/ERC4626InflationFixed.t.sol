// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../fixed/ERC4626InflationFixed.sol";

contract ERC4626InflationFixedTest is Test {
    ERC4626InflationFixed public vault;

    address hacker = address(0x1);
    address victim = address(0x2);

    function setUp() public {
        vault = new ERC4626InflationFixed();
        vm.deal(hacker, 20 ether);
        vm.deal(victim, 10 ether);
    }

    function testFixedContractPreventsERC4626Inflation() public {
        // 1. Hacker deposits 1 wei
        vm.startPrank(hacker);
        vault.deposit{value: 1}();

        // 2. Direct ETH transfer fails because receive() is removed
        (bool ok, ) = address(vault).call{value: 10 ether}("");
        assertFalse(ok, "Direct ETH donation should revert");
        vm.stopPrank();

        // 3. Victim deposits 5 ETH and receives fair shares (not 0)
        vm.prank(victim);
        uint256 victimShares = vault.deposit{value: 5 ether}();
        assertGt(victimShares, 0, "Victim must receive non-zero shares");

        // 4. Victim can withdraw their 5 ETH safely
        vm.prank(victim);
        uint256 withdrawn = vault.withdraw(victimShares);
        assertApproxEqAbs(withdrawn, 5 ether, 1e15, "Victim retains their deposit");
    }
}
