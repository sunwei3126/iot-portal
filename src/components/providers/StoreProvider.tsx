'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { type ReactNode } from 'react';

export function StoreProvider({ children }: { children: ReactNode }) {
  const refreshData = useStore((state) => state.refreshData);

  useEffect(() => {
    // Load initial data
    refreshData();
  }, [refreshData]);

  return <>{children}</>;
}
