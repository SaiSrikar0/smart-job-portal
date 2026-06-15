import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Stack, Chip, Divider, Grid, CircularProgress, Stepper, Step, StepLabel } from '@mui/material';
import { AssignmentTurnedIn, EventNote, Work } from '@mui/icons-material';
import api from '../services/api';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/applications/candidate');
      if (res.data.success) {
        setApplications(res.data.applications);
      }
    } catch (err) {
      console.error('Failed to load applications:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const steps = ['Applied', 'Screening', 'Interview', 'Decision'];

  // Map database status to step index
  const getActiveStep = (status) => {
    switch (status) {
      case 'applied': return 0;
      case 'screening': return 1;
      case 'interview': return 2;
      case 'selected': return 3;
      case 'rejected': return 3;
      default: return 0;
    }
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
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Track Your Applications</Typography>
        <Typography variant="body2" color="text.secondary">
          Monitor your hiring progress, examine compatibility metrics, and prepare for interviews.
        </Typography>
      </Box>

      {applications.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <CardContent>
            <AssignmentTurnedIn sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>No Applications Found</Typography>
            <Typography variant="body2" color="text.secondary">
              You haven't submitted any job applications yet. Go search jobs to get started!
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={3}>
          {applications.map((app) => {
            const job = app.jobId;
            if (!job) return null;
            
            const isRejected = app.status === 'rejected';
            const isSelected = app.status === 'selected';
            const activeStep = getActiveStep(app.status);

            return (
              <Card key={app._id}>
                <CardContent sx={{ p: 3 }}>
                  <Grid container spacing={3} alignItems="center">
                    {/* Job metadata */}
                    <Grid item xs={12} md={4}>
                      <Typography variant="h6" fontWeight={700} gutterBottom>{job.title}</Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>{job.company} • {job.location}</Typography>
                      <Stack direction="row" spacing={1} alignItems="center" mt={2}>
                        <Chip label={`ATS: ${app.matchScore}%`} color={app.matchScore > 80 ? 'success' : 'warning'} size="small" />
                        <Chip 
                          label={app.status.toUpperCase()} 
                          color={isSelected ? 'success' : isRejected ? 'error' : app.status === 'interview' ? 'info' : 'warning'} 
                          size="small" 
                        />
                      </Stack>
                    </Grid>

                    {/* Timeline stepper */}
                    <Grid item xs={12} md={8}>
                      <Box sx={{ width: '100%' }}>
                        <Stepper activeStep={activeStep} alternativeLabel>
                          {steps.map((label, index) => {
                            const labelProps = {};
                            if (index === 3) {
                              if (isRejected) {
                                labelProps.error = true;
                                label = 'Rejected';
                              } else if (isSelected) {
                                label = 'Selected!';
                              }
                            }
                            return (
                              <Step key={label}>
                                <StepLabel {...labelProps}>{label}</StepLabel>
                              </Step>
                            );
                          })}
                        </Stepper>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
};

export default Applications;
