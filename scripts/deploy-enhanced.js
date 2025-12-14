const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Deploying enhanced Yuki Coin contract with the account:", deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "BNB");

  // Set marketing and liquidity wallets (using deployer for now, can be changed later)
  const marketingWallet = deployer.address; // TODO: Set your marketing wallet address
  const liquidityWallet = deployer.address; // TODO: Set your liquidity wallet address

  console.log("\nDeployment Configuration:");
  console.log("Marketing Wallet:", marketingWallet);
  console.log("Liquidity Wallet:", liquidityWallet);
  console.log("Initial Supply: 1,000,000,000 YUKI");
  console.log("Buy Tax: 5%");
  console.log("Sell Tax: 5%");
  console.log("Max Transaction: 5% of supply");
  console.log("Max Wallet: 5% of supply");
  console.log("Trading: Disabled (must be enabled by owner)\n");

  const YukiCoinEnhanced = await hre.ethers.getContractFactory("YukiCoinEnhanced");
  const yukiCoin = await YukiCoinEnhanced.deploy(
    deployer.address,
    marketingWallet,
    liquidityWallet
  );

  await yukiCoin.waitForDeployment();

  const address = await yukiCoin.getAddress();
  console.log("\n✅ Yuki Coin Enhanced deployed to:", address);
  console.log("Token Name:", await yukiCoin.name());
  console.log("Token Symbol:", await yukiCoin.symbol());
  console.log("Total Supply:", hre.ethers.formatEther(await yukiCoin.totalSupply()), "YUKI");
  
  const [buyTax, sellTax] = await Promise.all([
    yukiCoin.buyTax(),
    yukiCoin.sellTax()
  ]);
  console.log("Buy Tax:", buyTax.toString(), "%");
  console.log("Sell Tax:", sellTax.toString(), "%");
  console.log("Trading Enabled:", await yukiCoin.tradingEnabled());
  
  console.log("\n📝 Next Steps:");
  console.log("1. Set DEX pair address: yukiCoin.setDexPair(PAIR_ADDRESS)");
  console.log("2. Enable trading: yukiCoin.enableTrading()");
  console.log("3. Update marketing/liquidity wallets if needed");
  console.log("4. Add contract address to .env: TOKEN_ADDRESS=" + address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

