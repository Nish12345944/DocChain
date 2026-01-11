const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying DocChain Contract...");

  const DocChain = await ethers.getContractFactory("DocChain");
  const docChain = await DocChain.deploy();

  await docChain.waitForDeployment();

  const contractAddress = await docChain.getAddress();
  console.log("DocChain deployed to:", contractAddress);

  // Save contract address for frontend
  const fs = require("fs");
  const contractAddresses = {
    DocChain: contractAddress
  };

  fs.writeFileSync(
    "../frontend/src/contracts/contract-address.json",
    JSON.stringify(contractAddresses, null, 2)
  );

  console.log("Contract address saved to frontend");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });