const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  const YukiCoin = await hre.ethers.getContractFactory("YukiCoin");
  const yukiCoin = await YukiCoin.deploy(deployer.address);

  await yukiCoin.waitForDeployment();

  const address = await yukiCoin.getAddress();
  console.log("Yuki Coin deployed to:", address);
  console.log("Token Name:", await yukiCoin.name());
  console.log("Token Symbol:", await yukiCoin.symbol());
  console.log("Total Supply:", (await yukiCoin.totalSupply()).toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

