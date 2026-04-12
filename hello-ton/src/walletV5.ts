import { mnemonicToPrivateKey } from "@ton/crypto";
import { WalletContractV5R1 } from "@ton/ton";
import "dotenv/config";

const mnemonic = process.env.MNEMONIC!.split(" ");

const main = async () => {
  const keyPair = await mnemonicToPrivateKey(mnemonic);

  const testnetV5 = WalletContractV5R1.create({
    walletId: {
      networkGlobalId: -239,
    },
    publicKey: keyPair.publicKey,
    workchain: 0,
  });

  console.log("Address mainnet: ", testnetV5.address);

  const mainnetV5 = WalletContractV5R1.create({
    walletId: {
      networkGlobalId: -3,
    },
    publicKey: keyPair.publicKey,
    workchain: 0,
  });

  console.log("Testnet Address: ", mainnetV5.address);
};

void main();