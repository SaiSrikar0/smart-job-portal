import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Button, Stack, Chip, Divider, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress, Alert, IconButton } from '@mui/material';
import { AddBox, Work, Assignment, Event, PieChart as PieIcon, ArrowForward, CheckCircle, Cancel } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import { motion } from 'framer-motion';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [success, setSuccess] = useState('');
  const [stats, setStats] = useState({
    jobsPosted: 0,
    appsReceived: 0,
    interviews: 0,
    successRate: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const jobsRes = await api.get('/jobs/recruiter/myjobs');
      let myJobs = [];
      if (jobsRes.data.success) {
        myJobs = jobsRes.data.jobs;
        setJobs(myJobs);
      }

      let allApps = [];
      for (const job of myJobs) {
        const appsRes = await api.get(`/jobs/${job._id}/applications`);
        if (appsRes.data.success) {
          const jobApps = appsRes.data.applications.map(app => ({
            ...app,
            jobTitle: job.title
          }));
          allApps = [...allApps, ...jobApps];
        }
      }
      
      allApps.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
      setApplications(allApps);

      const jobCount = myJobs.length;
      const appCount = allApps.length;
      const interviewCount = allApps.filter(app => app.status === 'interview').length;
      const selectedCount = allApps.filter(app => app.status === 'selected').length;
      const successRate = appCount > 0 ? Math.round((selectedCount / appCount) * 100) : 0;

      setStats({
        jobsPosted: jobCount,
        appsReceived: appCount,
        interviews: interviewCount,
        successRate
      });

    } catch (err) {
      console.error('Failed to load recruiter analytics:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      const res = await api.put(`/applications/${appId}/status`, { status: newStatus });
      if (res.data.success) {
        setSuccess(`Applicant marked as ${newStatus} successfully.`);
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Failed to update status:', err.message);
    }
  };

  const getChartData = () => {
    return jobs.map(job => {
      const count = applications.filter(app => app.jobId === job._id || app.jobId?._id === job._id).length;
      return {
        name: job.title.length > 15 ? job.title.substring(0, 12) + '...' : job.title,
        Applications: count
      };
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="calc(100vh - 64px)">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={900} className="gradient-text-primary" gutterBottom>
            Recruiting Center
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Post target roles, audit matching credentials, and schedule active interviews.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddBox />}
          onClick={() => navigate('/post-job')}
          sx={{ py: 1.2 }}
        >
          Post Job Opening
        </Button>
      </Box>

      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      {/* Recruiter Stats Cards */}
      <Grid container spacing={3} mb={4}>
        {[
          { title: 'Jobs Posted', value: stats.jobsPosted, sub: 'Active corporate positions', icon: <Work color="primary" /> },
          { title: 'Applications', value: stats.appsReceived, sub: 'Matching candidate profiles', icon: <Assignment color="secondary" /> },
          { title: 'Interviews Scheduled', value: stats.interviews, sub: 'Mock/technical stages', icon: <Event color="info" /> },
          { title: 'Hiring Success Rate', value: `${stats.successRate}%`, sub: 'Selection-to-applicant ratio', icon: <PieIcon color="success" /> }
        ].map((stat, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Card className="glass-panel">
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                  <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>{stat.title}</Typography>
                  {stat.icon}
                </Stack>
                <Typography variant="h3" fontWeight={900}>{stat.value}</Typography>
                <Typography variant="caption" color="text.disabled">{stat.sub}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Main dashboard content grids */}
      <Grid container spacing={3}>
        {/* Applications Per Posting Chart */}
        <Grid item xs={12} md={6}>
          <Card className="glass-panel" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={800} mb={2.5}>Applications Volume Per Job</Typography>
              <Divider sx={{ mb: 2 }} />
              {jobs.length === 0 ? (
                <Box py={10} textAlign="center" color="text.disabled">
                  Post a job opening to begin tracking submission analytics.
                </Box>
              ) : (
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getChartData()} margin={{ top: 20, right: 10, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.08)' }} />
                      <Bar dataKey="Applications" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={25} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Applicant Management Table */}
        <Grid item xs={12} md={6}>
          <Card className="glass-panel" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={800} mb={2.5}>Recent Candidate Submissions</Typography>
              <Divider sx={{ mb: 2 }} />
              
              {applications.length === 0 ? (
                <Box py={10} textAlign="center" color="text.disabled">
                  No candidate submissions recorded.
                </Box>
              ) : (
                <TableContainer component={Paper} sx={{ backgroundColor: 'transparent', boxShadow: 'none', border: 'none' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 800 }}>Candidate</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Role</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>Score</TableCell>
                        <TableCell sx={{ fontWeight: 800 }} align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {applications.slice(0, 5).map((app) => (
                        <TableRow key={app._id} sx={{ '&:last-child cell, &:last-child th': { border: 0 } }}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700}>{app.candidateId?.name || 'Candidate'}</Typography>
                          </TableCell>
                          <TableCell>{app.jobTitle}</TableCell>
                          <TableCell>
                            <Chip 
                              label={`${app.matchScore}%`} 
                              color={app.matchScore > 80 ? 'success' : 'warning'} 
                              size="small"
                              sx={{ fontWeight: 700, borderRadius: 1 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              {app.status === 'applied' && (
                                <IconButton 
                                  size="small" 
                                  color="success" 
                                  onClick={() => handleUpdateStatus(app._id, 'screening')}
                                  title="Shortlist"
                                >
                                  <CheckCircle fontSize="small" />
                                </IconButton>
                              )}
                              {app.status !== 'rejected' && app.status !== 'selected' && (
                                <IconButton 
                                  size="small" 
                                  color="error" 
                                  onClick={() => handleUpdateStatus(app._id, 'rejected')}
                                  title="Reject"
                                >
                                  <Cancel fontSize="small" />
                                </IconButton>
                              )}
                              <Button
                                size="small"
                                onClick={() => navigate(`/jobs/${app.jobId?._id || app.jobId}`)}
                                endIcon={<ArrowForward sx={{ fontSize: 12 }} />}
                              >
                                Details
                              </Button>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RecruiterDashboard;
