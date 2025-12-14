const hre = require("hardhat");

/**
 * Batch distribution script - sends equal amounts to multiple wallets
 * 
 * Usage:
 * 1. Update the WALLET_ADDRESSES array with recipient addresses
 * 2. Set AMOUNT_PER_WALLET (in YUKI tokens)
 * 3. Update CONTRACT_ADDRESS with your deployed contract address
 * 4. Run: npx hardhat run scripts/distribute-batch.js --network bscTestnet
 */

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================

// Your deployed contract address
const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // UPDATE THIS!

// Amount to send to each wallet (in YUKI tokens)
const AMOUNT_PER_WALLET = 1000000; // 1 million tokens per wallet

// List of wallet addresses to send tokens to
const WALLET_ADDRESSES = [
  // Example:
  // "0x1234567890123456789012345678901234567890",
  // "0x0987654321098765432109876543210987654321",
  // Add more addresses here...
];

// ============================================
// SCRIPT (No need to modify below)
// ============================================

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Batch distributing tokens with account:", deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "BNB");
  
  if (CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
    throw new Error("Please update CONTRACT_ADDRESS in the script!");
  }
  
  if (WALLET_ADDRESSES.length === 0) {
    throw new Error("Please add wallet addresses to the WALLET_ADDRESSES array in the script!");
  }
  
  // Get contract instance
  const YukiCoin = await hre.ethers.getContractFactory("YukiCoin");
  const token = YukiCoin.attach(CONTRACT_ADDRESS);
  
  // Check deployer balance
  const deployerBalance = await token.balanceOf(deployer.address);
  const amountPerWalletWei = hre.ethers.parseEther(AMOUNT_PER_WALLET.toString());
  const totalAmountWei = amountPerWalletWei * BigInt(WALLET_ADDRESSES.length);
  
  console.log("\nDeployer token balance:", hre.ethers.formatEther(deployerBalance), "YUKI");
  console.log("Amount per wallet:", AMOUNT_PER_WALLET.toLocaleString(), "YUKI");
  console.log("Number of wallets:", WALLET_ADDRESSES.length);
  console.log("Total tokens to distribute:", hre.ethers.formatEther(totalAmountWei), "YUKI");
  
  if (deployerBalance < totalAmountWei) {
    throw new Error(`Insufficient balance! Need ${hre.ethers.formatEther(totalAmountWei)} YUKI but have ${hre.ethers.formatEther(deployerBalance)} YUKI`);
  }
  
  console.log("\nStarting batch distribution...\n");
  
  // Distribute tokens
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 0; i < WALLET_ADDRESSES.length; i++) {
    const address = WALLET_ADDRESSES[i];
    
    try {
      console.log(`[${i + 1}/${WALLET_ADDRESSES.length}] Sending ${AMOUNT_PER_WALLET.toLocaleString()} YUKI to ${address}...`);
      
      const tx = await token.transfer(address, amountPerWalletWei);
      console.log(`  Transaction hash: ${tx.hash}`);
      
      await tx.wait();
      console.log(`  ✅ Success!\n`);
      
      successCount++;
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`  ❌ Failed: ${error.message}\n`);
      failCount++;
    }
  }
  
  console.log("\n============================================");
  console.log("Batch Distribution Summary:");
  console.log(`  Successful: ${successCount}`);
  console.log(`  Failed: ${failCount}`);
  console.log(`  Total distributed: ${hre.ethers.formatEther(totalAmountWei)} YUKI`);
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

