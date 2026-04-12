import { mnemonicToWalletKey } from "@ton/crypto";
import { WalletContractV5R1 , Address , TonClient } from "@ton/ton";
import "dotenv/config";


async function main() {
  const client = new TonClient({
    endpoint: process.env.ENDPOINT_TESTNET!,
    apiKey: process.env.API_TESTNET!,
  });

  const mnemonic = process.env.MNEMONIC!.split(" ");

  const keyPair = await mnemonicToWalletKey(mnemonic);

  const wallet = WalletContractV5R1.create({
    workchain: 0,
    publicKey: keyPair.publicKey
  });
  console.log("Public Key là: ", keyPair);

  const address = client.open(wallet);
  console.log("Address là: ", wallet.address.toString({ bounceable: false, testOnly: true }));

  const balance = client.getBalance(wallet.address);

}

main().catch(console.error);