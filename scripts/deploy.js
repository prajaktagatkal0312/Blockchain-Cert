const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contract with the account:", deployer.address);

  // Compile and fetch the contract factory
  const CertificateRegistry = await hre.ethers.getContractFactory("CertificateRegistry");
  
  // Deploy the contract
  const registry = await CertificateRegistry.deploy();
  await registry.waitForDeployment();
  
  const contractAddress = await registry.getAddress();
  console.log(`\n✅ CertificateRegistry deployed successfully!`);
  console.log(`📜 Contract Address: ${contractAddress}`);

  console.log(`\nAdd this address to your backend and frontend .env files under CONTRACT_ADDRESS and VITE_CONTRACT_ADDRESS.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
