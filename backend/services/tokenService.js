const { ethers } = require('ethers');
require('dotenv').config();

// ERC20 ABI
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function totalSupply() view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)'
];

class TokenService {
  constructor() {
    this.network = process.env.NETWORK || 'testnet';
    this.rpcUrl = this.network === 'mainnet' 
      ? 'https://bsc-dataseed.binance.org/'
      : 'https://data-seed-prebsc-1-s1.binance.org:8545/';
    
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
    
    // Initialize token contract
    this.token = new ethers.Contract(this.tokenAddress, ERC20_ABI, this.signer);
  }

  async getTokenInfo() {
    try {
      const [name, symbol, decimals, totalSupply] = await Promise.all([
        this.token.name(),
        this.token.symbol(),
        this.token.decimals(),
        this.token.totalSupply()
      ]);

      return {
        name,
        symbol,
        decimals: decimals.toString(),
        totalSupply: ethers.formatEther(totalSupply),
        contractAddress: this.tokenAddress,
        network: this.network,
        deployerAddress: this.signer.address
      };
    } catch (error) {
      throw new Error(`Failed to get token info: ${error.message}`);
    }
  }

  async getBalance(address) {
    try {
      const balance = await this.token.balanceOf(address);
      return ethers.formatEther(balance);
    } catch (error) {
      throw new Error(`Failed to get balance: ${error.message}`);
    }
  }

  async transfer(to, amount) {
    try {
      const amountWei = ethers.parseEther(amount.toString());
      
      // Check balance
      const balance = await this.token.balanceOf(this.signer.address);
      if (balance < amountWei) {
        throw new Error(`Insufficient balance. Have: ${ethers.formatEther(balance)}, Need: ${amount}`);
      }

      console.log(`Transferring ${amount} ${await this.token.symbol()} to ${to}...`);
      
      const tx = await this.token.transfer(to, amountWei);
      console.log(`Transaction hash: ${tx.hash}`);
      
      const receipt = await tx.wait();
      console.log('Transfer successful!');

      return {
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        from: this.signer.address,
        to: to,
        amount: amount,
        status: 'success'
      };
    } catch (error) {
      throw new Error(`Failed to transfer tokens: ${error.message}`);
    }
  }

  async batchTransfer(transfers) {
    try {
      const results = [];
      let successCount = 0;
      let failCount = 0;

      for (let i = 0; i < transfers.length; i++) {
        const { address, amount } = transfers[i];
        
        try {
          const result = await this.transfer(address, amount);
          results.push({ ...result, index: i + 1, success: true });
          successCount++;
          
          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
          results.push({
            index: i + 1,
            address,
            amount,
            success: false,
            error: error.message
          });
          failCount++;
        }
      }

      return {
        total: transfers.length,
        successful: successCount,
        failed: failCount,
        results
      };
    } catch (error) {
      throw new Error(`Failed to batch transfer: ${error.message}`);
    }
  }
}

module.exports = new TokenService();

