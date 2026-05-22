// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title TestUSDC
 * @notice A test ERC-20 token (6 decimals) with EIP-3009
 *         `transferWithAuthorization` support for testing x402 payments
 *         on the Morph Hoodi Testnet.
 *
 * @dev Anyone can call `mint()` — this is strictly for testing.
 *      The EIP-712 domain is set up in the constructor so that
 *      `transferWithAuthorization` signatures are chain-specific.
 */
contract TestUSDC is ERC20 {
    // ──────────────────────────────────────────────
    //  Constants
    // ──────────────────────────────────────────────

    uint8 private constant _DECIMALS = 6;

    // EIP-712
    bytes32 private constant EIP712_DOMAIN_TYPEHASH =
        keccak256(
            "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"
        );

    bytes32 private constant TRANSFER_WITH_AUTHORIZATION_TYPEHASH =
        keccak256(
            "TransferWithAuthorization(address from,address to,uint256 value,uint256 validAfter,uint256 validBefore,bytes32 nonce)"
        );

    // ──────────────────────────────────────────────
    //  Immutables
    // ──────────────────────────────────────────────

    // solhint-disable-next-line var-name-mixedcase
    bytes32 public immutable DOMAIN_SEPARATOR;

    // ──────────────────────────────────────────────
    //  State
    // ──────────────────────────────────────────────

    /// @notice Tracks whether a given authorization nonce has been used.
    mapping(address => mapping(bytes32 => bool)) public authorizationState;

    // ──────────────────────────────────────────────
    //  Events (EIP-3009)
    // ──────────────────────────────────────────────
    event AuthorizationUsed(address indexed authorizer, bytes32 indexed nonce);

    // ──────────────────────────────────────────────
    //  Errors
    // ──────────────────────────────────────────────
    error AuthorizationNotYetValid();
    error AuthorizationExpired();
    error AuthorizationAlreadyUsed(address authorizer, bytes32 nonce);
    error InvalidSignature();

    // ──────────────────────────────────────────────
    //  Constructor
    // ──────────────────────────────────────────────

    constructor() ERC20("Test USDC", "USDC") {
        DOMAIN_SEPARATOR = keccak256(
            abi.encode(
                EIP712_DOMAIN_TYPEHASH,
                keccak256(bytes("Test USDC")),
                keccak256(bytes("1")),
                block.chainid,
                address(this)
            )
        );
    }

    // ──────────────────────────────────────────────
    //  ERC-20 overrides
    // ──────────────────────────────────────────────

    function decimals() public pure override returns (uint8) {
        return _DECIMALS;
    }

    // ──────────────────────────────────────────────
    //  Public Functions
    // ──────────────────────────────────────────────

    /**
     * @notice Mint tokens to any address (test-only, no access control).
     * @param to      Recipient address.
     * @param amount  Amount in smallest unit (6 decimals).
     */
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }

    /**
     * @notice EIP-3009: execute a transfer pre-authorized by `from` via
     *         an off-chain EIP-712 signature.
     *
     * @param from         Token holder who signed the authorization.
     * @param to           Recipient of the transfer.
     * @param value        Amount to transfer.
     * @param validAfter   Earliest timestamp the authorization is valid.
     * @param validBefore  Latest timestamp the authorization is valid.
     * @param nonce        Unique nonce chosen by the authorizer.
     * @param v            ECDSA recovery id.
     * @param r            ECDSA signature component.
     * @param s            ECDSA signature component.
     */
    function transferWithAuthorization(
        address from,
        address to,
        uint256 value,
        uint256 validAfter,
        uint256 validBefore,
        bytes32 nonce,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) external {
        // Time-window checks
        if (block.timestamp <= validAfter) revert AuthorizationNotYetValid();
        if (block.timestamp >= validBefore) revert AuthorizationExpired();

        // Replay protection
        if (authorizationState[from][nonce])
            revert AuthorizationAlreadyUsed(from, nonce);

        // Build EIP-712 digest
        bytes32 structHash = keccak256(
            abi.encode(
                TRANSFER_WITH_AUTHORIZATION_TYPEHASH,
                from,
                to,
                value,
                validAfter,
                validBefore,
                nonce
            )
        );

        bytes32 digest = keccak256(
            abi.encodePacked("\x19\x01", DOMAIN_SEPARATOR, structHash)
        );

        // Recover signer
        address signer = ecrecover(digest, v, r, s);
        if (signer == address(0) || signer != from) revert InvalidSignature();

        // Mark nonce as used
        authorizationState[from][nonce] = true;
        emit AuthorizationUsed(from, nonce);

        // Execute the transfer
        _transfer(from, to, value);
    }
}
