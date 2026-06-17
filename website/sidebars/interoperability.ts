import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  interoperabilitySidebar: [
    {
      type: 'category',
      label: 'Interoperability',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        {type: 'doc', id: 'xdc-zero', label: 'XDC Zero'},
        {type: 'doc', id: 'cross-chain-bridges', label: 'Cross-Chain Bridges'},
        {type: 'doc', id: 'layer2-scaling', label: 'Layer 2 Scaling'},
      ],
    },
  ],
};

export default sidebars;
