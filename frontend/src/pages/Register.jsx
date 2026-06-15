import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, Alert, Link, FormControl, FormLabel, RadioGroup, FormControlLabel, Radio, Collapse, Stack } from '@mui/material';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState('candidate');

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      role: 'candidate'
    }
  });

  const onSubmit = async (data) => {
    setError('');
    setSuccess('');
    setSubmitting(true);
    
    // Prepare registration payload
    const payload = {
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
    };

    if (data.role === 'recruiter') {
      payload.companyName = data.companyName;
      payload.companyWebsite = data.companyWebsite;
      payload.companyDescription = data.companyDescription;
      payload.recruiterName = data.recruiterName || data.name;
    }

    const result = await authRegister(payload);
    setSubmitting(false);

    if (result.success) {
      setSuccess('Account created successfully! Logging you in...');
      setTimeout(() => {
        if (data.role === 'candidate') {
          navigate('/dashboard');
        } else if (data.role === 'recruiter') {
          navigate('/recruiter-dashboard');
        }
      }, 1000);
    } else {
      setError(result.message);
    }
  };

  const handleRoleChange = (event) => {
    setRole(event.target.value);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 6, mb: 10 }}>
      <Paper sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight={800} mb={1} align="center">
          Create Account
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={4} align="center">
          Join the AI-powered portal and find your match
        </Typography>

        {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ width: '100%', mb: 2 }}>{success}</Alert>}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ mt: 1, width: '100%' }}>
          <Stack spacing={2.5}>
            <TextField
              required
              fullWidth
              id="name"
              label="Full Name"
              name="name"
              autoComplete="name"
              error={!!errors.name}
              helperText={errors.name?.message}
              {...register('name', { required: 'Name is required' })}
            />
            <TextField
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              error={!!errors.email}
              helperText={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                  message: 'Enter a valid email address'
                }
              })}
            />
            <TextField
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              error={!!errors.password}
              helperText={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' }
              })}
            />

            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>Register As</FormLabel>
              <RadioGroup
                row
                aria-label="role"
                name="role"
                value={role}
                onChange={(e) => {
                  handleRoleChange(e);
                  register('role').onChange(e);
                }}
              >
                <FormControlLabel value="candidate" control={<Radio {...register('role')} />} label="Candidate" />
                <FormControlLabel value="recruiter" control={<Radio {...register('role')} />} label="Recruiter" />
              </RadioGroup>
            </FormControl>

            <Collapse in={role === 'recruiter'}>
              <Stack spacing={2} sx={{ pt: 1, borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <Typography variant="subtitle2" color="primary.light" fontWeight={600}>Company Information</Typography>
                
                <TextField
                  fullWidth
                  id="companyName"
                  label="Company Name"
                  name="companyName"
                  error={!!errors.companyName}
                  helperText={errors.companyName?.message}
                  {...register('companyName', {
                    required: {
                      value: role === 'recruiter',
                      message: 'Company name is required for recruiters'
                    }
                  })}
                />
                
                <TextField
                  fullWidth
                  id="companyWebsite"
                  label="Company Website (URL)"
                  name="companyWebsite"
                  placeholder="https://example.com"
                  error={!!errors.companyWebsite}
                  helperText={errors.companyWebsite?.message}
                  {...register('companyWebsite')}
                />
                
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  id="companyDescription"
                  label="Company Description"
                  name="companyDescription"
                  placeholder="Write a brief overview of your business..."
                  {...register('companyDescription')}
                />

                <TextField
                  fullWidth
                  id="recruiterName"
                  label="Recruiter Contact Name"
                  name="recruiterName"
                  placeholder="Leave blank to use full name"
                  {...register('recruiterName')}
                />
              </Stack>
            </Collapse>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              disabled={submitting}
              sx={{ py: 1.2, mt: 2 }}
            >
              {submitting ? 'Creating Account...' : 'Sign Up'}
            </Button>

            <Box textAlign="center" mt={2}>
              <Typography variant="body2" color="text.secondary">
                Already have an account?{' '}
                <Link
                  component="button"
                  variant="body2"
                  onClick={(e) => { e.preventDefault(); navigate('/login'); }}
                  color="primary.light"
                  sx={{ textDecoration: 'none', fontWeight: 600 }}
                >
                  Sign In
                </Link>
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Paper>
    </Container>
  );
};

export default Register;
