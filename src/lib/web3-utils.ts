export function formatAddress(address: string | undefined): string {
    if (!address) return ''
    return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function resolveIpfs(url: string | undefined): string {
    if (!url) return ''
    if (url.startsWith('ipfs://')) {
        return url.replace('ipfs://', 'https://ipfs.io/ipfs/')
    }
    return url
}

export function formatEther(wei: bigint | undefined): string {
    if (wei === undefined) return '0'
    // Simple formatting, for more precision use viem's formatEther
    const ether = Number(wei) / 1e18
    return ether.toFixed(4)
}
