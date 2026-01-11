const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DocChain", function () {
  let docChain;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const DocChain = await ethers.getContractFactory("DocChain");
    docChain = await DocChain.deploy();
    await docChain.waitForDeployment();
  });

  describe("Document Management", function () {
    it("Should add a document", async function () {
      const hash = "0x1234567890abcdef";
      const name = "Test Certificate";
      const ipfsHash = "QmTest123";

      await expect(docChain.addDocument(hash, name, ipfsHash))
        .to.emit(docChain, "DocumentAdded")
        .withArgs(1, hash, name, ipfsHash, await time.latest(), owner.address);

      expect(await docChain.documentCount()).to.equal(1);
    });

    it("Should verify a document", async function () {
      const hash = "0x1234567890abcdef";
      const name = "Test Certificate";
      const ipfsHash = "QmTest123";

      await docChain.addDocument(hash, name, ipfsHash);
      
      const [exists, document] = await docChain.verifyDocument(hash);
      expect(exists).to.be.true;
      expect(document.documentHash).to.equal(hash);
      expect(document.documentName).to.equal(name);
    });

    it("Should prevent duplicate documents", async function () {
      const hash = "0x1234567890abcdef";
      const name = "Test Certificate";
      const ipfsHash = "QmTest123";

      await docChain.addDocument(hash, name, ipfsHash);
      
      await expect(docChain.addDocument(hash, name, ipfsHash))
        .to.be.revertedWith("Document already exists");
    });

    it("Should only allow owner to add documents", async function () {
      const hash = "0x1234567890abcdef";
      const name = "Test Certificate";
      const ipfsHash = "QmTest123";

      await expect(docChain.connect(addr1).addDocument(hash, name, ipfsHash))
        .to.be.revertedWithCustomError(docChain, "OwnableUnauthorizedAccount");
    });
  });
});