# PR Breakdown Plan: MkDocs → Docusaurus Migration

**Commit:** `15e7ebf87c3f61469371718c94c42e02f3967fc3`  
**Total files:** ~453 changes (18 deletions, 178 renames, 254 additions, 3 modifications)  
**Target:** 5-10 file changes per PR for easy upstream review  
**Upstream repo:** `OpenScanAI/XDCDocs`

---

## Phase 1: Infrastructure & Cleanup (PRs 1-4)

### PR-1: Remove MkDocs Infrastructure
**Branch:** `pr-1-remove-mkdocs-infra`  
**Files:** 7
- D `.github/workflows/deploy-mkdocs.yml`
- D `mkdocs-nav-update.yml`
- D `mkdocs.yml`
- D `overrides/main.html`
- D `overrides/partials/header.html`
- D `run.sh`
- M `.gitignore`

**Rationale:** Pure cleanup, no risk. Shows intent to remove old system.

---

### PR-2: Update GitHub Workflows (CI/CD)
**Branch:** `pr-2-update-workflows`  
**Files:** 3
- M `.github/workflows/pr-preview.yml`
- A `.github/workflows/deploy-docusaurus.yml`
- A `.github/workflows/rag-index.yml`

**Rationale:** CI changes are critical and should be reviewed separately.

---

### PR-3: Root Documentation & README
**Branch:** `pr-3-readme-root-docs`  
**Files:** 2
- M `README.md`
- A `website/docs/robots.txt`

**Rationale:** Small, focused. README changes are high-visibility.

---

### PR-4: RAG Chatbot Backend (NEW FEATURE)
**Branch:** `pr-4-rag-backend`  
**Files:** 10
- A `rag/.env.example`
- A `rag/package.json`
- A `rag/tsconfig.json`
- A `rag/src/config.ts`
- A `rag/src/index.ts`
- A `rag/src/chunker.ts`
- A `rag/src/embeddings.ts`
- A `rag/src/server.ts`
- A `rag/src/analytics.ts`
- A `rag/package-lock.json`

**Rationale:** Self-contained feature. Backend service, separate from frontend.

---

## Phase 2: Docusaurus Core Configuration (PRs 5-8)

### PR-5: Docusaurus Website Config & Root
**Branch:** `pr-5-docusaurus-config`  
**Files:** 9
- A `website/.gitignore`
- A `website/README.md`
- A `website/docusaurus.config.ts`
- A `website/package.json`
- A `website/tsconfig.json`
- A `website/postcss.config.js`
- A `website/tailwind.config.js`
- A `website/sidebars.ts`
- A `website/package-lock.json`

**Rationale:** Core config files. Must be reviewed carefully for correctness.

---

### PR-6: Sidebar Configurations
**Branch:** `pr-6-sidebar-configs`  
**Files:** 11
- A `website/sidebars/announce.ts`
- A `website/sidebars/api.ts`
- A `website/sidebars/enterprise.ts`
- A `website/sidebars/interoperability.ts`
- A `website/sidebars/learn.ts`
- A `website/sidebars/security.ts`
- A `website/sidebars/smartcontract.ts`
- A `website/sidebars/subnet.ts`
- A `website/sidebars/whitepaper.ts`
- A `website/sidebars/xdcchain.ts`

**Rationale:** Navigation structure. Pure config, but many files.

---

### PR-7: Static Assets (Images, CSS, Logos)
**Branch:** `pr-7-static-assets`  
**Files:** 28 (all `website/static/...`)
- A `website/static/.nojekyll`
- A `website/static/assets/gifs/buy.gif`
- A `website/static/assets/gifs/delist.gif`
- A `website/static/assets/gifs/list.gif`
- A `website/static/assets/gifs/search.gif`
- A `website/static/assets/gifs/upload.gif`
- A `website/static/assets/js/custom.js`
- A `website/static/assets/js/mathjax.js`
- A `website/static/assets/logo.svg`
- A `website/static/assets/style/components/banner.css`
- A `website/static/assets/style/components/content.css`
- A `website/static/assets/style/components/footer-nav.css`
- A `website/static/assets/style/components/footer.css`
- A `website/static/assets/style/components/nav.css`
- A `website/static/assets/style/components/sidebar.css`
- A `website/static/assets/style/index.css`
- A `website/static/assets/xdc-architecture.png`
- A `website/static/assets/xdc-home.jpg`
- A `website/static/assets/xdc.svg`
- A `website/static/img/docusaurus-social-card.jpg`
- A `website/static/img/docusaurus.png`
- A `website/static/img/favicon.ico`
- A `website/static/img/logo-dark.svg`
- A `website/static/img/logo.svg`
- A `website/static/img/undraw_docusaurus_mountain.svg`
- A `website/static/img/undraw_docusaurus_react.svg`
- A `website/static/img/undraw_docusaurus_tree.svg`
- A `website/static/img/xdc.svg`

**Rationale:** Binary/static files. Easy to review (just verify they exist).

---

### PR-8: Blog Setup (Docusaurus Blog)
**Branch:** `pr-8-blog-setup`  
**Files:** 7
- A `website/blog/2019-05-28-first-blog-post.mdx`
- A `website/blog/2019-05-29-long-blog-post.mdx`
- A `website/blog/2021-08-01-mdx-blog-post.mdx`
- A `website/blog/2021-08-26-welcome/docusaurus-plushie-banner.jpeg`
- A `website/blog/2021-08-26-welcome/index.mdx`
- A `website/blog/authors.yml`
- A `website/blog/tags.yml`

