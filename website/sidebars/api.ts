import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  apiSidebar: [
    {
      type: 'category',
      label: 'API Reference',
      link: {type: 'doc', id: 'index'},
      collapsed: false,
      items: [
        {type: 'doc', id: 'json-rpc', label: 'JSON-RPC'},
        {type: 'doc', id: 'websocket', label: 'WebSocket'},
        {type: 'doc', id: 'error-codes', label: 'Error Codes'},
      ],
    },
  ],
};

export default sidebars;
