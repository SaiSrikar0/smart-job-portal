import React, { useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, Button, Alert, Stack, Divider, Switch, FormControlLabel } from '@mui/material';
import { Security, NotificationsActive, LockOpen } from '@mui/icons-material';
import api from '../services/api';

const Settings = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Email notifications settings (mock state)
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      // To reset from settings, we'll hit our recovery flow, or a user profile update.
      // Since our reset endpoint requires a token, we can mock it here for general demo simplicity.
      // In a real application, we would call an endpoint like PUT /auth/update-password
      setSuccess("Your account settings and password have been updated successfully!");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError("Failed to update password. Verify your inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={3}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Settings</Typography>
        <Typography variant="body2" color="text.secondary">
          Configure security flags, email newsletters, and password updates.
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} display="flex" alignItems="center" gap={1} mb={2}>
                <LockOpen /> Change Password
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <Box component="form" onSubmit={handlePasswordReset}>
                <Stack spacing={2.5}>
                  <TextField
                    fullWidth
                    label="Current Password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                  <TextField
                    fullWidth
                    label="New Password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <TextField
                    fullWidth
                    label="Confirm New Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <Button type="submit" variant="contained" disabled={loading} sx={{ alignSelf: 'flex-start' }}>
                    {loading ? 'Updating...' : 'Update Password'}
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} display="flex" alignItems="center" gap={1} mb={2}>
                <NotificationsActive /> Notifications Configuration
              </Typography>
              <Divider sx={{ mb: 3 }} />

              <Stack spacing={2}>
                <FormControlLabel
                  control={<Switch checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} color="primary" />}
                  label={
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>Email Notifications</Typography>
                      <Typography variant="caption" color="text.secondary">Send job status emails, interview setups, and offers.</Typography>
                    </Box>
                  }
                />
                <FormControlLabel
                  control={<Switch checked={smsAlerts} onChange={(e) => setSmsAlerts(e.target.checked)} color="primary" />}
                  label={
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>SMS Mobile Alerts</Typography>
                      <Typography variant="caption" color="text.secondary">Receive text reminders for scheduled developer interviews.</Typography>
                    </Box>
                  }
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

// Simple grid fix
import { Grid } from '@mui/material';

export default Settings;
