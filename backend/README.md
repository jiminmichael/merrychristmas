# Backend API - Liquidity Management

This backend provides a REST API for managing liquidity on PancakeSwap for the Yuki Coin Token.

## Setup

1. Make sure you have all dependencies installed:
```bash
npm install
```

2. Update your `.env` file with the following variables:
```
PRIVATE_KEY=your_private_key_here
TOKEN_ADDRESS=your_deployed_token_contract_address
NETWORK=testnet  # or 'mainnet'
PORT=3000  # optional, defaults to 3000
```

## Running the Server

```bash
# Production
npm run server

# Development (with auto-reload)
npm run server:dev
```

The server will start on `http://localhost:3000` (or the PORT specified in .env)

## API Endpoints

### GET `/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "Yuki Coin Token Liquidity API"
}
```

### GET `/api/liquidity/info`
Get current liquidity information.

**Response:**
```json
{
  "success": true,
  "data": {
    "tokenAddress": "0x...",
    "tokenBalance": "1000000.0",
    "bnbBalance": "1.5",
    "routerAddress": "0x...",
    "network": "testnet"
  }
}
```

### POST `/api/liquidity/add`
Add liquidity to PancakeSwap.

**Request Body:**
```json
{
  "tokenAmount": 1000000,
  "bnbAmount": 1.0,
  "slippageTolerance": 0.5
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x...",
    "blockNumber": 12345678,
    "tokenAmount": 1000000,
    "bnbAmount": 1.0,
    "status": "success"
  }
}
```

### POST `/api/liquidity/remove`
Remove liquidity from PancakeSwap.

**Request Body:**
```json
{
  "lpTokenAmount": 1000,
  "slippageTolerance": 0.5
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x...",
    "blockNumber": 12345678,
    "lpTokenAmount": 1000,
    "status": "success"
  }
}
```

### GET `/api/liquidity/balance/:address`
Get LP token balance for an address.

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": "1000.0"
  }
}
```

### GET `/api/price`
Get current token price.

**Response:**
```json
{
  "success": true,
  "data": {
    "price": {
      "priceInBNB": 0.0001,
      "priceInUSD": 0.03
    }
  }
}
```

## Security Notes

⚠️ **IMPORTANT**: 
- Never expose your private key publicly
- Run this backend on a secure server
- Consider adding authentication/authorization for production use
- The private key should only be used for liquidity management operations
- Consider using a dedicated wallet for liquidity operations

## Frontend Integration

The frontend (`frontend/index.html`) can be served statically and will connect to this backend API. Make sure to update the `API_URL` in the frontend HTML file to match your backend URL.

