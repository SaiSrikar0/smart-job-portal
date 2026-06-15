import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, Button, Stack, Chip, Divider, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, MenuItem, Select, FormControl, InputLabel, CircularProgress } from '@mui/material';
import { Room, Work, MonetizationOn, AutoAwesome, AssignmentInd, School, Psychology, BorderColor, DeleteForever, CheckCircle, Cancel } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // AI Modal States
  const [atsResult, setAtsResult] = useState(null);
  const [atsOpen, setAtsOpen] = useState(false);
  const [applying, setApplying] = useState(false);

  const [skillGap, setSkillGap] = useState(null);
  const [gapOpen, setGapOpen] = useState(false);
  const [loadingGap, setLoadingGap] = useState(false);

  const [questions, setQuestions] = useState(null);
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // Recruiter actions
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/jobs/${id}`);
      if (res.data.success) {
        setJob(res.data.job);
        
        // If recruiter, fetch applicants for this job
        if (user && (user.role === 'recruiter' || user.role === 'admin')) {
          fetchApplicants();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async () => {
    try {
      const res = await api.get(`/jobs/${id}/applications`);
      if (res.data.success) {
        setApplicants(res.data.applications);
      }
    } catch (err) {
      console.warn('Failed to load applicants:', err.message);
    }
  };

  const handleApply = async () => {
    setApplying(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/applications', { jobId: job._id });
      if (res.data.success) {
        setSuccess('Application submitted successfully!');
        
        // Fetch ATS results using the fallback or real API
        try {
          const profileRes = await api.get('/auth/profile');
          const profile = profileRes.data.profile;
          
          const atsRes = await api.post('http://localhost:8000/ats-score', {
            resume_text: [profile.headline, profile.summary, profile.skills.join(', '), profile.experience.map(e => `${e.role}: ${e.description}`).join(' ')].join(' '),
            job_skills: job.skillsRequired
          });
          
          setAtsResult(atsRes.data);
          setAtsOpen(true);
        } catch (atsErr) {
          // Fallback response matching structure
          setAtsResult({
            score: res.data.application.matchScore,
            matchedSkills: job.skillsRequired.filter(js => profileRes.data.profile.skills.some(cs => cs.toLowerCase().includes(js.toLowerCase()))),
            missingSkills: job.skillsRequired.filter(js => !profileRes.data.profile.skills.some(cs => cs.toLowerCase().includes(js.toLowerCase()))),
            suggestions: ["Focus on listing specific tech skills.", "Elaborate project descriptions."]
          });
          setAtsOpen(true);
        }
        
        fetchJobDetails(); // reload to update application buttons
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setApplying(false);
    }
  };

  const handleFetchSkillGap = async () => {
    setLoadingGap(true);
    setGapOpen(true);
    try {
      const res = await api.get(`/ai/skill-gap/${job._id}`);
      if (res.data.success) {
        setSkillGap(res.data.skillGap);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingGap(false);
    }
  };

  const handleFetchQuestions = async () => {
    setLoadingQuestions(true);
    setQuestionsOpen(true);
    try {
      const res = await api.get(`/ai/interview-questions/${job._id}`, {
        params: { difficulty }
      });
      if (res.data.success) {
        setQuestions(res.data.questions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      const res = await api.put(`/applications/${appId}/status`, { status: newStatus });
      if (res.data.success) {
        setSuccess(`Application marked as ${newStatus}`);
        fetchApplicants();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update application status.');
    }
  };

  const handleDeleteJob = async () => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      try {
        const res = await api.delete(`/jobs/${job._id}`);
        if (res.data.success) {
          navigate('/manage-jobs');
        }
      } catch (err) {
        setError('Failed to delete job posting.');
      }
    }
  };

  if (loading || !job) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="calc(100vh - 64px)">
        <CircularProgress />
      </Box>
    );
  }

  const isOwner = user && job.recruiterId === user.id;

  return (
    <Box p={3}>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      <Grid container spacing={3}>
        {/* Left Side: Job Info */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Box>
                  <Typography variant="h4" fontWeight={800} gutterBottom>{job.title}</Typography>
                  <Typography variant="h6" color="text.secondary" fontWeight={500}>{job.company}</Typography>
                </Box>
                {isOwner && (
                  <Stack direction="row" spacing={1}>
                    <Button variant="outlined" startIcon={<BorderColor />} onClick={() => navigate(`/post-job?edit=${job._id}`)}>
                      Edit
                    </Button>
                    <Button variant="contained" color="error" startIcon={<DeleteForever />} onClick={handleDeleteJob}>
                      Delete
                    </Button>
                  </Stack>
                )}
              </Box>

              <Stack direction="row" spacing={2} flexWrap="wrap" gap={1.5} mb={3}>
                <Chip icon={<Room />} label={job.location} variant="outlined" />
                <Chip icon={<Work />} label={`${job.experienceRequired}+ Years Experience`} variant="outlined" />
                <Chip icon={<MonetizationOn />} label={job.salaryRange || 'Competitive'} variant="outlined" />
              </Stack>

              <Divider sx={{ my: 3 }} />

              <Typography variant="h6" fontWeight={700} gutterBottom>Job Description</Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, mb: 4 }} color="text.primary">
                {job.description}
              </Typography>

              <Typography variant="h6" fontWeight={700} gutterBottom>Required Skills & Technologies</Typography>
              <Box display="flex" flexWrap="wrap" gap={1} mb={4}>
                {job.skillsRequired.map((skill, index) => (
                  <Chip key={index} label={skill} color="primary" />
                ))}
              </Box>

              {user?.role === 'candidate' && (
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={applying}
                    onClick={handleApply}
                    startIcon={<AssignmentInd />}
                    sx={{ py: 1.5, px: 4 }}
                  >
                    {applying ? 'Applying...' : 'Apply Now'}
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={handleFetchSkillGap}
                    startIcon={<School />}
                    sx={{ py: 1.5, px: 3 }}
                  >
                    Skill Gap Analyzer
                  </Button>
                  <Button
                    variant="outlined"
                    color="info"
                    onClick={handleFetchQuestions}
                    startIcon={<Psychology />}
                    sx={{ py: 1.5, px: 3 }}
                  >
                    AI Interview Prep
                  </Button>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Quick Stats / Recruiters Review Panel */}
        <Grid item xs={12} md={4}>
          {(user?.role === 'recruiter' || user?.role === 'admin') ? (
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} mb={2}>Job Application Summary</Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Typography variant="subtitle2" color="text.secondary" mb={2}>
                  Total Applicants: {applicants.length}
                </Typography>

                <Box display="flex" flexDirection="column" gap={2}>
                  {applicants.length === 0 ? (
                    <Typography color="textSecondary" variant="body2">No candidates applied yet.</Typography>
                  ) : (
                    applicants.map((app) => (
                      <Box key={app._id} p={2} border="1px solid rgba(255, 255, 255, 0.08)" borderRadius={2}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="subtitle2" fontWeight={700}>{app.candidateId?.name}</Typography>
                          <Chip label={`${app.matchScore}%`} color={app.matchScore > 80 ? 'success' : 'warning'} size="small" />
                        </Stack>
                        
                        <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
                          Status: {app.status.toUpperCase()}
                        </Typography>

                        <Stack direction="row" spacing={1}>
                          {app.status === 'applied' && (
                            <Button 
                              size="small" 
                              variant="outlined" 
                              color="success" 
                              startIcon={<CheckCircle />}
                              onClick={() => handleUpdateStatus(app._id, 'screening')}
                            >
                              Screen
                            </Button>
                          )}
                          {app.status === 'screening' && (
                            <Button 
                              size="small" 
                              variant="outlined" 
                              color="info" 
                              startIcon={<CheckCircle />}
                              onClick={() => handleUpdateStatus(app._id, 'interview')}
                            >
                              Interview
                            </Button>
                          )}
                          {['screening', 'interview'].includes(app.status) && (
                            <Button 
                              size="small" 
                              variant="contained" 
                              color="success"
                              onClick={() => handleUpdateStatus(app._id, 'selected')}
                            >
                              Hire
                            </Button>
                          )}
                          {app.status !== 'rejected' && app.status !== 'selected' && (
                            <Button 
                              size="small" 
                              variant="outlined" 
                              color="error" 
                              startIcon={<Cancel />}
                              onClick={() => handleUpdateStatus(app._id, 'rejected')}
                            >
                              Reject
                            </Button>
                          )}
                        </Stack>
                      </Box>
                    ))
                  )}
                </Box>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} mb={2}>Job Overview</Typography>
                <Divider sx={{ mb: 2 }} />
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Published Date</Typography>
                    <Typography variant="body2" fontWeight={600}>{new Date(job.createdAt).toLocaleDateString()}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Location Policy</Typography>
                    <Typography variant="body2" fontWeight={600}>{job.location}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Salary Structure</Typography>
                    <Typography variant="body2" fontWeight={600}>{job.salaryRange || 'Unspecified'}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* AI ATS Results Dialog */}
      <Dialog open={atsOpen} onClose={() => setAtsOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={700} display="flex" alignItems="center" gap={1}>
          <AutoAwesome color="primary" /> AI Application Score Card
        </DialogTitle>
        <DialogContent>
          {atsResult && (
            <Stack spacing={3} mt={1}>
              <Box textAlign="center" py={2}>
                <Typography variant="h2" color="success.main" fontWeight={800}>
                  {atsResult.score}%
                </Typography>
                <Typography variant="subtitle1" fontWeight={600}>ATS Compatibility Match</Typography>
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom color="success.light">Matched Skills</Typography>
                <Box display="flex" flexWrap="wrap" gap={0.5}>
                  {atsResult.matchedSkills.length === 0 ? (
                    <Typography variant="caption" color="textSecondary">None</Typography>
                  ) : (
                    atsResult.matchedSkills.map((s, i) => <Chip key={i} label={s} color="success" size="small" />)
                  )}
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom color="error.light">Missing Skills</Typography>
                <Box display="flex" flexWrap="wrap" gap={0.5}>
                  {atsResult.missingSkills.length === 0 ? (
                    <Typography variant="caption" color="textSecondary">None</Typography>
                  ) : (
                    atsResult.missingSkills.map((s, i) => <Chip key={i} label={s} color="error" size="small" />)
                  )}
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>ATS Improvement Suggestions</Typography>
                <Stack spacing={0.5}>
                  {atsResult.suggestions.map((s, i) => (
                    <Typography key={i} variant="body2" color="text.secondary">• {s}</Typography>
                  ))}
                </Stack>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAtsOpen(false)} variant="contained">Close</Button>
        </DialogActions>
      </Dialog>

      {/* AI Skill Gap Dialog */}
      <Dialog open={gapOpen} onClose={() => setGapOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle fontWeight={700} display="flex" alignItems="center" gap={1}>
          <School color="secondary" /> AI Skill Gap Analyzer & Roadmap
        </DialogTitle>
        <DialogContent>
          {loadingGap ? (
            <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
          ) : skillGap && (
            <Stack spacing={3} mt={1}>
              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom color="error.light">Target Skills You Lack</Typography>
                <Box display="flex" flexWrap="wrap" gap={0.5}>
                  {skillGap.missingSkills.length === 0 ? (
                    <Chip label="None! You meet all requirements." color="success" size="small" />
                  ) : (
                    skillGap.missingSkills.map((s, i) => <Chip key={i} label={s} color="error" size="small" />)
                  )}
                </Box>
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>Self-Paced Learning Roadmap</Typography>
                <Stack spacing={1}>
                  {skillGap.learningRoadmap.map((s, i) => (
                    <Typography key={i} variant="body2" color="text.secondary">{i+1}. {s}</Typography>
                  ))}
                </Stack>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>Recommended Courses</Typography>
                <Stack spacing={0.5}>
                  {skillGap.recommendedCourses.map((s, i) => (
                    <Typography key={i} variant="body2" color="text.secondary">• {s}</Typography>
                  ))}
                </Stack>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>Target Certifications</Typography>
                <Stack spacing={0.5}>
                  {skillGap.recommendedCertifications.map((s, i) => (
                    <Typography key={i} variant="body2" color="text.secondary">• {s}</Typography>
                  ))}
                </Stack>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGapOpen(false)} variant="contained" color="secondary">Close</Button>
        </DialogActions>
      </Dialog>

      {/* AI Questions Dialog */}
      <Dialog open={questionsOpen} onClose={() => setQuestionsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle fontWeight={700} display="flex" justifyContent="space-between" alignItems="center">
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Psychology color="info" /> AI Generated Interview Questions
          </span>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="caption" color="textSecondary">Difficulty:</Typography>
            <Select
              size="small"
              value={difficulty}
              onChange={(e) => { setDifficulty(e.target.value); }}
              sx={{ minWidth: 100, height: 32 }}
            >
              <MenuItem value="easy">Easy</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="hard">Hard</MenuItem>
            </Select>
            <Button size="small" variant="contained" onClick={handleFetchQuestions}>Regen</Button>
          </Box>
        </DialogTitle>
        <DialogContent>
          {loadingQuestions ? (
            <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>
          ) : questions && (
            <Grid container spacing={3} mt={1}>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" fontWeight={700} color="primary.light" mb={1}>Technical Domain</Typography>
                <Stack spacing={2}>
                  {questions.technical.map((q, i) => (
                    <Box key={i} p={1.5} borderRadius={1} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                      <Typography variant="body2">{q}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" fontWeight={700} color="secondary.light" mb={1}>Behavioral / Teamwork</Typography>
                <Stack spacing={2}>
                  {questions.behavioral.map((q, i) => (
                    <Box key={i} p={1.5} borderRadius={1} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                      <Typography variant="body2">{q}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle1" fontWeight={700} color="info.light" mb={1}>Situational Scenarios</Typography>
                <Stack spacing={2}>
                  {questions.scenario.map((q, i) => (
                    <Box key={i} p={1.5} borderRadius={1} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                      <Typography variant="body2">{q}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQuestionsOpen(false)} variant="contained" color="info">Done</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default JobDetails;
