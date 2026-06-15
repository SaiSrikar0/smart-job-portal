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
  Gavel,
  Assessment,
  School,
  Psychology,
  SmartToy
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const drawerWidth = 240;

const Sidebar = ({ open, variant = 'persistent', onToggleCopilot }) => {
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
          { text: 'Search Jobs', icon: <Search />, path: '/jobs' },
          { text: 'ATS Analyzer', icon: <Assessment />, path: '/ats-analyzer' },
          { text: 'Resume Intelligence', icon: <School />, path: '/resume-intelligence' },
          { text: 'Interview Prep', icon: <Psychology />, path: '/interview-prep' },
          { text: 'Applications', icon: <Assignment />, path: '/applications' },
          { text: 'AI Copilot', icon: <SmartToy />, action: onToggleCopilot },
          { text: 'My Profile', icon: <Person />, path: '/profile' },
          { text: 'Settings', icon: <Settings />, path: '/settings' },
        ];
      case 'recruiter':
        return [
          { text: 'Dashboard', icon: <Dashboard />, path: '/recruiter-dashboard' },
          { text: 'Post a Job', icon: <AddBox />, path: '/post-job' },
          { text: 'Manage Jobs', icon: <Work />, path: '/manage-jobs' },
          { text: 'Hiring Analytics', icon: <Analytics />, path: '/recruiter-analytics' },
          { text: 'AI Copilot', icon: <SmartToy />, action: onToggleCopilot },
          { text: 'Settings', icon: <Settings />, path: '/settings' },
        ];
      case 'admin':
        return [
          { text: 'Dashboard', icon: <Dashboard />, path: '/admin-dashboard' },
          { text: 'Manage Users', icon: <Group />, path: '/admin-users' },
          { text: 'Moderation', icon: <Gavel />, path: '/admin-jobs' },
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
      
      <Box p={2.5} display="flex" flexDirection="column" alignItems="center">
        <Chip 
          label={user.role.toUpperCase()} 
          color={user.role === 'admin' ? 'error' : user.role === 'recruiter' ? 'secondary' : 'primary'} 
          size="small" 
          sx={{ 
            fontWeight: 800, 
            letterSpacing: '0.08em',
            fontSize: '0.7rem',
            px: 1,
            py: 0.5,
            border: '1px solid rgba(255,255,255,0.06)'
          }}
        />
      </Box>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.04)' }} />
      
      <List sx={{ px: 1.5, py: 2 }}>
        {menuItems.map((item) => {
          const isSelected = item.path && location.pathname === item.path;
          return (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                onClick={item.action ? item.action : () => navigate(item.path)}
                selected={isSelected}
                sx={{
                  borderRadius: 2,
                  mb: 0.75,
                  py: 1,
                  px: 1.5,
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(139, 92, 246, 0.08)',
                    color: '#A78BFA',
                    border: '1px solid rgba(139, 92, 246, 0.15)',
                    '&:hover': {
                      backgroundColor: 'rgba(139, 92, 246, 0.12)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: '#A78BFA',
                    },
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    color: '#FFFFFF',
                    '& .MuiListItemIcon-root': {
                      color: '#FFFFFF',
                    }
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isSelected ? '#A78BFA' : 'text.disabled', transition: 'color 0.2s' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{ 
                    fontSize: '0.875rem', 
                    fontWeight: isSelected ? 700 : 500,
                    letterSpacing: '-0.01em'
                  }} 
                />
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
          backgroundColor: '#070A13', // Deep slate sidebar background
          borderRight: '1px solid rgba(255, 255, 255, 0.04)'
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
