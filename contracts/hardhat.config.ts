import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";
dotenv.config({ path: "../.env.local" });

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    morphHoodi: {
      url: "https://rpc-hoodi.morph.network",
      chainId: 2910,
      accounts: process.env.AGENT_PRIVATE_KEY
        ? [process.env.AGENT_PRIVATE_KEY]
        : [],
    },
  },
};

export default config;
