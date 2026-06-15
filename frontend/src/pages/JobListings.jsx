import React, { useState, useEffect } from 'react';
import { Box, TextField, Button, Grid, Card, CardContent, Typography, Stack, Chip, Divider, InputAdornment, List, ListItemButton, CircularProgress } from '@mui/material';
import { Search, Room, Work, MonetizationOn, ArrowForward, Tune, AutoAwesome } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const JobListings = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('');
  const [skill, setSkill] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (location) params.location = location;
      if (experience) params.experience = experience;
      if (skill) params.skill = skill;

      const res = await api.get('/jobs', { params });
      if (res.data.success) {
        setJobs(res.data.jobs);
        if (res.data.jobs.length > 0) {
          setSelectedJob(res.data.jobs[0]);
        } else {
          setSelectedJob(null);
        }
      }
    } catch (err) {
      console.error('Failed to load jobs:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setLocation('');
    setExperience('');
    setSkill('');
    setTimeout(fetchJobs, 100);
  };

  return (
    <Box p={1} sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <Box mb={3.5}>
        <Typography variant="h4" fontWeight={900} className="gradient-text-primary" gutterBottom>
          Career Openings
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Browse matching developer positions, run skill-matching filters, and apply in seconds.
        </Typography>
      </Box>

      {/* Main Three Panel Layout Grid */}
      <Grid container spacing={3} sx={{ flexGrow: 1, minHeight: 0 }}>
        {/* Panel 1: Filters (Left) */}
        <Grid item xs={12} md={3} sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
          <Card className="glass-panel" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={800} display="flex" alignItems="center" gap={1.2}>
                <Tune color="primary" /> Ingestion Filters
              </Typography>
              <Divider />
              <TextField
                fullWidth
                size="small"
                label="Role Title / Keyword"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                fullWidth
                size="small"
                label="Location / Mode"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Room fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                fullWidth
                size="small"
                type="number"
                label="Max Exp Required (Yrs)"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                label="Skill Filter tag"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="React, Node..."
              />
              <Stack spacing={1} mt={1}>
                <Button variant="contained" color="primary" onClick={fetchJobs}>
                  Filter
                </Button>
                <Button variant="text" size="small" onClick={handleClearFilters}>
                  Clear Settings
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Panel 2: Jobs list (Center) */}
        <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Card className="glass-panel" sx={{ height: '100%', overflowY: 'auto' }}>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight={800} px={1} mb={2}>
                Job Postings ({jobs.length})
              </Typography>
              {loading ? (
                <Box display="flex" justifyContent="center" py={10}><CircularProgress /></Box>
              ) : jobs.length === 0 ? (
                <Box py={5} textAlign="center" color="text.disabled">No openings match filters.</Box>
              ) : (
                <List disablePadding>
                  {jobs.map((job) => {
                    const isSelected = selectedJob?._id === job._id;
                    return (
                      <ListItemButton
                        key={job._id}
                        onClick={() => setSelectedJob(job)}
                        selected={isSelected}
                        sx={{
                          borderRadius: 2,
                          mb: 1.5,
                          p: 2,
                          border: isSelected ? '1px solid #8B5CF6' : '1px solid rgba(255,255,255,0.04)',
                          backgroundColor: isSelected ? 'rgba(139, 92, 246, 0.05)' : 'rgba(0,0,0,0.15)',
                          transition: 'all 0.2s',
                          '&:hover': {
                            backgroundColor: 'rgba(255,255,255,0.02)',
                            borderColor: isSelected ? '#8B5CF6' : 'rgba(255,255,255,0.1)'
                          }
                        }}
                      >
                        <Box width="100%">
                          <Typography variant="body1" fontWeight={800} gutterBottom sx={{ lineHeight: 1.2 }}>
                            {job.title}
                          </Typography>
                          <Typography variant="caption" color="primary.light" sx={{ display: 'block', mb: 1, fontWeight: 700 }}>
                            {job.company}
                          </Typography>
                          <Stack direction="row" spacing={1.5} color="text.secondary">
                            <Typography variant="caption" display="flex" alignItems="center" gap={0.5}>
                              <Room sx={{ fontSize: 13 }} /> {job.location}
                            </Typography>
                            <Typography variant="caption" display="flex" alignItems="center" gap={0.5}>
                              <Work sx={{ fontSize: 13 }} /> {job.experienceRequired}Y Exp
                            </Typography>
                          </Stack>
                        </Box>
                      </ListItemButton>
                    );
                  })}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Panel 3: Job Details Preview (Right) */}
        <Grid item xs={12} md={5} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <AnimatePresence mode="wait">
            {!selectedJob ? (
              <Card className="glass-panel" sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', py: 15 }}>
                <Typography variant="body2" color="text.disabled">Select an opening to view preview panels</Typography>
              </Card>
            ) : (
              <motion.div
                key={selectedJob._id}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.2 }}
                style={{ height: '100%' }}
              >
                <Card className="glass-panel" sx={{ height: '100%', overflowY: 'auto' }}>
                  <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Box>
                      <Typography variant="h5" fontWeight={900} gutterBottom>{selectedJob.title}</Typography>
                      <Typography variant="subtitle1" color="primary.light" fontWeight={700} gutterBottom>{selectedJob.company}</Typography>
                    </Box>

                    <Stack direction="row" spacing={1.5} flexWrap="wrap" gap={1}>
                      <Chip icon={<Room />} label={selectedJob.location} size="small" sx={{ borderRadius: 1.5 }} />
                      <Chip icon={<Work />} label={`${selectedJob.experienceRequired} Years Exp`} size="small" sx={{ borderRadius: 1.5 }} />
                      <Chip icon={<MonetizationOn />} label={selectedJob.salaryRange || 'Competitive'} size="small" sx={{ borderRadius: 1.5 }} />
                    </Stack>

                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

                    <Box>
                      <Typography variant="subtitle2" fontWeight={800} mb={1}>Skills Profile Requirement</Typography>
                      <Box display="flex" flexWrap="wrap" gap={1}>
                        {selectedJob.skillsRequired.map((s, idx) => (
                          <Chip key={idx} label={s} size="small" color="primary" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
                        ))}
                      </Box>
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" fontWeight={800} mb={1}>Job Summary</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                        {selectedJob.description?.length > 400 
                          ? `${selectedJob.description.substring(0, 380)}...` 
                          : selectedJob.description
                        }
                      </Typography>
                    </Box>

                    <Box sx={{ mt: 'auto', pt: 2 }}>
                      <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        endIcon={<ArrowForward />}
                        onClick={() => navigate(`/jobs/${selectedJob._id}`)}
                        sx={{ py: 1.5 }}
                      >
                        Inspect Position & Apply
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </Grid>
      </Grid>
    </Box>
  );
};

export default JobListings;