**Rationale:** Self-contained blog section. Low risk.

---

## Phase 3: React Components & Theme (PRs 9-15)

### PR-9: CSS & Theme Files
**Branch:** `pr-9-css-theme`  
**Files:** 5
- A `website/src/css/animations.css`
- A `website/src/css/custom.css`
- A `website/src/css/tailwind.css`
- A `website/src/lib/utils.ts`
- A `website/src/data/faqs.ts`

**Rationale:** Styling foundation. Small, focused.

---

### PR-10: React Components - UI Primitives (shadcn/ui)
**Branch:** `pr-10-ui-primitives`  
**Files:** 6
- A `website/src/components/ui/button.tsx`
- A `website/src/components/ui/card.tsx`
- A `website/src/components/ui/dialog.tsx`
- A `website/src/components/ui/input.tsx`
- A `website/src/components/ui/tabs.tsx`
- A `website/src/components/ui/toast.tsx`

**Rationale:** Reusable UI components. Standard shadcn/ui patterns.

---

### PR-11: React Components - Interactive Widgets (Part 1)
**Branch:** `pr-11-interactive-widgets-1`  
**Files:** 10
- A `website/src/components/GasFeeCalculator.tsx`
- A `website/src/components/AddressValidator.tsx`
- A `website/src/components/KeypairGenerator.tsx`
- A `website/src/components/HashSandbox.tsx`
- A `website/src/components/StakingCalculator.tsx`
- A `website/src/components/BlockVisualizer.tsx`
- A `website/src/components/ConsensusVisualizer.tsx`
- A `website/src/components/TransactionLifecycle.tsx`
- A `website/src/components/BridgeVisualizer.tsx`
- A `website/src/components/ArchitectureLayers.tsx`

**Rationale:** Interactive educational widgets. Grouped by similarity.

---

### PR-12: React Components - Interactive Widgets (Part 2)
**Branch:** `pr-12-interactive-widgets-2`  
**Files:** 10
- A `website/src/components/NetworkGlobe.tsx`
- A `website/src/components/NetworkStatusWidget.tsx`
- A `website/src/components/NetworkSelector/index.tsx`
- A `website/src/components/NetworkSelector/styles.module.css`
- A `website/src/components/WalletSelector.tsx`
- A `website/src/components/CodeTabs.tsx`
- A `website/src/components/CodeSnippetSwitcher.tsx`
- A `website/src/components/RPCEndpoint/index.tsx`
- A `website/src/components/RPCEndpoint/styles.module.css`
- A `website/src/components/AccessControlVisualizer.tsx`

**Rationale:** More interactive widgets. Completes widget set.

---

### PR-13: React Components - Hero & Landing
**Branch:** `pr-13-hero-components`  
**Files:** 10
- A `website/src/components/DocsHero.tsx`
- A `website/src/components/AnimatedHero/index.tsx`
- A `website/src/components/AnimatedHero/styles.module.css`
- A `website/src/components/AnimatedSection.tsx`
- A `website/src/components/Hero3D.tsx`
- A `website/src/components/AntiGravityField.tsx`
- A `website/src/components/NoiseOverlay.tsx`
- A `website/src/components/SpotlightCard.tsx`
- A `website/src/components/ScrollProgress.tsx`
- A `website/src/components/ScrollToTop.tsx`

**Rationale:** Landing page visual components. Heavy on animation/CSS.

---

### PR-14: React Components - AI Chatbot & Features
**Branch:** `pr-14-ai-homepage`  
**Files:** 9
- A `website/src/components/AIChatbot.tsx`
- A `website/src/components/FloatingAIAssistant.tsx`
- A `website/src/components/HomepageFeatures/index.tsx`
- A `website/src/components/HomepageFeatures/styles.module.css`
- A `website/src/hooks/useCountUp.ts`
- A `website/src/pages/index.tsx`
- A `website/src/pages/markdown-page.mdx`
- A `website/src/theme/Root.tsx`
- A `website/src/components/NoiseOverlay.tsx`

**Rationale:** Homepage + AI features. High visibility components.

---

### PR-15: Theme Overrides (Navbar, Footer, CodeBlock)
**Branch:** `pr-15-theme-overrides`  
**Files:** 8
- A `website/src/theme/Navbar/index.tsx`
- A `website/src/theme/Navbar/styles.module.css`
- A `website/src/theme/Footer/index.tsx`
- A `website/src/theme/Footer/styles.module.css`
- A `website/src/theme/CodeBlock/index.tsx`
- A `website/src/theme/MDXComponents/index.tsx`

**Rationale:** Theme overrides. Critical for consistent UX.

---

## Phase 4: Documentation Migration (PRs 16-48)

### PR-16: Docs Migration - Announcements & API
**Branch:** `pr-16-docs-announce-api`  
**Files:** 10
- R `docs/announce/index.md` → `website/docs/announce/index.md`
- A `website/docs/announce/passed/eip-1559-apothem.md`
- A `website/docs/announce/passed/solidity-0-8-23-mainnet.md`
- A `website/docs/announce/passed/xdc-2-0-mainnet.md`
- A `website/docs/announce/upcoming/solidity-0-8-28-apothem.md`
- R `docs/api/index.md` → `website/docs/api/index.md`
- A `website/docs/api/error-codes.md`
- A `website/docs/api/json-rpc.md`
- A `website/docs/api/websocket.md`
- D `docs/api/json-rpc.md` (old deletion)

**Rationale:** Small docs section. Good starting point for content review.

---

