import React, { useState, useEffect } from 'react';
import { Box, Container, TextField, Button, Grid, Card, CardContent, Typography, Stack, Chip, Divider, InputAdornment, MenuItem } from '@mui/material';
import { Search, Room, Work, MonetizationOn, ArrowForward } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const JobListings = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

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
    <Box p={3}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Explore Career Opportunities</Typography>
        <Typography variant="body2" color="text.secondary">
          Find matching positions, search by coding framework keywords, and apply in seconds.
        </Typography>
      </Box>

      {/* Filter Toolbar Card */}
      <Card sx={{ mb: 4, p: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search keyword (React, Manager...)"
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
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Location (Remote, NY...)"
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
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              fullWidth
              size="small"
              type="number"
              placeholder="Max Experience (Yrs)"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Work fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              fullWidth
              size="small"
              placeholder="Skill filter (Node...)"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={fetchJobs} fullWidth sx={{ height: 40 }}>
                Filter
              </Button>
              <Button variant="text" size="small" onClick={handleClearFilters}>
                Reset
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Card>

      {/* Jobs Grid */}
      {loading ? (
        <Typography align="center" variant="body1">Loading openings...</Typography>
      ) : jobs.length === 0 ? (
        <Box py={8} textAlign="center">
          <Typography color="textSecondary" mb={2}>No jobs match your query.</Typography>
          <Button variant="outlined" onClick={handleClearFilters}>Show All Jobs</Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {jobs.map((job) => (
            <Grid item xs={12} sm={6} md={4} key={job._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                      <Box>
                        <Typography variant="h6" fontWeight={700} gutterBottom sx={{ lineHeight: 1.2 }}>
                          {job.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                          {job.company}
                        </Typography>
                      </Box>
                    </Stack>
                    
                    <Stack direction="row" spacing={1} alignItems="center" mb={1} color="text.secondary">
                      <Room sx={{ fontSize: 16 }} />
                      <Typography variant="caption">{job.location}</Typography>
                      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                      <Work sx={{ fontSize: 16 }} />
                      <Typography variant="caption">{job.experienceRequired} yrs exp</Typography>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center" mb={2} color="text.secondary">
                      <MonetizationOn sx={{ fontSize: 16 }} />
                      <Typography variant="caption">{job.salaryRange || 'Competitive'}</Typography>
                    </Stack>

                    <Box mb={2}>
                      {job.skillsRequired.slice(0, 4).map((skill, index) => (
                        <Chip
                          key={index}
                          label={skill}
                          size="small"
                          sx={{ mr: 0.5, mb: 0.5, fontSize: '0.75rem' }}
                        />
                      ))}
                      {job.skillsRequired.length > 4 && (
                        <Chip
                          label={`+${job.skillsRequired.length - 4} more`}
                          size="small"
                          variant="outlined"
                          sx={{ mb: 0.5, fontSize: '0.75rem' }}
                        />
                      )}
                    </Box>
                  </Box>

                  <Box>
                    <Divider sx={{ my: 1.5 }} />
                    <Button
                      variant="outlined"
                      color="primary"
                      fullWidth
                      endIcon={<ArrowForward />}
                      onClick={() => navigate(`/jobs/${job._id}`)}
                    >
                      View Details
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default JobListings;
