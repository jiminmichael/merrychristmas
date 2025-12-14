const express = require('express');
const cors = require('cors');
const liquidityService = require('./services/liquidityService');
const tokenService = require('./services/tokenService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Yuki Coin Token Liquidity API' });
});

// Get liquidity info
app.get('/api/liquidity/info', async (req, res) => {
  try {
    const info = await liquidityService.getLiquidityInfo();
    res.json({ success: true, data: info });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add liquidity
app.post('/api/liquidity/add', async (req, res) => {
  try {
    const { tokenAmount, bnbAmount, slippageTolerance = 0.5 } = req.body;
    
    if (!tokenAmount || !bnbAmount) {
      return res.status(400).json({ 
        success: false, 
        error: 'tokenAmount and bnbAmount are required' 
      });
    }

    const result = await liquidityService.addLiquidity(
      tokenAmount,
      bnbAmount,
      slippageTolerance
    );

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Remove liquidity
app.post('/api/liquidity/remove', async (req, res) => {
  try {
    const { lpTokenAmount, slippageTolerance = 0.5 } = req.body;
    
    if (!lpTokenAmount) {
      return res.status(400).json({ 
        success: false, 
        error: 'lpTokenAmount is required' 
      });
    }

    const result = await liquidityService.removeLiquidity(
      lpTokenAmount,
      slippageTolerance
    );

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get LP token balance
app.get('/api/liquidity/balance/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const balance = await liquidityService.getLPBalance(address);
    res.json({ success: true, data: { balance } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get token price
app.get('/api/price', async (req, res) => {
  try {
    const price = await liquidityService.getTokenPrice();
    res.json({ success: true, data: { price } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// Token Information Endpoints
// ============================================

// Get complete token information
app.get('/api/token/info', async (req, res) => {
  try {
    const info = await tokenService.getTokenInfo();
    res.json({ success: true, data: info });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get token balance for an address
app.get('/api/token/balance/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const balance = await tokenService.getBalance(address);
    res.json({ success: true, data: { address, balance } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// Token Distribution Endpoints
// ============================================

// Transfer tokens to a single address
app.post('/api/token/transfer', async (req, res) => {
  try {
    const { to, amount } = req.body;
    
    if (!to || !amount) {
      return res.status(400).json({ 
        success: false, 
        error: 'to address and amount are required' 
      });
    }

    const result = await tokenService.transfer(to, amount);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Batch transfer tokens to multiple addresses
app.post('/api/token/batch-transfer', async (req, res) => {
  try {
    const { transfers } = req.body;
    
    if (!transfers || !Array.isArray(transfers) || transfers.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'transfers array is required with at least one transfer' 
      });
    }

    // Validate each transfer
    for (const transfer of transfers) {
      if (!transfer.address || !transfer.amount) {
        return res.status(400).json({ 
          success: false, 
          error: 'Each transfer must have address and amount' 
        });
      }
    }

    const result = await tokenService.batchTransfer(transfers);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Liquidity API ready for Yuki Coin Token`);
  console.log(`🎯 Token distribution endpoints ready`);
});

