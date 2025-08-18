const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
    console.log("Deploying RPSGame contract to Sepolia...");
    
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);
    
    const balance = await deployer.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH");
    
    const RPSGame = await ethers.getContractFactory("RPSGame");
    const rpsGame = await RPSGame.deploy();
    
    await rpsGame.waitForDeployment();
    const contractAddress = await rpsGame.getAddress();
    
    console.log("RPSGame contract deployed to:", contractAddress);
    console.log("Transaction hash:", rpsGame.deploymentTransaction().hash);
    
    // 验证部署
    console.log("Verifying deployment...");
    const gameCounter = await rpsGame.gameCounter();
    console.log("Initial game counter:", gameCounter.toString());
    
    console.log("\n=== Deployment Summary ===");
    console.log(`Contract Address: ${contractAddress}`);
    console.log(`Network: ${network.name}`);
    console.log(`Deployer: ${deployer.address}`);
    console.log("========================");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });