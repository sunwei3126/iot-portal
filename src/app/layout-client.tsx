'use client';

import { Header } from '@/components/layout/Header';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { StoreProvider } from '@/components/providers/StoreProvider';
import { CopilotProvider } from '@/components/providers/CopilotProvider';
import { useState, useEffect } from 'react';

export function RootLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <StoreProvider>
      <QueryProvider>
        <CopilotProvider>
          <Header sidebarWidth={0} isMobile={isMobile} />
          <main
            className="pt-16 px-6 min-h-screen transition-all duration-300 ease-in-out"
          >
            {children}
          </main>
        </CopilotProvider>
      </QueryProvider>
    </StoreProvider>
  );
}

