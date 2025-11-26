'use client'

import { useState } from 'react'
import { useNFTMetadata } from '@/hooks/useNFTMetadata'
import { formatEther } from '@/lib/web3-utils'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import marketplaceAbi from '@/lib/marketplaceAbi.json'
import nftAbi from '@/lib/nftAbi.json'
import { marketplaceContractAddress, nftContractAddress } from '@/lib/constants'
import { parseEther } from 'viem'

interface NFTCardProps {
    tokenId: bigint
    price?: bigint
    seller?: string
    isListed?: boolean
}

export function NFTCard({ tokenId, price, seller, isListed }: NFTCardProps) {
    const { data: metadata, isLoading } = useNFTMetadata(tokenId)
    const { address } = useAccount()
    const { writeContract, data: hash, isPending } = useWriteContract()
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
        hash,
    })

    const isOwner = seller?.toLowerCase() === address?.toLowerCase()
    // If not listed, check if the current user is the owner (for profile view)
    // In profile view, we might not pass 'seller', but we know it's the user's NFT if it's in the list.
    // However, the component props imply 'seller' is passed.
    // For Profile page, we'll pass seller={address}.

    const [isListing, setIsListing] = useState(false)
    const [listPrice, setListPrice] = useState('')

    const handleBuy = () => {
        if (!price) return
        writeContract({
            address: marketplaceContractAddress as `0x${string}`,
            abi: marketplaceAbi,
            functionName: 'buyNFT',
            args: [tokenId],
            value: price,
        })
    }

    const handleCancel = () => {
        writeContract({
            address: marketplaceContractAddress as `0x${string}`,
            abi: marketplaceAbi,
            functionName: 'cancelListing',
            args: [tokenId],
        })
    }

    const handleApprove = () => {
        writeContract({
            address: nftContractAddress as `0x${string}`,
            abi: nftAbi,
            functionName: 'approve',
            args: [marketplaceContractAddress, tokenId],
        })
    }

    const handleListAction = () => {
        if (!listPrice) return
        writeContract({
            address: marketplaceContractAddress as `0x${string}`,
            abi: marketplaceAbi,
            functionName: 'listNFT',
            args: [tokenId, parseEther(listPrice)],
        })
    }

    if (isLoading) {
        return <div className="border rounded-lg p-4 h-80 animate-pulse bg-gray-100 dark:bg-gray-800"></div>
    }

    return (
        <div className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-900 dark:border-gray-700">
            <div className="aspect-square relative bg-gray-100 dark:bg-gray-800">
                {metadata?.image ? (
                    <img
                        src={metadata.image}
                        alt={metadata.name || `NFT #${tokenId}`}
                        className="object-cover w-full h-full"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        No Image
                    </div>
                )}
            </div>
            <div className="p-4">
                <h3 className="font-bold text-lg mb-1">{metadata?.name || `NFT #${tokenId}`}</h3>
                <p className="text-sm text-gray-500 mb-4">ID: {tokenId.toString()}</p>

                {isListed && price && (
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-sm text-gray-500">Price</span>
                        <span className="font-bold text-lg">{formatEther(price)} ETH</span>
                    </div>
                )}

                <div className="space-y-2">
                    {isListed && !isOwner && (
                        <button
                            onClick={handleBuy}
                            disabled={isPending || isConfirming}
                            className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                            {isPending || isConfirming ? 'Processing...' : 'Buy Now'}
                        </button>
                    )}

                    {isListed && isOwner && (
                        <button
                            onClick={handleCancel}
                            disabled={isPending || isConfirming}
                            className="w-full py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 disabled:opacity-50 transition-colors"
                        >
                            {isPending || isConfirming ? 'Processing...' : 'Cancel Listing'}
                        </button>
                    )}

                    {!isListed && isOwner && (
                        <div className="space-y-2">
                            {!isListing ? (
                                <button
                                    onClick={() => setIsListing(true)}
                                    className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    List for Sale
                                </button>
                            ) : (
                                <div className="space-y-2">
                                    <input
                                        type="number"
                                        placeholder="Price in ETH"
                                        value={listPrice}
                                        onChange={(e) => setListPrice(e.target.value)}
                                        className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-600"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleApprove}
                                            disabled={isPending || isConfirming}
                                            className="flex-1 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-50 text-sm"
                                        >
                                            Approve
                                        </button>
                                        <button
                                            onClick={handleListAction}
                                            disabled={isPending || isConfirming || !listPrice}
                                            className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
                                        >
                                            List
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => setIsListing(false)}
                                        className="w-full py-1 text-xs text-gray-500 hover:text-gray-700"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {isSuccess && (
                        <div className="text-center text-green-600 text-sm mt-2">Transaction Successful!</div>
                    )}
                </div>
            </div>
        </div>
    )
}
