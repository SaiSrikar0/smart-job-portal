import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, Alert, Grid, Stack, Chip, Divider } from '@mui/material';
import { Add, Work, ArrowBack } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';

const PostJob = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    if (editId) {
      fetchJobDetails();
    }
  }, [editId]);

  const fetchJobDetails = async () => {
    try {
      const res = await api.get(`/jobs/${editId}`);
      if (res.data.success) {
        const job = res.data.job;
        setValue('title', job.title);
        setValue('company', job.company);
        setValue('location', job.location);
        setValue('salaryRange', job.salaryRange);
        setValue('experienceRequired', job.experienceRequired);
        setValue('description', job.description);
        setSkills(job.skillsRequired);
      }
    } catch (err) {
      setError('Failed to load job details for editing.');
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToDelete) => {
    setSkills(skills.filter(s => s !== skillToDelete));
  };

  const onSubmit = async (data) => {
    setError('');
    setSuccess('');

    if (skills.length === 0) {
      setError('Please add at least one required skill.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...data,
        skillsRequired: skills,
      };

      if (editId) {
        const res = await api.put(`/jobs/${editId}`, payload);
        if (res.data.success) {
          setSuccess('Job listing updated successfully!');
          setTimeout(() => navigate(`/jobs/${editId}`), 1000);
        }
      } else {
        const res = await api.post('/jobs', payload);
        if (res.data.success) {
          setSuccess('Job posting published successfully!');
          setTimeout(() => navigate('/manage-jobs'), 1000);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit job listing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={3}>
      <Box mb={4} display="flex" alignItems="center" gap={2}>
        <Button onClick={() => navigate(-1)} startIcon={<ArrowBack />} color="inherit">
          Back
        </Button>
        <Typography variant="h4" fontWeight={800}>
          {editId ? 'Edit Job Posting' : 'Post a New Job'}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Job Title"
                  error={!!errors.title}
                  helperText={errors.title?.message}
                  {...register('title', { required: 'Job title is required' })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Company Name"
                  error={!!errors.company}
                  helperText={errors.company?.message}
                  {...register('company', { required: 'Company name is required' })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  required
                  label="Location"
                  placeholder="e.g. Remote / New York, NY"
                  error={!!errors.location}
                  helperText={errors.location?.message}
                  {...register('location', { required: 'Location is required' })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Experience Required (Years)"
                  error={!!errors.experienceRequired}
                  helperText={errors.experienceRequired?.message}
                  {...register('experienceRequired', { required: 'Experience required is required' })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Salary Range"
                  placeholder="e.g. $100k - $120k"
                  {...register('salaryRange')}
                />
              </Grid>

              {/* Skills required tagger */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" fontWeight={600} mb={1}>Skills Tagger</Typography>
                <Stack direction="row" spacing={1} mb={2}>
                  <TextField
                    label="Add Required Skill"
                    size="small"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }}
                  />
                  <Button variant="outlined" onClick={handleAddSkill} startIcon={<Add />}>
                    Add
                  </Button>
                </Stack>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, p: 2, border: '1px solid rgba(255,255,255,0.06)', borderRadius: 2 }}>
                  {skills.length === 0 ? (
                    <Typography variant="caption" color="textSecondary">No skills tags added yet.</Typography>
                  ) : (
                    skills.map((skill, index) => (
                      <Chip
                        key={index}
                        label={skill}
                        onDelete={() => handleRemoveSkill(skill)}
                        color="secondary"
                        variant="outlined"
                      />
                    ))
                  )}
                </Box>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={8}
                  label="Job Description"
                  placeholder="Detail job requirements, candidate responsibilities, benefit plans..."
                  error={!!errors.description}
                  helperText={errors.description?.message}
                  {...register('description', { required: 'Job description is required' })}
                />
              </Grid>

              <Grid item xs={12} display="flex" justifyContent="flex-end" sx={{ mt: 2 }}>
                <Button type="submit" variant="contained" color="secondary" size="large" disabled={loading}>
                  {loading ? 'Submitting...' : editId ? 'Save Posting' : 'Publish Posting'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PostJob;
