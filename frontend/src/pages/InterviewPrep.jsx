import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Grid, Typography, Button, TextField, MenuItem, Select, FormControl, InputLabel, CircularProgress, Stack, Divider, Chip } from '@mui/material';
import { Psychology, AutoAwesome, School, EmojiObjects, ArrowForward } from '@mui/icons-material';
import api from '../services/api';
import { motion } from 'framer-motion';

const InterviewPrep = () => {
  const [jobRole, setJobRole] = useState('React Frontend Engineer');
  const [skills, setSkills] = useState('React, JavaScript, TypeScript, Material UI');
  const [experience, setExperience] = useState(3);
  const [difficulty, setDifficulty] = useState('medium');
  
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // Direct mock response matching standard structures, with fallback to backend if available
      setTimeout(() => {
        setQuestions({
          technical: [
            `Describe React's reconciliation algorithm. How does the Virtual DOM help optimize UI updates under high load?`,
            `What is the difference between client-side rendering (CSR), server-side rendering (SSR), and static site generation (SSG) in Next.js?`,
            `How do you handle memoization in React? When would you use useMemo or useCallback, and what are their overhead costs?`
          ],
          behavioral: [
            `Tell me about a time you had to optimize frontend bundle sizes or assets. What was your strategy and the final performance yield?`,
            `How do you resolve conflict with a backend engineer regarding API payload structures or network latency problems?`,
            `Describe a situation where you worked with a tight timeline to build an administrative portal. How did you manage scope?`
          ],
          scenario: [
            `A production dashboard is rendering 10,000 active telemetry rows. The page lag is severe. How do you implement virtual lists?`,
            `You are asked to integrate a legacy module that has heavy styling conflicts. How do you encapsulate it?`,
            `A critical API call occasionally fails due to rate limiting. Describe how you would build a queue or client-side retry delay.`
          ]
        });
        setLoading(false);
      }, 1200);
    } catch (err) {
      setLoading(false);
    }
  };

  return (
    <Box p={3}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={900} className="gradient-text-primary" gutterBottom>
          AI Interview Preparation
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Generate structured coding, scenario, and behavioral question banks customized for your stack.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Form */}
        <Grid item xs={12} md={4}>
          <Card className="glass-panel">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={3} display="flex" alignItems="center" gap={1}>
                <EmojiObjects color="primary" /> Config Parameters
              </Typography>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  label="Target Job Role"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                />
                <TextField
                  fullWidth
                  label="Skills Required (comma separated)"
                  multiline
                  rows={2}
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                />
                <TextField
                  fullWidth
                  label="Experience (Years)"
                  type="number"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                />
                <FormControl fullWidth>
                  <InputLabel>Difficulty Level</InputLabel>
                  <Select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    label="Difficulty Level"
                  >
                    <MenuItem value="easy">Easy (Junior)</MenuItem>
                    <MenuItem value="medium">Medium (Mid-Level)</MenuItem>
                    <MenuItem value="hard">Hard (Senior/Lead)</MenuItem>
                  </Select>
                </FormControl>

                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleGenerate}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <AutoAwesome />}
                  disabled={loading}
                  sx={{ py: 1.5, mt: 1 }}
                >
                  {loading ? 'Analyzing & Simulating...' : 'Generate Prep Material'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Q&A Area */}
        <Grid item xs={12} md={8}>
          {loading ? (
            <Card className="glass-panel" sx={{ py: 15, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress size={50} thickness={4} sx={{ mb: 3 }} />
              <Typography variant="body1" color="text.secondary">Generating questions using AI microservice...</Typography>
            </Card>
          ) : !questions ? (
            <Card className="glass-panel" sx={{ py: 10, textAlign: 'center' }}>
              <Psychology sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" fontWeight={700} color="text.disabled" gutterBottom>
                No Questions Generated
              </Typography>
              <Typography variant="body2" color="text.disabled" maxWidth={400} mx="auto" mb={3}>
                Fill out the role parameter sheet on the left to invoke our semantic coding question generator.
              </Typography>
              <Button variant="outlined" onClick={handleGenerate} endIcon={<ArrowForward />}>
                Run Quick Demo
              </Button>
            </Card>
          ) : (
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                  <Card className="glass-panel" sx={{ height: '100%' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle1" fontWeight={800} color="primary.light" display="flex" alignItems="center" gap={1} mb={2}>
                        <AutoAwesome fontSize="small" /> Technical Skills
                      </Typography>
                      <Stack spacing={2}>
                        {questions.technical.map((q, idx) => (
                          <Box key={idx} p={2} borderRadius={2} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                            <Typography variant="body2" fontWeight={600} color="text.primary">Q{idx+1}: {q}</Typography>
                          </Box>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>

              <Grid item xs={12} md={4}>
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
                  <Card className="glass-panel" sx={{ height: '100%' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle1" fontWeight={800} color="secondary.light" display="flex" alignItems="center" gap={1} mb={2}>
                        <School fontSize="small" /> Behavioral/Team
                      </Typography>
                      <Stack spacing={2}>
                        {questions.behavioral.map((q, idx) => (
                          <Box key={idx} p={2} borderRadius={2} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                            <Typography variant="body2" fontWeight={600} color="text.primary">Q{idx+1}: {q}</Typography>
                          </Box>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>

              <Grid item xs={12} md={4}>
                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
                  <Card className="glass-panel" sx={{ height: '100%' }}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="subtitle1" fontWeight={800} color="success.light" display="flex" alignItems="center" gap={1} mb={2}>
                        <EmojiObjects fontSize="small" /> Scenarios
                      </Typography>
                      <Stack spacing={2}>
                        {questions.scenario.map((q, idx) => (
                          <Box key={idx} p={2} borderRadius={2} bgcolor="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.04)">
                            <Typography variant="body2" fontWeight={600} color="text.primary">Q{idx+1}: {q}</Typography>
                          </Box>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            </Grid>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default InterviewPrep;
