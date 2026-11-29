import React from 'react';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Home } from './pages/Home';

export function App() {
  return (
    <ErrorBoundary label="AppRoot">
      <MotionConfig reducedMotion="user">
        <Home />
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
