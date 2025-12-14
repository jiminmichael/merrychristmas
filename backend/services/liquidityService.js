const { ethers } = require('ethers');
require('dotenv').config();

// PancakeSwap Router V2 addresses
const PANCAKESWAP_ROUTER_V2_TESTNET = '0xD99D1c33F9fC3444f8101754aBC46c52416550D1';
const PANCAKESWAP_ROUTER_V2_MAINNET = '0x10ED43C718714eb63d5aA57B78B54704E256024E';

// WBNB addresses
const WBNB_TESTNET = '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd';
const WBNB_MAINNET = '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c';

// PancakeSwap Router ABI (simplified - only needed functions)
const ROUTER_ABI = [
  'function addLiquidityETH(address token, uint amountTokenDesired, uint amountTokenMin, uint amountETHMin, address to, uint deadline) external payable returns (uint amountToken, uint amountETH, uint liquidity)',
  'function removeLiquidityETH(address token, uint liquidity, uint amountTokenMin, uint amountETHMin, address to, uint deadline) external returns (uint amountToken, uint amountETH)',
  'function getAmountsOut(uint amountIn, address[] memory path) external view returns (uint[] memory amounts)',
  'function WETH() external pure returns (address)',
  'function factory() external pure returns (address)'
];

// ERC20 ABI
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)'
];

// LP Token ABI
const LP_TOKEN_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function totalSupply() view returns (uint256)'
];

class LiquidityService {
  constructor() {
    this.network = process.env.NETWORK || 'testnet';
    this.rpcUrl = this.network === 'mainnet' 
      ? 'https://bsc-dataseed.binance.org/'
      : 'https://data-seed-prebsc-1-s1.binance.org:8545/';
    
    this.routerAddress = this.network === 'mainnet' 
      ? PANCAKESWAP_ROUTER_V2_MAINNET 
      : PANCAKESWAP_ROUTER_V2_TESTNET;
    
    this.wbnbAddress = this.network === 'mainnet' 
      ? WBNB_MAINNET 
      : WBNB_TESTNET;
    
    this.tokenAddress = process.env.TOKEN_ADDRESS;
    
    if (!this.tokenAddress) {
      throw new Error('TOKEN_ADDRESS not set in .env file');
    }

    if (!process.env.PRIVATE_KEY) {
      throw new Error('PRIVATE_KEY not set in .env file');
    }

    // Initialize provider and signer
    this.provider = new ethers.JsonRpcProvider(this.rpcUrl);
    this.signer = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);
    
