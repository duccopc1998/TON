import { WalletContractV5R1, TonClient } from '@ton/ton';
import { mnemonicToPrivateKey } from "@ton/crypto";
import "dotenv/config";

const mnemonic = process.env.MNEMONIC!.split(" ");
const client = new TonClient({
  endpoint: process.env.ENDPOINT_MAINNET!,
  apiKey: process.env.API_MAINNET!,
});

const main = async () => {
  const keyPair = await mnemonicToPrivateKey(mnemonic);

  const walletV5 = WalletContractV5R1.create({
    walletId: {
      networkGlobalId: -3,
    },
    publicKey: keyPair.publicKey,
    workchain: 0,
  });

  console.log("Address: ", walletV5.address);

  const balance = await client.getBalance(walletV5.address);
  const num = Number(balance) / 10 ** 9;
  console.log("Balance: ", num + " TON");
}

void main();