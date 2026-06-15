import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, Alert, Link, Dialog, DialogTitle, DialogContent, DialogActions, Stack } from '@mui/material';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forgot Password modal states
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();
  const { register: forgotReg, handleSubmit: handleForgotSubmit, formState: { errors: forgotErrors } } = useForm();
  const { register: resetReg, handleSubmit: handleResetSubmit, formState: { errors: resetErrors } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    setSuccess('');
    setSubmitting(true);
    const result = await login(data.email, data.password);
    setSubmitting(false);

    if (result.success) {
      setSuccess('Logged in successfully!');
      // Redirect based on role
      setTimeout(() => {
        if (result.user.role === 'candidate') {
          navigate('/dashboard');
        } else if (result.user.role === 'recruiter') {
          navigate('/recruiter-dashboard');
        } else if (result.user.role === 'admin') {
          navigate('/admin-dashboard');
        }
      }, 1000);
    } else {
      setError(result.message);
    }
  };

  const onForgotSubmit = async (data) => {
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', { email: data.forgotEmail });
      if (res.data.success) {
        setForgotOpen(false);
        // If the backend sent back the token (for debugging/testing simplicity), store it
        if (res.data.resetUrl) {
          const urlObj = new URL(res.data.resetUrl);
          const token = urlObj.searchParams.get('token');
          setResetToken(token || '');
          setSuccess(`Reset link generated! Token: ${token ? token.substring(0, 15) + '...' : ''}. Opening reset screen.`);
          setResetOpen(true);
        } else {
          setSuccess('Password reset link sent! Check your inbox.');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset request failed.');
    }
  };

  const onResetSubmit = async (data) => {
    setError('');
    setSuccess('');
    try {
      const token = data.resetToken || resetToken;
      const res = await api.post('/auth/reset-password', {
        token,
        password: data.newPassword
      });
      if (res.data.success) {
        setResetOpen(false);
        setSuccess('Password updated successfully! You can now log in.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed.');
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 10, mb: 10 }}>
      <Paper sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight={800} mb={1} align="center">
          Welcome Back
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={4} align="center">
          Sign in to access your AI-powered job dashboard
        </Typography>

        {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ width: '100%', mb: 2 }}>{success}</Alert>}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ mt: 1, width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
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
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            error={!!errors.password}
            helperText={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' }
            })}
          />

          <Box display="flex" justifyContent="flex-end" sx={{ mt: 1, mb: 2 }}>
            <Link 
              component="button" 
              variant="body2" 
              onClick={(e) => { e.preventDefault(); setForgotOpen(true); }}
              color="primary.light"
              sx={{ textDecoration: 'none' }}
            >
              Forgot password?
            </Link>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            color="primary"
            disabled={submitting}
            sx={{ py: 1.2, mb: 2 }}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>

          <Box textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link 
                component="button" 
                variant="body2" 
                onClick={(e) => { e.preventDefault(); navigate('/register'); }}
                color="primary.light"
                sx={{ textDecoration: 'none', fontWeight: 600 }}
              >
                Sign Up
              </Link>
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight={700}>Forgot Password</DialogTitle>
        <Box component="form" onSubmit={handleForgotSubmit(onForgotSubmit)} noValidate>
          <DialogContent>
            <Typography variant="body2" color="textSecondary" mb={2}>
              Enter your email address and we'll help you reset your credentials.
            </Typography>
            <TextField
              required
              fullWidth
              id="forgotEmail"
              label="Email Address"
              name="forgotEmail"
              error={!!forgotErrors.forgotEmail}
              helperText={forgotErrors.forgotEmail?.message}
              {...forgotReg('forgotEmail', { required: 'Email is required' })}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setForgotOpen(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">Submit</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={resetOpen} onClose={() => setResetOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight={700}>Reset Password</DialogTitle>
        <Box component="form" onSubmit={handleResetSubmit(onResetSubmit)} noValidate>
          <DialogContent>
            <Stack spacing={2}>
              <Typography variant="body2" color="textSecondary">
                Enter your reset token and your new password.
              </Typography>
              <TextField
                required
                fullWidth
                id="resetToken"
                label="Reset Token"
                name="resetToken"
                defaultValue={resetToken}
                error={!!resetErrors.resetToken}
                helperText={resetErrors.resetToken?.message}
                {...resetReg('resetToken', { required: 'Token is required' })}
              />
              <TextField
                required
                fullWidth
                id="newPassword"
                label="New Password"
                name="newPassword"
                type="password"
                error={!!resetErrors.newPassword}
                helperText={resetErrors.newPassword?.message}
                {...resetReg('newPassword', { 
                  required: 'New Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setResetOpen(false)} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">Reset Password</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default Login;
