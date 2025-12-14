# Yuki Coin Enhanced - Features List

## 🚀 Enhanced Contract Features

I've created an enhanced version of Yuki Coin (`YukiCoinEnhanced.sol`) with all the advanced features commonly found in popular BSC tokens.

## ✨ All Features Included:

### 1. **Tax/Fee Mechanism** 💰
- **Buy Tax**: 5% (configurable, max 20%)
- **Sell Tax**: 5% (configurable, max 20%)
- **Tax Distribution**:
  - 40% to Liquidity Wallet
  - 30% to Marketing Wallet
  - 30% Burned
- Fully configurable percentages

### 2. **Anti-Whale Protection** 🐋
- **Max Transaction Amount**: 5% of supply (configurable)
- **Max Wallet Amount**: 5% of supply (configurable)
- Prevents large dumps and whale manipulation
- Can be enabled/disabled by owner

### 3. **Trading Controls** 🎛️
- **Trading Pause**: Trading disabled by default (must be enabled)
- **Pausable Contract**: Can pause all transfers if needed
- Owner can enable/disable trading anytime

### 4. **Blacklist/Whitelist** 🚫
- **Blacklist**: Block specific addresses from trading
- **Batch Blacklist**: Add/remove multiple addresses at once
- Prevents bot trading and malicious addresses

### 5. **Tax Exclusions** ✅
- Exclude addresses from paying tax
- Exclude from max transaction limits
- Exclude from max wallet limits
- Owner, contract, and wallets auto-excluded

### 6. **Wallet Management** 💼
- **Marketing Wallet**: Receives marketing portion of taxes
- **Liquidity Wallet**: Receives liquidity portion of taxes
- Both wallets can be updated by owner

### 7. **Burn Mechanism** 🔥
- Automatic burn from tax (30% of tax)
- Manual burn function for users
- Owner can burn from any address
- Reduces total supply over time

### 8. **Max Supply Cap** 📊
- Maximum supply limit (prevents infinite minting)
- Can be updated by owner (only increase)
- Current: 1 billion tokens

### 9. **DEX Integration** 🔄
- Set DEX Router address
- Set DEX Pair address
- Automatic tax detection (buy vs sell)

### 10. **Security Features** 🔒
- OpenZeppelin Ownable (access control)
- OpenZeppelin Pausable (emergency stop)
- Input validation on all functions
- Safe math operations

## 📋 Comparison: Basic vs Enhanced

| Feature | Basic YukiCoin | Enhanced YukiCoin |
|---------|---------------|-------------------|
| Tax System | ❌ | ✅ (Buy/Sell tax) |
| Anti-Whale | ❌ | ✅ (Max tx/wallet) |
| Trading Control | ❌ | ✅ (Enable/disable) |
| Blacklist | ❌ | ✅ |
| Tax Exclusions | ❌ | ✅ |
| Marketing Wallet | ❌ | ✅ |
| Liquidity Wallet | ❌ | ✅ |
| Auto Burn | ❌ | ✅ |
| Pausable | ❌ | ✅ |
| Max Supply Cap | ❌ | ✅ |

## 🚀 Deployment

### Deploy Enhanced Contract:

```bash
# Testnet
npm run deploy-enhanced:testnet

# Mainnet
npm run deploy-enhanced:mainnet
```

### After Deployment:

1. **Set DEX Pair** (after creating liquidity):
   ```javascript
   await yukiCoin.setDexPair(PAIR_ADDRESS);
   ```

2. **Enable Trading**:
   ```javascript
   await yukiCoin.enableTrading();
   ```

3. **Update Wallets** (if needed):
   ```javascript
   await yukiCoin.setMarketingWallet(MARKETING_WALLET);
   await yukiCoin.setLiquidityWallet(LIQUIDITY_WALLET);
   ```

## ⚙️ Owner Functions

### Tax Management
- `setTaxes(uint256 buyTax, uint256 sellTax)` - Set buy/sell taxes (max 20%)
- `setTaxDistribution(...)` - Set tax distribution percentages

### Limits Management
- `setMaxTransactionAmount(uint256)` - Set max transaction limit
- `setMaxWalletAmount(uint256)` - Set max wallet limit
- `setLimitsEnabled(bool)` - Enable/disable limits

### Trading Control
- `enableTrading()` - Enable trading
- `disableTrading()` - Disable trading
- `pause()` - Pause all transfers
- `unpause()` - Resume transfers

### Wallet Management
- `setMarketingWallet(address)` - Update marketing wallet
- `setLiquidityWallet(address)` - Update liquidity wallet
- `setDexPair(address)` - Set DEX pair address
- `setDexRouter(address)` - Set DEX router address

### Access Control
- `excludeFromTax(address, bool)` - Exclude from tax
- `excludeFromMaxTransaction(address, bool)` - Exclude from max tx
- `excludeFromMaxWallet(address, bool)` - Exclude from max wallet
- `setBlacklist(address, bool)` - Blacklist/unblacklist address
- `batchSetBlacklist(address[], bool)` - Batch blacklist

### Supply Management
- `mint(address, uint256)` - Mint tokens (owner only)
- `burn(uint256)` - Burn your tokens
- `burnFrom(address, uint256)` - Burn from address (owner only)
- `setMaxSupply(uint256)` - Set max supply cap

## 📊 Default Settings

- **Initial Supply**: 1,000,000,000 YUKI
- **Buy Tax**: 5%
- **Sell Tax**: 5%
- **Max Transaction**: 5% of supply (50M YUKI)
- **Max Wallet**: 5% of supply (50M YUKI)
- **Trading**: Disabled (must enable)
- **Limits**: Enabled

## ⚠️ Important Notes

1. **Trading is disabled by default** - Must call `enableTrading()` after deployment
2. **Set DEX pair** - Must set DEX pair address for taxes to work
3. **Test on testnet first** - Always test before mainnet deployment
4. **Marketing/Liquidity wallets** - Set these to dedicated wallets, not deployer

## 🎯 Use Cases

- **Deflationary Token**: Auto-burn reduces supply
- **Revenue Generation**: Marketing wallet receives tax revenue
- **Liquidity Building**: Liquidity wallet receives tax for LP
- **Whale Protection**: Limits prevent market manipulation
- **Security**: Blacklist prevents malicious trading

## 📝 Next Steps

1. Deploy enhanced contract to testnet
2. Test all features
3. Set DEX pair after creating liquidity
4. Enable trading
5. Deploy to mainnet when ready

