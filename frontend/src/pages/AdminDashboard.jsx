import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Button, Stack, Divider, CircularProgress } from '@mui/material';
import { Group, Work, Assignment, Security, PrivacyTip } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import api from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCandidates: 0,
    totalRecruiters: 0,
    totalJobs: 0,
    totalApplications: 0,
    growthData: [],
    applicationFunnel: []
  });

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="calc(100vh - 64px)">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Admin Control Center
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor system metrics, audit user registration volumes, and review safety compliance reports.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" color="primary" onClick={() => navigate('/admin-users')} startIcon={<Group />}>
            Manage Users
          </Button>
          <Button variant="contained" color="error" onClick={() => navigate('/admin-jobs')} startIcon={<PrivacyTip />}>
            Moderation
          </Button>
        </Stack>
      </Box>

      {/* Admin Stats Grid */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Total Accounts</Typography>
                <Group color="primary" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.totalUsers}</Typography>
              <Typography variant="caption" color="text.secondary">
                {stats.totalCandidates} Candidates / {stats.totalRecruiters} Recruiters
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Total Jobs</Typography>
                <Work color="secondary" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.totalJobs}</Typography>
              <Typography variant="caption" color="text.secondary">Active postings on board</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Total Applications</Typography>
                <Assignment color="info" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.totalApplications}</Typography>
              <Typography variant="caption" color="text.secondary">Candidates applications matching jobs</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Security Policy</Typography>
                <Security color="success" />
              </Stack>
              <Typography variant="h5" fontWeight={700} sx={{ py: 1 }}>Active</Typography>
              <Typography variant="caption" color="text.secondary">Helmet, CORS, Rate Limiters loaded</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Analytics Charts */}
      <Grid container spacing={3}>
        {/* User Growth Line Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h5" fontWeight={700} mb={2}>User Registrations Trend</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.growthData} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.18)' }}
                      labelStyle={{ fontWeight: 600 }}
                    />
                    <Line type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={3} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Application Funnel Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h5" fontWeight={700} mb={2}>Global Application Status Distribution</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.applicationFunnel} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.18)' }}
                      labelStyle={{ fontWeight: 600 }}
                    />
                    <Bar dataKey="count" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={25} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
