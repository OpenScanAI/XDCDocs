import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  whitepaperSidebar: [
    {
      type: 'category',
      label: 'Whitepaper',
      link: {type: 'doc', id: 'technical'},
      collapsed: false,
      items: [
        {type: 'doc', id: 'technical', label: 'Technical White Paper'},
        {type: 'doc', id: 'mica', label: 'MICA White Paper'},
      ],
    },
  ],
};

export default sidebars;
