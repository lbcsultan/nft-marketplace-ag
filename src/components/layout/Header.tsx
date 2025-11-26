'use client'

import Link from 'next/link'
import { useAccount, useConnect, useDisconnect, useBalance } from 'wagmi'
import { formatAddress, formatEther } from '@/lib/web3-utils'

export function Header() {
    const { address, isConnected } = useAccount()
    const { connect, connectors } = useConnect()
    const { disconnect } = useDisconnect()
    const { data: balance } = useBalance({ address })

    const handleConnect = () => {
        const connector = connectors[0] // Injected connector
        if (connector) {
            connect({ connector })
        }
    }

    return (
        <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-6">
                <Link href="/" className="text-xl font-bold">
                    NFT Market
                </Link>
                <nav className="flex gap-4">
                    <Link href="/" className="hover:text-blue-500">
                        Marketplace
                    </Link>
                    <Link href="/profile" className="hover:text-blue-500">
                        My NFTs
                    </Link>
                </nav>
            </div>

            <div>
                {isConnected ? (
                    <div className="flex items-center gap-4">
                        <div className="text-sm">
                            <span className="font-medium">{balance ? formatEther(balance.value) : '0'}</span> ETH
                        </div>
                        <div className="px-4 py-2 bg-gray-100 rounded-full text-sm font-mono">
                            {formatAddress(address)}
                        </div>
                        <button
                            onClick={() => disconnect()}
                            className="px-4 py-2 text-sm text-red-500 hover:text-red-600"
                        >
                            Disconnect
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleConnect}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Connect Wallet
                    </button>
                )}
            </div>
        </header>
    )
}
