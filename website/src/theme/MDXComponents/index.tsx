import React from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import { CodeTabs, TabsList, TabsTrigger, TabsContent } from '@site/src/components/CodeTabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@site/src/components/ui/card';
import { DocsHero } from '@site/src/components/DocsHero';
import { NetworkStatusWidget } from '@site/src/components/NetworkStatusWidget';
import { GasFeeCalculator } from '@site/src/components/GasFeeCalculator';
import { StakingCalculator } from '@site/src/components/StakingCalculator';
import { ConsensusVisualizer } from '@site/src/components/ConsensusVisualizer';
import { TransactionLifecycle } from '@site/src/components/TransactionLifecycle';
import { CodeSnippetSwitcher } from '@site/src/components/CodeSnippetSwitcher';
import { ArchitectureLayers } from '@site/src/components/ArchitectureLayers';
import { BridgeVisualizer } from '@site/src/components/BridgeVisualizer';

export default {
  ...MDXComponents,
  CodeTabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  DocsHero,
  NetworkStatusWidget,
  GasFeeCalculator,
  StakingCalculator,
  ConsensusVisualizer,
  TransactionLifecycle,
  CodeSnippetSwitcher,
  ArchitectureLayers,
  BridgeVisualizer,
};
