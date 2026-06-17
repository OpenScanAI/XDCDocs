import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  announceSidebar: [
    {
      type: 'category',
      label: 'Announcements',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        {
          type: 'category',
          label: 'Upcoming',
          collapsed: false,
          items: [
            {type: 'doc', id: 'upcoming/solidity-0-8-28-apothem', label: 'Solidity 0.8.28 support on XDC Apothem'},
          ],
        },
        {
          type: 'category',
          label: 'Passed',
          collapsed: false,
          items: [
            {type: 'doc', id: 'passed/eip-1559-apothem', label: 'XDC Network to Introduce EIP-1559 Support on Apothem'},
            {type: 'doc', id: 'passed/xdc-2-0-mainnet', label: 'XDC 2.0 Mainnet Release'},
            {type: 'doc', id: 'passed/solidity-0-8-23-mainnet', label: 'Solidity 0.8.23 Integration on XDC Mainnet'},
          ],
        },
      ],
    },
  ],
};

export default sidebars;
