# How to Send Yuki Coin Tokens to Multiple Wallets

This guide shows you how to distribute your Yuki Coin tokens to multiple wallet addresses.

## Prerequisites

1. **Deploy your token first** (if not already deployed):
   ```bash
   npm run deploy:bsc-testnet  # For testnet
   # OR
   npm run deploy:bsc-mainnet  # For mainnet
   ```

2. **Copy your contract address** from the deployment output

3. **Make sure you have**:
   - Tokens in your deployer wallet
   - BNB in your deployer wallet for gas fees

## Option 1: Send Different Amounts to Different Wallets

Use `scripts/distribute.js` when you want to send different amounts to each wallet.

### Step-by-Step:

1. **Open the distribution script**:
   ```bash
   # Open in your code editor
   code scripts/distribute.js
   # OR use any text editor
   ```

2. **Update the contract address** (line 17):
   ```javascript
   const CONTRACT_ADDRESS = "0xYourDeployedContractAddressHere";
   ```

3. **Add your wallet addresses and amounts** (lines 21-26):
   ```javascript
   const WALLETS = [
     { address: "0x1234567890123456789012345678901234567890", amount: 1000000 },  // 1M YUKI
     { address: "0x0987654321098765432109876543210987654321", amount: 500000 },   // 500K YUKI
     { address: "0xABCDEF1234567890ABCDEF1234567890ABCDEF12", amount: 2500000 },  // 2.5M YUKI
     // Add as many wallets as you need...
   ];
   ```

   **Important**: 
   - Amounts are in YUKI tokens (not wei)
   - Make sure addresses start with `0x` and are 42 characters long
   - Make sure you have enough tokens in your wallet

4. **Run the distribution**:
   ```bash
   # For testnet
   npm run distribute:testnet
   
   # For mainnet
   npm run distribute:mainnet
   ```

5. **Watch the output** - You'll see:
   - Each transaction being sent
   - Transaction hashes
   - Success/failure status
   - Final summary

### Example Output:
```
Distributing tokens with account: 0xYourAddress...
Account balance: 1.5 BNB

Deployer token balance: 1000000000.0 YUKI
Total tokens to distribute: 4,000,000 YUKI
Number of wallets: 3

Starting distribution...

[1/3] Sending 1,000,000 YUKI to 0x1234...
  Transaction hash: 0xabc123...
  ✅ Success!
  New balance: 1000000.0 YUKI

[2/3] Sending 500,000 YUKI to 0x0987...
  Transaction hash: 0xdef456...
  ✅ Success!
  New balance: 500000.0 YUKI

============================================
Distribution Summary:
  Successful: 3
  Failed: 0
  Total distributed: 4,000,000 YUKI
============================================
```

---

## Option 2: Send Same Amount to Multiple Wallets

Use `scripts/distribute-batch.js` when you want to send the same amount to all wallets.

### Step-by-Step:

1. **Open the batch distribution script**:
   ```bash
   code scripts/distribute-batch.js
   ```

2. **Update the contract address** (line 18):
   ```javascript
   const CONTRACT_ADDRESS = "0xYourDeployedContractAddressHere";
   ```

3. **Set the amount per wallet** (line 21):
   ```javascript
   const AMOUNT_PER_WALLET = 1000000; // 1 million YUKI per wallet
   ```

4. **Add your wallet addresses** (lines 24-29):
   ```javascript
   const WALLET_ADDRESSES = [
     "0x1234567890123456789012345678901234567890",
     "0x0987654321098765432109876543210987654321",
     "0xABCDEF1234567890ABCDEF1234567890ABCDEF12",
     "0xFEDCBA0987654321FEDCBA0987654321FEDCBA09",
     // Add as many addresses as you need...
   ];
   ```

5. **Run the batch distribution**:
   ```bash
   # For testnet
   npm run distribute-batch:testnet
   
   # For mainnet
   npm run distribute-batch:mainnet
   ```

---

## Quick Example

Here's a complete example for `scripts/distribute.js`:

```javascript
// Your deployed contract address
const CONTRACT_ADDRESS = "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"; // UPDATE THIS!

// List of wallets and amounts
const WALLETS = [
  { address: "0x1234567890123456789012345678901234567890", amount: 10000000 },  // 10M YUKI
  { address: "0x0987654321098765432109876543210987654321", amount: 5000000 },   // 5M YUKI
  { address: "0xABCDEF1234567890ABCDEF1234567890ABCDEF12", amount: 2500000 },   // 2.5M YUKI
];
```

Then run:
```bash
npm run distribute:mainnet
```

---

## Important Notes

⚠️ **Before Running**:
- ✅ Double-check all wallet addresses are correct
- ✅ Make sure you have enough tokens in your deployer wallet
- ✅ Make sure you have enough BNB for gas fees (about 0.001 BNB per transaction)
- ✅ Test on testnet first if unsure

⚠️ **Security**:
- Never share your private key
- Keep your `.env` file secure
- Verify addresses before sending

⚠️ **Gas Fees**:
- Each transaction costs gas (paid in BNB)
- Estimate: ~0.001 BNB per transaction
- For 100 wallets, you'll need ~0.1 BNB for gas

---

## Troubleshooting

**Error: "Insufficient balance"**
- Check that you have enough tokens in your deployer wallet
- Check that the total amount to distribute doesn't exceed your balance

**Error: "Please update CONTRACT_ADDRESS"**
- Make sure you've updated the contract address in the script

**Error: "Please add wallets"**
- Make sure the WALLETS or WALLET_ADDRESSES array is not empty

**Transaction fails**
- Check that you have enough BNB for gas
- Verify the wallet address is valid (42 characters, starts with 0x)
- Check network connection

---

## Need Help?

If you encounter issues:
1. Check the error message in the console
2. Verify your contract address is correct
3. Make sure your wallet has enough tokens and BNB
4. Try on testnet first to test the process

