import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Stack, Button, IconButton, Divider, CircularProgress } from '@mui/material';
import { Notifications as NotificationsIcon, CheckCircle, FiberManualRecord } from '@mui/icons-material';
import api from '../services/api';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unread = notifications.filter(n => !n.isRead);
      await Promise.all(unread.map(n => api.put(`/notifications/${n._id}/read`)));
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="calc(100vh - 64px)">
        <CircularProgress />
      </Box>
    );
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>Notifications</Typography>
          <Typography variant="body2" color="text.secondary">
            Keep track of application screening notices, recruiter comments, and system warnings.
          </Typography>
        </Box>
        {unreadCount > 0 && (
          <Button variant="outlined" onClick={handleMarkAllAsRead} startIcon={<CheckCircle />}>
            Mark All as Read
          </Button>
        )}
      </Box>

      {notifications.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <CardContent>
            <NotificationsIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Notifications</Typography>
            <Typography variant="body2" color="text.secondary">
              Your inbox is clean. We'll alert you here when new actions are triggered.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          {notifications.map((n) => (
            <Card 
              key={n._id}
              sx={{ 
                borderLeft: n.isRead ? 'none' : '4px solid #6366f1',
                backgroundColor: n.isRead ? 'rgba(255, 255, 255, 0.01)' : 'rgba(99, 102, 241, 0.03)'
              }}
            >
              <CardContent sx={{ p: '20px !important', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                    {!n.isRead && <FiberManualRecord color="primary" sx={{ fontSize: 12 }} />}
                    <Typography variant="subtitle1" fontWeight={n.isRead ? 600 : 700}>
                      {n.title}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ maxWidth: '600px' }}>
                    {n.message}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                    {new Date(n.createdAt).toLocaleString()}
                  </Typography>
                </Box>
                
                {!n.isRead && (
                  <Button 
                    size="small" 
                    variant="text" 
                    onClick={() => handleMarkAsRead(n._id)}
                  >
                    Mark read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default Notifications;
