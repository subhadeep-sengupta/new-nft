import {
	createNft,
	fetchDigitalAsset,
	mplTokenMetadata,
} from "@metaplex-foundation/mpl-token-metadata";

import {
	airdropIfRequired,
	getExplorerLink,
	getKeypairFromFile,
} from "@solana-developers/helpers";

import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";

import { Connection, LAMPORTS_PER_SOL, clusterApiUrl } from "@solana/web3.js";
import {
	generateSigner,
	keypairIdentity,
	percentAmount,
} from "@metaplex-foundation/umi";

const connection = new Connection(clusterApiUrl("devnet"));

const user = await getKeypairFromFile();


await airdropIfRequired(
	connection,
	user.publicKey,
	1 * LAMPORTS_PER_SOL,
	0.5 * LAMPORTS_PER_SOL
);

console.log("Loaded user", user.publicKey.toBase58());

const umi = createUmi(connection.rpcEndpoint);
umi.use(mplTokenMetadata());


const umiUser = umi.eddsa.createKeypairFromSecretKey(user.secretKey);
umi.use(keypairIdentity(umiUser));

console.log(umiUser.publicKey)


console.log("Set up Umi instance for user");


const collectionMint = generateSigner(umi)

console.log(collectionMint)

const transaction = await createNft(umi, {
	mint: collectionMint,
	name: "My Collection",
	symbol: "MC",
	uri: "https://gist.githubusercontent.com/subhadeep-sengupta/276f23b356b9d7c9de19a9ce673e7a05/raw/1e61f6e2ba02b5fac836e764b5e6ef10d21079ef/metadata.json",
	sellerFeeBasisPoints: percentAmount(0),
	isCollection: true,
});

await transaction.sendAndConfirm(umi, { send: { commitment: "finalized" } })

await new Promise(res => setTimeout(res, 2000))

const createdCollectionNft = await fetchDigitalAsset(umi, collectionMint.publicKey);

console.log(
	`Created Collection 📦! Address is ${getExplorerLink(
		"address",
		createdCollectionNft.mint.publicKey,
		"devnet"
	)}`
)
