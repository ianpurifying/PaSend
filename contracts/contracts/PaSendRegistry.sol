// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PaSendRegistry
 * @notice Payment tracking and budget management contract for PaSend AI agents.
 * @dev Tracks per-agent payment history, enforces budgets, and emits events
 *      that the frontend can index for dashboard analytics.
 */
contract PaSendRegistry {
    // ──────────────────────────────────────────────
    //  Types
    // ──────────────────────────────────────────────
    struct AgentPayment {
        address agent;
        address service;
        uint256 amount;
        string serviceType; // e.g. "grammar_check", "seo_analysis", "stock_image"
        uint256 timestamp;
    }

    // ──────────────────────────────────────────────
    //  State
    // ──────────────────────────────────────────────
    mapping(address => AgentPayment[]) public agentPayments;
    mapping(address => uint256) public agentBudgets;
    mapping(address => uint256) public agentTotalSpent;

    // ──────────────────────────────────────────────
    //  Events
    // ──────────────────────────────────────────────
    event PaymentRecorded(
        address indexed agent,
        address indexed service,
        uint256 amount,
        string serviceType
    );

    event BudgetSet(address indexed agent, uint256 budget);

    // ──────────────────────────────────────────────
    //  Errors
    // ──────────────────────────────────────────────
    error BudgetExceeded(uint256 requested, uint256 remaining);
    error ZeroBudget();
    error ZeroAmount();
    error ZeroAddress();

    // ──────────────────────────────────────────────
    //  External / Public Functions
    // ──────────────────────────────────────────────

    /**
     * @notice Set (or update) the caller's spending budget.
     * @param _budget The new budget cap in the smallest token unit.
     */
    function setBudget(uint256 _budget) external {
        if (_budget == 0) revert ZeroBudget();

        agentBudgets[msg.sender] = _budget;
        emit BudgetSet(msg.sender, _budget);
    }

    /**
     * @notice Record a payment made by the calling agent.
     * @param _service  Address of the service provider that was paid.
     * @param _amount   Amount paid (in smallest token unit).
     * @param _serviceType  Human-readable service category.
     */
    function recordPayment(
        address _service,
        uint256 _amount,
        string calldata _serviceType
    ) external {
        if (_service == address(0)) revert ZeroAddress();
        if (_amount == 0) revert ZeroAmount();

        // Budget enforcement (only if a budget has been set)
        uint256 budget = agentBudgets[msg.sender];
        if (budget > 0) {
            uint256 remaining = budget - agentTotalSpent[msg.sender];
            if (_amount > remaining) {
                revert BudgetExceeded(_amount, remaining);
            }
        }

        agentTotalSpent[msg.sender] += _amount;

        agentPayments[msg.sender].push(
            AgentPayment({
                agent: msg.sender,
                service: _service,
                amount: _amount,
                serviceType: _serviceType,
                timestamp: block.timestamp
            })
        );

        emit PaymentRecorded(msg.sender, _service, _amount, _serviceType);
    }

    // ──────────────────────────────────────────────
    //  View Functions
    // ──────────────────────────────────────────────

    /**
     * @notice Return the full payment history for a given agent.
     */
    function getPaymentHistory(
        address _agent
    ) external view returns (AgentPayment[] memory) {
        return agentPayments[_agent];
    }

    /**
     * @notice Return how much budget the agent has left.
     * @dev    Returns type(uint256).max when no budget has been set (unlimited).
     */
    function getRemainingBudget(
        address _agent
    ) external view returns (uint256) {
        uint256 budget = agentBudgets[_agent];
        if (budget == 0) return type(uint256).max; // unlimited
        return budget - agentTotalSpent[_agent];
    }

    /**
     * @notice Return the number of payments recorded for an agent.
     */
    function getPaymentCount(
        address _agent
    ) external view returns (uint256) {
        return agentPayments[_agent].length;
    }
}