### PR-17: Docs Migration - Learn Section
**Branch:** `pr-17-docs-learn`  
**Files:** 10
- R `docs/learn/blockchain-basics.md` → `website/docs/learn/blockchain-basics.md`
- R `docs/learn/gas-fees.md` → `website/docs/learn/gas-fees.md`
- R `docs/learn/glossary.md` → `website/docs/learn/glossary.md`
- R `docs/learn/index.md` → `website/docs/learn/index.md`
- R `docs/learn/xdc-architecture.md` → `website/docs/learn/xdc-architecture.md`
- A `website/docs/learn/rewards.md`
- A `website/docs/learn/xdpos-explained.md`
- A `website/docs/learn/xdpos2.md`
- R `docs/learn/image/blockchain.png` → `website/docs/learn/image/blockchain.png`
- R `docs/learn/image/xdc-architecture1.png` → `website/docs/learn/image/xdc-architecture1.png`

**Rationale:** Educational content. Core docs section.

---

### PR-18: Docs Migration - Enterprise Section
**Branch:** `pr-18-docs-enterprise`  
**Files:** 10
- R `docs/enterprise/index.md` → `website/docs/enterprise/index.md`
- R `docs/enterprise/iso-20022.md` → `website/docs/enterprise/iso-20022.md`
- R `docs/enterprise/private-subnets.md` → `website/docs/enterprise/private-subnets.md`
- R `docs/enterprise/rwa-tokenization.md` → `website/docs/enterprise/rwa-tokenization.md`
- R `docs/enterprise/trade-finance.md` → `website/docs/enterprise/trade-finance.md`
- A `website/docs/enterprise/compliance.md`
- A `website/docs/enterprise/integration-patterns.md`
- R `docs/enterprise/img/iso_integration_architecture.png` → `website/docs/enterprise/img/...`
- R `docs/enterprise/img/rwa_architecture.png` → `website/docs/enterprise/img/...`
- R `docs/enterprise/img/subnet_architecture.png` → `website/docs/enterprise/img/...`

**Rationale:** Enterprise-focused content. Self-contained section.

---

### PR-19: Docs Migration - Interoperability & Security (NEW)
**Branch:** `pr-19-docs-interop-security`  
**Files:** 15
- A `website/docs/interoperability/cross-chain-bridges.md`
- A `website/docs/interoperability/index.md`
- A `website/docs/interoperability/layer2-scaling.md`
- A `website/docs/interoperability/xdc-zero.md`
- A `website/docs/security/audit-prep.md`
- A `website/docs/security/bug-bounty.md`
- A `website/docs/security/incident-response.md`
- A `website/docs/security/index.md`
- A `website/docs/security/key-management.md`
- A `website/docs/security/mev-protection.md`
- A `website/docs/security/multisig.md`
- A `website/docs/security/overview.md`
- A `website/docs/security/security-practices.md`
- A `website/docs/security/validator-security.md`
- A `website/docs/security/vulnerabilities.md`

**Rationale:** Entirely new sections. No renames here. Fresh content.

---

### PR-20: Docs Migration - Smart Contract (Renames)
**Branch:** `pr-20-docs-smartcontract-renames`  
**Files:** 8
- R `docs/smartcontract/data-analytics.md` → `website/docs/smartcontract/data-analytics.md`
- R `docs/smartcontract/deployment-verification.md` → `website/docs/smartcontract/deployment-verification.md`
- R `docs/smartcontract/flattening-smart-contracts.md` → `website/docs/smartcontract/flattening-smart-contracts.md`
- R `docs/smartcontract/tokens.md` → `website/docs/smartcontract/tokens.md`
- R `docs/smartcontract/wallet/xdc-wallet.md` → `website/docs/smartcontract/wallet/xdc-wallet.md`
- R `docs/smartcontract/xdcstats.md` → `website/docs/smartcontract/xdcstats.md`
- D `docs/smartcontract/index.md` (old deletion)
- A `website/docs/smartcontract/index.md` (new)

**Rationale:** Renamed smart contract docs. Content review focus.

---

### PR-21: Docs Migration - Smart Contract (New - Part 1)
**Branch:** `pr-21-docs-smartcontract-new-1`  
**Files:** 10
- A `website/docs/smartcontract/account-abstraction.md`
- A `website/docs/smartcontract/dapp-integration/index.md`
- A `website/docs/smartcontract/dapp-integration/frontend/index.md`
- A `website/docs/smartcontract/dapp-integration/mobile/index.md`
- A `website/docs/smartcontract/dapp-integration/wallet-adapters/index.md`
- A `website/docs/smartcontract/debugging.md`
- A `website/docs/smartcontract/deploy.md`
- A `website/docs/smartcontract/foundry.md`
- A `website/docs/smartcontract/hardhat.md`
- A `website/docs/smartcontract/remix.md`

**Rationale:** New smart contract tooling docs. Fresh content.

---

### PR-22: Docs Migration - Smart Contract (New - Part 2)
**Branch:** `pr-22-docs-smartcontract-new-2`  
**Files:** 10
- A `website/docs/smartcontract/defi/index.md`
- A `website/docs/smartcontract/defi/dex.md`
- A `website/docs/smartcontract/defi/flash-loans.md`
- A `website/docs/smartcontract/defi/lending.md`
- A `website/docs/smartcontract/defi/security.md`
- A `website/docs/smartcontract/defi/yield-farming.md`
- A `website/docs/smartcontract/flash-loans/index.md`
- A `website/docs/smartcontract/flash-loans/aave-integration.md`
- A `website/docs/smartcontract/flash-loans/arbitrage-bots.md`
- A `website/docs/smartcontract/flash-loans/collateral-swaps.md`

