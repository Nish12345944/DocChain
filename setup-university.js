// Quick setup for testing - Run this in browser console after connecting to Hardhat

async function setupTestUniversity() {
  // University address (second Hardhat account)
  const universityAddress = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';
  
  console.log('1. Switch to university address in MetaMask:', universityAddress);
  console.log('2. Register as university with name "Test University"');
  console.log('3. Switch back to owner address (first account)');
  console.log('4. Verify the university using owner dashboard');
  console.log('5. Now students can upload documents to this university');
}

setupTestUniversity();