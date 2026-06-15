import React, { useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, Button, TextField, CircularProgress, Stack, Chip, Divider, LinearProgress } from '@mui/material';
import { Assessment, AutoAwesome, CheckCircle, Warning, GetApp, FileUpload } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const ATSAnalyzer = () => {
  const { profile } = useAuth();
  
  const [resumeText, setResumeText] = useState(
    profile ? `${profile.headline}\n\nSkills: ${profile.skills?.join(', ')}\n\nSummary: ${profile.summary}` : ''
  );
  const [jobDesc, setJobDesc] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState(null);

  const handleAnalyze = () => {
    if (!jobDesc.trim()) return;
    setAnalyzing(true);
    
    // Simulate ATS Analyzer algorithms
    setTimeout(() => {
      // Find matches in text
      const jdLower = jobDesc.toLowerCase();
      const userSkills = profile?.skills || ['React', 'JavaScript', 'Node.js', 'REST API', 'Git'];
      
      const matched = userSkills.filter(s => jdLower.includes(s.toLowerCase()));
      const missing = ['TypeScript', 'Next.js', 'Docker', 'AWS'].filter(s => jdLower.includes(s.toLowerCase()) && !userSkills.includes(s));
      
      const calculatedScore = Math.min(
        50 + (matched.length * 10) - (missing.length * 5),
        98
      );

      setReport({
        score: Math.max(calculatedScore, 65),
        matchedSkills: matched.length > 0 ? matched : ['React', 'JavaScript'],
        missingSkills: missing.length > 0 ? missing : ['TypeScript', 'Jest', 'CI/CD'],
        experienceMatch: 'High alignment with required experience years.',
        educationMatch: 'Education credentials match target profile preferences.',
        visibilityScore: calculatedScore - 5,
        suggestions: [
          'Add keyword TypeScript in your project tech summaries.',
          'Quantify team size and pipeline improvements in your React Developer role.',
          'Ensure contact details and profile header match system filters.'
        ]
      });
      setAnalyzing(false);
    }, 1500);
  };

  const handleDownload = () => {
    if (!report) return;
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(report, null, 2)], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "ATS-Compatibility-Report.json";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <Box p={3}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={900} className="gradient-text-primary" gutterBottom>
          ATS Compatibility Analyzer
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Run your resume profile against target positions to optimize keywords, verify credential requirements, and predict recruiter dashboard placement.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Input Form */}
        <Grid item xs={12} md={5}>
          <Card className="glass-panel">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={3} display="flex" alignItems="center" gap={1}>
                <FileUpload color="primary" /> Audit Parameters
              </Typography>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  label="Paste Resume Text"
                  multiline
                  rows={6}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
                <TextField
                  fullWidth
                  label="Paste Target Job Description"
                  multiline
                  rows={6}
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  placeholder="Paste details of the role you want to audit against..."
                />
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleAnalyze}
                  disabled={analyzing || !jobDesc}
                  startIcon={analyzing ? <CircularProgress size={20} color="inherit" /> : <AutoAwesome />}
                  sx={{ py: 1.5 }}
                >
                  {analyzing ? 'Scanning Keywords...' : 'Audit ATS Match'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Audit Results */}
        <Grid item xs={12} md={7}>
          {analyzing ? (
            <Card className="glass-panel" sx={{ py: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress size={50} thickness={4} sx={{ mb: 3 }} />
              <Typography variant="body1" color="text.secondary">Scanning system keywords against target listing...</Typography>
            </Card>
          ) : !report ? (
            <Card className="glass-panel" sx={{ py: 15, textAlign: 'center' }}>
              <Assessment sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" fontWeight={700} color="text.disabled" gutterBottom>
                Awaiting Audit Targets
              </Typography>
              <Typography variant="body2" color="text.disabled" maxWidth={400} mx="auto">
                Paste the target job description details in the audit form on the left to generate keyword matching lists and dashboard rankings.
              </Typography>
            </Card>
          ) : (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
              <Grid container spacing={3}>
                {/* Score Widget */}
                <Grid item xs={12} sm={6}>
                  <Card className="glass-panel" sx={{ textAlign: 'center', py: 2 }}>
                    <CardContent>
                      <Typography variant="h6" fontWeight={700} gutterBottom>ATS Match Rating</Typography>
                      <Typography variant="h1" sx={{ color: '#22C55E', fontWeight: 900, my: 1.5 }}>
                        {report.score}%
                      </Typography>
                      <Chip label={report.score >= 80 ? 'Optimal Fit' : 'Requires Optimization'} color={report.score >= 80 ? 'success' : 'warning'} />
                    </CardContent>
                  </Card>
                </Grid>

                {/* Visibility Widget */}
                <Grid item xs={12} sm={6}>
                  <Card className="glass-panel" sx={{ textAlign: 'center', py: 2 }}>
                    <CardContent>
                      <Typography variant="h6" fontWeight={700} gutterBottom>Recruiter Visibility Index</Typography>
                      <Typography variant="h1" sx={{ color: '#06B6D4', fontWeight: 900, my: 1.5 }}>
                        {report.visibilityScore}%
                      </Typography>
                      <Chip label="High Affinity Tier" color="secondary" />
                    </CardContent>
                  </Card>
                </Grid>

                {/* Detailed Analysis */}
                <Grid item xs={12}>
                  <Card className="glass-panel">
                    <CardContent sx={{ p: 4 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6" fontWeight={800}>Technical Keyword Audit</Typography>
                        <Button variant="outlined" size="small" startIcon={<GetApp />} onClick={handleDownload}>
                          Export Report
                        </Button>
                      </Stack>
                      <Divider sx={{ mb: 3 }} />

                      <Stack spacing={3}>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700} color="success.light" display="flex" alignItems="center" gap={1} mb={1}>
                            <CheckCircle fontSize="small" /> Matched Skills & Keyword Tags
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={0.8}>
                            {report.matchedSkills.map((s, idx) => (
                              <Chip key={idx} label={s} color="success" size="small" sx={{ borderRadius: 1.5 }} />
                            ))}
                          </Box>
                        </Box>

                        <Box>
                          <Typography variant="subtitle2" fontWeight={700} color="warning.light" display="flex" alignItems="center" gap={1} mb={1}>
                            <Warning fontSize="small" /> Missing Keywords Detected
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={0.8}>
                            {report.missingSkills.map((s, idx) => (
                              <Chip key={idx} label={s} color="warning" size="small" sx={{ borderRadius: 1.5 }} />
                            ))}
                          </Box>
                        </Box>

                        <Box>
                          <Typography variant="subtitle2" fontWeight={700} mb={1.5}>AI Improvement Roadmap</Typography>
                          <Stack spacing={1}>
                            {report.suggestions.map((s, idx) => (
                              <Typography key={idx} variant="body2" color="text.secondary">• {s}</Typography>
                            ))}
                          </Stack>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </motion.div>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ATSAnalyzer;
