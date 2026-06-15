import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Button, Stack, Chip, Divider, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, CircularProgress } from '@mui/material';
import { AddBox, Work, Assignment, Event, PieChart as PieIcon, ArrowForward } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../services/api';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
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
      // Fetch recruiter's jobs
      const jobsRes = await api.get('/jobs/recruiter/myjobs');
      let myJobs = [];
      if (jobsRes.data.success) {
        myJobs = jobsRes.data.jobs;
        setJobs(myJobs);
      }

      // Fetch applications for all recruiter's jobs
      let allApps = [];
      for (const job of myJobs) {
        const appsRes = await api.get(`/jobs/${job._id}/applications`);
        if (appsRes.data.success) {
          // Attach job title to application
          const jobApps = appsRes.data.applications.map(app => ({
            ...app,
            jobTitle: job.title
          }));
          allApps = [...allApps, ...jobApps];
        }
      }
      
      // Sort applications by date applied descending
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

  // Prepare chart data: Applications per job posting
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
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Recruiter Center
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your corporate listings, examine semantic candidate fits, and update application status.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<AddBox />}
          onClick={() => navigate('/post-job')}
          sx={{ py: 1.2 }}
        >
          Post a Job
        </Button>
      </Box>

      {/* Recruiter Stats */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Jobs Posted</Typography>
                <Work color="secondary" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.jobsPosted}</Typography>
              <Typography variant="caption" color="text.secondary">Active corporate positions</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Applications</Typography>
                <Assignment color="primary" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.appsReceived}</Typography>
              <Typography variant="caption" color="text.secondary">Submitted matching candidates</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Interviews Scheduled</Typography>
                <Event color="info" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.interviews}</Typography>
              <Typography variant="caption" color="text.secondary">Screening interviews set</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Hiring Success Rate</Typography>
                <PieIcon color="success" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.successRate}%</Typography>
              <Typography variant="caption" color="text.secondary">Selection-to-applicant ratio</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Grid */}
      <Grid container spacing={3}>
        {/* Applications per Job Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h5" fontWeight={700} mb={2}>Applications Volume Per Posting</Typography>
              <Divider sx={{ mb: 2 }} />
              {jobs.length === 0 ? (
                <Box py={8} textAlign="center">
                  <Typography color="text.secondary">Post a job to begin compiling applications telemetry.</Typography>
                </Box>
              ) : (
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getChartData()} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                      <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.18)' }}
                        labelStyle={{ fontWeight: 600 }}
                      />
                      <Bar dataKey="Applications" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={25} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Applications Table */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h5" fontWeight={700} mb={2}>Recent Applicants</Typography>
              <Divider sx={{ mb: 2 }} />
              
              {applications.length === 0 ? (
                <Box py={8} textAlign="center">
                  <Typography color="text.secondary">No candidate applications submitted yet.</Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} sx={{ backgroundColor: 'transparent', boxShadow: 'none' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Candidate</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Role Applied</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>ATS Score</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="right">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {applications.slice(0, 5).map((app) => (
                        <TableRow key={app._id} sx={{ '&:last-child cell, &:last-child th': { border: 0 } }}>
                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>{app.candidateId?.name || 'Candidate'}</Typography>
                          </TableCell>
                          <TableCell>{app.jobTitle}</TableCell>
                          <TableCell>
                            <Chip 
                              label={`${app.matchScore}%`} 
                              color={app.matchScore > 85 ? 'success' : app.matchScore > 70 ? 'warning' : 'default'} 
                              size="small"
                              sx={{ fontWeight: 600 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={app.status.toUpperCase()} 
                              color={app.status === 'selected' ? 'success' : app.status === 'rejected' ? 'error' : app.status === 'interview' ? 'info' : 'warning'} 
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              color="secondary"
                              onClick={() => navigate(`/jobs/${app.jobId?._id || app.jobId}`)}
                              endIcon={<ArrowForward sx={{ fontSize: 14 }} />}
                            >
                              Details
                            </Button>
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
