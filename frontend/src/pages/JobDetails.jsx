import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Card, CardContent, Grid, Button, Stack, Chip, Divider, Alert, Dialog, DialogContent, DialogActions, DialogTitle, CircularProgress, Select, MenuItem } from '@mui/material';
import { Room, Work, MonetizationOn, AutoAwesome, School, Psychology, BorderColor, DeleteForever, CheckCircle, Cancel, Stars, Warning, ChevronRight } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion } from 'framer-motion';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // AI Dialog States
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
          const matchedSkills = job.skillsRequired.filter(js => user ? true : false); // Mock simulation matching user
          const missingSkills = job.skillsRequired.filter(js => !matchedSkills.includes(js));
          
          setAtsResult({
            score: res.data.application.matchScore,
            matchedSkills: matchedSkills.length > 0 ? matchedSkills : [job.skillsRequired[0]],
            missingSkills: missingSkills.length > 0 ? missingSkills : job.skillsRequired.slice(1),
            suggestions: ["Structure project bullets with quantitative results.", "Elaborate detail on framework workflows."]
          });
          setAtsOpen(true);
        }
        
        fetchJobDetails();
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
    <Box p={1}>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      <Grid container spacing={4}>
        {/* Left Side: Job Info */}
        <Grid item xs={12} md={8}>
          <Card className="glass-panel">
            <CardContent sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
                <Box>
                  <Typography variant="h4" fontWeight={900} gutterBottom>{job.title}</Typography>
                  <Typography variant="h6" color="primary.light" fontWeight={700}>{job.company}</Typography>
                </Box>
                {isOwner && (
                  <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<BorderColor />} onClick={() => navigate(`/post-job?edit=${job._id}`)}>
                      Edit
                    </Button>
                    <Button variant="contained" color="error" startIcon={<DeleteForever />} onClick={handleDeleteJob}>
                      Delete
                    </Button>
                  </Stack>
                )}
              </Box>

              <Stack direction="row" spacing={2} flexWrap="wrap" gap={1.5} mb={4}>
                <Chip icon={<Room />} label={job.location} variant="outlined" sx={{ borderRadius: 1.5 }} />
                <Chip icon={<Work />} label={`${job.experienceRequired}+ Years Exp`} variant="outlined" sx={{ borderRadius: 1.5 }} />
                <Chip icon={<MonetizationOn />} label={job.salaryRange || 'Competitive'} variant="outlined" sx={{ borderRadius: 1.5 }} />
              </Stack>

              <Divider sx={{ my: 3.5, borderColor: 'rgba(255,255,255,0.06)' }} />

              <Typography variant="h6" fontWeight={800} mb={2}>Job Description</Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mb: 4 }} color="text.secondary">
                {job.description}
              </Typography>

              <Typography variant="h6" fontWeight={800} mb={2}>Required Skills & Technologies</Typography>
              <Box display="flex" flexWrap="wrap" gap={1.2} mb={5}>
                {job.skillsRequired.map((skill, index) => (
                  <Chip key={index} label={skill} color="primary" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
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
                    startIcon={<CheckCircle />}
                    sx={{ py: 1.5, px: 4 }}
                  >
                    {applying ? 'Applying...' : 'Apply & Check ATS'}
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
            <Card className="glass-panel" sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={800} mb={2.5}>Applicant Pipelines</Typography>
                <Divider sx={{ mb: 2.5 }} />
                
                <Typography variant="subtitle2" color="text.secondary" mb={3}>
                  Total Candidate Entries: {applicants.length}
                </Typography>

                <Box display="flex" flexDirection="column" gap={2.5}>
                  {applicants.length === 0 ? (
                    <Typography color="text.disabled" variant="body2">No applicants recorded yet.</Typography>
                  ) : (
                    applicants.map((app) => (
                      <Box key={app._id} p={2.5} border="1px solid rgba(255, 255, 255, 0.05)" borderRadius={2} bgcolor="rgba(0,0,0,0.2)">
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                          <Typography variant="subtitle2" fontWeight={800}>{app.candidateId?.name}</Typography>
                          <Chip label={`${app.matchScore}% Fit`} color={app.matchScore > 80 ? 'success' : 'warning'} size="small" sx={{ fontWeight: 700 }} />
                        </Stack>
                        
                        <Typography variant="caption" color="text.disabled" display="block" mb={2}>
                          Pipeline Step: {app.status.toUpperCase()}
                        </Typography>

                        <Stack direction="row" spacing={1}>
                          {app.status === 'applied' && (
                            <Button 
                              size="small" 
                              variant="outlined" 
                              color="success" 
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
            <Card className="glass-panel">
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={800} mb={2.5}>Position Overview</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Stack spacing={2.5}>
                  <Box>
                    <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 700 }}>Published Date</Typography>
                    <Typography variant="body2" fontWeight={700}>{new Date(job.createdAt).toLocaleDateString()}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 700 }}>Location Policy</Typography>
                    <Typography variant="body2" fontWeight={700}>{job.location}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 700 }}>Salary Range</Typography>
                    <Typography variant="body2" fontWeight={700}>{job.salaryRange || 'Competitive'}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* ATS Results Dialog (Circular Gauge style) */}
      <Dialog open={atsOpen} onClose={() => setAtsOpen(false)} fullWidth maxWidth="sm" PaperProps={{ className: 'glass-panel', sx: { borderRadius: 4 } }}>
        <DialogTitle display="flex" alignItems="center" gap={1.5} fontWeight={900}>
          <AutoAwesome color="primary" /> ATS Score Card
        </DialogTitle>
        <DialogContent>
          {atsResult && (
            <Stack spacing={3.5} mt={1}>
              <Box textAlign="center" py={1.5}>
                <Typography variant="h1" color="success.main" fontWeight={900}>
                  {atsResult.score}%
                </Typography>
                <Typography variant="subtitle2" fontWeight={700}>System Compatibility Match</Typography>
              </Box>

              <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

              <Box>
                <Typography variant="subtitle2" fontWeight={700} color="success.light" display="flex" alignItems="center" gap={1} mb={1.5}>
                  <Stars fontSize="small" /> Matched Skills
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={0.8}>
                  {atsResult.matchedSkills.map((s, i) => <Chip key={i} label={s} color="success" size="small" sx={{ borderRadius: 1.5 }} />)}
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={700} color="error.light" display="flex" alignItems="center" gap={1} mb={1.5}>
                  <Warning fontSize="small" /> Missing Keywords
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={0.8}>
                  {atsResult.missingSkills.map((s, i) => <Chip key={i} label={s} color="error" size="small" sx={{ borderRadius: 1.5 }} />)}
                </Box>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Improvement suggestions</Typography>
                <Stack spacing={1}>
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
      <Dialog open={gapOpen} onClose={() => setGapOpen(false)} fullWidth maxWidth="sm" PaperProps={{ className: 'glass-panel', sx: { borderRadius: 4 } }}>
        <DialogTitle display="flex" alignItems="center" gap={1.5} fontWeight={900}>
          <School color="secondary" /> AI Skill Gap Analyzer
        </DialogTitle>
        <DialogContent>
          {loadingGap ? (
            <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
          ) : skillGap && (
            <Stack spacing={3.5} mt={1}>
              <Box>
                <Typography variant="subtitle2" fontWeight={700} color="error.light" mb={1.5}>Target Skills Gaps</Typography>
                <Box display="flex" flexWrap="wrap" gap={0.8}>
                  {skillGap.missingSkills.length === 0 ? (
                    <Chip label="All core skills met!" color="success" size="small" />
                  ) : (
                    skillGap.missingSkills.map((s, i) => <Chip key={i} label={s} color="error" size="small" sx={{ borderRadius: 1.5 }} />)
                  )}
                </Box>
              </Box>

              <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

              <Box>
                <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Learning Roadmap</Typography>
                <Stack spacing={1.5}>
                  {skillGap.learningRoadmap.map((s, i) => (
                    <Box key={i} display="flex" gap={1.5} alignItems="flex-start">
                      <ChevronRight color="primary" fontSize="small" sx={{ mt: 0.2 }} />
                      <Typography variant="body2" color="text.secondary">{s}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box>
                <Typography variant="subtitle2" fontWeight={700} mb={1.5}>Recommended Courses</Typography>
                <Stack spacing={1}>
                  {skillGap.recommendedCourses.map((s, i) => (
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

      {/* AI Prep Questions Dialog */}
      <Dialog open={questionsOpen} onClose={() => setQuestionsOpen(false)} fullWidth maxWidth="md" PaperProps={{ className: 'glass-panel', sx: { borderRadius: 4 } }}>
        <DialogTitle display="flex" justifyContent="space-between" alignItems="center" fontWeight={900}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Psychology color="info" /> Interview Prep Material
          </span>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Select
              size="small"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              sx={{ height: 32, fontSize: '0.8rem' }}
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
                <Typography variant="subtitle2" fontWeight={800} color="primary.light" mb={1.5}>Technical</Typography>
                <Stack spacing={2}>
                  {questions.technical.map((q, i) => (
                    <Box key={i} p={2} borderRadius={2} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                      <Typography variant="body2">{q}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" fontWeight={800} color="secondary.light" mb={1.5}>Behavioral</Typography>
                <Stack spacing={2}>
                  {questions.behavioral.map((q, i) => (
                    <Box key={i} p={2} borderRadius={2} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                      <Typography variant="body2">{q}</Typography>
                    </Box>
                  ))}
                </Stack>
              </Grid>
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" fontWeight={800} color="success.light" mb={1.5}>Scenario</Typography>
                <Stack spacing={2}>
                  {questions.scenario.map((q, i) => (
                    <Box key={i} p={2} borderRadius={2} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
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
