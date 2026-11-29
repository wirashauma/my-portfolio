'use client';

import { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { useSidebar } from '../../contexts/SidebarContext';

interface MainLayoutProps {
  children: ReactNode;
}

/**
 * Main Layout Component
 * Wraps pages with sidebar navigation
 * Handles responsive layout adjustments
 */
export function MainLayout({ children }: MainLayoutProps) {
  const { isCollapsed } = useSidebar();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white">
        <Sidebar />
        {/* Main Content Area */}
        <main className={`transition-[margin-left] duration-300 ease-out ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'} min-h-screen`}>
          {/* Add top & bottom padding for mobile top bar and bottom navbar */}
          <div className="pt-14 pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pt-0 lg:pb-0">
            {children}
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
