import { createNft, fetchDigitalAsset, mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata"
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults"
import { airdropIfRequired, getExplorerLink, getKeypairFromFile } from "@solana-developers/helpers"
import { clusterApiUrl, Connection, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { generateSigner, keypairIdentity, percentAmount, publicKey } from "@metaplex-foundation/umi"
import { base58 } from "@metaplex-foundation/umi/serializers"

const COLLECTION_ADDRESS = process.env.COLLECTION_ADDRESS || ""

const connection = new Connection(clusterApiUrl("devnet"))

const user = await getKeypairFromFile()

await airdropIfRequired(
	connection,
	user.publicKey,
	1 * LAMPORTS_PER_SOL,
	0.5 * LAMPORTS_PER_SOL
)

console.log(`Loaded User:${user.publicKey.toBase58()}`)




const umi = createUmi(connection.rpcEndpoint);
umi.use(mplTokenMetadata());

const umiUser = umi.eddsa.createKeypairFromSecretKey(user.secretKey)
umi.use(keypairIdentity(umiUser))


console.log("Set up Umi user Instance")


const collectionAddress = publicKey(COLLECTION_ADDRESS)

console.log("Creating NFT...!")


const mint = generateSigner(umi)


const transaction = createNft(umi, {
	mint,
	name: "My NFT",
	symbol: "MN",
	uri: "https://gist.githubusercontent.com/subhadeep-sengupta/ee545baa9a4322d34563f4d6c5ef0af3/raw/18fc1a332f02be1cb08c2d9ea4eb2e10e0cd03c2/demoNFT.json",
	sellerFeeBasisPoints: percentAmount(0),
	collection: {
		key: collectionAddress,
		verified: false
	}
})

const result = await transaction.sendAndConfirm(umi, { send: { commitment: 'finalized' } })

await new Promise(res => setTimeout(res, 2000))

const sig = base58.deserialize(result.signature)

console.log("NFT created, transaction signature:", sig, result.result.value)

let createdNft;
for (let i = 0; i < 5; i++) {
	try {
		createdNft = await fetchDigitalAsset(umi, mint.publicKey);
		break;
	} catch (e) {
		await new Promise(res => setTimeout(res, 2000)); // wait 2 seconds
	}
}
if (!createdNft) {
	throw new Error("Timed out waiting for NFT mint to appear on chain");
}

console.log(`Created NFT 🖼️, Address is ${getExplorerLink("address", createdNft.mint.publicKey, "devnet")}`)
