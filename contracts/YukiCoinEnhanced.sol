// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract YukiCoinEnhanced is ERC20, Ownable, Pausable {
    // Supply
    uint256 private constant INITIAL_SUPPLY = 1_000_000_000 * 10**18; // 1 billion tokens
    uint256 public maxSupply = 1_000_000_000 * 10**18; // Max supply cap
    
    // Tax/Fee Settings
    uint256 public buyTax = 5; // 5% buy tax
    uint256 public sellTax = 5; // 5% sell tax
    uint256 private constant TAX_DENOMINATOR = 100;
    
    // Tax Distribution
    uint256 public liquidityTaxPercent = 40; // 40% of tax goes to liquidity
    uint256 public marketingTaxPercent = 30; // 30% of tax goes to marketing
    uint256 public burnTaxPercent = 30; // 30% of tax goes to burn
    
    // Wallets
    address public marketingWallet;
    address public liquidityWallet;
    
    // Anti-Whale Protection
    uint256 public maxTransactionAmount; // Max tokens per transaction
    uint256 public maxWalletAmount; // Max tokens per wallet
    
    // Trading Control
    bool public tradingEnabled = false;
    bool public limitsEnabled = true;
    
    // Exclusions
    mapping(address => bool) public isExcludedFromTax;
    mapping(address => bool) public isExcludedFromMaxTransaction;
    mapping(address => bool) public isExcludedFromMaxWallet;
    mapping(address => bool) public isBlacklisted;
    
    // DEX Router and Pair
    address public dexRouter;
    address public dexPair;
    
    // Events
    event TaxUpdated(uint256 buyTax, uint256 sellTax);
    event MarketingWalletUpdated(address newWallet);
    event LiquidityWalletUpdated(address newWallet);
    event TradingEnabled();
    event TradingDisabled();
    event BlacklistUpdated(address account, bool isBlacklisted);
    event ExcludedFromTax(address account, bool excluded);
    event MaxTransactionUpdated(uint256 newAmount);
    event MaxWalletUpdated(uint256 newAmount);
    
    constructor(
        address initialOwner,
        address _marketingWallet,
        address _liquidityWallet
    ) ERC20("Yuki Coin", "YUKI") Ownable(initialOwner) {
        require(_marketingWallet != address(0), "Marketing wallet cannot be zero");
        require(_liquidityWallet != address(0), "Liquidity wallet cannot be zero");
        
        marketingWallet = _marketingWallet;
        liquidityWallet = _liquidityWallet;
        
        // Set max transaction and wallet (5% of supply each)
        maxTransactionAmount = (INITIAL_SUPPLY * 5) / 100;
        maxWalletAmount = (INITIAL_SUPPLY * 5) / 100;
        
        // Exclude owner and contract from tax and limits
        isExcludedFromTax[initialOwner] = true;
        isExcludedFromTax[address(this)] = true;
        isExcludedFromTax[_marketingWallet] = true;
        isExcludedFromTax[_liquidityWallet] = true;
        
        isExcludedFromMaxTransaction[initialOwner] = true;
        isExcludedFromMaxTransaction[address(this)] = true;
        isExcludedFromMaxTransaction[_marketingWallet] = true;
        isExcludedFromMaxTransaction[_liquidityWallet] = true;
        
        isExcludedFromMaxWallet[initialOwner] = true;
        isExcludedFromMaxWallet[address(this)] = true;
        isExcludedFromMaxWallet[_marketingWallet] = true;
        isExcludedFromMaxWallet[_liquidityWallet] = true;
        
        _mint(initialOwner, INITIAL_SUPPLY);
    }
    
    // ============ TRANSFER OVERRIDES ============
    
    function _update(address from, address to, uint256 value) internal override whenNotPaused {
        require(!isBlacklisted[from] && !isBlacklisted[to], "Address is blacklisted");
        
        // Check if trading is enabled (except for excluded addresses)
        if (!tradingEnabled && !isExcludedFromTax[from] && !isExcludedFromTax[to]) {
            require(from == owner() || to == owner(), "Trading is not enabled");
        }
        
        // Apply limits if enabled
        if (limitsEnabled) {
            if (!isExcludedFromMaxTransaction[from] && !isExcludedFromMaxTransaction[to]) {
                require(value <= maxTransactionAmount, "Transfer exceeds max transaction amount");
            }
            
            if (!isExcludedFromMaxWallet[to] && to != address(0) && to != dexPair) {
                require(balanceOf(to) + value <= maxWalletAmount, "Wallet exceeds max wallet amount");
            }
        }
        
        // Apply tax if applicable
        if (!isExcludedFromTax[from] && !isExcludedFromTax[to]) {
            uint256 taxAmount = _calculateTax(from, to, value);
            if (taxAmount > 0) {
                uint256 transferAmount = value - taxAmount;
                _distributeTax(from, taxAmount);
                super._update(from, to, transferAmount);
                return;
            }
        }
        
        super._update(from, to, value);
    }
    
    // ============ TAX CALCULATION ============
    
    function _calculateTax(address from, address to, uint256 amount) private view returns (uint256) {
        if (dexPair == address(0)) return 0; // No tax if pair not set
        
        // Buy tax (from DEX pair)
        if (from == dexPair) {
            return (amount * buyTax) / TAX_DENOMINATOR;
        }
        // Sell tax (to DEX pair)
        else if (to == dexPair) {
            return (amount * sellTax) / TAX_DENOMINATOR;
        }
        
        return 0; // No tax on regular transfers
    }
    
    function _distributeTax(address from, uint256 taxAmount) private {
        uint256 liquidityAmount = (taxAmount * liquidityTaxPercent) / 100;
        uint256 marketingAmount = (taxAmount * marketingTaxPercent) / 100;
        uint256 burnAmount = (taxAmount * burnTaxPercent) / 100;
        
        // Transfer tax from sender to contract first
        super._update(from, address(this), taxAmount);
        
        // Send to liquidity wallet
        if (liquidityAmount > 0 && liquidityWallet != address(0)) {
            super._update(address(this), liquidityWallet, liquidityAmount);
        }
        
        // Send to marketing wallet
        if (marketingAmount > 0 && marketingWallet != address(0)) {
            super._update(address(this), marketingWallet, marketingAmount);
        }
        
        // Burn tokens
        if (burnAmount > 0) {
            _burn(address(this), burnAmount);
        }
    }
    
    // ============ OWNER FUNCTIONS ============
    
    function setTaxes(uint256 _buyTax, uint256 _sellTax) external onlyOwner {
        require(_buyTax <= 20 && _sellTax <= 20, "Tax cannot exceed 20%");
        buyTax = _buyTax;
        sellTax = _sellTax;
        emit TaxUpdated(_buyTax, _sellTax);
    }
    
    function setTaxDistribution(
        uint256 _liquidityPercent,
        uint256 _marketingPercent,
        uint256 _burnPercent
    ) external onlyOwner {
        require(_liquidityPercent + _marketingPercent + _burnPercent == 100, "Percents must equal 100");
        liquidityTaxPercent = _liquidityPercent;
        marketingTaxPercent = _marketingPercent;
        burnTaxPercent = _burnPercent;
    }
    
    function setMarketingWallet(address _marketingWallet) external onlyOwner {
        require(_marketingWallet != address(0), "Cannot be zero address");
        marketingWallet = _marketingWallet;
        emit MarketingWalletUpdated(_marketingWallet);
    }
    
    function setLiquidityWallet(address _liquidityWallet) external onlyOwner {
        require(_liquidityWallet != address(0), "Cannot be zero address");
        liquidityWallet = _liquidityWallet;
        emit LiquidityWalletUpdated(_liquidityWallet);
    }
    
    function setDexPair(address _dexPair) external onlyOwner {
        dexPair = _dexPair;
    }
    
    function setDexRouter(address _dexRouter) external onlyOwner {
        dexRouter = _dexRouter;
    }
    
    function setMaxTransactionAmount(uint256 _maxTransactionAmount) external onlyOwner {
        require(_maxTransactionAmount >= totalSupply() / 1000, "Cannot be less than 0.1% of supply");
        maxTransactionAmount = _maxTransactionAmount;
        emit MaxTransactionUpdated(_maxTransactionAmount);
    }
    
    function setMaxWalletAmount(uint256 _maxWalletAmount) external onlyOwner {
        require(_maxWalletAmount >= totalSupply() / 1000, "Cannot be less than 0.1% of supply");
        maxWalletAmount = _maxWalletAmount;
        emit MaxWalletUpdated(_maxWalletAmount);
    }
    
    function setLimitsEnabled(bool _enabled) external onlyOwner {
        limitsEnabled = _enabled;
    }
    
    function enableTrading() external onlyOwner {
        tradingEnabled = true;
        emit TradingEnabled();
    }
    
    function disableTrading() external onlyOwner {
        tradingEnabled = false;
        emit TradingDisabled();
    }
    
    function excludeFromTax(address account, bool excluded) external onlyOwner {
        isExcludedFromTax[account] = excluded;
        emit ExcludedFromTax(account, excluded);
    }
    
    function excludeFromMaxTransaction(address account, bool excluded) external onlyOwner {
        isExcludedFromMaxTransaction[account] = excluded;
    }
    
    function excludeFromMaxWallet(address account, bool excluded) external onlyOwner {
        isExcludedFromMaxWallet[account] = excluded;
    }
    
    function setBlacklist(address account, bool blacklisted) external onlyOwner {
        isBlacklisted[account] = blacklisted;
        emit BlacklistUpdated(account, blacklisted);
    }
    
    function batchSetBlacklist(address[] calldata accounts, bool blacklisted) external onlyOwner {
        for (uint256 i = 0; i < accounts.length; i++) {
            isBlacklisted[accounts[i]] = blacklisted;
            emit BlacklistUpdated(accounts[i], blacklisted);
        }
    }
    
    function pause() external onlyOwner {
        _pause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
    }
    
    function mint(address to, uint256 amount) public onlyOwner {
        require(totalSupply() + amount <= maxSupply, "Would exceed max supply");
        _mint(to, amount);
    }
    
    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
    
    function burnFrom(address account, uint256 amount) public onlyOwner {
        _burn(account, amount);
    }
    
    function setMaxSupply(uint256 _maxSupply) external onlyOwner {
        require(_maxSupply >= totalSupply(), "Cannot be less than current supply");
        maxSupply = _maxSupply;
    }
    
    // ============ VIEW FUNCTIONS ============
    
    function getTaxInfo() external view returns (
        uint256 _buyTax,
        uint256 _sellTax,
        uint256 _liquidityPercent,
        uint256 _marketingPercent,
        uint256 _burnPercent
    ) {
        return (buyTax, sellTax, liquidityTaxPercent, marketingTaxPercent, burnTaxPercent);
    }
    
    function getLimitsInfo() external view returns (
        uint256 _maxTransaction,
        uint256 _maxWallet,
        bool _limitsEnabled
    ) {
        return (maxTransactionAmount, maxWalletAmount, limitsEnabled);
    }
}

