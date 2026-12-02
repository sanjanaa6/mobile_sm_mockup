import React from 'react';
import { GluestackProvider } from './GluestackProvider';
import { QueryProvider } from './QueryProvider';

/**
 * Combined providers for the application
 * Add new providers here to maintain proper nesting order
 */
export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <GluestackProvider>
      <QueryProvider>
        {children}
      </QueryProvider>
    </GluestackProvider>
  );
};
