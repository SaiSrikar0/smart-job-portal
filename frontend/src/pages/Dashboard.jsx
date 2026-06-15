import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Button, LinearProgress, Stack, Chip, Divider, Avatar, Alert, CircularProgress } from '@mui/material';
import { UploadFile, Assignment, Event, AutoAwesome, CheckCircle, TrendingUp } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const Dashboard = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    applied: 0,
    interviews: 0,
  });

  useEffect(() => {
    fetchRecommendations();
    fetchApplications();
  }, []);

  const fetchRecommendations = async () => {
    setLoadingJobs(true);
    try {
      const res = await api.get('/ai/recommend-jobs');
      if (res.data.success) {
        setRecommendedJobs(res.data.jobs.slice(0, 5)); // show top 5
      }
    } catch (err) {
      console.warn('Failed to load recommendations:', err.message);
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/candidate');
      if (res.data.success) {
        const apps = res.data.applications;
        setApplications(apps);
        
        const appliedCount = apps.length;
        const interviewCount = apps.filter(app => app.status === 'interview').length;
        
        setStats({
          applied: appliedCount,
          interviews: interviewCount,
        });
      }
    } catch (err) {
      console.warn('Failed to load applications:', err.message);
    }
  };

  const handleResumeUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file only.');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/ai/parse-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setSuccess('Resume parsed and profile updated successfully!');
        await refreshProfile();
        fetchRecommendations(); // reload suggestions matching new skills
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Resume parsing failed. Using standard profile.');
    } finally {
      setUploading(false);
    }
  };

  // Prepare chart data based on application statuses
  const getChartData = () => {
    const statusCounts = {
      Applied: 0,
      Screening: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0
    };
    
    applications.forEach(app => {
      const status = app.status;
      const formattedStatus = status.charAt(0).toUpperCase() + status.slice(1);
      if (statusCounts[formattedStatus] !== undefined) {
        statusCounts[formattedStatus]++;
      }
    });

    return Object.keys(statusCounts).map(key => ({
      status: key,
      count: statusCounts[key]
    }));
  };

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Welcome, {user?.name}!
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Here is your job application funnel and AI-driven match score summary.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            variant="contained"
            component="label"
            startIcon={uploading ? <CircularProgress size={20} color="inherit" /> : <UploadFile />}
            disabled={uploading}
          >
            {uploading ? 'Parsing Resume...' : 'Upload Resume'}
            <input type="file" hidden accept=".pdf" onChange={handleResumeUpload} />
          </Button>
        </Stack>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      {/* Stats Cards Grid */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Applied Jobs</Typography>
                <Assignment color="primary" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.applied}</Typography>
              <Typography variant="caption" color="text.secondary">Total job listings applied</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Interviews</Typography>
                <Event color="secondary" />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{stats.interviews}</Typography>
              <Typography variant="caption" color="text.secondary">Scheduled coding/behavioral</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ position: 'relative' }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Profile Completion</Typography>
                <CheckCircle color="success" />
              </Stack>
              <Typography variant="h3" fontWeight={800} mb={1}>{profile?.profileCompletion || 0}%</Typography>
              <LinearProgress 
                variant="determinate" 
                value={profile?.profileCompletion || 0} 
                color="success"
                sx={{ height: 6, borderRadius: 3 }}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>ATS Matching Rate</Typography>
                <TrendingUp sx={{ color: '#fbbf24' }} />
              </Stack>
              <Typography variant="h3" fontWeight={800}>{profile?.atsScore || 75}%</Typography>
              <Typography variant="caption" color="text.secondary">Calculated from extracted skills</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Recommended Jobs */}
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                <AutoAwesome color="primary" />
                <Typography variant="h5" fontWeight={700}>AI Recommended Jobs</Typography>
              </Stack>
              <Divider sx={{ mb: 2 }} />

              {loadingJobs ? (
                <Box display="flex" justifyContent="center" py={10}>
                  <CircularProgress />
                </Box>
              ) : recommendedJobs.length === 0 ? (
                <Box py={5} textAlign="center">
                  <Typography color="text.secondary" mb={2}>No jobs recommended yet.</Typography>
                  <Button variant="outlined" onClick={() => navigate('/profile')}>Complete Profile Details</Button>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {recommendedJobs.map(({ job, matchPercentage, reason }) => (
                    <Box 
                      key={job._id}
                      p={2}
                      borderRadius={2}
                      border="1px solid rgba(255, 255, 255, 0.06)"
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: 'rgba(255, 255, 255, 0.02)',
                        }
                      }}
                      onClick={() => navigate(`/jobs/${job._id}`)}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={700}>{job.title}</Typography>
                          <Typography variant="body2" color="text.secondary">{job.company} • {job.location}</Typography>
                        </Box>
                        <Chip 
                          label={`${matchPercentage}% Match`} 
                          color={matchPercentage > 80 ? 'success' : matchPercentage > 60 ? 'warning' : 'primary'}
                          size="small"
                        />
                      </Stack>
                      <Typography variant="caption" color="primary.light" display="block" sx={{ mt: 1 }}>
                        Reason: {reason}
                      </Typography>
                    </Box>
                  ))}
                  <Button variant="text" onClick={() => navigate('/jobs')} fullWidth>
                    Search More Job Listings
                  </Button>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Charts & Funnel */}
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h5" fontWeight={700} mb={2}>Application Status Funnel</Typography>
              <Divider sx={{ mb: 2 }} />
              
              {applications.length === 0 ? (
                <Box py={8} textAlign="center">
                  <Typography color="textSecondary">Applications statistics will display here once you apply for a job.</Typography>
                </Box>
              ) : (
                <Box height={280}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getChartData()} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                      <XAxis dataKey="status" stroke="#9ca3af" fontSize={12} tickLine={false} />
                      <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.18)' }}
                        labelStyle={{ fontWeight: 600 }}
                      />
                      <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={25} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
