// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FrontRunningFixed {
    struct Bid {
        bytes32 commitment;
        uint256 deposit;
        bool revealed;
    }

    mapping(address => Bid) public bids;

    address public winner;
    uint256 public winningBid;

    bool public revealPhase;

    // Step 1: Submit a hidden bid commitment.
    function commitBid(bytes32 _commitment) external payable {
        require(!revealPhase, "Reveal phase started");
        require(msg.value > 0, "Deposit required");
        require(bids[msg.sender].commitment == bytes32(0), "Already committed");

        bids[msg.sender] = Bid({
            commitment: _commitment,
            deposit: msg.value,
            revealed: false
        });
    }

    // Step 2: Start revealing bids.
    function startReveal() external {
        revealPhase = true;
    }

    // Step 3: Reveal the actual bid.
    function revealBid(uint256 _bidAmount, bytes32 _secret) external {
        require(revealPhase, "Reveal phase not started");

        Bid storage bid = bids[msg.sender];

        require(!bid.revealed, "Already revealed");
        require(bid.commitment != bytes32(0), "No commitment");

        bytes32 hash = keccak256(
            abi.encodePacked(_bidAmount, _secret)
        );

        require(hash == bid.commitment, "Invalid commitment");
        require(_bidAmount <= bid.deposit, "Bid exceeds deposit");

        bid.revealed = true;

        if (_bidAmount > winningBid) {
            winningBid = _bidAmount;
            winner = msg.sender;
        }
    }

    function getWinner() external view returns (address) {
        return winner;
    }

    function getWinningBid() external view returns (uint256) {
        return winningBid;
    }
}
