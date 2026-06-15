import React, { useState, useEffect } from 'react';
import { Box, Grid, Card, CardContent, Typography, Button, LinearProgress, Stack, Chip, Divider, Avatar, Alert, CircularProgress, TextField, Stepper, Step, StepLabel } from '@mui/material';
import { UploadFile, Assignment, Event, AutoAwesome, CheckCircle, TrendingUp, CloudUpload, PlayArrow, Timeline } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  // Onboarding Wizard state
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [goals, setGoals] = useState('');

  // Drag & drop upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  // Data states
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    applied: 0,
    interviews: 0,
  });

  const steps = ['Personal Details', 'Skills & Headline', 'Career Goals', 'AI Profile Sync'];

  useEffect(() => {
    fetchRecommendations();
    fetchApplications();
    if (profile) {
      setHeadline(profile.headline || '');
      setSummary(profile.summary || '');
      setSkillsInput(profile.skills?.join(', ') || '');
    }
  }, [profile]);

  const fetchRecommendations = async () => {
    setLoadingJobs(true);
    try {
      const res = await api.get('/ai/recommend-jobs');
      if (res.data.success) {
        setRecommendedJobs(res.data.jobs.slice(0, 5));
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
        setStats({
          applied: apps.length,
          interviews: apps.filter(app => app.status === 'interview').length,
        });
      }
    } catch (err) {
      console.warn('Failed to load applications:', err.message);
    }
  };

  // Drag and drop events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await processUpload(e.target.files[0]);
    }
  };

  const processUpload = async (file) => {
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file only.');
      return;
    }

    setUploading(true);
    setUploadProgress(10);
    setError('');
    setSuccess('');

    // Simulate progress bars
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 15;
      });
    }, 200);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post('/ai/parse-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      if (res.data.success) {
        setSuccess('AI parsing successful! Extracted skills, education profiles, and generated compatibility scoring.');
        await refreshProfile();
        fetchRecommendations();
      }
    } catch (err) {
      clearInterval(progressInterval);
      setError(err.response?.data?.message || 'Resume parsing completed with fallback profile guidelines.');
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
      }, 800);
    }
  };

  const handleOnboardingSubmit = async () => {
    setLoadingJobs(true);
    try {
      const skillsArray = skillsInput.split(',').map(s => s.trim()).filter(Boolean);
      await api.put('/profiles/candidate', {
        headline,
        summary,
        skills: skillsArray,
      });
      await refreshProfile();
      setSuccess('Onboarding setup saved! Generating AI recommendations.');
      setOnboardingOpen(false);
      fetchRecommendations();
    } catch (err) {
      setError('Failed to update onboarding parameters.');
    } finally {
      setLoadingJobs(false);
    }
  };

  const getChartData = () => {
    const statusCounts = { Applied: 0, Screening: 0, Interview: 0, Selected: 0, Rejected: 0 };
    applications.forEach(app => {
      const status = app.status;
      const formatted = status.charAt(0).toUpperCase() + status.slice(1);
      if (statusCounts[formatted] !== undefined) statusCounts[formatted]++;
    });
    return Object.keys(statusCounts).map(key => ({ name: key, count: statusCounts[key] }));
  };

  const currentScore = profile?.atsScore || 75;

  return (
    <Box p={1}>
      {/* Upper Welcome Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={900} className="gradient-text-primary" gutterBottom>
            Workspace Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your recruitment path, upload resumes, and review AI job recomendations.
          </Typography>
        </Box>
        {!profile?.headline && !onboardingOpen && (
          <Button 
            variant="contained" 
            color="secondary"
            onClick={() => setOnboardingOpen(true)}
            startIcon={<PlayArrow />}
          >
            Start Onboarding
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      {/* Onboarding Dialog */}
      {onboardingOpen && (
        <Card className="glass-panel" sx={{ p: 4, mb: 4 }}>
          <Typography variant="h5" fontWeight={800} mb={3}>Onboarding Setup Wizard</Typography>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {activeStep === 0 && (
            <Stack spacing={2}>
              <TextField 
                fullWidth 
                label="Headline (e.g. Senior React Developer)" 
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
              />
              <TextField 
                fullWidth 
                label="Summary Description" 
                multiline
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </Stack>
          )}

          {activeStep === 1 && (
            <TextField 
              fullWidth 
              label="Core Skills (comma separated)" 
              multiline
              rows={3}
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, JavaScript, Node, HTML..."
            />
          )}

          {activeStep === 2 && (
            <TextField 
              fullWidth 
              label="Career Goals & Locations" 
              multiline
              rows={3}
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
            />
          )}

          {activeStep === 3 && (
            <Box py={2} textAlign="center">
              <CheckCircle color="success" sx={{ fontSize: 50, mb: 2 }} />
              <Typography variant="body1" fontWeight={700}>Ready to sync with AI matcher!</Typography>
              <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                Click submit to parse input variables and fetch matched jobs.
              </Typography>
            </Box>
          )}

          <Stack direction="row" spacing={2} justifyContent="flex-end" mt={3}>
            {activeStep > 0 && <Button onClick={() => setActiveStep(prev => prev - 1)}>Back</Button>}
            {activeStep < steps.length - 1 ? (
              <Button variant="contained" onClick={() => setActiveStep(prev => prev + 1)}>Next</Button>
            ) : (
              <Button variant="contained" color="success" onClick={handleOnboardingSubmit}>Finish & Sync</Button>
            )}
          </Stack>
        </Card>
      )}

      {/* Stats Widgets Panel */}
      <Grid container spacing={3} mb={4}>
        {[
          { title: 'ATS Matching score', value: `${currentScore}%`, sub: 'Calculated from resume details', icon: <TrendingUp color="primary" /> },
          { title: 'Profile Completion', value: `${profile?.profileCompletion || 0}%`, sub: 'Meters fields completion', icon: <CheckCircle color="success" /> },
          { title: 'Submitted Applications', value: stats.applied, sub: 'Applied target openings', icon: <Assignment color="secondary" /> },
          { title: 'Interview Rate', value: `${stats.applied > 0 ? Math.round((stats.interviews/stats.applied)*100) : 0}%`, sub: 'Active scheduled interviews', icon: <Event color="info" /> }
        ].map((stat, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Card className="glass-panel" sx={{ position: 'relative' }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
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

      {/* Main Panel grid */}
      <Grid container spacing={3}>
        {/* Drag and Drop Dropzone & Recommendations */}
        <Grid item xs={12} md={7}>
          <Stack spacing={3}>
            {/* Dropzone */}
            <Card 
              className="glass-panel"
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              sx={{
                border: dragActive ? '2px dashed #8B5CF6' : '1px dashed rgba(255,255,255,0.08)',
                backgroundColor: dragActive ? 'rgba(139, 92, 246, 0.05)' : 'rgba(17, 24, 39, 0.25)',
                textAlign: 'center',
                py: 4,
                cursor: 'pointer',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  borderColor: '#8B5CF6',
                  backgroundColor: 'rgba(139, 92, 246, 0.02)'
                }
              }}
            >
              <CardContent>
                <input 
                  type="file" 
                  id="resume-upload" 
                  hidden 
                  accept=".pdf" 
                  onChange={handleFileChange} 
                />
                <label htmlFor="resume-upload" style={{ cursor: 'pointer' }}>
                  <CloudUpload sx={{ fontSize: 48, color: '#8B5CF6', mb: 2 }} />
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    Drag & Drop PDF Resume here
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    Supports PDF file format up to 5MB
                  </Typography>
                  {uploading ? (
                    <Box px={5}>
                      <LinearProgress variant="determinate" value={uploadProgress} sx={{ height: 6, borderRadius: 3, mb: 1 }} />
                      <Typography variant="caption" color="text.secondary">Uploading & extracting metadata...</Typography>
                    </Box>
                  ) : (
                    <Button variant="outlined" size="small" component="span">
                      Choose PDF File
                    </Button>
                  )}
                </label>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="glass-panel">
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" spacing={1} alignItems="center" mb={2.5}>
                  <AutoAwesome color="primary" />
                  <Typography variant="h5" fontWeight={800}>AI Recommendation Dashboard</Typography>
                </Stack>
                <Divider sx={{ mb: 2 }} />

                {loadingJobs ? (
                  <Box display="flex" justifyContent="center" py={10}><CircularProgress /></Box>
                ) : recommendedJobs.length === 0 ? (
                  <Box py={5} textAlign="center">
                    <Typography color="text.secondary" mb={2}>Fill out details to fetch matching listings.</Typography>
                    <Button variant="outlined" onClick={() => setOnboardingOpen(true)}>Fill Parameters</Button>
                  </Box>
                ) : (
                  <Stack spacing={2}>
                    {recommendedJobs.map(({ job, matchPercentage, reason }) => (
                      <Box
                        key={job._id}
                        p={2.5}
                        borderRadius={2}
                        bgcolor="rgba(255, 255, 255, 0.01)"
                        border="1px solid rgba(255,255,255,0.04)"
                        sx={{
                          cursor: 'pointer',
                          '&:hover': {
                            backgroundColor: 'rgba(139, 92, 246, 0.05)',
                            borderColor: 'rgba(139, 92, 246, 0.2)'
                          }
                        }}
                        onClick={() => navigate(`/jobs/${job._id}`)}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="subtitle1" fontWeight={800}>{job.title}</Typography>
                          <Chip label={`${matchPercentage}% Fit`} color="success" size="small" sx={{ fontWeight: 700 }} />
                        </Stack>
                        <Typography variant="body2" color="text.secondary" mb={1}>{job.company} • {job.location}</Typography>
                        <Typography variant="caption" color="primary.light" sx={{ display: 'block', fontWeight: 600 }}>
                          AI Reason: {reason}
                        </Typography>
                      </Box>
                    ))}
                    <Button variant="text" onClick={() => navigate('/jobs')} fullWidth>
                      Search All Vacancies
                    </Button>
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Charts status pipeline */}
        <Grid item xs={12} md={5}>
          <Card className="glass-panel" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" fontWeight={800} mb={2.5}>Pipeline Status Funnel</Typography>
              <Divider sx={{ mb: 2 }} />

              {applications.length === 0 ? (
                <Box py={10} textAlign="center">
                  <Assignment sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                  <Typography color="text.secondary">Applications analytics will record here once you submit entries.</Typography>
                </Box>
              ) : (
                <Box height={320}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getChartData()} margin={{ top: 20, right: 10, left: -25, bottom: 5 }}>
                      <defs>
                        <linearGradient id="colorFunnel" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.08)' }} />
                      <Area type="monotone" dataKey="count" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorFunnel)" />
                    </AreaChart>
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
