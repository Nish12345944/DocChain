// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract DocChain is Ownable {
    
    enum UserRole { None, Student, University, Company }
    enum VerificationStatus { Pending, Verified, Rejected }
    
    struct User {
        UserRole role;
        bool isVerified;
        string name;
    }
    
    struct Document {
        uint256 documentId;
        address studentAddress;
        string documentHash;  // SHA-256 hash of file
        string ipfsHash;      // IPFS CID
        address universityAddress;
        VerificationStatus status;
        uint256 timestamp;
        mapping(address => bool) companyAccess;
        bool exists;
    }
    
    mapping(address => User) public users;
    mapping(uint256 => Document) public documents;
    mapping(address => uint256[]) public studentDocuments;
    mapping(address => uint256[]) public universityDocuments;
    
    uint256 public nextDocumentId = 1;
    
    event UserRegistered(address indexed userAddress, UserRole role, string name);
    event UserVerified(address indexed userAddress, UserRole role);
    event DocumentUploaded(uint256 indexed documentId, address indexed student, address indexed university, string documentHash, string ipfsHash);
    event DocumentVerified(uint256 indexed documentId, VerificationStatus status, uint256 timestamp);
    event CompanyAccessGranted(uint256 indexed documentId, address indexed company);
    
    constructor() Ownable(msg.sender) {}
    
    modifier onlyRole(UserRole _role) {
        require(users[msg.sender].role == _role && users[msg.sender].isVerified, "Unauthorized or not verified");
        _;
    }
    
    modifier onlyVerifiedUser() {
        require(users[msg.sender].isVerified, "User not verified");
        _;
    }
    
    // User Registration Functions
    function registerStudent(string memory _name) external {
        require(users[msg.sender].role == UserRole.None, "User already registered");
        users[msg.sender] = User(UserRole.Student, true, _name); // Students auto-verified
        emit UserRegistered(msg.sender, UserRole.Student, _name);
    }
    
    function registerUniversity(string memory _name) external {
        require(users[msg.sender].role == UserRole.None, "User already registered");
        users[msg.sender] = User(UserRole.University, false, _name);
        emit UserRegistered(msg.sender, UserRole.University, _name);
    }
    
    function registerCompany(string memory _name) external {
        require(users[msg.sender].role == UserRole.None, "User already registered");
        users[msg.sender] = User(UserRole.Company, false, _name);
        emit UserRegistered(msg.sender, UserRole.Company, _name);
    }
    
    // Owner Functions
    function verifyUser(address _userAddress) external onlyOwner {
        require(users[_userAddress].role != UserRole.None, "User not registered");
        require(!users[_userAddress].isVerified, "User already verified");
        users[_userAddress].isVerified = true;
        emit UserVerified(_userAddress, users[_userAddress].role);
    }
    
    // Student Functions
    function uploadDocument(string memory _documentHash, string memory _ipfsHash, address _universityAddress) external onlyRole(UserRole.Student) {
        require(users[_universityAddress].role == UserRole.University && users[_universityAddress].isVerified, "Invalid university");
        require(bytes(_documentHash).length > 0, "Document hash required");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");
        
        uint256 documentId = nextDocumentId++;
        Document storage doc = documents[documentId];
        doc.documentId = documentId;
        doc.studentAddress = msg.sender;
        doc.documentHash = _documentHash;
        doc.ipfsHash = _ipfsHash;
        doc.universityAddress = _universityAddress;
        doc.status = VerificationStatus.Pending;
        doc.timestamp = block.timestamp;
        doc.exists = true;
        
        studentDocuments[msg.sender].push(documentId);
        universityDocuments[_universityAddress].push(documentId);
        
        emit DocumentUploaded(documentId, msg.sender, _universityAddress, _documentHash, _ipfsHash);
    }
    
    function grantCompanyAccess(uint256 _documentId, address _companyAddress) external {
        require(documents[_documentId].exists, "Document does not exist");
        require(documents[_documentId].studentAddress == msg.sender, "Not document owner");
        require(users[_companyAddress].role == UserRole.Company && users[_companyAddress].isVerified, "Invalid company");
        
        documents[_documentId].companyAccess[_companyAddress] = true;
        emit CompanyAccessGranted(_documentId, _companyAddress);
    }
    
    // University Functions
    function verifyDocument(uint256 _documentId, string memory _originalHash, bool _isVerified) external onlyRole(UserRole.University) {
        require(documents[_documentId].exists, "Document does not exist");
        require(documents[_documentId].universityAddress == msg.sender, "Not authorized university");
        require(documents[_documentId].status == VerificationStatus.Pending, "Document already processed");
        
        // Check if hashes match
        bool hashesMatch = keccak256(abi.encodePacked(_originalHash)) == keccak256(abi.encodePacked(documents[_documentId].ipfsHash));
        
        if (hashesMatch && _isVerified) {
            documents[_documentId].status = VerificationStatus.Verified;
        } else {
            documents[_documentId].status = VerificationStatus.Rejected;
        }
        
        emit DocumentVerified(_documentId, documents[_documentId].status, block.timestamp);
    }
    
    function batchVerifyDocuments(uint256[] memory _documentIds, bool _isVerified) external onlyRole(UserRole.University) {
        for (uint256 i = 0; i < _documentIds.length; i++) {
            uint256 documentId = _documentIds[i];
            require(documents[documentId].exists, "Document does not exist");
            require(documents[documentId].universityAddress == msg.sender, "Not authorized university");
            
            documents[documentId].status = _isVerified ? VerificationStatus.Verified : VerificationStatus.Rejected;
            emit DocumentVerified(documentId, documents[documentId].status, block.timestamp);
        }
    }
    
    // Company Functions
    function verifyDocumentByHash(string memory _ipfsHash) external view onlyRole(UserRole.Company) returns (uint256, VerificationStatus, address, address) {
        // Search for document with matching hash
        for (uint256 i = 1; i < nextDocumentId; i++) {
            if (documents[i].exists && 
                keccak256(abi.encodePacked(documents[i].ipfsHash)) == keccak256(abi.encodePacked(_ipfsHash)) &&
                documents[i].companyAccess[msg.sender]) {
                return (i, documents[i].status, documents[i].studentAddress, documents[i].universityAddress);
            }
        }
        revert("Document not found or access denied");
    }
    
    function getDocumentById(uint256 _documentId) external view onlyRole(UserRole.Company) returns (uint256, VerificationStatus, address, address, string memory) {
        require(documents[_documentId].exists, "Document does not exist");
        require(documents[_documentId].companyAccess[msg.sender], "Access denied");
        
        Document storage doc = documents[_documentId];
        return (doc.documentId, doc.status, doc.studentAddress, doc.universityAddress, doc.ipfsHash);
    }
    
    // View Functions
    function getUser(address _userAddress) external view returns (UserRole, bool, string memory) {
        User memory user = users[_userAddress];
        return (user.role, user.isVerified, user.name);
    }
    
    function getStudentDocuments(address _studentAddress) external view returns (uint256[] memory) {
        return studentDocuments[_studentAddress];
    }
    
    function getUniversityDocuments(address _universityAddress) external view returns (uint256[] memory) {
        return universityDocuments[_universityAddress];
    }
    
    function getDocumentInfo(uint256 _documentId) external view returns (uint256, address, string memory, string memory, address, VerificationStatus, uint256) {
        require(documents[_documentId].exists, "Document does not exist");
        Document storage doc = documents[_documentId];
        return (doc.documentId, doc.studentAddress, doc.documentHash, doc.ipfsHash, doc.universityAddress, doc.status, doc.timestamp);
    }
    
    function hasCompanyAccess(uint256 _documentId, address _companyAddress) external view returns (bool) {
        return documents[_documentId].companyAccess[_companyAddress];
    }
}