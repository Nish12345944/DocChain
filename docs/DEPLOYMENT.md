# DocChain Deployment Guide

## Quick Start (5 minutes)

### 1. Prerequisites Check
```bash
node --version  # Should be v16+
npm --version   # Should be 8+
```

### 2. Install & Setup
```bash
# Clone and install
git clone <repo-url>
cd docchain
npm install

# Install blockchain dependencies
cd blockchain && npm install && cd ..

# Install frontend dependencies  
cd frontend && npm install && cd ..
```

### 3. Start Development Environment
```bash
# Terminal 1: Start blockchain
cd blockchain
npx hardhat node

# Terminal 2: Deploy contract (wait for Terminal 1 to be ready)
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3: Start frontend
cd ../frontend
npm start
```

### 4. Configure MetaMask
1. Open MetaMask
2. Add Local Network:
   - Network Name: Hardhat Local
   - RPC URL: http://127.0.0.1:8545
   - Chain ID: 31337
   - Currency: ETH
3. Import test account from Hardhat node output

### 5. Test the Application
1. Open http://localhost:3000
2. Connect MetaMask
3. Upload a test document (Admin Dashboard)
4. Verify the document (Verify Document tab)

## Production Deployment

### 1. Sepolia Testnet Setup
```bash
# Create .env file
cp .env.example .env

# Edit .env with:
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_private_key_here
```

### 2. Deploy to Sepolia
```bash
cd blockchain
npx hardhat run scripts/deploy.js --network sepolia
```

### 3. Frontend Production Build
```bash
cd frontend
npm run build
# Deploy build/ folder to hosting service (Vercel, Netlify, etc.)
```

## Verification Steps

✅ Smart contract compiles without errors
✅ Contract deploys successfully  
✅ Frontend connects to MetaMask
✅ Admin can upload documents
✅ Public can verify documents
✅ All tests pass

## Troubleshooting

**Issue**: Contract not found
**Solution**: Ensure deployment completed and contract address is correct

**Issue**: MetaMask connection fails
**Solution**: Check network settings and account permissions

**Issue**: Transaction fails
**Solution**: Ensure sufficient ETH balance for gas fees