'use client';
import { useEffect } from 'react';
import { init } from '@scanfix/browser';

export function ScanFixProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    init({
      apiKey: 'sf_4200495de236758cb1a9690dfa1e41f277a53870486f2cc7',
      environment: 'production',
    });
  }, []);
  return <>{children}</>;
}