**Rationale:** DeFi + flash loans content. Continues PR-21.

---

### PR-23: Docs Migration - Smart Contract (New - Part 3)
**Branch:** `pr-23-docs-smartcontract-new-3`  
**Files:** 10
- A `website/docs/smartcontract/flash-loans/liquidation.md`
- A `website/docs/smartcontract/flash-loans/security.md`
- A `website/docs/smartcontract/gas-optimization.md`
- A `website/docs/smartcontract/monitoring.md`
- A `website/docs/smartcontract/nft.md`
- A `website/docs/smartcontract/oracle/index.md`
- A `website/docs/smartcontract/oracle/price-feeds.md`
- A `website/docs/smartcontract/oracle/automation.md`
- A `website/docs/smartcontract/oracle/best-practices.md`
- A `website/docs/smartcontract/oracle/cross-chain.md`

**Rationale:** Oracle + remaining content. Completes smart contract docs.

---

### PR-24: Docs Migration - Smart Contract (New - Part 4)
**Branch:** `pr-24-docs-smartcontract-new-4`  
**Files:** 10
- A `website/docs/smartcontract/oracle/custom-oracles.md`
- A `website/docs/smartcontract/oracle/vrf.md`
- A `website/docs/smartcontract/sbt.md`
- A `website/docs/smartcontract/setup.md`
- A `website/docs/smartcontract/testing.md`
- A `website/docs/smartcontract/token-gating.md`
- A `website/docs/smartcontract/tokens/index.md`
- A `website/docs/smartcontract/tokens/xrc20.md`
- A `website/docs/smartcontract/tokens/xrc721.md`
- A `website/docs/smartcontract/tokens/xrc1155.md`

**Rationale:** Token standards + remaining guides.

---

### PR-25: Docs Migration - Smart Contract (New - Part 5)
**Branch:** `pr-25-docs-smartcontract-new-5`  
**Files:** 9
- A `website/docs/smartcontract/tokens/xrc404.md`
- A `website/docs/smartcontract/upgradeability.md`
- A `website/docs/smartcontract/verify.md`
- A `website/docs/smartcontract/writing.md`
- A `website/docs/smartcontract/flattening-smart-contracts/with-hardhat.md`
- A `website/docs/smartcontract/flattening-smart-contracts/with-remix.md`
- A `website/docs/smartcontract/flattening-smart-contracts/with-truffle.md`
- A `website/docs/smartcontract/deployment/ci-cd.md`
- A `website/docs/smartcontract/flash-loans/index.md`

**Rationale:** Final smart contract batch.

---

### PR-26: Docs Migration - Subnet (Renames - Part 1)
**Branch:** `pr-26-docs-subnet-renames-1`  
**Files:** 10
- R `docs/subnet/Installation_guide.md` → `website/docs/subnet/Installation_guide.md`
- R `docs/subnet/components/checkpoint_contract.md` → `website/docs/subnet/components/checkpoint_contract.md`
- R `docs/subnet/components/relayer.md` → `website/docs/subnet/components/relayer.md`
- R `docs/subnet/components/subnet_chain.md` → `website/docs/subnet/components/subnet_chain.md`
- R `docs/subnet/components/subswap.md` → `website/docs/subnet/components/subswap.md`
- R `docs/subnet/contact.md` → `website/docs/subnet/contact.md`
- R `docs/subnet/install_guide/common_issues.md` → `website/docs/subnet/install_guide/common_issues.md`
- R `docs/subnet/install_guide/config_explanation.md` → `website/docs/subnet/install_guide/config_explanation.md`
- R `docs/subnet/install_guide/exposing_services_frontend.md` → `website/docs/subnet/install_guide/...`
- R `docs/subnet/install_guide/faq.md` → `website/docs/subnet/install_guide/faq.md`

**Rationale:** Subnet docs part 1. Renamed content.

---

### PR-27: Docs Migration - Subnet (Renames - Part 2)
**Branch:** `pr-27-docs-subnet-renames-2`  
**Files:** 10
- R `docs/subnet/install_guide/launch_subnet.md` → `website/docs/subnet/install_guide/launch_subnet.md`
- R `docs/subnet/install_guide/multi_machines_deployment.md` → `website/docs/subnet/install_guide/...`
- R `docs/subnet/overview.md` → `website/docs/subnet/overview.md`
- R `docs/subnet/resources/changelog.md` → `website/docs/subnet/resources/changelog.md`
- R `docs/subnet/resources/repos.md` → `website/docs/subnet/resources/repos.md`
- R `docs/subnet/setting_up_your_subnet.md` → `website/docs/subnet/setting_up_your_subnet.md`
- R `docs/subnet/upgrading_subnet.md` → `website/docs/subnet/upgrading_subnet.md`
- R `docs/subnet/using_subnet/explorer.md` → `website/docs/subnet/using_subnet/explorer.md`
- R `docs/subnet/using_subnet/faucet.md` → `website/docs/subnet/using_subnet/faucet.md`
- R `docs/subnet/using_subnet/using_subnet.md` → `website/docs/subnet/using_subnet/using_subnet.md`

**Rationale:** Subnet docs part 2. Renamed content.

---

