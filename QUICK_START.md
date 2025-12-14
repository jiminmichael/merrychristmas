# Quick Start Guide 🚀

## 1. Create .env File

**Option A: Use the script**
```bash
./create-env.sh
```

**Option B: Copy manually**
```bash
cp .env.example .env
```

## 2. Edit .env File

Open `.env` and add your values:

```env
PRIVATE_KEY=your_private_key_from_metamask
TOKEN_ADDRESS=  # Leave empty for now, fill after deployment
NETWORK=testnet
PORT=3000
```

## 3. Deploy Token (if not deployed)

```bash
npm run deploy:bsc-testnet
```

**Copy the contract address** from output and add to `.env`:
```env
TOKEN_ADDRESS=0xYourContractAddressHere
```

## 4. Start Backend

```bash
npm run server
```

## 5. Open Dashboard

Open `frontend/index.html` in your browser.

## ✅ All Done!

The dashboard will now show:
- ✅ Token information
- ✅ Account balances  
- ✅ All dynamic data

## Troubleshooting

**Dashboard shows "Backend offline"?**
- Make sure backend is running: `npm run server`
- Check `.env` file is configured correctly

**Dashboard shows "Error loading"?**
- Check browser console (F12) for errors
- Verify `TOKEN_ADDRESS` is set in `.env`
- Verify `PRIVATE_KEY` is set in `.env`

