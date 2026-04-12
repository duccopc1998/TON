import { mnemonicToPrivateKey } from '@ton/crypto';
import { WalletContractV5R1, TonClient, internal, toNano, SendMode } from "@ton/ton";
import "dotenv/config";

async function main() {
  const mnemonic = process.env.MNEMONIC!.split(" ");
  const keyPair = await mnemonicToPrivateKey(mnemonic);
  const client = new TonClient({
    endpoint: process.env.ENDPOINT_MAINNET!,
    apiKey: process.env.API_MAINNET!,
  });

  const wallet = WalletContractV5R1.create({
    workchain: 0,
    publicKey: keyPair.publicKey,
    walletId: {
      networkGlobalId: -3,
    },
  });
  console.log("Address (-3): ", wallet.address.toString());

  const walletContract = client.open(wallet);
  const seqno = await walletContract.getSeqno();
  console.log("Seqno: ", seqno);

  const transfer = await walletContract.sendTransfer({
    seqno,
    secretKey: keyPair.secretKey,
    sendMode: SendMode.PAY_GAS_SEPARATELY,
    messages: [
      internal({
        value: '0.6',
        to: 'UQBm5WKV8I-W4-DJPEQLr_LZBCxvMdxB22ZCOQBzNz8H9_Sg',
        bounce: false,
      })
    ]
  })


  console.log("Deploy checking...");

  await new Promise((r) => setTimeout(r, 5000));
  const newSeqno = await walletContract.getSeqno();
  console.log("New Seqno: ", newSeqno);

  if (newSeqno > 0) {
    console.log("Ok");
  } else {
    console.log("Failf deploy");
  }
}

main();