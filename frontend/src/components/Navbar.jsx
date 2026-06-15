import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Badge, Menu, MenuItem, Box, Avatar, Tooltip } from '@mui/material';
import { Menu as MenuIcon, Notifications as NotificationsIcon, AccountCircle, ExitToApp } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notiAnchorEl, setNotiAnchorEl] = useState(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Set interval to poll notifications every 30 seconds for simulated real-time notifications
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.notifications.filter(n => !n.isRead).length);
      }
    } catch (err) {
      console.warn('Failed to load notifications:', err.message);
    }
  };

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
    navigate('/login');
  };

  const handleProfileClick = () => {
    handleClose();
    navigate('/profile');
  };

  const handleNotificationClick = (event) => {
    setNotiAnchorEl(event.currentTarget);
  };

  const handleNotiClose = () => {
    setNotiAnchorEl(null);
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AppBar position="sticky" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1, background: '#111827', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Box display="flex" alignItems="center">
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={onToggleSidebar}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{
              fontWeight: 800,
              letterSpacing: '0.02em',
              background: 'linear-gradient(45deg, #818cf8 30%, #ec4899 90%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              cursor: 'pointer'
            }}
            onClick={() => navigate('/')}
          >
            SMART JOB PORTAL
          </Typography>
        </Box>

        {user ? (
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton color="inherit" onClick={handleNotificationClick}>
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>

            {/* Notifications Menu */}
            <Menu
              anchorEl={notiAnchorEl}
              open={Boolean(notiAnchorEl)}
              onClose={handleNotiClose}
              PaperProps={{
                sx: { width: 320, maxHeight: 400, backgroundColor: '#111827', border: '1px solid rgba(255, 255, 255, 0.08)' }
              }}
            >
              <Box px={2} py={1} borderBottom="1px solid rgba(255, 255, 255, 0.08)" display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="subtitle2" fontWeight={600}>Notifications</Typography>
                {unreadCount > 0 && <Typography variant="caption" color="primary">{unreadCount} unread</Typography>}
              </Box>
              
              {notifications.length === 0 ? (
                <MenuItem sx={{ py: 2, justifyContent: 'center' }}>
                  <Typography variant="body2" color="textSecondary">No notifications</Typography>
                </MenuItem>
              ) : (
                notifications.map((n) => (
                  <MenuItem 
                    key={n._id} 
                    onClick={() => {
                      if (!n.isRead) handleMarkAsRead(n._id);
                      handleNotiClose();
                      navigate('/notifications');
                    }}
                    sx={{ 
                      py: 1.5, 
                      whiteSpace: 'normal',
                      backgroundColor: n.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.04)',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)'
                    }}
                  >
                    <Box display="flex" flexDirection="column" gap={0.5}>
                      <Typography variant="body2" fontWeight={n.isRead ? 500 : 700} color={n.isRead ? 'text.primary' : 'primary.light'}>
                        {n.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {n.message}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))
              )}
            </Menu>

            {/* Profile Dropdown */}
            <Tooltip title="Account profile">
              <IconButton onClick={handleMenu} color="inherit">
                <Avatar sx={{ width: 32, height: 32, bgcolor: '#6366f1', fontSize: '0.9rem', fontWeight: 600 }}>
                  {user.name.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>
            
            <Typography variant="body2" fontWeight={600} sx={{ display: { xs: 'none', sm: 'block' }, mr: 1 }}>
              {user.name}
            </Typography>
            
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              PaperProps={{
                sx: { backgroundColor: '#111827', border: '1px solid rgba(255, 255, 255, 0.08)' }
              }}
            >
              <MenuItem onClick={handleProfileClick}>
                <AccountCircle sx={{ mr: 1, fontSize: 20 }} /> Profile
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                <ExitToApp sx={{ mr: 1, fontSize: 20 }} /> Logout
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Box display="flex" gap={1}>
            <MenuItem onClick={() => navigate('/login')}>Login</MenuItem>
            <MenuItem onClick={() => navigate('/register')} sx={{ color: 'primary.light' }}>Register</MenuItem>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
