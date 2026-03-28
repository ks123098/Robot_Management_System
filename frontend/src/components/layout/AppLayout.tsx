import React from 'react';
import { Box } from '@mui/material';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children, currentPage, onNavigate }) => {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar currentPage={currentPage} onNavigate={onNavigate} />
      <Box component="main" sx={{ flexGrow: 1, bgcolor: '#ecf0f1', overflow: 'auto' }}>
        {children}
      </Box>
    </Box>
  );
};
