import React from 'react';
import { Box, Typography, Button, Container, Grid, Card, CardContent, Stack } from '@mui/material';
import { AutoAwesome, UploadFile, Assessment, Timeline, ArrowForward } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <UploadFile color="primary" sx={{ fontSize: 40 }} />,
      title: "AI Resume Parsing",
      description: "Upload your PDF resume and let our system automatically extract your skills, experience, and educational background instantly."
    },
    {
      icon: <Assessment color="secondary" sx={{ fontSize: 40 }} />,
      title: "ATS Compatibility Scoring",
      description: "Compare your resume against any job description to discover matched skills, missing criteria, and customized improvement tips."
    },
    {
      icon: <AutoAwesome sx={{ color: '#fbbf24', fontSize: 40 }} />,
      title: "Semantic Job Matcher",
      description: "Powered by Sentence Transformers (all-MiniLM-L6-v2), our system matches your profile against top openings with semantic accuracy."
    },
    {
      icon: <Timeline color="info" sx={{ fontSize: 40 }} />,
      title: "Real-time Application Tracker",
      description: "Track your applications throughout their lifecycle: screening, interview scheduling, selections, and automated alerts."
    }
  ];

  return (
    <Box sx={{ bgcolor: '#0b0f19', color: '#f3f4f6', minHeight: 'calc(100vh - 64px)', pb: 10 }}>
      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ pt: { xs: 8, md: 12 }, pb: { xs: 6, md: 10 } }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={7}>
            <Stack spacing={4}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '2.5rem', md: '4rem' },
                  lineHeight: 1.1,
                  background: 'linear-gradient(135deg, #a5b4fc 0%, #818cf8 50%, #ec4899 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Connecting Talent with AI-Powered Opportunities
              </Typography>
              <Typography variant="h5" color="text.secondary" sx={{ lineHeight: 1.6, fontWeight: 400 }}>
                Develop your profile, check your resume against automated ATS scoring filters, explore semantic job matches, and track your interviews in one central, modern dashboard.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  onClick={() => navigate('/register')}
                  endIcon={<ArrowForward />}
                  sx={{ py: 1.5, px: 4, fontSize: '1rem' }}
                >
                  Get Started
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="large"
                  onClick={() => navigate('/jobs')}
                  sx={{ py: 1.5, px: 4, fontSize: '1rem', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                >
                  Explore Jobs
                </Button>
              </Stack>
            </Stack>
          </Grid>
          <Grid item xs={12} md={5} display={{ xs: 'none', md: 'block' }}>
            <Box
              sx={{
                width: '100%',
                height: 400,
                background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(236,72,153,0.05) 50%, transparent 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '80%',
                  height: '80%',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)',
                  borderRadius: 8,
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  p: 4,
                }}
              >
                <AutoAwesome sx={{ fontSize: 64, color: '#818cf8', mb: 2, animation: 'pulse 3s infinite' }} />
                <Typography variant="h5" fontWeight={700} gutterBottom>ATS Score: 85%</Typography>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Resume contains 9 matched skills. Suggesting 2 additions for React Developer openings.
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Stats Section */}
      <Box sx={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', py: 6, bgcolor: 'rgba(255,255,255,0.01)' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center" textAlign="center">
            <Grid item xs={6} sm={3}>
              <Typography variant="h3" fontWeight={800} color="primary.light">10k+</Typography>
              <Typography variant="body2" color="text.secondary">Jobs Posted</Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="h3" fontWeight={800} color="secondary.light">50k+</Typography>
              <Typography variant="body2" color="text.secondary">Active Candidates</Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="h3" fontWeight={800} color="success.main">98%</Typography>
              <Typography variant="body2" color="text.secondary">Hiring Accuracy</Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="h3" fontWeight={800} color="info.main">24hr</Typography>
              <Typography variant="body2" color="text.secondary">Avg. Interview Match</Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mt: 10 }}>
        <Typography variant="h2" textAlign="center" gutterBottom sx={{ fontSize: { xs: '2rem', md: '2.5rem' }, mb: 8 }}>
          Advanced AI Tools Built In
        </Typography>
        <Grid container spacing={4}>
          {features.map((feat, idx) => (
            <Grid item xs={12} sm={6} md={3} key={idx}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Box mb={2}>{feat.icon}</Box>
                  <Typography variant="h6" fontWeight={700} gutterBottom>{feat.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{feat.description}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default Landing;
