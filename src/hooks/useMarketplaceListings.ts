import { usePublicClient } from 'wagmi'
import { marketplaceContractAddress } from '@/lib/constants'
import marketplaceAbi from '@/lib/marketplaceAbi.json'
import { useQuery } from '@tanstack/react-query'
import { parseAbiItem } from 'viem'

export interface Listing {
    tokenId: bigint
    price: bigint
    seller: string
    isListed: boolean
}

export function useMarketplaceListings() {
    const publicClient = usePublicClient()

    return useQuery({
        queryKey: ['marketplace-listings'],
        queryFn: async () => {
            if (!publicClient) return []

            // 1. Fetch all NFTListed events
            const logs = await publicClient.getLogs({
                address: marketplaceContractAddress as `0x${string}`,
                event: parseAbiItem('event NFTListed(uint256 indexed tokenId, address indexed seller, uint256 price)'),
                fromBlock: BigInt(0), // Fix for ES2017 target
                toBlock: 'latest'
            })

            // Get unique tokenIds from events (latest event for each tokenId)
            const uniqueTokenIds = Array.from(new Set(logs.map(log => log.args.tokenId!)))

            // 2. Check current status of each listing
            const results = await publicClient.multicall({
                contracts: uniqueTokenIds.map(tokenId => ({
                    address: marketplaceContractAddress as `0x${string}`,
                    abi: marketplaceAbi as any,
                    functionName: 'listings',
                    args: [tokenId]
                }))
            })

            const activeListings: Listing[] = []

            results.forEach((result, index) => {
                if (result.status === 'success') {
                    const [price, seller, isListed] = result.result as [bigint, string, boolean]
                    if (isListed) {
                        activeListings.push({
                            tokenId: uniqueTokenIds[index],
                            price,
                            seller,
                            isListed
                        })
                    }
                }
            })

            return activeListings
        },
        enabled: !!publicClient
    })
}
