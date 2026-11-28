import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  logging: {
    // The dashboard polls every second — keep that out of the terminal.
    incomingRequests: { ignore: [/\/fetch-inspector/] },
  },
}

export default nextConfig
