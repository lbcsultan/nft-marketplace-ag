import { usePublicClient, useAccount } from 'wagmi'
import { nftContractAddress } from '@/lib/constants'
import nftAbi from '@/lib/nftAbi.json'
import { useQuery } from '@tanstack/react-query'
import { parseAbiItem } from 'viem'

export function useUserNFTs() {
    const { address } = useAccount()
    const publicClient = usePublicClient()

    return useQuery({
        queryKey: ['user-nfts', address],
        queryFn: async () => {
            if (!publicClient || !address) return []

            // 1. Fetch Transfer events to the user
            const logs = await publicClient.getLogs({
                address: nftContractAddress as `0x${string}`,
                event: parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)'),
                args: {
                    to: address
                },
                fromBlock: BigInt(0),
                toBlock: 'latest'
            })

            // Get unique tokenIds
            const uniqueTokenIds = Array.from(new Set(logs.map(log => log.args.tokenId!)))

            // 2. Verify current ownership
            const results = await publicClient.multicall({
                contracts: uniqueTokenIds.map(tokenId => ({
                    address: nftContractAddress as `0x${string}`,
                    abi: nftAbi as any,
                    functionName: 'ownerOf',
                    args: [tokenId]
                }))
            })

            const ownedTokenIds: bigint[] = []

            results.forEach((result, index) => {
                if (result.status === 'success') {
                    const owner = result.result as string
                    if (owner.toLowerCase() === address.toLowerCase()) {
                        ownedTokenIds.push(uniqueTokenIds[index])
                    }
                }
            })

            return ownedTokenIds
        },
        enabled: !!publicClient && !!address
    })
}
