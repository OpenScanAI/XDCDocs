import React from 'react';
import { useThemeConfig } from '@docusaurus/theme-common';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Github, Twitter, MessageCircle, Send, Heart } from 'lucide-react';
import styles from './styles.module.css';

interface FooterLinkItem {
  label: string;
  to?: string;
  href?: string;
}

interface FooterLinkColumn {
  title: string;
  items: FooterLinkItem[];
}

const socialLinks = [
  { icon: Github, href: 'https://github.com/XinFinOrg', label: 'GitHub' },
  { icon: Twitter, href: 'https://twitter.com/XinFin_Official', label: 'Twitter / X' },
  { icon: MessageCircle, href: 'https://discord.gg/xdc', label: 'Discord' },
  { icon: Send, href: 'https://t.me/xinfintalk', label: 'Telegram' },
];

export default function Footer() {
  const { footer } = useThemeConfig();
  const footerLinks = (footer?.links as FooterLinkColumn[]) ?? [];
  const logoSrc = useBaseUrl('img/logo-dark.svg');
  const logoSrcDark = useBaseUrl('img/logo.svg');

  const renderLink = (item: FooterLinkItem) => {
    const content = (
      <>
        <span className={styles.linkText}>{item.label}</span>
        <span className={styles.linkUnderline} aria-hidden="true" />
      </>
    );
    return item.href ? (
      <a
        key={item.label}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.link}
      >
        {content}
      </a>
    ) : (
      <Link key={item.label} to={item.to ?? '#'} className={styles.link}>{content}</Link>
    );
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.gradientLine} aria-hidden="true" />
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Brand column */}
          <div className={styles.brandColumn}>
            <Link to="/" className={styles.logo}>
              <img
                src={logoSrc}
                alt="XDC Network"
                className="dark:hidden"
                width="120"
                height="32"
              />
              <img
                src={logoSrcDark}
                alt="XDC Network"
                className="hidden dark:block"
                width="120"
                height="32"
              />
            </Link>
            <p className={styles.tagline}>
              Built for global finance. Enterprise-grade hybrid blockchain powering trade, tokenization, and decentralized infrastructure.
            </p>
            <div className={styles.socials}>
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={styles.socialLink}
                >
                  <Icon className={styles.socialIcon} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {footerLinks.map((column) => (
            <div key={column.title} className={styles.linkColumn}>
              <h3 className={styles.columnTitle}>{column.title}</h3>
              <div className={styles.linkList}>{column.items.map(renderLink)}</div>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className={styles.bottom}>
          <div className={styles.builtWith}>
            Built with <Heart className={styles.heart} /> by the XDC community
          </div>
          <div className={styles.copyright}>
            Copyright © {new Date().getFullYear()} XDC Network. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
