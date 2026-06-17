import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useThemeConfig } from '@docusaurus/theme-common';
import { useColorMode } from '@docusaurus/theme-common';
import { usePluginData } from '@docusaurus/useGlobalData';
import { useAllDocsData } from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import * as lunr from 'lunr';
import styles from './styles.module.css';

interface SearchDoc {
  title: string;
  url: string;
  content?: string;
  pageTitle?: string;
}

function cleanTitle(title?: string) {
  if (!title) return '';
  return title.replace(/[\uFFFD\u001A]/g, '').replace(/\s+/g, ' ').trim();
}

function idToTitle(id: string) {
  const last = id.split('/').pop() || id;
  return last
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();
}

function buildDevDocs(allDocs: ReturnType<typeof useAllDocsData>): SearchDoc[] {
  const out: SearchDoc[] = [];
  Object.values(allDocs).forEach(plugin => {
    plugin.versions.forEach(version => {
      version.docs.forEach(doc => {
        if (!doc.unlisted) {
          out.push({
            title: idToTitle(doc.id),
            url: doc.path,
            content: '',
          });
        }
      });
    });
  });
  return out;
}

export default function Navbar() {
  const { navbar } = useThemeConfig();
  const { colorMode, setColorMode } = useColorMode();
  const { siteConfig } = useDocusaurusContext();
  const pluginData = usePluginData('docusaurus-lunr-search') as { fileNames?: { searchDoc?: string; lunrIndex?: string } } | undefined;
  const allDocs = useAllDocsData();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchDoc[]>([]);
  const [selected, setSelected] = useState(0);
  const [docs, setDocs] = useState<SearchDoc[]>([]);
  const [index, setIndex] = useState<lunr.Index | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDevFallback, setIsDevFallback] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const baseUrl = siteConfig?.baseUrl || '/';
  const searchDocFile = pluginData?.fileNames?.searchDoc;
  const lunrIndexFile = pluginData?.fileNames?.lunrIndex;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setIsDevFallback(false);

    async function load() {
      const candidates = [
        { searchDoc: 'search-doc.json', lunrIndex: 'lunr-index.json' },
        ...(searchDocFile && lunrIndexFile
          ? [{ searchDoc: searchDocFile, lunrIndex: lunrIndexFile }]
          : []),
      ];

      let lastErr: Error | undefined;
      for (const names of candidates) {
        try {
          const [searchRes, indexRes] = await Promise.all([
            fetch(`${baseUrl}${names.searchDoc}`.replace(/\/{2,}/g, '/')),
            fetch(`${baseUrl}${names.lunrIndex}`.replace(/\/{2,}/g, '/')),
          ]);
          if (!searchRes.ok || !indexRes.ok) {
            throw new Error(`status ${searchRes.status}/${indexRes.status}`);
          }
          const docData = await searchRes.json();
          const idxData = await indexRes.json();
          const raw = Array.isArray(docData) ? docData : docData?.searchDocs ?? [];
          const normalized = raw
            .filter((doc: SearchDoc) => doc && (doc.url || doc.title || doc.pageTitle))
            .map((doc: SearchDoc) => ({
              ...doc,
              title: cleanTitle(doc.title || doc.pageTitle),
              content: doc.content || '',
            }));
          if (!cancelled) {
            setDocs(normalized);
            try {
              setIndex(lunr.Index.load(idxData));
            } catch (e) {
              console.warn('[XDC Search] lunr.Index.load failed, using substring fallback', e);
              setIndex(null);
            }
            setLoading(false);
          }
          return;
        } catch (e) {
          lastErr = e as Error;
          console.warn(`[XDC Search] failed to load ${names.searchDoc}/${names.lunrIndex}:`, e);
        }
      }

      console.warn('[XDC Search] using dev fallback (title-only search)');
      const devDocs = buildDevDocs(allDocs);
      if (!cancelled) {
        setDocs(devDocs);
        setIndex(null);
        setIsDevFallback(true);
        setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [baseUrl, searchDocFile, lunrIndexFile, allDocs]);

  useEffect(() => {
    const q = query.trim();
    if (!q || !docs.length) {
      setResults([]);
      return;
    }

    let matches: SearchDoc[] = [];

    if (index) {
      try {
        const lunrResults = index.search(q);
        const seen = new Set<string>();
        matches = [];
        for (const res of lunrResults) {
          const doc = docs[Number(res.ref)];
          if (doc && !seen.has(doc.url)) {
            seen.add(doc.url);
            matches.push(doc);
          }
        }
      } catch {
        matches = [];
      }
    }

    if (matches.length === 0) {
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      const scored = docs
        .map(doc => {
          const title = (doc.title || '').toLowerCase();
          const content = (doc.content || '').toLowerCase();
          let score = 0;
          for (const term of terms) {
            if (title === term) score += 100;
            else if (title.startsWith(term)) score += 50;
            else if (title.includes(term)) score += 20;
            else if (content.includes(term)) score += 5;
          }
          return { doc, score };
        })
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 15)
        .map(item => item.doc);
      matches = scored;
    }

    setResults(matches);
    setSelected(0);
  }, [query, docs, index]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(open => !open);
      }
      if (e.shiftKey && e.key === 'K') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults([]);
      setSelected(0);
    }
  }, [searchOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected(i => (i + 1) % Math.max(results.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected(i => (i - 1 + Math.max(results.length, 1)) % Math.max(results.length, 1));
    } else if (e.key === 'Enter' && results[selected]) {
      e.preventDefault();
      window.location.href = results[selected].url;
      setSearchOpen(false);
    }
  };

  const grouped = useMemo(() => {
    const map = new Map<string, SearchDoc[]>();
    results.forEach(r => {
      const section = r.url.split('/')[1] || 'Other';
      if (!map.has(section)) map.set(section, []);
      map.get(section)!.push(r);
    });
    return map;
  }, [results]);

  return (
    <>
      {/* Top Navbar */}
      <nav className={`${styles.topNavbar} navbar`} aria-label="Main">
        <div className={styles.topNavbarInner}>
          {/* Logo */}
          <Link to="/" className={styles.logo}>
            <img
              src={useBaseUrl(colorMode === 'dark' ? navbar.logo?.srcDark : navbar.logo?.src)}
              alt={navbar.logo?.alt || 'XDC Network'}
              className={styles.logoImg}
            />
          </Link>

          {/* Right side: AI Chatbot, Search, Theme Toggle */}
          <div className={styles.topRight}>
            {/* AI Chatbot Button (placeholder) */}
            <button className={styles.aiButton} aria-label="AI Chatbot">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 8V4H8"/>
                <rect width="16" height="12" x="4" y="8" rx="2"/>
                <path d="M2 14h2"/>
                <path d="M20 14h2"/>
                <path d="M15 13v2"/>
                <path d="M9 13v2"/>
              </svg>
            </button>

            {/* Search */}
            <div className={styles.searchBox} onClick={() => setSearchOpen(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <span>Search</span>
            </div>

            {/* Theme Toggle — Direct icon only */}
            <button
              className={styles.themeToggle}
              onClick={() => setColorMode(colorMode === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle dark mode"
            >
              {colorMode === 'dark' ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity="0.2"/>
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor" fillOpacity="0.1"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Secondary Navbar */}
      <nav className={styles.secondaryNavbar}>
        <div className={styles.secondaryNavbarInner}>
          {[
            { to: '/learn', label: 'Learn' },
            { to: '/xdcchain', label: 'XDC Chain' },
            { to: '/subnet', label: 'XDC Subnet' },
            { to: '/enterprise', label: 'Enterprise' },
            { to: '/api', label: 'API Reference' },
            { to: '/smartcontract', label: 'Smart Contract Developments' },
            { to: '/security', label: 'Security' },
          ].map((item, index) => (
            <Link
              key={index}
              to={item.to}
              className={styles.navLink}
              activeClassName={styles.navLinkActive}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Search Modal */}
      {searchOpen && (
        <div className={styles.searchModal} onClick={() => setSearchOpen(false)}>
          <div className={styles.searchModalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.searchInputWrapper}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                ref={inputRef}
                type="text"
                placeholder="Search documentation..."
                className={styles.searchInput}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
              />
              <kbd className={styles.searchEsc}>Esc</kbd>
            </div>
            <div className={styles.searchResults}>
              {loading ? (
                <p className={styles.searchPlaceholder}>Loading search index...</p>
              ) : results.length === 0 ? (
                <p className={styles.searchPlaceholder}>
                  {query.trim() ? 'No results found' : isDevFallback ? 'Type to search titles (full search available in production build)' : 'Type to search...'}
                </p>
              ) : (
                <div className={styles.searchResultsList}>
                  {Array.from(grouped.entries()).map(([section, items]) => (
                    <div key={section} className={styles.searchGroup}>
                      <div className={styles.searchGroupTitle}>{section.replace(/-/g, ' ')}</div>
                      {items.map((r, idx) => {
                        const globalIndex = results.indexOf(r);
                        const snippet = r.content
                          ? r.content.slice(0, 120).replace(/\s+/g, ' ')
                          : '';
                        return (
                          <Link
                            key={idx}
                            to={r.url}
                            className={`${styles.searchResult} ${globalIndex === selected ? styles.searchResultSelected : ''}`}
                            onClick={() => setSearchOpen(false)}
                          >
                            <div className={styles.searchResultTitle}>{r.title || r.url}</div>
                            {snippet && (
                              <div className={styles.searchResultSnippet}>{snippet}...</div>
                            )}
                            <div className={styles.searchResultUrl}>{r.url}</div>
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
