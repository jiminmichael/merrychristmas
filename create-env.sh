#!/bin/bash

# Script to create .env file for Yuki Coin

echo "🎌 Yuki Coin - Environment Setup"
echo "================================"
echo ""

if [ -f .env ]; then
    echo "⚠️  .env file already exists!"
    read -p "Do you want to overwrite it? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Cancelled."
        exit 1
    fi
fi

echo "Creating .env file..."
cat > .env << 'ENVFILE'
# ============================================
# Yuki Coin Token Configuration
# ============================================

# Your wallet private key (without 0x prefix)
# IMPORTANT: Never share this or commit it to git!
# Get this from MetaMask: Account Details > Show Private Key
PRIVATE_KEY=your_private_key_here

# Token contract address (fill this after deploying your token)
# After deployment, copy the contract address from the deployment output
TOKEN_ADDRESS=

# Network: 'testnet' or 'mainnet'
# Use 'testnet' for testing, 'mainnet' for production
NETWORK=testnet

# Backend server port (optional, defaults to 3000)
PORT=3000

# Optional: BSCScan API key for contract verification
# Get one at https://bscscan.com/apis
BSCSCAN_API_KEY=
ENVFILE

echo "✅ .env file created!"
echo ""
echo "📝 Next steps:"
echo "1. Open .env file in your editor"
echo "2. Add your PRIVATE_KEY (from MetaMask)"
echo "3. Deploy your token: npm run deploy:bsc-testnet"
echo "4. Add TOKEN_ADDRESS to .env after deployment"
echo "5. Start backend: npm run server"
echo ""
echo "⚠️  IMPORTANT: Never commit .env file to git!"

