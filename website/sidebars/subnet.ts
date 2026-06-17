import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  subnetSidebar: [
    {
      type: 'category',
      label: 'XDC Subnet',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        {type: 'doc', id: 'overview', label: 'Design and Architecture'},
        {
          type: 'category',
          label: 'Components',
          link: {type: 'doc', id: 'components'},
          collapsed: false,
          items: [
            {type: 'doc', id: 'components/subnet_chain', label: 'Subnet Chain'},
            {type: 'doc', id: 'components/checkpoint_contract', label: 'Checkpoint Smart Contract'},
            {type: 'doc', id: 'components/relayer', label: 'Relayer'},
            {type: 'doc', id: 'components/api_library', label: 'API Library'},
            {type: 'doc', id: 'components/xdc_zero', label: 'XDCZero'},
            {type: 'doc', id: 'components/subswap', label: 'Subswap'},
          ],
        },
        {
          type: 'category',
          label: 'Deployment and Usage',
          collapsed: false,
          items: [
            {
              type: 'category',
              label: 'Deployment Guide',
              collapsed: false,
              items: [
                {type: 'doc', id: 'install_guide/launch_subnet', label: 'Launch a Subnet'},
                {type: 'doc', id: 'install_guide/multi_machines_deployment', label: 'Multi-Machines Deployment'},
                {type: 'doc', id: 'install_guide/exposing_services_frontend', label: 'Exposing Subnet Frontend'},
                {type: 'doc', id: 'install_guide/config_explanation', label: 'Configs Explanation'},
                {type: 'doc', id: 'install_guide/common_issues', label: 'Common Issues and Troubleshooting'},
                {type: 'doc', id: 'install_guide/faq', label: 'FAQ'},
                {type: 'doc', id: 'resources/changelog', label: 'Subnet Deployment Generator Changelog'},
              ],
            },
            {
              type: 'category',
              label: 'Using the Subnet',
              collapsed: false,
              items: [
                {type: 'doc', id: 'using_subnet/using_subnet', label: 'Usage Guide'},
                {type: 'doc', id: 'using_subnet/faucet', label: 'Faucet'},
                {type: 'doc', id: 'using_subnet/explorer', label: 'Block Explorer'},
              ],
            },
            {type: 'doc', id: 'upgrading_subnet', label: 'Upgrading the Subnet'},
          ],
        },
        {
          type: 'category',
          label: 'Resources',
          link: {type: 'doc', id: 'resources/repos'},
          collapsed: false,
          items: [
            {type: 'doc', id: 'resources/repos', label: 'GitHub Repositories'},
            {type: 'doc', id: 'contact', label: 'Contact'},
          ],
        },
      ],
    },
  ],
};

export default sidebars;
