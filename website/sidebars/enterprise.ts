import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  enterpriseSidebar: [
    {
      type: 'category',
      label: 'Enterprise',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        'trade-finance',
        'rwa-tokenization',
        'iso-20022',
        'private-subnets',
        'compliance',
        'integration-patterns',
      ],
    },
  ],
};

export default sidebars;
