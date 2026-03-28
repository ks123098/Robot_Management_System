import React from 'react';
import { useAuth } from '../../contexts/AuthContext'; // Import useAuth
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  Avatar
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import AssignmentIcon from '@mui/icons-material/Assignment';
import WarningIcon from '@mui/icons-material/Warning';
import MapIcon from '@mui/icons-material/Map';
import EvStationIcon from '@mui/icons-material/EvStation';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';


const drawerWidth = 240;

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const { logout, user } = useAuth(); // Get logout and user from context
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'statistics', label: 'Statistics', icon: <AssessmentIcon /> },
    { id: 'robots', label: 'Robots', icon: <SmartToyIcon /> },
    { id: 'orders', label: 'Orders', icon: <AssignmentIcon /> },
    { id: 'errors', label: 'Errors', icon: <WarningIcon /> },
    { id: 'map', label: 'Map', icon: <MapIcon /> },
    { id: 'stations', label: 'Stations', icon: <EvStationIcon /> },
    { id: 'users', label: 'Users', icon: <PeopleIcon /> },
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          // Deep space gradient background
          background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)',
          color: '#e0e0e0',
          borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        },
      }}
    >
      <Box sx={{
        p: 3,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        background: 'rgba(0,0,0,0.2)',
        backdropFilter: 'blur(10px)'
      }}>
        {/* Custom Green Robot Head Logo */}
        <Box
          sx={{
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            filter: 'drop-shadow(0 0 8px rgba(0, 227, 150, 0.6))', // Neon glow
          }}
        >
          <SmartToyIcon sx={{ fontSize: 32, color: '#00E396' }} />
        </Box>
        <Typography variant="h6" sx={{
          color: '#fff',
          fontWeight: '800',
          letterSpacing: '0.5px',
          background: 'linear-gradient(45deg, #ffffff 30%, #00E396 90%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          textShadow: '0 2px 10px rgba(0, 227, 150, 0.3)'
        }}>
          PERKA ROBOTICS
        </Typography>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      <List>
        {menuItems.map((item) => (
          <React.Fragment key={item.id}>
            <ListItemButton
              selected={currentPage === item.id}
              onClick={() => onNavigate(item.id)}
              sx={{
                mx: 1.5,
                my: 0.5,
                borderRadius: '12px', // Soft corners
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&.Mui-selected': {
                  backgroundColor: 'rgba(0, 227, 150, 0.15)', // Glass green
                  border: '1px solid rgba(0, 227, 150, 0.3)',
                  boxShadow: '0 4px 15px rgba(0, 227, 150, 0.15)', // Glow
                  '&:hover': {
                    backgroundColor: 'rgba(0, 227, 150, 0.25)',
                  },
                },
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  transform: 'translateX(5px)', // Dynamic interaction
                },
                color: currentPage === item.id ? '#00E396' : '#94a3b8',
              }}
            >
              <ListItemIcon sx={{
                color: currentPage === item.id ? '#00E396' : '#64748b',
                minWidth: 40,
                transition: 'color 0.3s ease',
                filter: currentPage === item.id ? 'drop-shadow(0 0 5px rgba(0,227,150,0.5))' : 'none'
              }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontWeight: currentPage === item.id ? 600 : 400,
                  fontSize: '0.95rem'
                }}
              />
            </ListItemButton>

            {item.id === 'map' && (
              <>
                <ListItemButton
                  selected={currentPage === 'task-definition'}
                  onClick={() => onNavigate('task-definition')}
                  sx={{
                    mx: 1.5,
                    my: 0.5,
                    borderRadius: '12px',
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(0, 227, 150, 0.15)',
                      border: '1px solid rgba(0, 227, 150, 0.3)',
                      boxShadow: '0 4px 15px rgba(0, 227, 150, 0.15)',
                    },
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      transform: 'translateX(5px)',
                    },
                    color: currentPage === 'task-definition' ? '#00E396' : '#94a3b8',
                  }}
                >
                  <ListItemIcon sx={{
                    color: currentPage === 'task-definition' ? '#00E396' : '#64748b',
                    minWidth: 40
                  }}>
                    <AssignmentIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Task Definition" primaryTypographyProps={{ fontSize: '0.9rem' }} />
                </ListItemButton>
              </>
            )}
          </React.Fragment>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

      <List>
        <ListItemButton sx={{ color: 'white' }}>
          <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
            <PersonIcon />
          </ListItemIcon>
          <ListItemText
            primary={user?.username || "Username"}
            secondary={user?.role || "User"}
            secondaryTypographyProps={{ sx: { color: 'rgba(255,255,255,0.6)' } }}
          />
        </ListItemButton>
        <ListItemButton
          sx={{ color: 'white' }}
          onClick={logout} // Call logout function
        >
          <ListItemIcon sx={{ color: 'white', minWidth: 40 }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </List>
    </Drawer>
  );
};
