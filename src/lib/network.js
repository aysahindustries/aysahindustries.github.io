// The same code serves two Pi apps:
//   https://aysahindustries.github.io   -> Mainnet app (real Pi)
//   https://aysah-testnet.github.io     -> Testnet app (test Pi, orders are not real)
export const NETWORK =
  typeof location !== 'undefined' && (/testnet/i.test(location.hostname) || /\/testnet(\/|$)/.test(location.pathname))
    ? 'testnet'
    : 'mainnet'
export const IS_TESTNET = NETWORK === 'testnet'
