// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64, ebool, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Income Certification DApp
/// @notice A privacy-preserving DApp that allows users to submit encrypted salary and employment information
///         and verify eligibility against thresholds without revealing actual values
contract IncomeCertification is ZamaEthereumConfig {
    /// @notice Structure to store encrypted user data
    struct UserData {
        euint64 salary;              // Encrypted salary (monthly or yearly)
        euint64 employmentStatus;     // Encrypted employment status code (e.g., 1=employed, 2=contract, 3=probation)
        euint64 employmentScore;      // Encrypted employment stability score (0-100)
        bool exists;                  // Whether user data exists
    }

    /// @notice Mapping from user address to their encrypted data
    mapping(address => UserData) private _userData;

    /// @notice Admin address who can set verification threshold
    address public admin;

    /// @notice Encrypted verification threshold set by admin
    euint64 private _verificationThreshold;

    /// @notice Whether threshold has been set
    bool public thresholdSet;

    /// @notice Event emitted when user submits or updates their data
    event DataSubmitted(address indexed user);

    /// @notice Event emitted when verification is performed
    event VerificationPerformed(address indexed user, address indexed verifier);

    /// @notice Event emitted when admin sets verification threshold
    event ThresholdSet(address indexed admin);

    /// @notice Constructor sets the deployer as admin
    constructor() {
        admin = msg.sender;
    }

    /// @notice Modifier to restrict access to admin only
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }

    /// @notice Submit or update encrypted salary and employment information
    /// @param encryptedSalary The encrypted salary value (euint64)
    /// @param encryptedEmploymentStatus The encrypted employment status code (euint64)
    /// @param encryptedEmploymentScore The encrypted employment stability score (euint64, 0-100)
    /// @param salaryProof The proof for encrypted salary
    /// @param statusProof The proof for encrypted employment status
    /// @param scoreProof The proof for encrypted employment score
    function submitSalaryProof(
        externalEuint64 encryptedSalary,
        externalEuint64 encryptedEmploymentStatus,
        externalEuint64 encryptedEmploymentScore,
        bytes calldata salaryProof,
        bytes calldata statusProof,
        bytes calldata scoreProof
    ) external {
        euint64 salary = FHE.fromExternal(encryptedSalary, salaryProof);
        euint64 employmentStatus = FHE.fromExternal(encryptedEmploymentStatus, statusProof);
        euint64 employmentScore = FHE.fromExternal(encryptedEmploymentScore, scoreProof);

        _userData[msg.sender] = UserData({
            salary: salary,
            employmentStatus: employmentStatus,
            employmentScore: employmentScore,
            exists: true
        });

        // Grant ACL permissions for the user to decrypt their own data
        FHE.allowThis(salary);
        FHE.allow(salary, msg.sender);
        FHE.allowThis(employmentStatus);
        FHE.allow(employmentStatus, msg.sender);
        FHE.allowThis(employmentScore);
        FHE.allow(employmentScore, msg.sender);

        emit DataSubmitted(msg.sender);
    }

    /// @notice Get encrypted salary for a user
    /// @param user The address of the user
    /// @return The encrypted salary (euint64) or zero if user data doesn't exist
    function getSalary(address user) external returns (euint64) {
        if (!_userData[user].exists) {
            return FHE.asEuint64(0);
        }
        return _userData[user].salary;
    }

    /// @notice Get encrypted employment status for a user
    /// @param user The address of the user
    /// @return The encrypted employment status (euint64) or zero if user data doesn't exist
    function getEmploymentStatus(address user) external returns (euint64) {
        if (!_userData[user].exists) {
            return FHE.asEuint64(0);
        }
        return _userData[user].employmentStatus;
    }

    /// @notice Get encrypted employment score for a user
    /// @param user The address of the user
    /// @return The encrypted employment score (euint64) or zero if user data doesn't exist
    function getEmploymentScore(address user) external returns (euint64) {
        if (!_userData[user].exists) {
            return FHE.asEuint64(0);
        }
        return _userData[user].employmentScore;
    }

    /// @notice Check if user data exists
    /// @param user The address of the user
    /// @return True if user has submitted data, false otherwise
    function hasData(address user) external view returns (bool) {
        return _userData[user].exists;
    }

    /// @notice Set verification threshold (admin only)
    /// @param encryptedThreshold The encrypted threshold value
    /// @param thresholdProof The proof for the encrypted threshold
    function setVerificationThreshold(
        externalEuint64 encryptedThreshold,
        bytes calldata thresholdProof
    ) external onlyAdmin returns (bool) {
        euint64 threshold = FHE.fromExternal(encryptedThreshold, thresholdProof);
        _verificationThreshold = threshold;
        thresholdSet = true;
        
        // Grant ACL permissions for admin
        FHE.allowThis(_verificationThreshold);
        FHE.allow(_verificationThreshold, admin);
        
        emit ThresholdSet(msg.sender);
        return true;
    }

    /// @notice Get the encrypted verification threshold
    /// @return The encrypted threshold value
    function getVerificationThreshold() external view returns (euint64) {
        require(thresholdSet, "Threshold not set yet");
        return _verificationThreshold;
    }

    /// @notice Verify if user's salary meets the admin-set threshold
    /// @param user The address of the user to verify
    /// @return An encrypted boolean indicating if salary >= threshold
    function verifyThreshold(address user) external returns (ebool) {
        require(_userData[user].exists, "User data does not exist");
        require(thresholdSet, "Verification threshold not set by admin");

        euint64 userSalary = _userData[user].salary;

        // Perform encrypted comparison: salary >= threshold
        ebool result = FHE.or(FHE.gt(userSalary, _verificationThreshold), FHE.eq(userSalary, _verificationThreshold));

        // Grant ACL permissions for the user to decrypt the result
        FHE.allowThis(result);
        FHE.allow(result, user);

        emit VerificationPerformed(user, msg.sender);

        return result;
    }

    /// @notice Extended verification: Check if user meets both salary and employment status requirements
    /// @param user The address of the user to verify
    /// @param requiredThresholdSalary The encrypted salary threshold
    /// @param requiredStatusCode The encrypted employment status code required
    /// @param salaryProof The proof for the encrypted salary threshold
    /// @param statusProof The proof for the encrypted status code
    /// @return An encrypted boolean indicating if both conditions are met
    function verifyExtended(
        address user,
        externalEuint64 requiredThresholdSalary,
        externalEuint64 requiredStatusCode,
        bytes calldata salaryProof,
        bytes calldata statusProof
    ) external returns (ebool) {
        require(_userData[user].exists, "User data does not exist");

        euint64 thresholdSalary = FHE.fromExternal(requiredThresholdSalary, salaryProof);
        euint64 requiredStatus = FHE.fromExternal(requiredStatusCode, statusProof);

        euint64 userSalary = _userData[user].salary;
        euint64 userStatus = _userData[user].employmentStatus;

        // Check salary >= threshold
        ebool salaryCheck = FHE.or(FHE.gt(userSalary, thresholdSalary), FHE.eq(userSalary, thresholdSalary));
        
        // Check employment status == required status
        ebool statusCheck = FHE.eq(userStatus, requiredStatus);

        // Combine both conditions with AND
        ebool result = FHE.and(salaryCheck, statusCheck);

        // Grant ACL permissions for the user to decrypt the result
        FHE.allowThis(result);
        FHE.allow(result, user);

        emit VerificationPerformed(user, msg.sender);

        return result;
    }

    /// @notice Get encrypted verification result for a user (if previously computed)
    /// @dev This function can be used to retrieve a previously computed verification result
    ///      Note: In the current implementation, results are computed on-demand.
    ///      This function can be extended to store results if needed.
    /// @return An encrypted boolean result (currently returns false as results are computed on-demand)
    function getEncryptedResult(address /* user */) external returns (ebool) {
        // This is a placeholder. In a production system, you might want to store
        // verification results in a mapping for later retrieval.
        // For now, verification is done on-demand via verifyThreshold or verifyExtended.
        return FHE.asEbool(false);
    }
}

