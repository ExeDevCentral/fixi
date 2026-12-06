import React from 'react';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NoiseOverlay } from '@/components/fx';
import { Home } from './pages/Home';

export function App() {
  return (
    <ErrorBoundary label="AppRoot">
      <MotionConfig reducedMotion="user">
        <NoiseOverlay />
        <Home />
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