### PR-28: Docs Migration - Subnet (New + Images)
**Branch:** `pr-28-docs-subnet-new-images`  
**Files:** 10
- A `website/docs/subnet/index.md`
- A `website/docs/subnet/components.md`
- A `website/docs/subnet/components/api_library.md`
- A `website/docs/subnet/components/subnet_generator.md`
- A `website/docs/subnet/design-architecture.md`
- A `website/docs/subnet/install_guide/using_subnet.md`
- R `docs/subnet/img/account_connect.png` → `website/docs/subnet/img/account_connect.png`
- R `docs/subnet/img/add_master_node_candidate.png` → `website/docs/subnet/img/...`
- R `docs/subnet/img/click_start.png` → `website/docs/subnet/img/click_start.png`
- R `docs/subnet/img/configuration.png` → `website/docs/subnet/img/configuration.png`

**Rationale:** New subnet content + start of image renames.

---

### PR-29: Docs Migration - Subnet (Images - Part 2)
**Branch:** `pr-29-docs-subnet-images-2`  
**Files:** 10
- R `docs/subnet/img/confirm_1.png` → `website/docs/subnet/img/confirm_1.png`
- R `docs/subnet/img/confirm_2.png` → `website/docs/subnet/img/confirm_2.png`
- R `docs/subnet/img/confirm_3.png` → `website/docs/subnet/img/confirm_3.png`
- R `docs/subnet/img/connect_wallet.png` → `website/docs/subnet/img/connect_wallet.png`
- R `docs/subnet/img/custom_subnet.png` → `website/docs/subnet/img/custom_subnet.png`
- R `docs/subnet/img/delete_docker_net.png` → `website/docs/subnet/img/delete_docker_net.png`
- R `docs/subnet/img/docker_mem.png` → `website/docs/subnet/img/docker_mem.png`
- R `docs/subnet/img/faucet-server1.png` → `website/docs/subnet/img/faucet-server1.png`
- R `docs/subnet/img/faucet-server2.png` → `website/docs/subnet/img/faucet-server2.png`
- R `docs/subnet/img/faucet-server3.png` → `website/docs/subnet/img/faucet-server3.png`

**Rationale:** More subnet images.

---

### PR-30: Docs Migration - Subnet (Images - Part 3)
**Branch:** `pr-30-docs-subnet-images-3`  
**Files:** 10
- R `docs/subnet/img/faucet.png` → `website/docs/subnet/img/faucet.png`
- R `docs/subnet/img/files_to_copy.png` → `website/docs/subnet/img/files_to_copy.png`
- R `docs/subnet/img/homepage_1.png` → `website/docs/subnet/img/homepage_1.png`
- R `docs/subnet/img/homepage_2.png` → `website/docs/subnet/img/homepage_2.png`
- R `docs/subnet/img/image.png` → `website/docs/subnet/img/image.png`
- R `docs/subnet/img/image1.png` → `website/docs/subnet/img/image1.png`
- R `docs/subnet/img/image2.png` → `website/docs/subnet/img/image2.png`
- R `docs/subnet/img/import_account.png` → `website/docs/subnet/img/import_account.png`
- R `docs/subnet/img/multi_machine_deploy.png` → `website/docs/subnet/img/multi_machine_deploy.png`
- R `docs/subnet/img/promote_node_delegate.png` → `website/docs/subnet/img/promote_node_delegate.png`

**Rationale:** More subnet images.

---

### PR-31: Docs Migration - Subnet (Images - Part 4)
**Branch:** `pr-31-docs-subnet-images-4`  
**Files:** 10
- R `docs/subnet/img/remove_master_node.png` → `website/docs/subnet/img/remove_master_node.png`
- R `docs/subnet/img/relayer-diagram.jpg` → `website/docs/subnet/img/relayer-diagram.jpg`
- R `docs/subnet/img/sc-checkpoint.jpg` → `website/docs/subnet/img/sc-checkpoint.jpg`
- R `docs/subnet/img/sc-litecheckpoint.jpg` → `website/docs/subnet/img/sc-litecheckpoint.jpg`
- R `docs/subnet/img/sc-overview.jpg` → `website/docs/subnet/img/sc-overview.jpg`
- R `docs/subnet/img/sc-upgradeable-overview.png` → `website/docs/subnet/img/sc-upgradeable-overview.png`
- R `docs/subnet/img/sc-upgradeable-upgrade.png` → `website/docs/subnet/img/sc-upgradeable-upgrade.png`
- R `docs/subnet/img/status.png` → `website/docs/subnet/img/status.png`
- R `docs/subnet/img/steps.png` → `website/docs/subnet/img/steps.png`
- R `docs/subnet/img/subswap_image1.png` → `website/docs/subnet/img/subswap_image1.png`

**Rationale:** More subnet images.

---

### PR-32: Docs Migration - Subnet (Images - Part 5)
**Branch:** `pr-32-docs-subnet-images-5`  
**Files:** 7
- R `docs/subnet/img/subswap_image2.png` → `website/docs/subnet/img/subswap_image2.png`
- R `docs/subnet/img/success_message.png` → `website/docs/subnet/img/success_message.png`
- R `docs/subnet/img/successful_connection_confirmation.png` → `website/docs/subnet/img/...`
- R `docs/subnet/img/switch_subnet.png` → `website/docs/subnet/img/switch_subnet.png`
- R `docs/subnet/img/ui.png` → `website/docs/subnet/img/ui.png`
- R `docs/subnet/img/xdc-subnet-architecture.svg` → `website/docs/subnet/img/xdc-subnet-architecture.svg`
- R `docs/subnet/img/xdc-subnet-ui.png` → `website/docs/subnet/img/xdc-subnet-ui.png`

**Rationale:** Final subnet images.

---

