// This file will be dynamically imported only when using a mock FHEVM Hardhat node
// It should not be included in the production bundle

import { JsonRpcProvider } from "ethers";
import { FhevmInstance } from "../../fhevmTypes";

// 这些常量需要与 @fhevm/hardhat-plugin 内部使用的一致
// 源自 contracts/node_modules/@fhevm/hardhat-plugin/src/internal/constants.ts
const LOCAL_DECRYPTION_ADDRESS =
  "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64" as const;
const LOCAL_INPUT_VERIFICATION_ADDRESS =
  "0x812b06e1CDCE800494b79fFE4f925A504a9A9810" as const;

export async function fhevmMockCreateInstance(parameters: {
  rpcUrl: string;
  chainId: number;
  metadata: {
    ACLAddress: `0x${string}`;
    InputVerifierAddress: `0x${string}`;
    KMSVerifierAddress: `0x${string}`;
    gatewayChainId?: number;
    chainId?: number;
    // 未来 hardhat 节点如果返回更多字段，这里也能兼容
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
  };
}): Promise<FhevmInstance> {
  // Dynamic import of @fhevm/mock-utils to avoid including it in production bundle
  const { MockFhevmInstance } = await import("@fhevm/mock-utils");
  
  const readonlyEthersProvider = new JsonRpcProvider(parameters.rpcUrl);
  const relayerProvider = new JsonRpcProvider(parameters.rpcUrl);
  
  // 在 mock 模式下，优先使用 Hardhat FHEVM 节点返回的 gatewayChainId，
  // 回退到 metadata.chainId，再回退到本地链的 chainId。
  const gatewayChainId =
    parameters.metadata.gatewayChainId ??
    parameters.metadata.chainId ??
    parameters.chainId;

  // 为了与 Hardhat 插件内部保持完全一致，verifyingContractAddressXXX
  // 必须指向网关链上的 Decryption.sol / InputVerification.sol 合约地址，
  // 而不是 KMSVerifier / InputVerifier 合约本身的地址。
  const verifyingContractAddressDecryption =
    (parameters.metadata.gatewayDecryptionAddress as `0x${string}` | undefined) ??
    (LOCAL_DECRYPTION_ADDRESS as `0x${string}`);

  const verifyingContractAddressInputVerification =
    (parameters.metadata.gatewayInputVerificationAddress as
      | `0x${string}`
      | undefined) ??
    (LOCAL_INPUT_VERIFICATION_ADDRESS as `0x${string}`);

  const config = {
    verifyingContractAddressDecryption,
    verifyingContractAddressInputVerification,
    kmsContractAddress: parameters.metadata.KMSVerifierAddress as `0x${string}`,
    inputVerifierContractAddress:
      parameters.metadata.InputVerifierAddress as `0x${string}`,
    aclContractAddress: parameters.metadata.ACLAddress as `0x${string}`,
    chainId: parameters.chainId,
    gatewayChainId,
  };
  
  const properties = {
    inputVerifierProperties: {},
    kmsVerifierProperties: {},
  };
  
  return MockFhevmInstance.create(
    relayerProvider,
    readonlyEthersProvider,
    config,
    properties
  );
}

