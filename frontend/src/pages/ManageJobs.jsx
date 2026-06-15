import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Button, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, IconButton } from '@mui/material';
import { BorderColor, DeleteForever, Visibility, AddBox, Work } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ManageJobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecruiterJobs();
  }, []);

  const fetchRecruiterJobs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs/recruiter/myjobs');
      if (res.data.success) {
        setJobs(res.data.jobs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this job posting? This deletes all matching applications.')) {
      try {
        await api.delete(`/jobs/${id}`);
        fetchRecruiterJobs();
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return <Typography align="center">Loading jobs...</Typography>;

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>Manage Job Postings</Typography>
          <Typography variant="body2" color="text.secondary">
            Examine your active listings, audit applications count, and modify templates.
          </Typography>
        </Box>
        <Button variant="contained" color="secondary" startIcon={<AddBox />} onClick={() => navigate('/post-job')}>
          Post Job
        </Button>
      </Box>

      {jobs.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <CardContent>
            <Work sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Postings Found</Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              You haven't posted any jobs to the board yet. Publish one now!
            </Typography>
            <Button variant="contained" color="secondary" onClick={() => navigate('/post-job')}>
              Post a Job
            </Button>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Job Title</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Salary</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Date Created</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {jobs.map((job) => (
                <TableRow key={job._id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{job.title}</Typography>
                  </TableCell>
                  <TableCell>{job.location}</TableCell>
                  <TableCell>{job.salaryRange || 'Competitive'}</TableCell>
                  <TableCell>
                    <Chip label={job.status.toUpperCase()} color={job.status === 'open' ? 'success' : 'default'} size="small" />
                  </TableCell>
                  <TableCell>{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        size="small"
                        variant="outlined"
                        color="secondary"
                        startIcon={<Visibility />}
                        onClick={() => navigate(`/jobs/${job._id}`)}
                      >
                        Applications
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<BorderColor />}
                        onClick={() => navigate(`/post-job?edit=${job._id}`)}
                      >
                        Edit
                      </Button>
                      <IconButton color="error" onClick={() => handleDelete(job._id)}>
                        <DeleteForever />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default ManageJobs;