### PR-33: Docs Migration - XDC Chain (Renames - Part 1)
**Branch:** `pr-33-docs-xdcchain-renames-1`  
**Files:** 10
- R `docs/XDPoSChain/README.md` → `website/docs/xdcchain/XDPoSChain/README.md`
- R `docs/XDPoSChain/XDPoS/XDPoS.md` → `website/docs/xdcchain/XDPoSChain/XDPoS/XDPoS.md`
- R `docs/XDPoSChain/XDPoS/XDPoS_getLatestPoolStatus_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/XDPoS/XDPoS_getSignersAtHash_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/XDPoS/XDPoS_getSigners_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/admin/admin.md` → `website/docs/xdcchain/XDPoSChain/admin/admin.md`
- R `docs/XDPoSChain/admin/admin_nodeInfo_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/admin/admin_peers_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/debug/debug.md` → `website/docs/xdcchain/XDPoSChain/debug/debug.md`
- R `docs/XDPoSChain/debug/debug_dumpBlock_response.json` → `website/docs/xdcchain/...`

**Rationale:** XDC Chain API docs part 1.

---

### PR-34: Docs Migration - XDC Chain (Renames - Part 2)
**Branch:** `pr-34-docs-xdcchain-renames-2`  
**Files:** 10
- R `docs/XDPoSChain/debug/debug_gcStats_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/debug/debug_memStats_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/debug/debug_stacks_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/debug/debug_traceBlockByNumber_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/eth/eth.md` → `website/docs/xdcchain/XDPoSChain/eth/eth.md`
- R `docs/XDPoSChain/eth/eth_getBlockByHash_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/eth/eth_getBlockByNumber_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/eth/eth_getBlockReceipts_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/eth/eth_getCode_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/eth/eth_getTransactionByHash_response.json` → `website/docs/xdcchain/...`

**Rationale:** XDC Chain API docs part 2.

---

### PR-35: Docs Migration - XDC Chain (Renames - Part 3)
**Branch:** `pr-35-docs-xdcchain-renames-3`  
**Files:** 10
- R `docs/XDPoSChain/eth/eth_getTransactionReceipt_response.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/miner/miner.md` → `website/docs/xdcchain/XDPoSChain/miner/miner.md`
- R `docs/XDPoSChain/net/net.md` → `website/docs/xdcchain/XDPoSChain/net/net.md`
- R `docs/XDPoSChain/rpc/rpc.md` → `website/docs/xdcchain/XDPoSChain/rpc/rpc.md`
- R `docs/XDPoSChain/txpool/txpool.md` → `website/docs/xdcchain/XDPoSChain/txpool/txpool.md`
- R `docs/XDPoSChain/txpool/txpool_content.json` → `website/docs/xdcchain/...`
- R `docs/XDPoSChain/web3/web3.md` → `website/docs/xdcchain/XDPoSChain/web3/web3.md`
- R `docs/xdcchain/developers/apothemrpc.md` → `website/docs/xdcchain/developers/apothemrpc.md`
- R `docs/xdcchain/developers/devnetrpc.md` → `website/docs/xdcchain/developers/devnetrpc.md`
- R `docs/xdcchain/developers/duplicate-hashes-mainnet.txt` → `website/docs/xdcchain/...`

**Rationale:** XDC Chain API docs part 3.

---

### PR-36: Docs Migration - XDC Chain (Renames - Part 4)
**Branch:** `pr-36-docs-xdcchain-renames-4`  
**Files:** 10
- R `docs/xdcchain/developers/getxdclisted.md` → `website/docs/xdcchain/developers/getxdclisted.md`
- R `docs/xdcchain/developers/mainnetrpc.md` → `website/docs/xdcchain/developers/mainnetrpc.md`
- R `docs/xdcchain/developers/node_operators/bootstrap.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/developers/node_operators/docker.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/developers/node_operators/dockerimg.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/developers/node_operators/masternode.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/developers/node_operators/node_architecture.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/developers/node_operators/one-click-installer.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/developers/node_operators/slashing.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/developers/rpc.md` → `website/docs/xdcchain/developers/rpc.md`

**Rationale:** XDC Chain developer docs.

---

### PR-37: Docs Migration - XDC Chain (Renames - Part 5)
**Branch:** `pr-37-docs-xdcchain-renames-5`  
**Files:** 10
- R `docs/xdcchain/developers/usdc-quickstart.md` → `website/docs/xdcchain/developers/usdc-quickstart.md`
- R `docs/xdcchain/developers/xdposchain_privatenet.md` → `website/docs/xdcchain/...`
- R `docs/xdcchain/evmtoxdc.md` → `website/docs/xdcchain/evmtoxdc.md`
- R `docs/xdcchain/governance/overview.md` → `website/docs/xdcchain/governance/overview.md`
- R `docs/xdcchain/img/cleanup.png` → `website/docs/xdcchain/img/cleanup.png`
- R `docs/xdcchain/img/installation.png` → `website/docs/xdcchain/img/installation.png`
- R `docs/xdcchain/img/installation1.png` → `website/docs/xdcchain/img/installation1.png`
- R `docs/xdcchain/img/installation2.png` → `website/docs/xdcchain/img/installation2.png`
- R `docs/xdcchain/img/installation3.png` → `website/docs/xdcchain/img/installation3.png`
- R `docs/xdcchain/img/installation4.png` → `website/docs/xdcchain/img/installation4.png`

**Rationale:** XDC Chain remaining renames.

---

