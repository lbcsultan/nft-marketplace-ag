'use client'

import { useUserNFTs } from '@/hooks/useUserNFTs'
import { NFTCard } from '@/components/ui/NFTCard'
import { useAccount, useReadContract } from 'wagmi'
import { tokenContractAddress } from '@/lib/constants'
import tokenAbi from '@/lib/tokenAbi.json'
import { formatUnits } from 'viem'

export default function ProfilePage() {
    const { address, isConnected } = useAccount()
    const { data: nfts, isLoading: isNftsLoading } = useUserNFTs()

    const { data: tokenBalanceVal } = useReadContract({
        address: tokenContractAddress as `0x${string}`,
        abi: tokenAbi,
        functionName: 'balanceOf',
        args: address ? [address] : undefined,
        query: {
            enabled: !!address,
        }
    })

    const { data: decimals } = useReadContract({
        address: tokenContractAddress as `0x${string}`,
        abi: tokenAbi,
        functionName: 'decimals',
    })

    const { data: symbol } = useReadContract({
        address: tokenContractAddress as `0x${string}`,
        abi: tokenAbi,
        functionName: 'symbol',
    })

    if (!isConnected) {
        return (
            <div className="container mx-auto py-20 text-center">
                <h1 className="text-2xl font-bold mb-4">Please connect your wallet</h1>
                <p className="text-gray-500">Connect your wallet to view your NFTs and profile.</p>
            </div>
        )
    }

    return (
        <div className="container mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">My Profile</h1>
                <div className="text-gray-600 dark:text-gray-400">
                    <p>Address: {address}</p>
                    <p>Token Balance: {tokenBalanceVal !== undefined && decimals !== undefined ? `${formatUnits(tokenBalanceVal as bigint, Number(decimals))} ${symbol as string || ''}` : 'Loading...'}</p>
                </div>
            </div>

            <h2 className="text-2xl font-bold mb-6">My NFTs</h2>

            {isNftsLoading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : nfts && nfts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {nfts.map((tokenId) => (
                        <NFTCard
                            key={tokenId.toString()}
                            tokenId={tokenId}
                            seller={address}
                            isListed={false}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 text-gray-500 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    You don't own any NFTs yet.
                </div>
            )}
        </div>
    )
}
