// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PaSendEscrow
 * @notice Trust infrastructure escrow contract for PaSend jobs.
 * @dev Handles native ETH/Morph deposits, releasing to freelancers, and arbitration.
 */
contract PaSendEscrow {
    // ──────────────────────────────────────────────
    //  State Variables
    // ──────────────────────────────────────────────
    
    address public owner;
    
    enum EscrowStatus { None, Funded, Released, Refunded, Disputed }
    
    struct Escrow {
        address client;
        address freelancer;
        uint256 amount;
        EscrowStatus status;
    }
    
    // Map jobId (as string) to Escrow
    mapping(string => Escrow) public escrows;
    
    // ──────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────
    
    event EscrowFunded(string indexed jobId, address indexed client, address indexed freelancer, uint256 amount);
    event EscrowReleased(string indexed jobId, address indexed freelancer, uint256 amount);
    event EscrowRefunded(string indexed jobId, address indexed client, uint256 amount);
    event EscrowDisputed(string indexed jobId);
    
    // ──────────────────────────────────────────────
    //  Modifiers
    // ──────────────────────────────────────────────
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call");
        _;
    }
    
    modifier onlyClient(string calldata jobId) {
        require(msg.sender == escrows[jobId].client, "Only client can call");
        _;
    }
    
    // ──────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────
    
    constructor() {
        owner = msg.sender;
    }
    
    // ──────────────────────────────────────────────
    //  External Functions
    // ──────────────────────────────────────────────
    
    /**
     * @notice Fund a job.
     * @param jobId The unique ID of the job from Firestore.
     * @param freelancer The address of the assigned freelancer.
     */
    function fundJob(string calldata jobId, address freelancer) external payable {
        require(msg.value > 0, "Must send funds");
        require(freelancer != address(0), "Invalid freelancer address");
        require(escrows[jobId].status == EscrowStatus.None, "Escrow already exists");
        
        escrows[jobId] = Escrow({
            client: msg.sender,
            freelancer: freelancer,
            amount: msg.value,
            status: EscrowStatus.Funded
        });
        
        emit EscrowFunded(jobId, msg.sender, freelancer, msg.value);
    }
    
    /**
     * @notice Release funds to freelancer. Only callable by client or owner.
     * @param jobId The unique ID of the job.
     */
    function releaseFunds(string calldata jobId) external {
        Escrow storage e = escrows[jobId];
        require(e.status == EscrowStatus.Funded || e.status == EscrowStatus.Disputed, "Invalid escrow status");
        require(msg.sender == e.client || msg.sender == owner, "Not authorized");
        
        e.status = EscrowStatus.Released;
        uint256 amount = e.amount;
        e.amount = 0; // prevent re-entrancy, though we update status anyway
        
        (bool success, ) = e.freelancer.call{value: amount}("");
        require(success, "Transfer failed");
        
        emit EscrowReleased(jobId, e.freelancer, amount);
    }
    
    /**
     * @notice Refund client. Only callable by owner/arbiter.
     * @param jobId The unique ID of the job.
     */
    function refundClient(string calldata jobId) external onlyOwner {
        Escrow storage e = escrows[jobId];
        require(e.status == EscrowStatus.Funded || e.status == EscrowStatus.Disputed, "Invalid escrow status");
        
        e.status = EscrowStatus.Refunded;
        uint256 amount = e.amount;
        e.amount = 0;
        
        (bool success, ) = e.client.call{value: amount}("");
        require(success, "Transfer failed");
        
        emit EscrowRefunded(jobId, e.client, amount);
    }
    
    /**
     * @notice Mark escrow as disputed.
     * @param jobId The unique ID of the job.
     */
    function raiseDispute(string calldata jobId) external {
        Escrow storage e = escrows[jobId];
        require(e.status == EscrowStatus.Funded, "Can only dispute funded escrow");
        require(msg.sender == e.client || msg.sender == e.freelancer || msg.sender == owner, "Not authorized");
        
        e.status = EscrowStatus.Disputed;
        
        emit EscrowDisputed(jobId);
    }
}
