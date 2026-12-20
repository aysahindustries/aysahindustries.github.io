// The same code serves two Pi apps:
//   aysahindustries.github.io  -> Mainnet app (real Pi)
//   aysah-testnet.github.io    -> Testnet app (built with VITE_PI_NETWORK=testnet)
// Pi may also show either one through a *.pinet.com address, so the build setting decides.
export const NETWORK =
  import.meta.env.VITE_PI_NETWORK === 'testnet' ||
  (typeof location !== 'undefined' && /testnet/i.test(location.hostname))
    ? 'testnet'
    : 'mainnet'
export const IS_TESTNET = NETWORK === 'testnet'
