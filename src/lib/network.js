// The same build serves two Pi apps:
//   https://aysahindustries.github.io/          -> Mainnet app (real Pi)
//   https://aysahindustries.github.io/testnet/  -> Testnet app (test Pi, orders are not real)
export const NETWORK = typeof location !== 'undefined' && /\/testnet(\/|$)/.test(location.pathname) ? 'testnet' : 'mainnet'
export const IS_TESTNET = NETWORK === 'testnet'
