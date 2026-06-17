import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  smartcontractSidebar: [
    {
      type: 'category',
      label: 'Smart Contract Developments',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        {type: 'doc', id: 'setup', label: 'Environment Setup'},
        {type: 'doc', id: 'writing', label: 'Writing Contracts'},
        {type: 'doc', id: 'testing', label: 'Testing'},
        {type: 'doc', id: 'debugging', label: 'Debugging'},
        {
          type: 'category',
          label: 'Deployment',
          link: {type: 'doc', id: 'deploy'},
          collapsed: false,
          items: [
            {type: 'doc', id: 'deploy', label: 'Overview'},
            {type: 'doc', id: 'remix', label: 'Remix'},
            {type: 'doc', id: 'hardhat', label: 'Hardhat'},
            {type: 'doc', id: 'foundry', label: 'Foundry'},
            {type: 'doc', id: 'deployment/ci-cd', label: 'CI/CD Pipelines'},
          ],
        },
        {type: 'doc', id: 'verify', label: 'Verification'},
        {type: 'doc', id: 'monitoring', label: 'Monitoring'},
        {type: 'doc', id: 'upgradeability', label: 'Upgradeability'},
        {type: 'doc', id: 'gas-optimization', label: 'Gas Optimization'},
        {type: 'doc', id: 'account-abstraction', label: 'Account Abstraction'},
        {
          type: 'category',
          label: 'Token Standards',
          link: {type: 'doc', id: 'tokens/index'},
          collapsed: false,
          items: [
            {type: 'doc', id: 'tokens/xrc20', label: 'XRC20'},
            {type: 'doc', id: 'tokens/xrc721', label: 'XRC721'},
            {type: 'doc', id: 'tokens/xrc1155', label: 'XRC1155'},
            {type: 'doc', id: 'tokens/xrc404', label: 'XRC404'},
            {type: 'doc', id: 'nft', label: 'NFT Tutorial'},
            {type: 'doc', id: 'token-gating', label: 'Token Gating'},
            {type: 'doc', id: 'sbt', label: 'Soulbound Tokens'},
          ],
        },
        {
          type: 'category',
          label: 'DeFi',
          collapsed: false,
          items: [
            {type: 'doc', id: 'defi/dex', label: 'DEX Integration'},
            {type: 'doc', id: 'defi/lending', label: 'Lending Protocols'},
            {type: 'doc', id: 'defi/yield-farming', label: 'Yield Farming'},
            {type: 'doc', id: 'defi/flash-loans', label: 'Flash Loans'},
            {type: 'doc', id: 'defi/security', label: 'Security'},
          ],
        },
        {
          type: 'category',
          label: 'Flash Loans',
          collapsed: false,
          items: [
            {type: 'doc', id: 'flash-loans/aave-integration', label: 'Aave Integration'},
            {type: 'doc', id: 'flash-loans/arbitrage-bots', label: 'Arbitrage Bots'},
            {type: 'doc', id: 'flash-loans/liquidation', label: 'Liquidation Strategies'},
            {type: 'doc', id: 'flash-loans/collateral-swaps', label: 'Collateral Swaps'},
            {type: 'doc', id: 'flash-loans/security', label: 'Security'},
          ],
        },
        {
          type: 'category',
          label: 'Oracles',
          collapsed: false,
          items: [
            {type: 'doc', id: 'oracle/price-feeds', label: 'Price Feeds'},
            {type: 'doc', id: 'oracle/vrf', label: 'VRF'},
            {type: 'doc', id: 'oracle/automation', label: 'Automation'},
            {type: 'doc', id: 'oracle/cross-chain', label: 'Cross-Chain'},
            {type: 'doc', id: 'oracle/custom-oracles', label: 'Custom Oracles'},
            {type: 'doc', id: 'oracle/best-practices', label: 'Best Practices'},
          ],
        },
        {
          type: 'category',
          label: 'dApp Integration',
          collapsed: false,
          items: [
            {type: 'doc', id: 'dapp-integration/mobile/index', label: 'Mobile Wallets'},
            {type: 'doc', id: 'dapp-integration/frontend/index', label: 'Frontend Frameworks'},
            {type: 'doc', id: 'dapp-integration/wallet-adapters/index', label: 'Wallet Adapters'},
          ],
        },
        {
          type: 'category',
          label: 'Flattening Smart Contracts',
          link: {type: 'doc', id: 'flattening-smart-contracts'},
          collapsed: false,
          items: [
            {type: 'doc', id: 'flattening-smart-contracts', label: 'Overview'},
            {type: 'doc', id: 'flattening-smart-contracts/with-remix', label: 'With Remix'},
            {type: 'doc', id: 'flattening-smart-contracts/with-truffle', label: 'With Truffle'},
            {type: 'doc', id: 'flattening-smart-contracts/with-hardhat', label: 'With Hardhat'},
          ],
        },
        {
          type: 'category',
          label: 'XDC Stats',
          link: {type: 'doc', id: 'xdcstats'},
          collapsed: false,
          items: [
            {type: 'doc', id: 'xdcstats', label: 'XDC Stats Overview'},
            {type: 'doc', id: 'data-analytics', label: 'Data and analytics'},
          ],
        },
      ],
    },
  ],
};

export default sidebars;