### PR-38: Docs Migration - XDC Chain (Renames - Part 6)
**Branch:** `pr-38-docs-xdcchain-renames-6`  
**Files:** 10
- R `docs/xdcchain/img/installation5.png` → `website/docs/xdcchain/img/installation5.png`
- R `docs/xdcchain/img/node_sync.png` → `website/docs/xdcchain/img/node_sync.png`
- R `docs/xdcchain/img/node_upgrade.png` → `website/docs/xdcchain/img/node_upgrade.png`
- R `docs/xdcchain/img/privatenet_check_mining.png` → `website/docs/xdcchain/...`
- R `docs/xdcchain/img/privatenet_check_peer.png` → `website/docs/xdcchain/...`
- R `docs/xdcchain/img/privatenet_configs.png` → `website/docs/xdcchain/...`
- R `docs/xdcchain/img/privatenet_configs_expanded.png` → `website/docs/xdcchain/...`
- R `docs/xdcchain/img/privatenet_generate_success.png` → `website/docs/xdcchain/...`
- R `docs/xdcchain/img/unpacking.png` → `website/docs/xdcchain/img/unpacking.png`
- R `docs/xdcchain/img/xdc-archive-node.png` → `website/docs/xdcchain/img/xdc-archive-node.png`

**Rationale:** XDC Chain images.

---

### PR-39: Docs Migration - XDC Chain (Renames - Part 7)
**Branch:** `pr-39-docs-xdcchain-renames-7`  
**Files:** 10
- R `docs/xdcchain/img/xdc-full-node.png` → `website/docs/xdcchain/img/xdc-full-node.png`
- R `docs/xdcchain/img/xdc-net.png` → `website/docs/xdcchain/img/xdc-net.png`
- R `docs/xdcchain/img/xdcdao-dark.png` → `website/docs/xdcchain/img/xdcdao-dark.png`
- R `docs/xdcchain/img/xdcdao.png` → `website/docs/xdcchain/img/xdcdao.png`
- R `docs/xdcchain/introduction.md` → `website/docs/xdcchain/introduction.md`
- R `docs/xdcchain/rewards.md` → `website/docs/xdcchain/rewards.md`
- R `docs/xdcchain/xdpos.md` → `website/docs/xdcchain/xdpos.md`
- R `docs/xdcchain/xdpos2.md` → `website/docs/xdcchain/xdpos2.md`
- D `docs/xdcchain/developers/quick-guide.md` (old deletion)
- D `docs/xdcchain/developers/wallet-configuration.md` (old deletion)

**Rationale:** Final XDC Chain renames + old deletions.

---

### PR-40: Docs Migration - XDC Chain (New - Part 1)
**Branch:** `pr-40-docs-xdcchain-new-1`  
**Files:** 10
- A `website/docs/xdcchain/XDPoSChain/XDPoS/XDPoS_getSnapshotAtHash_response.json`
- A `website/docs/xdcchain/community/community-bounty.md`
- A `website/docs/xdcchain/community/contact.md`
- A `website/docs/xdcchain/community/dev-ecosystem.md`
- A `website/docs/xdcchain/community/events.md`
- A `website/docs/xdcchain/community/index.md`
- A `website/docs/xdcchain/community/join-community.md`
- A `website/docs/xdcchain/community/partners.md`
- A `website/docs/xdcchain/developers/dev-tools.md`
- A `website/docs/xdcchain/developers/explorers/index.md`

**Rationale:** New community + developer content.

---

### PR-41: Docs Migration - XDC Chain (New - Part 2)
**Branch:** `pr-41-docs-xdcchain-new-2`  
**Files:** 10
- A `website/docs/xdcchain/developers/explorers/advanced-features.md`
- A `website/docs/xdcchain/developers/explorers/api.md`
- A `website/docs/xdcchain/developers/explorers/basic-usage.md`
- A `website/docs/xdcchain/developers/explorers/best-practices.md`
- A `website/docs/xdcchain/developers/explorers/contract-verification.md`
- A `website/docs/xdcchain/developers/faucet.md`
- A `website/docs/xdcchain/developers/ipfs.md`
- A `website/docs/xdcchain/developers/onboarding.md`
- A `website/docs/xdcchain/developers/quick-guide.md`
- A `website/docs/xdcchain/developers/sdks/javascript.md`

**Rationale:** New developer guides.

---

### PR-42: Docs Migration - XDC Chain (New - Part 3)
**Branch:** `pr-42-docs-xdcchain-new-3`  
**Files:** 10
- A `website/docs/xdcchain/developers/sdks/xdc3js.md`
- A `website/docs/xdcchain/developers/subgraphs/best-practices.md`
- A `website/docs/xdcchain/developers/subgraphs/concepts.md`
- A `website/docs/xdcchain/developers/subgraphs/deployment.md`
- A `website/docs/xdcchain/developers/subgraphs/development.md`
- A `website/docs/xdcchain/developers/subgraphs/examples.md`
- A `website/docs/xdcchain/developers/subgraphs/index.md`
- A `website/docs/xdcchain/developers/subgraphs/performance.md`
- A `website/docs/xdcchain/developers/subgraphs/querying.md`
- A `website/docs/xdcchain/developers/wallet-configuration.md`

**Rationale:** SDKs + subgraphs content.

---

