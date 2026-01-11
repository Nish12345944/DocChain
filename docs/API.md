# DocChain Smart Contract API

## Contract Address
- **Local**: Set after deployment
- **Sepolia**: Set after deployment

## Contract Functions

### Admin Functions (Owner Only)

#### `addDocument(string _documentHash, string _documentName, string _ipfsHash)`
Adds a new document to the blockchain.

**Parameters:**
- `_documentHash`: SHA-256 hash of the document (with 0x prefix)
- `_documentName`: Human-readable name of the document
- `_ipfsHash`: IPFS hash for off-chain storage

**Returns:** Transaction hash

**Events:** Emits `DocumentAdded` event

**Example:**
```javascript
await contract.addDocument(
  "0x1234567890abcdef...",
  "Computer Science Degree",
  "QmXxXxXxXxXxXxXx"
);
```

### Public Functions

#### `verifyDocument(string _documentHash)`
Verifies if a document exists on the blockchain.

**Parameters:**
- `_documentHash`: SHA-256 hash of the document to verify

**Returns:** 
- `bool exists`: Whether document exists
- `Document document`: Document details if exists

**Example:**
```javascript
const [exists, document] = await contract.verifyDocument("0x1234...");
```

#### `getDocument(uint256 _id)`
Retrieves a specific document by ID.

**Parameters:**
- `_id`: Document ID (starts from 1)

**Returns:** `Document` struct

#### `getAllDocuments()`
Retrieves all documents.

**Returns:** Array of `Document` structs

#### `documentCount()`
Returns total number of documents.

**Returns:** `uint256` count

### Data Structures

#### Document Struct
```solidity
struct Document {
    uint256 id;           // Unique document ID
    string documentHash;  // SHA-256 hash of document
    string documentName;  // Human-readable name
    string ipfsHash;      // IPFS storage hash
    uint256 timestamp;    // Upload timestamp
    address uploader;     // Address of uploader
}
```

### Events

#### `DocumentAdded`
```solidity
event DocumentAdded(
    uint256 indexed id,
    string documentHash,
    string documentName,
    string ipfsHash,
    uint256 timestamp,
    address indexed uploader
);
```

## Frontend API

### Wallet Functions

#### `connectWallet()`
Connects to MetaMask wallet.

**Returns:** `boolean` - Success status

#### `getCurrentAccount()`
Gets current connected account.

**Returns:** `string` - Account address or null

#### `isOwner(account)`
Checks if account is contract owner.

**Parameters:**
- `account`: Address to check

**Returns:** `boolean` - Owner status

### Contract Functions

#### `uploadDocument(documentHash, documentName, ipfsHash)`
Uploads document to blockchain (admin only).

#### `verifyDocument(documentHash)`
Verifies document against blockchain.

#### `getAllDocuments()`
Retrieves all documents from blockchain.

### Utility Functions

#### `calculateFileHash(file)`
Calculates SHA-256 hash of a file.

**Parameters:**
- `file`: File object from input

**Returns:** `Promise<string>` - Hash with 0x prefix

## Error Codes

- `"Document hash required"`: Empty hash provided
- `"Document name required"`: Empty name provided  
- `"Document already exists"`: Hash already registered
- `"Invalid document ID"`: ID out of range
- `"OwnableUnauthorizedAccount"`: Non-owner trying admin function

## Gas Estimates

- `addDocument()`: ~100,000 gas
- `verifyDocument()`: ~30,000 gas
- `getAllDocuments()`: ~50,000 gas (varies by count)
- `getDocument()`: ~25,000 gas