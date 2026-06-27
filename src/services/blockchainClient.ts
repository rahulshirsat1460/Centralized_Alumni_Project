import { ethers } from "ethers";

export interface ChainSnapshot {
  currentBlock: number;
  latestEventBlock: number | null;
}

export interface BlockchainClient {
  getTaskSnapshot(input: {
    chainId: number;
    contractAddress: string;
    expectedEvent: string;
    eventSignature: string;
    checkWindowBlocks: number;
  }): Promise<ChainSnapshot>;
}

export class MockBlockchainClient implements BlockchainClient {
  async getTaskSnapshot(input: {
    chainId: number;
    contractAddress: string;
    expectedEvent: string;
    eventSignature: string;
    checkWindowBlocks: number;
  }): Promise<ChainSnapshot> {
    const seed =
      input.chainId +
      input.contractAddress
        .toLowerCase()
        .split("")
        .reduce((sum, character) => sum + character.charCodeAt(0), 0) +
      input.expectedEvent.length * 13 +
      input.eventSignature.length * 7;

    const currentBlock = 1_000_000 + (seed % 500);
    const blockGap = seed % Math.max(input.checkWindowBlocks + 60, 180);
    const latestEventBlock = currentBlock - blockGap;

    return {
      currentBlock,
      latestEventBlock
    };
  }
}

export class EthersBlockchainClient implements BlockchainClient {
  private readonly provider: ethers.JsonRpcProvider;

  constructor(rpcUrl: string) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
  }

  async getTaskSnapshot(input: {
    chainId: number;
    contractAddress: string;
    expectedEvent: string;
    eventSignature: string;
    checkWindowBlocks: number;
  }): Promise<ChainSnapshot> {
    const currentBlock = await this.provider.getBlockNumber();
    const fromBlock = Math.max(currentBlock - input.checkWindowBlocks, 0);
    const logs = await this.provider.getLogs({
      address: input.contractAddress,
      fromBlock,
      toBlock: currentBlock,
      topics: [ethers.id(input.eventSignature)]
    });

    return {
      currentBlock,
      latestEventBlock: logs.length > 0 ? Number(logs[logs.length - 1].blockNumber) : null
    };
  }
}

export const createBlockchainClient = (rpcUrl: string): BlockchainClient => {
  if (rpcUrl) {
    return new EthersBlockchainClient(rpcUrl);
  }

  return new MockBlockchainClient();
};
