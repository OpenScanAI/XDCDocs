import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  securitySidebar: [
    {
      type: 'category',
      label: 'Security',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        {type: 'doc', id: 'overview', label: 'Overview'},
        {type: 'doc', id: 'mev-protection', label: 'MEV Protection'},
        {type: 'doc', id: 'vulnerabilities', label: 'Vulnerability Catalog'},
        {type: 'doc', id: 'audit-prep', label: 'Audit Preparation'},
        {type: 'doc', id: 'key-management', label: 'Key Management'},
        {type: 'doc', id: 'multisig', label: 'Multisig Wallets'},
        {type: 'doc', id: 'validator-security', label: 'Validator Security'},
        {type: 'doc', id: 'security-practices', label: 'Security Practices'},
      ],
    },
  ],
};

export default sidebars;
