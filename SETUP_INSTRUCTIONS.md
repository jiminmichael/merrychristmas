# Setup Instructions for Yuki Coin Dashboard

## Step 1: Create .env File

1. **Copy the example file**:
   ```bash
   cp .env.example .env
   ```

2. **Open `.env` file** and fill in your values:

   ```env
   # Your wallet private key (without 0x prefix)
   PRIVATE_KEY=your_private_key_here
   
   # Token contract address (after deployment)
   TOKEN_ADDRESS=your_deployed_token_contract_address
   
   # Network: 'testnet' or 'mainnet'
   NETWORK=testnet
   
   # Backend server port
   PORT=3000
   ```

## Step 2: Get Your Private Key

### From MetaMask:
1. Open MetaMask extension
2. Click on your account name (top right)
3. Click "Account Details"
4. Click "Show Private Key"
5. Enter your password
6. Copy the private key (without the `0x` prefix if it has one)

⚠️ **SECURITY WARNING**: Never share your private key with anyone!

## Step 3: Deploy Your Token (if not already deployed)

```bash
# For testnet (recommended first)
npm run deploy:bsc-testnet

# Copy the contract address from the output
# It will look like: "Yuki Coin deployed to: 0x..."
```

## Step 4: Update .env File

After deployment, update your `.env` file:

```env
TOKEN_ADDRESS=0xYourDeployedContractAddressHere
```

## Step 5: Install Dependencies

```bash
npm install
```

## Step 6: Start the Backend Server

```bash
npm run server
```

You should see:
```
🚀 Server running on http://localhost:3000
📊 Liquidity API ready for Yuki Coin Token
🎯 Token distribution endpoints ready
```

## Step 7: Open the Dashboard

1. Open `frontend/index.html` in your web browser
   - Or use a simple HTTP server:
   ```bash
   # Python 3
   python -m http.server 8080
   
   # Then open: http://localhost:8080/frontend/
   ```

2. The dashboard should now show all dynamic information:
   - Token balances
   - Token information
   - Account balances
   - Network information

## Troubleshooting

### Dashboard shows "Backend offline" or "Error loading"

1. **Check if backend is running**:
   ```bash
   # Should show server running message
   npm run server
   ```

2. **Check .env file**:
   - Make sure `PRIVATE_KEY` is set
   - Make sure `TOKEN_ADDRESS` is set (if token is deployed)
   - Make sure `NETWORK` is set to 'testnet' or 'mainnet'

3. **Check browser console** (F12):
   - Look for error messages
   - Check if API calls are failing

4. **Verify backend is accessible**:
   - Open: http://localhost:3000/health
   - Should show: `{"status":"ok","message":"Yuki Coin Token Liquidity API"}`

### "TOKEN_ADDRESS not set" error

- Make sure you've deployed your token first
- Copy the contract address from deployment output
- Add it to `.env` file as `TOKEN_ADDRESS=0x...`

### "PRIVATE_KEY not set" error

- Make sure you've added your private key to `.env`
- Private key should NOT have `0x` prefix
- Make sure there are no extra spaces

### Dashboard shows "Loading..." forever

- Check if backend server is running
- Check browser console for errors
- Verify `.env` file is configured correctly
- Make sure you're using the correct network (testnet/mainnet)

## Quick Test

1. Start backend: `npm run server`
2. Open: http://localhost:3000/health (should show OK)
3. Open: http://localhost:3000/api/token/info (should show token info if configured)
4. Open dashboard: `frontend/index.html`

## Example .env File

```env
PRIVATE_KEY=abc123def456ghi789jkl012mno345pqr678stu901vwx234yz
TOKEN_ADDRESS=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb
NETWORK=testnet
PORT=3000
```

## Next Steps

Once everything is working:
1. Test on testnet first
2. Deploy to mainnet when ready
3. Update `NETWORK=mainnet` in `.env`
4. Update `TOKEN_ADDRESS` with mainnet contract address

