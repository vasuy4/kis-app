import React from 'react';
import { Header } from './Header';

interface PageWrapperProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({
  title,
  subtitle,
  children,
  actions,
}) => {
  return (
    <div className="min-h-screen">
      <Header title={title} subtitle={subtitle} />
      <div className="p-6">
        {actions && (
          <div className="flex justify-end mb-4">
            {actions}
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
