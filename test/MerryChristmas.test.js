const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("YukiCoin Token", function () {
  let yukiCoin;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const YukiCoin = await ethers.getContractFactory("YukiCoin");
    yukiCoin = await YukiCoin.deploy(owner.address);
    await yukiCoin.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await yukiCoin.owner()).to.equal(owner.address);
    });

    it("Should assign the total supply of tokens to the owner", async function () {
      const ownerBalance = await yukiCoin.balanceOf(owner.address);
      const totalSupply = await yukiCoin.totalSupply();
      expect(ownerBalance).to.equal(totalSupply);
    });

    it("Should have correct name and symbol", async function () {
      expect(await yukiCoin.name()).to.equal("Yuki Coin");
      expect(await yukiCoin.symbol()).to.equal("YUKI");
    });

    it("Should have 1 billion tokens as initial supply", async function () {
      const totalSupply = await yukiCoin.totalSupply();
      expect(totalSupply).to.equal(ethers.parseEther("1000000000")); // 1 billion
    });
  });

  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      await yukiCoin.transfer(addr1.address, ethers.parseEther("100"));
      const addr1Balance = await yukiCoin.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseEther("100"));
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await yukiCoin.balanceOf(owner.address);
      await expect(
        yukiCoin.connect(addr1).transfer(owner.address, ethers.parseEther("1"))
      ).to.be.reverted;

      expect(await yukiCoin.balanceOf(owner.address)).to.equal(initialOwnerBalance);
    });
  });

  describe("Minting", function () {
    it("Should allow owner to mint tokens", async function () {
      await yukiCoin.mint(addr1.address, ethers.parseEther("1000"));
      const addr1Balance = await yukiCoin.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseEther("1000"));
    });

    it("Should fail if non-owner tries to mint", async function () {
      await expect(
        yukiCoin.connect(addr1).mint(addr2.address, ethers.parseEther("1000"))
      ).to.be.revertedWithCustomError(yukiCoin, "OwnableUnauthorizedAccount");
    });
  });

  describe("Burning", function () {
    it("Should allow users to burn their own tokens", async function () {
      await yukiCoin.transfer(addr1.address, ethers.parseEther("100"));
      await yukiCoin.connect(addr1).burn(ethers.parseEther("50"));
      const addr1Balance = await yukiCoin.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseEther("50"));
    });

    it("Should fail if user tries to burn more than they have", async function () {
      await yukiCoin.transfer(addr1.address, ethers.parseEther("100"));
      await expect(
        yukiCoin.connect(addr1).burn(ethers.parseEther("200"))
      ).to.be.reverted;
    });
  });
});

