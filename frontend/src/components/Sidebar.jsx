import React from 'react';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Divider, Box, Chip } from '@mui/material';
import { 
  Dashboard, 
  Person, 
  Search, 
  Assignment, 
  Notifications, 
  Settings, 
  AddBox, 
  Work, 
  Group, 
  Analytics, 
  Gavel 
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 240;

const Sidebar = ({ open, variant = 'persistent' }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  // Render navigation links based on user role
  const getNavItems = () => {
    switch (user.role) {
      case 'candidate':
        return [
          { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
          { text: 'My Profile', icon: <Person />, path: '/profile' },
          { text: 'Search Jobs', icon: <Search />, path: '/jobs' },
          { text: 'Applications', icon: <Assignment />, path: '/applications' },
          { text: 'Notifications', icon: <Notifications />, path: '/notifications' },
          { text: 'Settings', icon: <Settings />, path: '/settings' },
        ];
      case 'recruiter':
        return [
          { text: 'Dashboard', icon: <Dashboard />, path: '/recruiter-dashboard' },
          { text: 'Post a Job', icon: <AddBox />, path: '/post-job' },
          { text: 'Manage Jobs', icon: <Work />, path: '/manage-jobs' },
          { text: 'Analytics', icon: <Analytics />, path: '/recruiter-analytics' },
          { text: 'Notifications', icon: <Notifications />, path: '/notifications' },
          { text: 'Settings', icon: <Settings />, path: '/settings' },
        ];
      case 'admin':
        return [
          { text: 'Dashboard', icon: <Dashboard />, path: '/admin-dashboard' },
          { text: 'Manage Users', icon: <Group />, path: '/admin-users' },
          { text: 'Moderation', icon: <Gavel />, path: '/admin-jobs' },
          { text: 'Notifications', icon: <Notifications />, path: '/notifications' },
          { text: 'Settings', icon: <Settings />, path: '/settings' },
        ];
      default:
        return [];
    }
  };

  const menuItems = getNavItems();

  const drawerContent = (
    <Box sx={{ overflow: 'auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Space for the Toolbar overlay */}
      <Toolbar sx={{ height: 64 }} />
      
      <Box p={2} display="flex" flexDirection="column" alignItems="center">
        <Chip 
          label={user.role.toUpperCase()} 
          color={user.role === 'admin' ? 'error' : user.role === 'recruiter' ? 'secondary' : 'primary'} 
          size="small" 
          fontWeight={700}
          sx={{ mb: 1, letterSpacing: '0.05em' }}
        />
      </Box>
      <Divider />
      
      <List>
        {menuItems.map((item) => {
          const isSelected = location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                onClick={() => navigate(item.path)}
                selected={isSelected}
                sx={{
                  mx: 1,
                  borderRadius: 1,
                  mb: 0.5,
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(99, 102, 241, 0.12)',
                    color: '#818cf8',
                    '&:hover': {
                      backgroundColor: 'rgba(99, 102, 241, 0.18)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: '#818cf8',
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: isSelected ? '#818cf8' : 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isSelected ? 600 : 500 }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant={variant}
      open={open}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { 
          width: drawerWidth, 
          boxSizing: 'border-box', 
          backgroundColor: '#111827',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)'
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
