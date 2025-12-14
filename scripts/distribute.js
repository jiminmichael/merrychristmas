const hre = require("hardhat");

/**
 * Distribution script for Yuki Coin Token
 * 
 * Usage:
 * 1. Update the WALLETS array below with addresses and amounts
 * 2. Update CONTRACT_ADDRESS with your deployed contract address
 * 3. Run: npx hardhat run scripts/distribute.js --network bscTestnet
 */

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================

// Your deployed contract address
const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // UPDATE THIS!

// List of wallets and amounts to send (in YUKI tokens, not wei)
// Format: { address: "0x...", amount: 1000000 } where amount is in tokens
const WALLETS = [
  // Example:
  // { address: "0x1234567890123456789012345678901234567890", amount: 1000000 }, // 1M tokens
  // { address: "0x0987654321098765432109876543210987654321", amount: 500000 },  // 500K tokens
  // Add more wallets here...
];

// ============================================
// SCRIPT (No need to modify below)
// ============================================

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Distributing tokens with account:", deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "BNB");
  
  if (CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
    throw new Error("Please update CONTRACT_ADDRESS in the script!");
  }
  
  if (WALLETS.length === 0) {
    throw new Error("Please add wallets to the WALLETS array in the script!");
  }
  
  // Get contract instance
  const YukiCoin = await hre.ethers.getContractFactory("YukiCoin");
  const token = YukiCoin.attach(CONTRACT_ADDRESS);
  
  // Check deployer balance
  const deployerBalance = await token.balanceOf(deployer.address);
  console.log("\nDeployer token balance:", hre.ethers.formatEther(deployerBalance), "YUKI");
  
  // Calculate total amount to distribute
  const totalAmount = WALLETS.reduce((sum, wallet) => sum + wallet.amount, 0);
  const totalAmountWei = hre.ethers.parseEther(totalAmount.toString());
  
  console.log("Total tokens to distribute:", totalAmount.toLocaleString(), "YUKI");
  console.log("Number of wallets:", WALLETS.length);
  
  if (deployerBalance < totalAmountWei) {
    throw new Error(`Insufficient balance! Need ${totalAmount} YUKI but have ${hre.ethers.formatEther(deployerBalance)} YUKI`);
  }
  
  console.log("\nStarting distribution...\n");
  
  // Distribute tokens
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < WALLETS.length; i++) {
    const wallet = WALLETS[i];
    const amountWei = hre.ethers.parseEther(wallet.amount.toString());
    
    try {
      console.log(`[${i + 1}/${WALLETS.length}] Sending ${wallet.amount.toLocaleString()} YUKI to ${wallet.address}...`);
      
      const tx = await token.transfer(wallet.address, amountWei);
      console.log(`  Transaction hash: ${tx.hash}`);
      
      await tx.wait();
      console.log(`  ✅ Success!`);
      
      // Verify balance
      const balance = await token.balanceOf(wallet.address);
      console.log(`  New balance: ${hre.ethers.formatEther(balance)} YUKI\n`);
      
      successCount++;
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`  ❌ Failed: ${error.message}\n`);
      failCount++;
    }
  }
  
  console.log("\n============================================");
  console.log("Distribution Summary:");
  console.log(`  Successful: ${successCount}`);
  console.log(`  Failed: ${failCount}`);
  console.log(`  Total distributed: ${totalAmount.toLocaleString()} YUKI`);
  console.log("============================================");
  
  // Show remaining balance
  const remainingBalance = await token.balanceOf(deployer.address);
  console.log(`\nRemaining balance: ${hre.ethers.formatEther(remainingBalance)} YUKI`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
