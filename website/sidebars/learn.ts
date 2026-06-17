import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  learnSidebar: [
    {
      type: 'category',
      label: 'Learn',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        'blockchain-basics',
        'xdc-architecture',
        'xdpos-explained',
        'gas-fees',
        'glossary',
      ],
    },
  ],
};

export default sidebars;
