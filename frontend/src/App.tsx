import React, { useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { theme } from './theme';
import { AppLayout } from './components/layout/AppLayout';
import { WaypointProvider } from './contexts/WaypointContext';
import { RobotProvider } from './contexts/RobotContext';
import { AuthProvider, useAuth } from './contexts/AuthContext'; // Import Auth
import { MapView } from './pages/MapView';
import { Dashboard } from './pages/Dashboard';
import { Statistics } from './pages/Statistics';
import { Robots } from './pages/Robots';
import { Orders } from './pages/Orders';
import { Errors } from './pages/Errors';
import { Stations } from './pages/Stations';
import { Users } from './pages/Users';
import { TaskDefinition } from './pages/TaskDefinition';
import { Login } from './pages/Login'; // Import Login

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState('map');

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentPage} />;
      case 'statistics':
        return <Statistics />;
      case 'robots':
        return <Robots />;
      case 'orders':
        return <Orders />;
      case 'errors':
        return <Errors />;
      case 'map':
        return <MapView />;
      case 'task-definition':
        return <TaskDefinition />;
      case 'stations':
        return <Stations />;
      case 'users':
        return <Users />;
      default:
        return <MapView />;
    }
  };

  return (
    <AppLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </AppLayout>
  );
};

function App() {
  return (
    <AuthProvider>
      <RobotProvider>
        <WaypointProvider>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
              <CssBaseline />
              <AppContent />
            </ThemeProvider>
          </QueryClientProvider>
        </WaypointProvider>
      </RobotProvider>
    </AuthProvider>
  );
}

export default App;