### PR-43: Docs Migration - XDC Chain (New - Part 4)
**Branch:** `pr-43-docs-xdcchain-new-4`  
**Files:** 10
- A `website/docs/xdcchain/developers/node_operators/validator-handbook.md`
- A `website/docs/xdcchain/devops/backup/index.md`
- A `website/docs/xdcchain/devops/helm/index.md`
- A `website/docs/xdcchain/devops/iac/index.md`
- A `website/docs/xdcchain/devops/kubernetes/index.md`
- A `website/docs/xdcchain/devops/monitoring/index.md`
- A `website/docs/xdcchain/devops/runbooks/index.md`
- A `website/docs/xdcchain/faq.md`
- A `website/docs/xdcchain/governance/dao/index.md`
- A `website/docs/xdcchain/governance/user-guide.md`

**Rationale:** DevOps + governance content.

---

### PR-44: Docs Migration - XDC Chain (New - Part 5)
**Branch:** `pr-44-docs-xdcchain-new-5`  
**Files:** 9
- A `website/docs/xdcchain/index.md`
- A `website/docs/xdcchain/join-ecosystem/index.md`
- A `website/docs/xdcchain/join-ecosystem/platforms/dapp.md`
- A `website/docs/xdcchain/join-ecosystem/platforms/defi.md`
- A `website/docs/xdcchain/join-ecosystem/platforms/rwa.md`
- A `website/docs/xdcchain/legal/privacy-policy.md`
- A `website/docs/xdcchain/legal/terms-of-use.md`
- A `website/docs/xdcchain/xdpos-technical.md`
- D `docs/xdcchain/index.md` (old deletion)

**Rationale:** Final XDC Chain content + ecosystem pages.

---

### PR-45: Docs Migration - Whitepaper
**Branch:** `pr-45-docs-whitepaper`  
**Files:** 4
- R `docs/whitepaper.md` → `website/docs/whitepaper.md`
- A `website/docs/whitepaper/mica.md`
- A `website/docs/whitepaper/technical.md`
- D `docs/join-ecosystem/index.md` (old deletion)

**Rationale:** Whitepaper section. Small and focused.

---

### PR-46: Docs Migration - Root Assets (Part 1)
**Branch:** `pr-46-docs-root-assets-1`  
**Files:** 10
- R `docs/CNAME` → `website/docs/CNAME`
- R `docs/assets/gifs/buy.gif` → `website/docs/assets/gifs/buy.gif`
- R `docs/assets/gifs/delist.gif` → `website/docs/assets/gifs/delist.gif`
- R `docs/assets/gifs/list.gif` → `website/docs/assets/gifs/list.gif`
- R `docs/assets/gifs/search.gif` → `website/docs/assets/gifs/search.gif`
- R `docs/assets/gifs/upload.gif` → `website/docs/assets/gifs/upload.gif`
- R `docs/assets/js/custom.js` → `website/docs/assets/js/custom.js`
- R `docs/assets/js/mathjax.js` → `website/docs/assets/js/mathjax.js`
- R `docs/assets/logo.svg` → `website/docs/assets/logo.svg`
- R `docs/assets/xdc-architecture.png` → `website/docs/assets/xdc-architecture.png`

**Rationale:** Root assets. Easy review.

---

### PR-47: Docs Migration - Root Assets (Part 2)
**Branch:** `pr-47-docs-root-assets-2`  
**Files:** 10
- R `docs/assets/style/components/banner.css` → `website/docs/assets/style/components/banner.css`
- R `docs/assets/style/components/content.css` → `website/docs/assets/style/components/content.css`
- R `docs/assets/style/components/footer-nav.css` → `website/docs/assets/style/components/footer-nav.css`
- R `docs/assets/style/components/footer.css` → `website/docs/assets/style/components/footer.css`
- R `docs/assets/style/components/nav.css` → `website/docs/assets/style/components/nav.css`
- R `docs/assets/style/components/sidebar.css` → `website/docs/assets/style/components/sidebar.css`
- R `docs/assets/style/index.css` → `website/docs/assets/style/index.css`
- R `docs/assets/xdc-home.jpg` → `website/docs/assets/xdc-home.jpg`
- R `docs/assets/xdc.svg` → `website/docs/assets/xdc.svg`
- R `docs/index.md` → `website/docs/index.md`

**Rationale:** Final root assets + main index.

---

### PR-48: Docs Migration - Old Deletions Cleanup
**Branch:** `pr-48-old-deletions`  
**Files:** 7
- D `docs/join-ecosystem/platforms/dapp.md`
- D `docs/join-ecosystem/platforms/defi.md`
- D `docs/join-ecosystem/platforms/rwa.md`
- D `docs/smartcontract/index.md`
- D `docs/subnet/components.md`
- D `docs/subnet/components/api_library.md`
- D `docs/subnet/components/subnet_generator.md`

**Rationale:** Clean up old docs that were deleted.

---

## Summary

| Phase | PRs | Theme |
|-------|-----|-------|
| Phase 1 | PRs 1-4 | Infrastructure & Cleanup |
| Phase 2 | PRs 5-8 | Docusaurus Core Configuration |
| Phase 3 | PRs 9-15 | React Components & Theme |
| Phase 4 | PRs 16-48 | Documentation Migration |

**Total PRs:** 48  
**Average files per PR:** ~9  
**Target upstream:** `OpenScanAI/XDCDocs`

### Recommended Merge Order
1. Merge PRs 1-4 first (infrastructure)
2. Merge PRs 5-8 next (Docusaurus config)
3. Merge PRs 9-15 next (components)
4. Merge PRs 16-48 in any order (docs) - these are mostly content additions

### Notes for Reviewers
- **Renames (R):** Git detects these as moves. Content is mostly unchanged.
- **Additions (A):** New Docusaurus-specific content.
- **Deletions (D):** Old MkDocs files being removed.
- **Modifications (M):** Small updates to existing files.