    // Initialize contracts
    this.router = new ethers.Contract(this.routerAddress, ROUTER_ABI, this.signer);
    this.token = new ethers.Contract(this.tokenAddress, ERC20_ABI, this.signer);
  }

  async getLiquidityInfo() {
    try {
      const tokenBalance = await this.token.balanceOf(this.signer.address);
      const bnbBalance = await this.provider.getBalance(this.signer.address);
      
      // Try to get LP token balance
      let lpBalance = '0';
      try {
        const lpTokenAddress = await this.getLPTokenAddress();
        const lpToken = new ethers.Contract(lpTokenAddress, LP_TOKEN_ABI, this.provider);
        const balance = await lpToken.balanceOf(this.signer.address);
        lpBalance = ethers.formatEther(balance);
      } catch (error) {
        // LP pair doesn't exist yet or error getting balance
        lpBalance = '0';
      }
      
      return {
        tokenAddress: this.tokenAddress,
        tokenBalance: ethers.formatEther(tokenBalance),
        bnbBalance: ethers.formatEther(bnbBalance),
        lpBalance: lpBalance,
        walletAddress: this.signer.address,
        routerAddress: this.routerAddress,
        network: this.network
      };
    } catch (error) {
      throw new Error(`Failed to get liquidity info: ${error.message}`);
    }
  }

  async getTokenPrice() {
    try {
      const path = [this.tokenAddress, this.wbnbAddress];
      const amountsOut = await this.router.getAmountsOut(
        ethers.parseEther('1'), // 1 token
        path
      );
      
      const priceInBNB = ethers.formatEther(amountsOut[1]);
      return {
        priceInBNB: parseFloat(priceInBNB),
        priceInUSD: parseFloat(priceInBNB) * 300 // Approximate BNB price, should fetch from API
      };
    } catch (error) {
      throw new Error(`Failed to get token price: ${error.message}`);
    }
  }

  async addLiquidity(tokenAmount, bnbAmount, slippageTolerance = 0.5) {
    try {
      const tokenAmountWei = ethers.parseEther(tokenAmount.toString());
      const bnbAmountWei = ethers.parseEther(bnbAmount.toString());
      
      // Calculate minimum amounts with slippage tolerance
      const amountTokenMin = tokenAmountWei * BigInt(Math.floor((100 - slippageTolerance) * 100)) / BigInt(10000);
      const amountETHMin = bnbAmountWei * BigInt(Math.floor((100 - slippageTolerance) * 100)) / BigInt(10000);
      
      // Check token balance
      const tokenBalance = await this.token.balanceOf(this.signer.address);
      if (tokenBalance < tokenAmountWei) {
        throw new Error(`Insufficient token balance. Have: ${ethers.formatEther(tokenBalance)}, Need: ${tokenAmount}`);
      }

      // Check BNB balance
      const bnbBalance = await this.provider.getBalance(this.signer.address);
      if (bnbBalance < bnbAmountWei) {
        throw new Error(`Insufficient BNB balance. Have: ${ethers.formatEther(bnbBalance)}, Need: ${bnbAmount}`);
      }

      // Check and approve token if needed
      const allowance = await this.token.allowance(this.signer.address, this.routerAddress);
      if (allowance < tokenAmountWei) {
        console.log('Approving tokens...');
        const approveTx = await this.token.approve(this.routerAddress, ethers.MaxUint256);
        await approveTx.wait();
        console.log('Tokens approved');
      }

      // Set deadline (20 minutes from now)
      const deadline = Math.floor(Date.now() / 1000) + 20 * 60;

      console.log('Adding liquidity...');
      console.log(`Token Amount: ${tokenAmount} YUKI`);
      console.log(`BNB Amount: ${bnbAmount} BNB`);

      // Add liquidity
      const tx = await this.router.addLiquidityETH(
        this.tokenAddress,
        tokenAmountWei,
        amountTokenMin,
        amountETHMin,
        this.signer.address,
        deadline,
        { value: bnbAmountWei }
      );

      console.log(`Transaction hash: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log('Liquidity added successfully!');

      return {
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        tokenAmount: tokenAmount,
        bnbAmount: bnbAmount,
        status: 'success'
      };
    } catch (error) {
      throw new Error(`Failed to add liquidity: ${error.message}`);
    }
  }

  async removeLiquidity(lpTokenAmount, slippageTolerance = 0.5) {
    try {
      // First, we need to get the LP token address
      // This requires the factory contract, so we'll need to handle this differently
      // For now, we'll use a helper function to get LP token address
      const lpTokenAddress = await this.getLPTokenAddress();
      const lpToken = new ethers.Contract(lpTokenAddress, LP_TOKEN_ABI, this.signer);
      
      const lpTokenAmountWei = ethers.parseEther(lpTokenAmount.toString());
      
      // Check LP token balance
      const lpBalance = await lpToken.balanceOf(this.signer.address);
      if (lpBalance < lpTokenAmountWei) {
        throw new Error(`Insufficient LP token balance. Have: ${ethers.formatEther(lpBalance)}, Need: ${lpTokenAmount}`);
      }

      // Check and approve LP tokens if needed
      const allowance = await lpToken.allowance(this.signer.address, this.routerAddress);
      if (allowance < lpTokenAmountWei) {
        console.log('Approving LP tokens...');
        const approveTx = await lpToken.approve(this.routerAddress, ethers.MaxUint256);
        await approveTx.wait();
        console.log('LP tokens approved');
      }

      // Calculate minimum amounts with slippage tolerance
      // Note: This is simplified - in production, you'd calculate expected amounts first
      const amountTokenMin = BigInt(0); // Will be calculated based on LP share
      const amountETHMin = BigInt(0); // Will be calculated based on LP share

      // Set deadline (20 minutes from now)
      const deadline = Math.floor(Date.now() / 1000) + 20 * 60;

      console.log('Removing liquidity...');
      console.log(`LP Token Amount: ${lpTokenAmount}`);

      // Remove liquidity
      const tx = await this.router.removeLiquidityETH(
        this.tokenAddress,
        lpTokenAmountWei,
        amountTokenMin,
        amountETHMin,
        this.signer.address,
        deadline
      );

      console.log(`Transaction hash: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log('Liquidity removed successfully!');

      return {
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        lpTokenAmount: lpTokenAmount,
        status: 'success'
      };
    } catch (error) {
      throw new Error(`Failed to remove liquidity: ${error.message}`);
    }
  }

  async getLPBalance(address) {
    try {
      const lpTokenAddress = await this.getLPTokenAddress();
      const lpToken = new ethers.Contract(lpTokenAddress, LP_TOKEN_ABI, this.provider);
      const balance = await lpToken.balanceOf(address);
      return ethers.formatEther(balance);
    } catch (error) {
      throw new Error(`Failed to get LP balance: ${error.message}`);
    }
  }

  async getLPTokenAddress() {
    // PancakeSwap Factory ABI (simplified)
    const FACTORY_ABI = [
      'function getPair(address tokenA, address tokenB) external view returns (address pair)'
    ];
    
    const factoryAddress = this.network === 'mainnet'
      ? '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73'
      : '0x6725F303b657a9451d8BA641348b6761A6CC7a17';
    
    const factory = new ethers.Contract(factoryAddress, FACTORY_ABI, this.provider);
    const pairAddress = await factory.getPair(this.tokenAddress, this.wbnbAddress);
    
    if (pairAddress === ethers.ZeroAddress) {
      throw new Error('Liquidity pair does not exist. Add liquidity first.');
    }
    
    return pairAddress;
  }
}

module.exports = new LiquidityService();

