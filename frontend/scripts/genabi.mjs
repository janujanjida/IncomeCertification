import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const CONTRACT_NAME = "IncomeCertification";

// <root>/contracts
const rel = "../contracts";

// <root>/frontend/abi
const outdir = path.resolve("./abi");

if (!fs.existsSync(outdir)) {
  fs.mkdirSync(outdir);
}

const dir = path.resolve(rel);
const dirname = path.basename(dir);

const line =
  "\n===================================================================\n";

if (!fs.existsSync(dir)) {
  console.error(
    `${line}Unable to locate ${rel}. Expecting <root>/contracts${line}`
  );
  process.exit(1);
}

if (!fs.existsSync(outdir)) {
  console.error(`${line}Unable to locate ${outdir}.${line}`);
  process.exit(1);
}

const deploymentsDir = path.join(dir, "deployments");

function readDeployment(chainName, chainId, contractName, optional) {
  const chainDeploymentDir = path.join(deploymentsDir, chainName);
  const contractFile = path.join(chainDeploymentDir, `${contractName}.json`);

  if (!fs.existsSync(chainDeploymentDir)) {
    if (optional) {
      console.log(`Skipping ${chainName} (${chainId}): deployment not found`);
      return undefined;
    }
    console.error(
      `${line}Unable to locate '${chainDeploymentDir}' directory.\n\n1. Goto '${dirname}' directory\n2. Run 'npx hardhat deploy --network ${chainName}'.${line}`
    );
    process.exit(1);
  }

  if (!fs.existsSync(contractFile)) {
    if (optional) {
      console.log(`Skipping ${chainName} (${chainId}): contract deployment file not found`);
      return undefined;
    }
    console.error(
      `${line}Unable to locate '${contractFile}' file.\n\n1. Goto '${dirname}' directory\n2. Run 'npx hardhat deploy --network ${chainName}'.${line}`
    );
    process.exit(1);
  }

  try {
    const jsonString = fs.readFileSync(contractFile, "utf-8");
    const obj = JSON.parse(jsonString);
    obj.chainId = chainId;
    console.log(`Found deployment on ${chainName} (${chainId}): ${obj.address}`);
    return obj;
  } catch (error) {
    if (optional) {
      console.log(`Skipping ${chainName} (${chainId}): error reading deployment file - ${error.message}`);
      return undefined;
    }
    throw error;
  }
}

// Try to read deployments - skip if not found
const deployLocalhost = readDeployment("localhost", 31337, CONTRACT_NAME, true /* optional */);
const deploySepolia = readDeployment("sepolia", 11155111, CONTRACT_NAME, true /* optional */);

// Determine which deployment to use for ABI (prefer localhost, fallback to sepolia)
let abiSource = deployLocalhost || deploySepolia;
if (!abiSource) {
  console.error(
    `${line}No deployment found. Please deploy the contract first:\n1. Goto '${dirname}' directory\n2. Run 'npx hardhat deploy --network localhost' or 'npx hardhat deploy --network sepolia'${line}`
  );
  process.exit(1);
}

// Verify ABI consistency if both deployments exist
if (deployLocalhost && deploySepolia) {
  if (
    JSON.stringify(deployLocalhost.abi) !== JSON.stringify(deploySepolia.abi)
  ) {
    console.warn(
      `${line}Warning: Deployments on localhost and Sepolia have different ABIs. Using ABI from ${deployLocalhost ? 'localhost' : 'sepolia'}.${line}`
    );
  }
}


const tsCode = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}ABI = ${JSON.stringify({ abi: abiSource.abi }, null, 2)} as const;
\n`;

// Build addresses object dynamically
const addressesEntries = [];
if (deploySepolia) {
  addressesEntries.push(`  "11155111": { address: "${deploySepolia.address}", chainId: 11155111, chainName: "sepolia" }`);
}
if (deployLocalhost) {
  addressesEntries.push(`  "31337": { address: "${deployLocalhost.address}", chainId: 31337, chainName: "hardhat" }`);
}

// If no deployments found, add placeholder entries
if (addressesEntries.length === 0) {
  addressesEntries.push(`  "11155111": { address: "0x0000000000000000000000000000000000000000", chainId: 11155111, chainName: "sepolia" }`);
  addressesEntries.push(`  "31337": { address: "0x0000000000000000000000000000000000000000", chainId: 31337, chainName: "hardhat" }`);
}

const tsAddresses = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}Addresses = { 
${addressesEntries.join(',\n')}
};
`;

console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}ABI.ts`)}`);
console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}Addresses.ts`)}`);
console.log(tsAddresses);

fs.writeFileSync(path.join(outdir, `${CONTRACT_NAME}ABI.ts`), tsCode, "utf-8");
fs.writeFileSync(
  path.join(outdir, `${CONTRACT_NAME}Addresses.ts`),
  tsAddresses,
  "utf-8"
);

