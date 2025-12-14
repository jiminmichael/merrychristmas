# Yuki Coin (YUKI) 🎌

An ERC20 token deployed on Binance Smart Chain (BSC).

## Token Details

- **Name**: Yuki Coin
- **Symbol**: YUKI
- **Total Supply**: 1,000,000,000 YUKI (1 billion tokens)
- **Decimals**: 18
- **Network**: Binance Smart Chain (BSC)

## Features

- Standard ERC20 token implementation
- Ownable contract with minting capabilities
- Burn functionality
- Initial supply minted to deployer

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- A wallet with BNB for gas fees
- Private key of the deployer wallet

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file from the example:
```bash
cp .env.example .env
```

3. Add your private key to `.env`:
```
PRIVATE_KEY=your_private_key_here
```

⚠️ **IMPORTANT**: Never commit your `.env` file or share your private key!

## Deployment

### Deploy to BSC Testnet

1. Make sure you have testnet BNB in your wallet
2. Run the deployment script:
```bash
npm run deploy:bsc-testnet
```

### Deploy to BSC Mainnet

1. Make sure you have mainnet BNB in your wallet for gas fees
2. Run the deployment script:
```bash
npm run deploy:bsc-mainnet
```

## Distributing Tokens to Wallets

After deploying your token, you can distribute tokens to multiple wallets using the distribution scripts.

### Option 1: Custom Amounts Per Wallet

Use `scripts/distribute.js` to send different amounts to different wallets:

1. Open `scripts/distribute.js`
2. Update `CONTRACT_ADDRESS` with your deployed contract address
3. Add wallets and amounts to the `WALLETS` array:
```javascript
const WALLETS = [
  { address: "0x1234567890123456789012345678901234567890", amount: 1000000 }, // 1M YUKI tokens
  { address: "0x0987654321098765432109876543210987654321", amount: 500000 },  // 500K YUKI tokens
  // Add more wallets...
];
```

4. Run the distribution:
```bash
# For testnet
npm run distribute:testnet

# For mainnet
npm run distribute:mainnet
```

### Option 2: Equal Amounts to Multiple Wallets

Use `scripts/distribute-batch.js` to send the same amount to multiple wallets:

1. Open `scripts/distribute-batch.js`
2. Update `CONTRACT_ADDRESS` with your deployed contract address
3. Set `AMOUNT_PER_WALLET` (in YUKI tokens)
4. Add wallet addresses to the `WALLET_ADDRESSES` array:
```javascript
const AMOUNT_PER_WALLET = 1000000; // 1 million YUKI tokens per wallet

const WALLET_ADDRESSES = [
  "0x1234567890123456789012345678901234567890",
  "0x0987654321098765432109876543210987654321",
  // Add more addresses...
];
```

5. Run the batch distribution:
```bash
# For testnet
npm run distribute-batch:testnet

# For mainnet
npm run distribute-batch:mainnet
```

**Note**: Make sure you have enough tokens in your deployer wallet and enough BNB for gas fees!

## Liquidity Management Backend & Frontend

A complete backend API and frontend interface for managing liquidity on PancakeSwap without technical knowledge.

### Backend Setup

1. Update your `.env` file with the token address:
```
TOKEN_ADDRESS=your_deployed_token_contract_address
NETWORK=testnet  # or 'mainnet'
PORT=3000
```

2. Start the backend server:
```bash
# Production
npm run server

# Development (with auto-reload)
npm run server:dev
```

The API will be available at `http://localhost:3000`

### Frontend Usage

1. Open `frontend/index.html` in a web browser
2. Update the `API_URL` in the HTML file if your backend is running on a different URL
3. The interface allows you to:
   - View token balance, BNB balance, and LP token balance
   - Add liquidity by specifying token amount and BNB amount
   - Remove liquidity by specifying LP token amount
   - Monitor transaction status

### API Endpoints

- `GET /api/liquidity/info` - Get account and liquidity information
- `POST /api/liquidity/add` - Add liquidity to PancakeSwap
- `POST /api/liquidity/remove` - Remove liquidity from PancakeSwap
- `GET /api/liquidity/balance/:address` - Get LP token balance
- `GET /api/price` - Get current token price

See `backend/README.md` for detailed API documentation.

**Security Note**: The backend uses your private key to sign transactions. Make sure to:
- Run the backend on a secure server
- Never expose your private key
- Consider using a dedicated wallet for liquidity operations
- Add authentication for production use

## Contract Verification

After deployment, you can verify your contract on BSCScan:

1. Add your BSCScan API key to `.env`
```
BSCSCAN_API_KEY=your_api_key_here
```

2. Install hardhat-verify plugin (if not already installed):
```bash
npm install --save-dev @nomicfoundation/hardhat-verify
```

3. Verify the contract:
```bash
npx hardhat verify --network bscMainnet <CONTRACT_ADDRESS> <DEPLOYER_ADDRESS>
```

## Security Notes

- The contract uses OpenZeppelin's audited contracts
- Only the owner can mint new tokens
- Anyone can burn their own tokens
- Make sure to test on testnet before deploying to mainnet

## License

MIT

