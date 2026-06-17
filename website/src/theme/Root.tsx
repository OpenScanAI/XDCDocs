import React from 'react';
import { NoiseOverlay } from '@site/src/components/NoiseOverlay';
import { ScrollProgress } from '@site/src/components/ScrollProgress';
import { ScrollToTop } from '@site/src/components/ScrollToTop';

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ScrollProgress />
      <NoiseOverlay />
      {children}
      <ScrollToTop />
    </>
  );
}
