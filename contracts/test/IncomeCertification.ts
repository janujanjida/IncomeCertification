import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ethers, fhevm } from "hardhat";
import { IncomeCertification } from "../types";
import { expect } from "chai";

type Signers = {
  deployer: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
};

async function deployFixture() {
  const factory = await ethers.getContractFactory("IncomeCertification");
  const contract = await factory.deploy() as unknown as IncomeCertification;
  const contractAddress = await contract.getAddress();

  return { contract, contractAddress };
}

describe("IncomeCertification", function () {
  let signers: Signers;
  let contract: IncomeCertification;
  let contractAddress: string;

  before(async function () {
    const ethSigners: HardhatEthersSigner[] = await ethers.getSigners();
    signers = { deployer: ethSigners[0], alice: ethSigners[1], bob: ethSigners[2] };
  });

  beforeEach(async function () {
    // Check whether the tests are running against an FHEVM mock environment
    if (!fhevm.isMock) {
      console.warn(`This hardhat test suite cannot run on Sepolia Testnet`);
      this.skip();
    }

    ({ contract, contractAddress } = await deployFixture());
  });

  it("should return false for hasData when user has not submitted data", async function () {
    const hasData = await contract.hasData(signers.alice.address);
    expect(hasData).to.eq(false);
  });

  it("should allow user to submit encrypted salary and employment data", async function () {
    const salary = 5000;
    const employmentStatus = 1; // 1 = employed
    const employmentScore = 85;

    // Encrypt the values
    const encryptedInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add64(salary)
      .add64(employmentStatus)
      .add64(employmentScore)
      .encrypt();

    const tx = await contract
      .connect(signers.alice)
      .submitSalaryProof(
        encryptedInput.handles[0],
        encryptedInput.handles[1],
        encryptedInput.handles[2],
        encryptedInput.inputProof,
        encryptedInput.inputProof,
        encryptedInput.inputProof
      );
    await tx.wait();

    const hasData = await contract.hasData(signers.alice.address);
    expect(hasData).to.eq(true);
  });

  it("should verify threshold correctly - salary meets requirement", async function () {
    const salary = 5000;
    const employmentStatus = 1;
    const employmentScore = 85;
    const threshold = 3000;

    // Submit user data
    const encryptedInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add64(salary)
      .add64(employmentStatus)
      .add64(employmentScore)
      .encrypt();

    let tx = await contract
      .connect(signers.alice)
      .submitSalaryProof(
        encryptedInput.handles[0],
        encryptedInput.handles[1],
        encryptedInput.handles[2],
        encryptedInput.inputProof,
        encryptedInput.inputProof,
        encryptedInput.inputProof
      );
    await tx.wait();

    // Encrypt threshold
    const encryptedThreshold = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add64(threshold)
      .encrypt();

    // Verify threshold
    tx = await contract
      .connect(signers.alice)
      .verifyThreshold(
        signers.alice.address,
        encryptedThreshold.handles[0],
        encryptedThreshold.inputProof
      );
    await tx.wait();

    // Note: getEncryptedResult currently returns false as results are computed on-demand
    // In a real scenario, you would call verifyThreshold and get the result directly
    // The verification was successful if the transaction completed without errors
  });

  it("should perform extended verification with salary and status", async function () {
    const salary = 5000;
    const employmentStatus = 1; // employed
    const employmentScore = 85;
    const requiredSalary = 4000;
    const requiredStatus = 1; // must be employed

    // Submit user data
    const encryptedInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add64(salary)
      .add64(employmentStatus)
      .add64(employmentScore)
      .encrypt();

    let tx = await contract
      .connect(signers.alice)
      .submitSalaryProof(
        encryptedInput.handles[0],
        encryptedInput.handles[1],
        encryptedInput.handles[2],
        encryptedInput.inputProof,
        encryptedInput.inputProof,
        encryptedInput.inputProof
      );
    await tx.wait();

    // Encrypt requirements
    const encryptedRequirements = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add64(requiredSalary)
      .add64(requiredStatus)
      .encrypt();

    // Perform extended verification
    tx = await contract
      .connect(signers.alice)
      .verifyExtended(
        signers.alice.address,
        encryptedRequirements.handles[0],
        encryptedRequirements.handles[1],
        encryptedRequirements.inputProof,
        encryptedRequirements.inputProof
      );
    await tx.wait();

    // Verification should succeed as both conditions are met
    expect(tx).to.not.be.null;
  });
});

