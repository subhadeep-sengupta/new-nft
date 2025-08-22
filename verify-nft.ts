import { createNft, fetchDigitalAsset, findMetadataPda, mplTokenMetadata, verifyCollectionV1 } from "@metaplex-foundation/mpl-token-metadata"
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults"
import { airdropIfRequired, getExplorerLink, getKeypairFromFile } from "@solana-developers/helpers"
import { clusterApiUrl, Connection, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { generateSigner, keypairIdentity, percentAmount, publicKey } from "@metaplex-foundation/umi"
import { base58 } from "@metaplex-foundation/umi/serializers"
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

const collectionAddress = publicKey("DDNTSPYhsjqN3Grtg7JR4ijK2rUBVH2mdTceffryvtsx")

const nftAddress = publicKey("HWCcJeHqVgSWWTz8RoYieUjrSjGbTfEEdA2zAbV5YiZr")


const transaction = await verifyCollectionV1(umi, {
	metadata: findMetadataPda(umi, { mint: nftAddress }),
	collectionMint: collectionAddress,
	authority: umi.identity
})

await transaction.sendAndConfirm(umi, { send: { commitment: "finalized" } });

await new Promise(res => setTimeout(res, 2000))

console.log(`NFT ${nftAddress} is verified of collection ${collectionAddress}, 
See at Solana Expolrer ${getExplorerLink("address", nftAddress, "devnet")} ✅ !`)


