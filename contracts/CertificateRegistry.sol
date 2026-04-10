// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title CertificateRegistry
 * @notice A smart contract for an academic certificate verification system on the blockchain.
 * @dev Uses OpenZeppelin AccessControl for role-based permissions.
 */
contract CertificateRegistry is AccessControl {
    bytes32 public constant COLLEGE_ROLE = keccak256("COLLEGE_ROLE");

    struct VerificationAttempt {
        uint256 timestamp;
        address verifier;
    }

    struct Certificate {
        bytes32 certificateId;
        address studentAddress;
        string ipfsHash;
        bytes32 certHash;
        address issuerAddress;
        uint256 issueDate;
        bool isRevoked;
        string revocationReason;
    }

    mapping(bytes32 => Certificate) private certificates;
    mapping(bytes32 => VerificationAttempt[]) private auditTrails;
    mapping(address => bytes32[]) private studentCertificates;

    event CertificateIssued(bytes32 indexed certificateId, address indexed studentAddress, address indexed issuerAddress);
    event CertificateRevoked(bytes32 indexed certificateId, string reason);
    event VerificationAttempted(bytes32 indexed certificateId, address indexed verifier, uint256 timestamp);

    /**
     * @dev Constructor that grants the deployer the DEFAULT_ADMIN_ROLE.
     */
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /**
     * @notice Grants the COLLEGE_ROLE to a specified address.
     * @dev Only callable by accounts with the DEFAULT_ADMIN_ROLE.
     * @param collegeAddress The address to which the COLLEGE_ROLE should be granted.
     */
    function addCollege(address collegeAddress) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(COLLEGE_ROLE, collegeAddress);
    }

    /**
     * @notice Revokes the COLLEGE_ROLE from a specified address.
     * @dev Only callable by accounts with the DEFAULT_ADMIN_ROLE.
     * @param collegeAddress The address from which the COLLEGE_ROLE should be revoked.
     */
    function removeCollege(address collegeAddress) external onlyRole(DEFAULT_ADMIN_ROLE) {
        revokeRole(COLLEGE_ROLE, collegeAddress);
    }

    /**
     * @notice Issues a new certificate.
     * @dev Only callable by accounts with the COLLEGE_ROLE.
     * @param certId The unique identifier of the certificate.
     * @param studentAddress The address of the student receiving the certificate.
     * @param ipfsHash The IPFS hash pointing to the PDF of the certificate.
     * @param certHash The SHA-256 hash of the certificate data.
     */
    function issueCertificate(bytes32 certId, address studentAddress, string calldata ipfsHash, bytes32 certHash) external onlyRole(COLLEGE_ROLE) {
        require(certificates[certId].issueDate == 0, "Certificate already exists");

        certificates[certId] = Certificate({
            certificateId: certId,
            studentAddress: studentAddress,
            ipfsHash: ipfsHash,
            certHash: certHash,
            issuerAddress: msg.sender,
            issueDate: block.timestamp,
            isRevoked: false,
            revocationReason: ""
        });

        studentCertificates[studentAddress].push(certId);

        emit CertificateIssued(certId, studentAddress, msg.sender);
    }

    /**
     * @notice Revokes an existing certificate.
     * @dev Only the college that issued the certificate can revoke it.
     * @param certId The unique identifier of the certificate.
     * @param reason The reason for revoking the certificate.
     */
    function revokeCertificate(bytes32 certId, string calldata reason) external {
        require(certificates[certId].issueDate != 0, "Certificate does not exist");
        require(certificates[certId].issuerAddress == msg.sender, "Only the issuer can revoke this certificate");
        require(!certificates[certId].isRevoked, "Certificate is already revoked");

        certificates[certId].isRevoked = true;
        certificates[certId].revocationReason = reason;

        emit CertificateRevoked(certId, reason);
    }

    /**
     * @notice Verifies a certificate and logs the verification attempt.
     * @dev Note that this function modifies state to log the attempt, so it requires gas to call.
     * @param certId The unique identifier of the certificate.
     * @return cert The certificate details.
     * @return isValid True if the certificate exists and is not revoked.
     */
    function verifyCertificate(bytes32 certId) external returns (Certificate memory cert, bool isValid) {
        require(certificates[certId].issueDate != 0, "Certificate does not exist");

        // Log the verification attempt
        auditTrails[certId].push(VerificationAttempt({
            timestamp: block.timestamp,
            verifier: msg.sender
        }));

        emit VerificationAttempted(certId, msg.sender, block.timestamp);

        cert = certificates[certId];
        isValid = !cert.isRevoked;
        
        return (cert, isValid);
    }

    /**
     * @notice Retrieves all certificate IDs associated with a specific student.
     * @param studentAddress The address of the student.
     * @return An array of certificate IDs.
     */
    function getCertsByStudent(address studentAddress) external view returns (bytes32[] memory) {
        return studentCertificates[studentAddress];
    }
    
    /**
     * @notice Retrieves the audit trail of verification attempts for a specific certificate.
     * @param certId The unique identifier of the certificate.
     * @return An array of VerificationAttempt struts.
     */
    function getAuditTrail(bytes32 certId) external view returns (VerificationAttempt[] memory) {
        require(certificates[certId].issueDate != 0, "Certificate does not exist");
        return auditTrails[certId];
    }
}
