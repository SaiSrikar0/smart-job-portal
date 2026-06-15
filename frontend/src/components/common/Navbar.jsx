import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Badge, Menu, MenuItem, Box, Avatar, Tooltip, Dialog, DialogContent, TextField, List, ListItemButton, ListItemIcon, ListItemText, InputAdornment, Chip, Divider } from '@mui/material';
import { Menu as MenuIcon, Notifications as NotificationsIcon, AccountCircle, ExitToApp, Search, Keyboard, DirectionsRun, Dashboard, Work, Assessment, Psychology, Settings, School } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notiAnchorEl, setNotiAnchorEl] = useState(null);

  // Command Palette States
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdSearch, setCmdSearch] = useState('');

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Handle Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  // Command palette items
  const commandItems = [
    { text: 'Go to Dashboard', icon: <Dashboard />, path: user?.role === 'candidate' ? '/dashboard' : user?.role === 'recruiter' ? '/recruiter-dashboard' : '/admin-dashboard', category: 'Navigation' },
    { text: 'Explore Jobs', icon: <Work />, path: '/jobs', category: 'Navigation' },
    { text: 'ATS Compatibility Analyzer', icon: <Assessment />, path: '/ats-analyzer', category: 'AI Tools' },
    { text: 'Resume Intelligence insights', icon: <School />, path: '/resume-intelligence', category: 'AI Tools' },
    { text: 'Interview Preparation', icon: <Psychology />, path: '/interview-prep', category: 'AI Tools' },
    { text: 'My Profile', icon: <AccountCircle />, path: '/profile', category: 'Settings' },
    { text: 'Account Settings', icon: <Settings />, path: '/settings', category: 'Settings' },
    { text: 'Log Out of Platform', icon: <ExitToApp />, action: handleLogout, category: 'Actions' }
  ];

  const filteredCommands = commandItems.filter(item => 
    item.text.toLowerCase().includes(cmdSearch.toLowerCase()) || 
    item.category.toLowerCase().includes(cmdSearch.toLowerCase())
  );

  return (
    <>
      <AppBar 
        position="fixed" 
        sx={{ 
          zIndex: (theme) => theme.zIndex.drawer + 1, 
          background: 'rgba(3, 7, 18, 0.75)', 
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)' 
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box display="flex" alignItems="center">
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={onToggleSidebar}
              sx={{ mr: 2, '&:hover': { backgroundColor: 'rgba(255,255,255,0.04)' } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{
                fontWeight: 900,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 50%, #06B6D4 100%)',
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
            <Box display="flex" alignItems="center" gap={2}>
              {/* Command Palette Search Trigger Button */}
              <Tooltip title="Search or run action (Ctrl+K)">
                <IconButton 
                  onClick={() => setCmdOpen(true)}
                  sx={{ 
                    borderRadius: 2, 
                    px: 2.5, 
                    py: 1, 
                    border: '1px solid rgba(255, 255, 255, 0.08)', 
                    backgroundColor: 'rgba(0, 0, 0, 0.2)',
                    display: { xs: 'none', md: 'flex' },
                    alignItems: 'center',
                    gap: 1.5,
                    color: 'text.secondary',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      borderColor: 'rgba(139, 92, 246, 0.3)'
                    }
                  }}
                >
                  <Search fontSize="small" />
                  <span>Command menu...</span>
                  <Chip 
                    label="Ctrl K" 
                    size="small" 
                    sx={{ 
                      height: 18, 
                      fontSize: '0.65rem', 
                      backgroundColor: 'rgba(255,255,255,0.08)', 
                      color: 'text.secondary',
                      borderRadius: 1,
                      px: 0.5
                    }} 
                  />
                </IconButton>
              </Tooltip>

              <IconButton 
                onClick={() => setCmdOpen(true)} 
                sx={{ display: { xs: 'flex', md: 'none' }, border: '1px solid rgba(255,255,255,0.08)' }} 
                color="inherit"
              >
                <Search fontSize="small" />
              </IconButton>

              <IconButton color="inherit" onClick={handleNotificationClick} sx={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                <Badge badgeContent={unreadCount} color="primary">
                  <NotificationsIcon fontSize="small" />
                </Badge>
              </IconButton>

              {/* Notifications Dropdown */}
              <Menu
                anchorEl={notiAnchorEl}
                open={Boolean(notiAnchorEl)}
                onClose={handleNotiClose}
                PaperProps={{
                  sx: { 
                    width: 320, 
                    maxHeight: 400, 
                    backgroundColor: '#0F172A', 
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 2,
                    boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
                  }
                }}
              >
                <Box px={2.5} py={2} borderBottom="1px solid rgba(255, 255, 255, 0.06)" display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle2" fontWeight={800}>Notifications</Typography>
                  {unreadCount > 0 && <Chip label={`${unreadCount} new`} color="primary" size="small" sx={{ fontSize: '0.7rem', height: 20 }} />}
                </Box>
                
                {notifications.length === 0 ? (
                  <MenuItem sx={{ py: 3, justifyContent: 'center' }}>
                    <Typography variant="body2" color="text.disabled">All caught up!</Typography>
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
                        py: 2, 
                        whiteSpace: 'normal',
                        backgroundColor: n.isRead ? 'transparent' : 'rgba(139, 92, 246, 0.02)',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)'
                      }}
                    >
                      <Box display="flex" flexDirection="column" gap={0.5}>
                        <Typography variant="body2" fontWeight={n.isRead ? 600 : 800} color={n.isRead ? 'text.primary' : 'primary.light'}>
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

              {/* Profile Dropdown Trigger */}
              <Tooltip title="User controls">
                <IconButton onClick={handleMenu} color="inherit" sx={{ p: 0.5, border: '1px solid rgba(255,255,255,0.08)' }}>
                  <Avatar sx={{ width: 28, height: 28, bgcolor: '#8B5CF6', fontSize: '0.8rem', fontWeight: 800 }}>
                    {user.name.charAt(0).toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>
              
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                PaperProps={{
                  sx: { 
                    backgroundColor: '#0F172A', 
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 2,
                    minWidth: 150
                  }
                }}
              >
                <MenuItem onClick={handleProfileClick} sx={{ fontWeight: 600 }}>
                  <AccountCircle sx={{ mr: 1.5, fontSize: 18, color: 'text.secondary' }} /> My Profile
                </MenuItem>
                <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.04)' }} />
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main', fontWeight: 600 }}>
                  <ExitToApp sx={{ mr: 1.5, fontSize: 18 }} /> Logout
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            <Box display="flex" gap={1}>
              <MenuItem onClick={() => navigate('/login')} sx={{ fontWeight: 600 }}>Login</MenuItem>
              <MenuItem onClick={() => navigate('/register')} sx={{ color: 'primary.light', fontWeight: 700 }}>Register</MenuItem>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Command Palette Dialog (Stripe/Linear style) */}
      <Dialog 
        open={cmdOpen} 
        onClose={() => setCmdOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 4,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
            overflow: 'hidden'
          }
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          <TextField
            autoFocus
            fullWidth
            placeholder="Type a command or page to navigate..."
            value={cmdSearch}
            onChange={(e) => setCmdSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: '#8B5CF6', ml: 1, mr: 0.5 }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Chip label="ESC" size="small" sx={{ mr: 1, height: 18, fontSize: '0.65rem', borderRadius: 1 }} />
                </InputAdornment>
              ),
              sx: {
                py: 2,
                fontSize: '1.1rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' }
              }
            }}
          />
          <List sx={{ maxHeight: 350, overflowY: 'auto', p: 1 }}>
            {filteredCommands.length === 0 ? (
              <Box py={4} textAlign="center" color="text.secondary">
                No matching actions or navigation found.
              </Box>
            ) : (
              Object.entries(
                filteredCommands.reduce((acc, curr) => {
                  (acc[curr.category] = acc[curr.category] || []).push(curr);
                  return acc;
                }, {})
              ).map(([category, items]) => (
                <React.Fragment key={category}>
                  <Typography variant="caption" sx={{ display: 'block', px: 2, py: 1, fontWeight: 800, color: '#8B5CF6', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {category}
                  </Typography>
                  {items.map((item, index) => (
                    <ListItemButton
                      key={index}
                      onClick={() => {
                        setCmdOpen(false);
                        if (item.action) {
                          item.action();
                        } else {
                          navigate(item.path);
                        }
                      }}
                      sx={{
                        borderRadius: 2,
                        mx: 1,
                        my: 0.5,
                        '&:hover': {
                          backgroundColor: 'rgba(139, 92, 246, 0.1)',
                          '& .MuiListItemIcon-root': { color: '#A78BFA' }
                        }
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }} />
                      <Keyboard fontSize="small" sx={{ opacity: 0.2 }} />
                    </ListItemButton>
                  ))}
                </React.Fragment>
              ))
            )}
          </List>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Navbar;
