import { TonClient, WalletContractV5R1, internal, toNano, Address, beginCell, SendMode } from "@ton/ton";
import { mnemonicToPrivateKey } from "@ton/crypto";
import "dotenv/config";

async function main() {
  const mnemonic = process.env.MNEMONIC!.split(' ');
  const keyPair = await mnemonicToPrivateKey(mnemonic);
  const client = new TonClient({
    endpoint: process.env.ENDPOINT_MAINNET!,
    apiKey: process.env.API_MAINNET!,
  });

  const JETTON_MASTER = Address.parse("EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs");

  const wallet = WalletContractV5R1.create({
    workchain: 0,
    publicKey: keyPair.publicKey,
    walletId: {
      networkGlobalId: -3,
    },
  });

  const walletContract = client.open(wallet);

  const jettonWalletAddress = await client.runMethod(
    JETTON_MASTER,
    'get_wallet_address',
    [
      {
        type: 'slice',
        cell: beginCell().storeAddress(wallet.address).endCell(),
      },
    ]
  );

  const jettonAddress = jettonWalletAddress.stack.readAddress();
  console.log("Jetton Wallet: ", jettonAddress.toString());

  const DEST = Address.parse("UQBm5WKV8I-W4-DJPEQLr_LZBCxvMdxB22ZCOQBzNz8H9_Sg");

  const amount = BigInt(10_000_000);

  const body = beginCell()
    .storeUint(0xf8a7ea5, 32)
    .storeUint(0, 64)
    .storeCoins(amount)
    .storeAddress(DEST)
    .storeAddress(wallet.address)
    .storeBit(0)
    .storeCoins(toNano('0.02'))
    .storeBit(0)
    .endCell();

  const seqno = await walletContract.getSeqno();

  await walletContract.sendTransfer({
    secretKey: keyPair.secretKey,
    seqno,
    sendMode: SendMode.PAY_GAS_SEPARATELY,
    messages: [
      internal({
        to: jettonAddress,
        value: toNano('0.05'),
        body: body,
      }),
    ],
  });

  console.log('Send USDT!');
}

main();