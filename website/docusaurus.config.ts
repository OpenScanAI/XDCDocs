import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'XDC Network Documentation',
  tagline: 'Build the future of decentralized finance on XDC Chain',
  favicon: 'img/xdc.svg',
  url: 'https://docs.xdc.network',
  baseUrl: '/',
  organizationName: 'XinFinOrg',
  projectName: 'Docs',
  onBrokenLinks: 'warn',
  customFields: {
    ragApiUrl: process.env.RAG_API_URL || 'http://localhost:3001',
  },
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
      onBrokenMarkdownImages: 'ignore',
    },
  },
  themes: ['@docusaurus/theme-mermaid'],
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },
  presets: [
    [
      'classic',
      {
        docs: false,
        blog: false,
        theme: {
          customCss: [
            './src/css/custom.css',
            './src/css/tailwind.css',
            './src/css/animations.css',
          ],
        },
      } satisfies Preset.Options,
    ],
  ],
  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'learn',
        path: 'docs/learn',
        routeBasePath: 'learn',
        sidebarPath: './sidebars/learn.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'xdcchain',
        path: 'docs/xdcchain',
        routeBasePath: 'xdcchain',
        sidebarPath: './sidebars/xdcchain.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'subnet',
        path: 'docs/subnet',
        routeBasePath: 'subnet',
        sidebarPath: './sidebars/subnet.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'enterprise',
        path: 'docs/enterprise',
        routeBasePath: 'enterprise',
        sidebarPath: './sidebars/enterprise.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'interoperability',
        path: 'docs/interoperability',
        routeBasePath: 'interoperability',
        sidebarPath: './sidebars/interoperability.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'api',
        path: 'docs/api',
        routeBasePath: 'api',
        sidebarPath: './sidebars/api.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'smartcontract',
        path: 'docs/smartcontract',
        routeBasePath: 'smartcontract',
        sidebarPath: './sidebars/smartcontract.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'announce',
        path: 'docs/announce',
        routeBasePath: 'announce',
        sidebarPath: './sidebars/announce.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'security',
        path: 'docs/security',
        routeBasePath: 'security',
        sidebarPath: './sidebars/security.ts',
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'whitepaper',
        path: 'docs/whitepaper',
        routeBasePath: 'whitepaper',
        sidebarPath: './sidebars/whitepaper.ts',
      },
    ],
    [
      require.resolve('docusaurus-lunr-search'),
      {
        languages: ['en'],
      },
    ],
  ],
  themeConfig: {
    image: 'img/xdc-social-card.jpg',
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
      disableSwitch: false,
    },
    navbar: {
      title: '',
      logo: {
        alt: 'XDC Network Logo',
        src: 'img/logo-dark.svg',
        srcDark: 'img/logo.svg',
      },
      items: [],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Explore',
          items: [
            {label: 'Official Website', href: 'https://xinfin.org/'},
            {label: 'Get XDC', href: 'https://xinfin.org/get-xdc'},
            {label: 'XDC Wallets', href: 'https://xinfin.org/wallets'},
            {label: 'XDC Subnet', href: 'https://xinfin.org/xdc-subnet'},
          ],
        },
        {
          title: 'Community',
          items: [
            {label: 'Dev Ecosystem Partners', href: 'https://xinfin.org/developers-ecosystem-partners'},
            {label: 'Join Community', href: 'https://xinfin.org/join-community'},
            {label: 'Events', href: 'https://xinfin.org/events'},
            {label: 'Community Bounty', href: 'https://xinfin.org/community-bounty'},
          ],
        },
        {
          title: 'Announcements',
          items: [
            {label: 'Announcements', to: '/announce'},
          ],
        },
        {
          title: 'Whitepaper',
          items: [
            {label: 'Whitepaper', to: '/whitepaper/technical'},
          ],
        },
        {
          title: 'Other Links',
          items: [
            {label: 'Privacy Policy', href: '#'},
            {label: 'Terms of Use', href: '#'},
            {label: 'Contact Us', href: 'https://xinfin.org/join-community'},
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} XDC Network.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
