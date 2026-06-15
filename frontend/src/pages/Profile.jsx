import React, { useState, useEffect } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, Alert, Tab, Tabs, Chip, Stack, Card, CardContent, IconButton, Divider } from '@mui/material';
import { Delete, Add, Work, School, AutoAwesome, ContactPage } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Profile = () => {
  const { user, profile, refreshProfile } = useAuth();
  
  const [activeTab, setActiveTab] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Candidate Profile states
  const [headline, setHeadline] = useState('');
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');

  // Recruiter Profile states
  const [companyName, setCompanyName] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [recruiterName, setRecruiterName] = useState('');

  useEffect(() => {
    if (profile) {
      if (user.role === 'candidate') {
        setHeadline(profile.headline || '');
        setSummary(profile.summary || '');
        setSkills(profile.skills || []);
        setExperience(profile.experience || []);
        setEducation(profile.education || []);
        setProjects(profile.projects || []);
        setCertifications(profile.certifications || []);
        setGithub(profile.github || '');
        setLinkedin(profile.linkedin || '');
      } else if (user.role === 'recruiter') {
        setCompanyName(profile.companyName || '');
        setCompanyWebsite(profile.companyWebsite || '');
        setCompanyDescription(profile.companyDescription || '');
        setRecruiterName(profile.recruiterName || '');
      }
    }
  }, [profile, user]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Skill Handlers
  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToDelete) => {
    setSkills(skills.filter(s => s !== skillToDelete));
  };

  // Section List Handlers
  const handleAddExperience = () => {
    setExperience([...experience, { company: '', role: '', location: '', startYear: 2024, endYear: 2026, description: '', isCurrent: true }]);
  };

  const handleRemoveExperience = (idx) => {
    setExperience(experience.filter((_, i) => i !== idx));
  };

  const handleAddEducation = () => {
    setEducation([...education, { school: '', degree: '', fieldOfStudy: '', startYear: 2020, endYear: 2024 }]);
  };

  const handleRemoveEducation = (idx) => {
    setEducation(education.filter((_, i) => i !== idx));
  };

  const handleAddProject = () => {
    setProjects([...projects, { title: '', description: '', technologies: [], link: '' }]);
  };

  const handleRemoveProject = (idx) => {
    setProjects(projects.filter((_, i) => i !== idx));
  };

  const handleSaveCandidate = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.put('/profiles/candidate', {
        headline,
        summary,
        skills,
        experience,
        education,
        projects,
        github,
        linkedin,
      });

      if (res.data.success) {
        setSuccess('Profile updated successfully!');
        await refreshProfile();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecruiter = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.put('/profiles/recruiter', {
        companyName,
        companyWebsite,
        companyDescription,
        recruiterName,
      });

      if (res.data.success) {
        setSuccess('Company profile updated successfully!');
        await refreshProfile();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update company profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 10 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" fontWeight={800} mb={1}>
          Profile Management
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Edit details, showcase achievements, and configure settings.
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

        {user?.role === 'candidate' ? (
          <Box>
            <Tabs value={activeTab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
              <Tab label="General" icon={<ContactPage />} iconPosition="start" />
              <Tab label="Skills" icon={<AutoAwesome />} iconPosition="start" />
              <Tab label="Experience" icon={<Work />} iconPosition="start" />
              <Tab label="Education" icon={<School />} iconPosition="start" />
            </Tabs>

            {/* Tab 0: General Info */}
            {activeTab === 0 && (
              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="Professional Headline"
                  placeholder="e.g. Senior Frontend Engineer specializing in React"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Professional Summary"
                  placeholder="Summarize your career, core objectives, and work ethic..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="GitHub Profile URL"
                      placeholder="https://github.com/username"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="LinkedIn Profile URL"
                      placeholder="https://linkedin.com/in/username"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                    />
                  </Grid>
                </Grid>
              </Stack>
            )}

            {/* Tab 1: Skills Section */}
            {activeTab === 1 && (
              <Box>
                <Typography variant="subtitle1" fontWeight={600} mb={2}>Technical & Soft Skills</Typography>
                <Stack direction="row" spacing={1} mb={3}>
                  <TextField
                    label="Add Skill"
                    size="small"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => { if (e.key === 'Enter') handleAddSkill(); }}
                  />
                  <Button variant="contained" onClick={handleAddSkill} startIcon={<Add />}>
                    Add
                  </Button>
                </Stack>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, p: 2, border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 2 }}>
                  {skills.length === 0 ? (
                    <Typography color="textSecondary" variant="body2">No skills added yet.</Typography>
                  ) : (
                    skills.map((skill, index) => (
                      <Chip
                        key={index}
                        label={skill}
                        onDelete={() => handleRemoveSkill(skill)}
                        color="primary"
                        variant="outlined"
                      />
                    ))
                  )}
                </Box>
              </Box>
            )}

            {/* Tab 2: Work Experience */}
            {activeTab === 2 && (
              <Stack spacing={3}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle1" fontWeight={600}>Work History</Typography>
                  <Button variant="outlined" startIcon={<Add />} size="small" onClick={handleAddExperience}>
                    Add Experience
                  </Button>
                </Box>
                {experience.map((exp, idx) => (
                  <Card key={idx}>
                    <CardContent sx={{ position: 'relative' }}>
                      <IconButton 
                        onClick={() => handleRemoveExperience(idx)} 
                        sx={{ position: 'absolute', top: 8, right: 8, color: 'error.main' }}
                      >
                        <Delete />
                      </IconButton>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            label="Company Name"
                            value={exp.company}
                            onChange={(e) => {
                              const updated = [...experience];
                              updated[idx].company = e.target.value;
                              setExperience(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            label="Job Role"
                            value={exp.role}
                            onChange={(e) => {
                              const updated = [...experience];
                              updated[idx].role = e.target.value;
                              setExperience(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            label="Start Year"
                            type="number"
                            value={exp.startYear}
                            onChange={(e) => {
                              const updated = [...experience];
                              updated[idx].startYear = Number(e.target.value);
                              setExperience(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            label="End Year"
                            type="number"
                            value={exp.endYear}
                            onChange={(e) => {
                              const updated = [...experience];
                              updated[idx].endYear = Number(e.target.value);
                              setExperience(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            label="Location"
                            value={exp.location}
                            onChange={(e) => {
                              const updated = [...experience];
                              updated[idx].location = e.target.value;
                              setExperience(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Description of Responsibilities"
                            value={exp.description}
                            onChange={(e) => {
                              const updated = [...experience];
                              updated[idx].description = e.target.value;
                              setExperience(updated);
                            }}
                          />
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}

            {/* Tab 3: Education */}
            {activeTab === 3 && (
              <Stack spacing={3}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle1" fontWeight={600}>Education History</Typography>
                  <Button variant="outlined" startIcon={<Add />} size="small" onClick={handleAddEducation}>
                    Add School
                  </Button>
                </Box>
                {education.map((edu, idx) => (
                  <Card key={idx}>
                    <CardContent sx={{ position: 'relative' }}>
                      <IconButton 
                        onClick={() => handleRemoveEducation(idx)} 
                        sx={{ position: 'absolute', top: 8, right: 8, color: 'error.main' }}
                      >
                        <Delete />
                      </IconButton>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            label="School / University"
                            value={edu.school}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[idx].school = e.target.value;
                              setEducation(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            label="Degree Title"
                            placeholder="e.g. Bachelor of Science"
                            value={edu.degree}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[idx].degree = e.target.value;
                              setEducation(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            label="Field of Study"
                            placeholder="e.g. Computer Science"
                            value={edu.fieldOfStudy}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[idx].fieldOfStudy = e.target.value;
                              setEducation(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            label="Start Year"
                            type="number"
                            value={edu.startYear}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[idx].startYear = Number(e.target.value);
                              setEducation(updated);
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            fullWidth
                            label="End Year"
                            type="number"
                            value={edu.endYear}
                            onChange={(e) => {
                              const updated = [...education];
                              updated[idx].endYear = Number(e.target.value);
                              setEducation(updated);
                            }}
                          />
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}

            <Box mt={4} display="flex" justifyContent="flex-end">
              <Button
                variant="contained"
                onClick={handleSaveCandidate}
                disabled={loading}
                sx={{ py: 1.2, px: 4 }}
              >
                {loading ? 'Saving Changes...' : 'Save Profile'}
              </Button>
            </Box>
          </Box>
        ) : (
          // Recruiter Profile
          <Stack spacing={3}>
            <TextField
              fullWidth
              required
              label="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
            <TextField
              fullWidth
              label="Company Website (URL)"
              placeholder="https://company.com"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
            />
            <TextField
              fullWidth
              label="Recruiter Primary Contact Name"
              value={recruiterName}
              onChange={(e) => setRecruiterName(e.target.value)}
            />
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Company Description"
              placeholder="Detail your company structure, culture, and business model..."
              value={companyDescription}
              onChange={(e) => setCompanyDescription(e.target.value)}
            />
            <Box display="flex" justifyContent="flex-end" mt={2}>
              <Button
                variant="contained"
                onClick={handleSaveRecruiter}
                disabled={loading}
                sx={{ py: 1.2, px: 4 }}
              >
                {loading ? 'Saving Changes...' : 'Save Company Details'}
              </Button>
            </Box>
          </Stack>
        )}
      </Paper>
    </Container>
  );
};

export default Profile;
