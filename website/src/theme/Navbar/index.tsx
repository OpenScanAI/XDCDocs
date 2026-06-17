import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useThemeConfig, useColorMode } from '@docusaurus/theme-common';
import { usePluginData } from '@docusaurus/useGlobalData';
import { useAllDocsData } from '@docusaurus/plugin-content-docs/client';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Menu, X, Bot, Search, Moon, Sun, Command, Clock, ArrowRight } from 'lucide-react';
import * as lunr from 'lunr';
import { useScrollProgress } from '@site/src/hooks/useCountUp';
import { AIChatbot } from '@site/src/components/AIChatbot';
import styles from './styles.module.css';

const RECENT_SEARCHES_KEY = 'xdc-docs-recent-searches';
const MAX_RECENTS = 5;

function getRecentSearches(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveRecentSearch(query: string) {
  try {
    const q = query.trim();
    if (!q) return;
    const existing = getRecentSearches().filter(r => r !== q);
    const updated = [q, ...existing].slice(0, MAX_RECENTS);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

/** Bold-highlight matched query terms in a string */
function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const terms = query.trim().split(/\s+/).filter(Boolean);
  const pattern = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        pattern.test(part) ? (
          <mark key={i} className={styles.searchHighlight}>{part}</mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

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
  const [aiOpen, setAiOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchDoc[]>([]);
  const [selected, setSelected] = useState(0);
  const [docs, setDocs] = useState<SearchDoc[]>([]);
  const [index, setIndex] = useState<lunr.Index | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDevFallback, setIsDevFallback] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [navHidden, setNavHidden] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [secondaryHidden, setSecondaryHidden] = useState(false);
  const [secondaryVisible, setSecondaryVisible] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastScrollY = useRef(0);
  const scrollProgress = useScrollProgress();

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
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastScrollY.current;
        if (y < 80) {
          setNavHidden(false);
          setNavVisible(true);
          setSecondaryHidden(false);
          setSecondaryVisible(true);
        } else if (delta > 8) {
          setNavHidden(true);
          setNavVisible(false);
          setSecondaryHidden(true);
          setSecondaryVisible(false);
        } else if (delta < -8) {
          setNavHidden(false);
          setNavVisible(true);
          setSecondaryHidden(false);
          setSecondaryVisible(true);
        }
        lastScrollY.current = y;
        raf = 0;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setRecentSearches(getRecentSearches());
    } else {
      setQuery('');
      setResults([]);
      setSelected(0);
    }
  }, [searchOpen]);

  const handleResultClick = useCallback((url: string, title: string) => {
    saveRecentSearch(title || url);
    setRecentSearches(getRecentSearches());
    setSearchOpen(false);
  }, []);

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

  const navLinks = [
    { to: '/learn', label: 'Learn' },
    { to: '/xdcchain', label: 'XDC Chain' },
    { to: '/subnet', label: 'XDC Subnet' },
    { to: '/enterprise', label: 'Enterprise' },
    { to: '/interoperability/', label: 'Interoperability' },
    { to: '/api', label: 'API Reference' },
    { to: '/smartcontract', label: 'Smart Contract Developments' },
    { to: '/security', label: 'Security' },
  ];

  return (
    <>
      <AIChatbot open={aiOpen} onClose={() => setAiOpen(false)} />

      <div className={styles.scrollProgress} aria-hidden="true">
        <div className={styles.scrollProgressBar} style={{ transform: `scaleX(${scrollProgress})` }} />
      </div>

      <nav className={`${styles.topNavbar} navbar ${navHidden ? styles.topNavbarHidden : ''} ${navVisible ? styles.topNavbarVisible : ''}`} aria-label="Main">
        <div className={styles.topNavbarInner}>
          <Link to="/" className={styles.logo}>
            <img
              src={useBaseUrl(colorMode === 'dark' ? navbar.logo?.srcDark : navbar.logo?.src)}
              alt={navbar.logo?.alt || 'XDC Network'}
              className={styles.logoImg}
            />
          </Link>

          <div className={styles.topRight}>
            <button
              className={styles.aiButton}
              onClick={() => setAiOpen(true)}
              aria-label="AI Chatbot"
            >
              <Bot className={styles.iconSize} />
            </button>

            <div className={styles.searchBox} onClick={() => setSearchOpen(true)}>
              <Search className={styles.searchIcon} />
              <span>Search</span>
              <kbd className={styles.searchShortcut}>
                <Command className={styles.kbdIcon} />K
              </kbd>
            </div>

            <button
              className={styles.themeToggle}
              onClick={() => {
                const html = document.documentElement;
                html.classList.add('theme-transition');
                setTimeout(() => html.classList.remove('theme-transition'), 300);
                setColorMode(colorMode === 'dark' ? 'light' : 'dark');
              }}
              aria-label="Toggle dark mode"
            >
              {colorMode === 'dark' ? (
                <Sun className={styles.iconSize} />
              ) : (
                <Moon className={styles.iconSize} />
              )}
            </button>

            <button
              className={styles.mobileMenuButton}
              onClick={() => setMobileMenuOpen(o => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className={styles.iconSize} /> : <Menu className={styles.iconSize} />}
            </button>
          </div>
        </div>
      </nav>

      <nav
        className={`${styles.secondaryNavbar} ${secondaryHidden ? styles.secondaryNavbarHidden : ''} ${secondaryVisible ? styles.secondaryNavbarVisible : ''}`}
        aria-label="Sections"
      >
        <div className={styles.secondaryNavbarInner}>
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={styles.navLink}
              activeClassName={styles.navLinkActive}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className={styles.mobileMenu}>
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={styles.mobileNavLink}
              activeClassName={styles.mobileNavLinkActive}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}

      {searchOpen && (
        <div className={styles.searchModal} onClick={() => setSearchOpen(false)}>
          <div className={styles.searchModalContent} onClick={e => e.stopPropagation()}>
            <div className={styles.searchInputWrapper}>
              <Search className={styles.searchInputIcon} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search documentation..."
                className={styles.searchInput}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
                aria-label="Search documentation"
              />
              <kbd className={styles.searchEsc}>Esc</kbd>
            </div>
            <div className={styles.searchResults}>
              {loading ? (
                <p className={styles.searchPlaceholder}>Loading search index...</p>
              ) : results.length === 0 && !query.trim() ? (
                // Empty state: show recents if available
                recentSearches.length > 0 ? (
                  <div>
                    <div className={styles.searchGroupTitle} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock style={{ width: 11, height: 11 }} />
                      Recent
                    </div>
                    {recentSearches.map((r, i) => (
                      <button
                        key={i}
                        className={styles.recentItem}
                        onClick={() => setQuery(r)}
                      >
                        <ArrowRight style={{ width: 12, height: 12, opacity: 0.5 }} />
                        {r}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className={styles.searchPlaceholder}>
                    {isDevFallback
                      ? 'Type to search titles (full search available in production build)'
                      : 'Type to search docs...'}
                  </p>
                )
              ) : results.length === 0 && query.trim() ? (
                <div className={styles.searchEmpty}>
                  <Search style={{ width: 28, height: 28, opacity: 0.25, marginBottom: '0.75rem' }} />
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>No results for <strong>&ldquo;{query}&rdquo;</strong></p>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.8rem', opacity: 0.6 }}>Try different keywords or explore the sidebar.</p>
                </div>
              ) : (
                <div className={styles.searchResultsList}>
                  {Array.from(grouped.entries()).map(([section, items]) => (
                    <div key={section} className={styles.searchGroup}>
                      <div className={styles.searchGroupTitle}>{section.replace(/-/g, ' ')}</div>
                      {items.map((r, idx) => {
                        const globalIndex = results.indexOf(r);
                        const snippet = r.content
                          ? r.content.slice(0, 110).replace(/\s+/g, ' ')
                          : '';
                        return (
                          <Link
                            key={idx}
                            to={r.url}
                            className={`${styles.searchResult} ${globalIndex === selected ? styles.searchResultSelected : ''}`}
                            onClick={() => handleResultClick(r.url, r.title)}
                          >
                            <div className={styles.searchResultTitle}>
                              <HighlightMatch text={r.title || r.url} query={query} />
                            </div>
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
