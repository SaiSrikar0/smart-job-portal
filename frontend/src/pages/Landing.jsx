import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Button, Grid, Card, CardContent, Stack, Tab, Tabs, Accordion, AccordionSummary, AccordionDetails, Avatar, Chip, LinearProgress, Divider } from '@mui/material';
import { ArrowForward, Check, Add, AutoAwesome, UploadFile, Assessment, Psychology, School, Timeline, TrendingUp, SmartToy, PlayArrow } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

// Custom Count Up component using Framer Motion state animation
const AnimatedCounter = ({ value, duration = 2 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value.substring(0, value.length - 1).replace('k', '000').replace('%', ''));
    if (isNaN(end)) return;
    const isK = value.includes('k');
    const isPercent = value.includes('%');
    const isHr = value.includes('hr');
    
    let totalMiliseconds = duration * 1000;
    let incrementTime = Math.max(Math.floor(totalMiliseconds / end), 25);
    
    let timer = setInterval(() => {
      start += Math.ceil(end / 40);
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  const displayVal = () => {
    if (value.includes('k')) return `${Math.round(count / 1000)}k+`;
    if (value.includes('%')) return `${count}%`;
    if (value.includes('hr')) return `${count}hr`;
    return `${count}+`;
  };

  return <span>{displayVal()}</span>;
};

const Landing = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState(false);

  // Copilot conversation simulation state
  const [chatMessageIdx, setChatMessageIdx] = useState(0);
  const copilotMessages = [
    { sender: 'user', text: "How can I improve my ATS score?" },
    { sender: 'copilot', text: "Analyzing your resume profile: I suggest adding keywords like 'Next.js' and 'TypeScript' to match active frontend listings. Also, quantify your project latency improvements." },
    { sender: 'user', text: "Great! Can you show matching job vacancies?" },
    { sender: 'copilot', text: "Done. Found a 94% Match: Senior Frontend Engineer at Linear (requires React, TypeScript, and 3+ Yrs Exp)." }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setChatMessageIdx(prev => (prev + 1) % copilotMessages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: <UploadFile sx={{ color: '#A78BFA', fontSize: 32 }} />,
      title: 'AI Resume Parser',
      description: 'Upload your PDF resume to instantly extract contact details, skills, education, and projects into structured metadata using spaCy NLP.'
    },
    {
      icon: <Assessment sx={{ color: '#06B6D4', fontSize: 32 }} />,
      title: 'ATS Compatibility Engine',
      description: 'Run compatibility audits to scan missing keywords, experience alignment, and score matches before applying to jobs.'
    },
    {
      icon: <AutoAwesome sx={{ color: '#F59E0B', fontSize: 32 }} />,
      title: 'Semantic Job Matcher',
      description: 'Leverages Sentence Transformers to perform deep semantic mapping, suggesting roles that match your career goals and profile density.'
    },
    {
      icon: <TrendingUp sx={{ color: '#22C55E', fontSize: 32 }} />,
      title: 'Candidate Ranking AI',
      description: 'Helps recruiters sort talent pipelines. Auto-calculates candidate scores by balancing tech skills, work duration, and degree credentials.'
    },
    {
      icon: <School sx={{ color: '#A78BFA', fontSize: 32 }} />,
      title: 'Skill Gap Analyzer',
      description: 'Generates customized self-paced learning roadmaps, recommended Coursera/Udemy links, and professional certification blueprints.'
    },
    {
      icon: <Psychology sx={{ color: '#06B6D4', fontSize: 32 }} />,
      title: 'Interview Q&A Prep',
      description: 'Auto-generates technical coding, situational scenarios, and behavioral prep question blocks tailored for the specific listing difficulty.'
    }
  ];

  const timelineSteps = [
    { title: 'Upload Resume', desc: 'Drag-and-drop your profile PDF to trigger neural text parsing.', icon: <UploadFile /> },
    { title: 'Extract Skills', desc: 'Our AI model identifies your technical frameworks and experience history.', icon: <AutoAwesome /> },
    { title: 'Semantic Matches', desc: 'Receive high-accuracy job recommendations with matching percentage breakdown.', icon: <TrendingUp /> },
    { title: 'Optimize & Apply', desc: 'Adjust missing keywords, prepare mock interviews, and submit applications.', icon: <Check /> }
  ];

  const faqItems = [
    { q: "How accurate is the resume parsing model?", a: "Our parsing pipeline uses advanced NLP models (spaCy en_core_web_sm) alongside PDF extraction libraries to extract skills, project metadata, education, and contact details with over 95% accuracy." },
    { q: "Is my personal data secure?", a: "Yes. All uploaded files and candidate profiles are stored securely in dedicated MongoDB databases. Your resumes are only visible to the hiring managers of jobs you explicitly apply to." },
    { q: "What is the ATS Compatibility Score?", a: "It is a predicted rating out of 100 calculated by checking your tech skills overlap, experience matching, and academic credentials against the target recruiter requirements." }
  ];

  const sampleGraphData = [
    { name: 'W1', apps: 40, matches: 25 },
    { name: 'W2', apps: 75, matches: 58 },
    { name: 'W3', apps: 110, matches: 90 },
    { name: 'W4', apps: 160, matches: 145 },
  ];

  return (
    <Box sx={{ bgcolor: '#030712', color: '#FFFFFF', minHeight: '100vh', overflow: 'hidden' }}>
      
      {/* 1. Hero Section */}
      <Container maxWidth="lg" sx={{ pt: { xs: 10, md: 16 }, pb: { xs: 8, md: 12 } }}>
        <Grid container spacing={8} alignItems="center">
          <Grid item xs={12} md={6}>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <Chip 
                label="Introducing GPT-Powered Hiring Pipelines" 
                sx={{ 
                  mb: 3, 
                  backgroundColor: 'rgba(139, 92, 246, 0.15)', 
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  color: '#A78BFA',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  letterSpacing: '0.02em'
                }} 
              />
              <Typography variant="h1" className="gradient-text-primary" sx={{ mb: 3, fontSize: { xs: '2.5rem', md: '4rem' } }}>
                Connect Talent With Opportunity Through AI
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4, fontSize: '1.1rem', fontWeight: 500 }}>
                Upload resumes, discover intelligent job matches, improve ATS compatibility, prepare for mock interviews, and manage your entire hiring journey from one unified workspace.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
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
                  size="large"
                  onClick={() => navigate('/login')}
                  startIcon={<PlayArrow />}
                  sx={{ py: 1.5, px: 4, fontSize: '1rem' }}
                >
                  Watch Demo
                </Button>
              </Stack>
            </motion.div>
          </Grid>

          {/* Right Side: Interactive Mockup */}
          <Grid item xs={12} md={6}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              transition={{ duration: 0.8, delay: 0.2 }}
              style={{ position: 'relative' }}
            >
              {/* Glowing Background Orb */}
              <Box 
                className="glow-orb" 
                sx={{ 
                  top: '-20%', 
                  left: '-10%', 
                  width: '120%', 
                  height: '120%', 
                  background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, rgba(6,182,212,0.02) 60%, transparent 100%)' 
                }} 
              />

              <Card className="glass-panel" sx={{ p: 3, position: 'relative', zIndex: 2 }}>
                <Stack spacing={2.5}>
                  {/* Mock ATS Widget */}
                  <Box display="flex" justifyContent="space-between" alignItems="center" p={2} borderRadius={2} bgcolor="rgba(0,0,0,0.3)" border="1px solid rgba(255,255,255,0.04)">
                    <Box>
                      <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>Target Rating</Typography>
                      <Typography variant="h5" fontWeight={900}>React Engineer</Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="h4" fontWeight={900} color="success.main">94%</Typography>
                      <Chip label="Optimal Match" color="success" size="small" sx={{ height: 18, fontSize: '0.65rem' }} />
                    </Box>
                  </Box>

                  {/* Profile completion */}
                  <Box p={2} borderRadius={2} bgcolor="rgba(0,0,0,0.3)" border="1px solid rgba(255,255,255,0.04)">
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="caption" color="text.disabled" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>Profile Complete</Typography>
                      <Typography variant="caption" color="primary.light" sx={{ fontWeight: 800 }}>85%</Typography>
                    </Stack>
                    <LinearProgress variant="determinate" value={85} color="primary" sx={{ height: 6, borderRadius: 3 }} />
                  </Box>

                  {/* recommended jobs list */}
                  <Box>
                    <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 1, fontWeight: 800, textTransform: 'uppercase' }}>AI Job Affinity Matches</Typography>
                    <Stack spacing={1.5}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" p={1.5} borderRadius={2} border="1px solid rgba(255,255,255,0.04)" bgcolor="rgba(255,255,255,0.01)">
                        <Typography variant="body2" fontWeight={700}>Senior Frontend Engineer at Linear</Typography>
                        <Chip label="94%" color="success" size="small" sx={{ fontWeight: 700 }} />
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center" p={1.5} borderRadius={2} border="1px solid rgba(255,255,255,0.04)" bgcolor="rgba(255,255,255,0.01)">
                        <Typography variant="body2" fontWeight={700}>Product Engineer at Vercel</Typography>
                        <Chip label="88%" color="success" size="small" sx={{ fontWeight: 700 }} />
                      </Box>
                    </Stack>
                  </Box>
                </Stack>
              </Card>
            </motion.div>
          </Grid>
        </Grid>
      </Container>

      {/* 2. Trusted Metrics Section */}
      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', py: 6, bgcolor: 'rgba(255,255,255,0.01)' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center" textAlign="center">
            {[
              { label: 'Jobs Posted', val: '10k+' },
              { label: 'Active Candidates', val: '50k+' },
              { label: 'Hiring Accuracy', val: '98%' },
              { label: 'Avg Match Speed', val: '24hr' }
            ].map((metric, idx) => (
              <Grid item xs={6} sm={3} key={idx}>
                <Typography variant="h3" fontWeight={900} className="gradient-text-primary" sx={{ mb: 0.5 }}>
                  <AnimatedCounter value={metric.val} />
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{metric.label}</Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 3. How It Works Section */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Typography variant="h2" textAlign="center" fontWeight={900} sx={{ mb: 2 }}>
          Product Flow Ecosystem
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 8, maxWidth: 500, mx: 'auto' }}>
          Our neural models process your career data instantly to build an end-to-end recruitment pipeline.
        </Typography>
        <Grid container spacing={4}>
          {timelineSteps.map((step, idx) => (
            <Grid item xs={12} sm={6} md={3} key={idx}>
              <Card className="glass-panel" sx={{ height: '100%', position: 'relative' }}>
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="center" width={44} height={44} borderRadius="50%" bgcolor="rgba(139,92,246,0.1)" color="#8B5CF6" mb={2}>
                    {step.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={800} gutterBottom>
                    {idx+1}. {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* 4. AI Features Showcase Grid */}
      <Box sx={{ bgcolor: 'rgba(255,255,255,0.01)', borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)', py: 12 }}>
        <Container maxWidth="lg">
          <Typography variant="h2" textAlign="center" fontWeight={900} sx={{ mb: 2 }}>
            SaaS Feature Suite
          </Typography>
          <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 8, maxWidth: 500, mx: 'auto' }}>
            Built with Sentence Transformers, spaCy, and automated ATS compliance modules.
          </Typography>
          <Grid container spacing={4}>
            {features.map((feat, idx) => (
              <Grid item xs={12} sm={6} md={4} key={idx}>
                <Card className="glass-panel" sx={{ height: '100%' }}>
                  <CardContent sx={{ p: 4 }}>
                    <Box mb={2.5}>{feat.icon}</Box>
                    <Typography variant="h6" fontWeight={800} sx={{ mb: 1.5 }}>
                      {feat.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feat.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 5. Product Screenshots Tabs */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Typography variant="h2" textAlign="center" fontWeight={900} sx={{ mb: 2 }}>
          Product Console Preview
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 6, maxWidth: 500, mx: 'auto' }}>
          Explore roles and dashboard telemetry layouts mapped to our three access tiers.
        </Typography>
        <Tabs 
          value={activeTab} 
          onChange={(e, newVal) => setActiveTab(newVal)} 
          centered 
          sx={{ mb: 6, '& .MuiTabs-indicator': { height: 3, borderRadius: 1.5 } }}
        >
          <Tab label="Candidate Suite" sx={{ fontWeight: 800, px: 3 }} />
          <Tab label="Recruiter Control" sx={{ fontWeight: 800, px: 3 }} />
          <Tab label="Admin Center" sx={{ fontWeight: 800, px: 3 }} />
        </Tabs>

        <AnimatePresence mode="wait">
          {activeTab === 0 && (
            <motion.div key="cand" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4 }}>
              <Card className="glass-panel" sx={{ p: 4, minHeight: 300 }}>
                <Typography variant="h5" fontWeight={800} mb={2}>Candidate Workspace</Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Provides drag-and-drop resume ingestion, match scores, recommended lists, and applications tracking.
                </Typography>
                <Box p={3} borderRadius={2} bgcolor="rgba(0,0,0,0.4)" border="1px solid rgba(255,255,255,0.06)">
                  {/* Mini preview */}
                  <Stack spacing={2}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2" fontWeight={800}>ATS Matching Rate: 84%</Typography>
                      <Chip label="Highly Compatible" color="success" size="small" />
                    </Box>
                    <LinearProgress variant="determinate" value={84} color="success" sx={{ height: 6 }} />
                  </Stack>
                </Box>
              </Card>
            </motion.div>
          )}
          {activeTab === 1 && (
            <motion.div key="rec" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4 }}>
              <Card className="glass-panel" sx={{ p: 4, minHeight: 300 }}>
                <Typography variant="h5" fontWeight={800} mb={2}>Recruiter Center</Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Post open roles, audit applicant matching matrices, rank entries, and set interview schedules.
                </Typography>
                <Box p={3} borderRadius={2} bgcolor="rgba(0,0,0,0.4)" border="1px solid rgba(255,255,255,0.06)">
                  <Typography variant="subtitle2" fontWeight={800} mb={1.5}>Candidate Pipeline Ranker</Typography>
                  <Stack spacing={1}>
                    <Box display="flex" justifyContent="space-between" p={1} bgcolor="rgba(255,255,255,0.02)" borderRadius={1}>
                      <Typography variant="caption">1. Sarah Connor (React, Next.js)</Typography>
                      <Typography variant="caption" color="success.main" fontWeight={700}>96%</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" p={1} bgcolor="rgba(255,255,255,0.02)" borderRadius={1}>
                      <Typography variant="caption">2. John Doe (Node.js, Express)</Typography>
                      <Typography variant="caption" color="success.main" fontWeight={700}>89%</Typography>
                    </Box>
                  </Stack>
                </Box>
              </Card>
            </motion.div>
          )}
          {activeTab === 2 && (
            <motion.div key="admin" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4 }}>
              <Card className="glass-panel" sx={{ p: 4, minHeight: 300 }}>
                <Typography variant="h5" fontWeight={800} mb={2}>Admin Console</Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Moderate platform job posts, oversee candidates database telemetry, and handle system alerts.
                </Typography>
                <Box p={3} borderRadius={2} bgcolor="rgba(0,0,0,0.4)" border="1px solid rgba(255,255,255,0.06)">
                  <Typography variant="caption" color="text.disabled">System Integrity Logs: Database cluster is online (0 warnings)</Typography>
                </Box>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>

      {/* 6. Candidate Journey Section */}
      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.04)', py: 12, bgcolor: 'rgba(255,255,255,0.01)' }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" fontWeight={900} sx={{ mb: 3 }}>
                Candidate Workflow
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                We guide you through the process of auditing matching traits, preparing for structural questions, and scheduling interviews with top recruiters automatically.
              </Typography>
              <Stack spacing={2}>
                {['Ingest PDF Resume', 'Audit Match Keywords', 'Mock Q&A Prep', 'Application Funnel'].map((item, idx) => (
                  <Box key={idx} display="flex" alignItems="center" gap={1.5}>
                    <Check color="primary" fontSize="small" />
                    <Typography variant="body2" fontWeight={700}>{item}</Typography>
                  </Box>
                ))}
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card className="glass-panel" sx={{ p: 4 }}>
                <Typography variant="subtitle1" fontWeight={800} mb={2}>Match Analysis Pipeline</Typography>
                <LinearProgress variant="determinate" value={80} color="secondary" sx={{ height: 8, borderRadius: 4, mb: 1 }} />
                <Typography variant="caption" color="text.secondary">Extracted 8 matched skills. Auditing experience density...</Typography>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 7. Recruiter Journey Section */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6} order={{ xs: 2, md: 1 }}>
            <Card className="glass-panel" sx={{ p: 4 }}>
              <Typography variant="subtitle1" fontWeight={800} mb={2}>Automated Talent Ingestion</Typography>
              <Stack spacing={1.5}>
                <Box p={1.5} bgcolor="rgba(0,0,0,0.3)" borderRadius={1.5} border="1px solid rgba(255,255,255,0.04)">
                  <Typography variant="caption" display="block" color="text.disabled">Top Candidate</Typography>
                  <Typography variant="body2" fontWeight={800}>Sarah Connor - Node.js Developer</Typography>
                </Box>
                <Box p={1.5} bgcolor="rgba(0,0,0,0.3)" borderRadius={1.5} border="1px solid rgba(255,255,255,0.04)">
                  <Typography variant="caption" display="block" color="text.disabled">Experience Match</Typography>
                  <Typography variant="body2" fontWeight={800}>4 Years (Required: 3 Years)</Typography>
                </Box>
              </Stack>
            </Card>
          </Grid>
          <Grid item xs={12} md={6} order={{ xs: 1, md: 2 }}>
            <Typography variant="h2" fontWeight={900} sx={{ mb: 3 }}>
              Recruiter Control Console
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Say goodbye to manual resume filtering. Our platform handles parsing, matches criteria metrics, and presents sorted candidates lists automatically.
            </Typography>
            <Stack spacing={2}>
              {['Auto-generated Job Cards', 'Resume Parsing Telemetry', 'Candidate Affinity Matrix', 'Hiring Funnel Analytics'].map((item, idx) => (
                <Box key={idx} display="flex" alignItems="center" gap={1.5}>
                  <Check color="secondary" fontSize="small" />
                  <Typography variant="body2" fontWeight={700}>{item}</Typography>
                </Box>
              ))}
            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* 8. Analytics Showcase Section */}
      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.04)', py: 12, bgcolor: 'rgba(255,255,255,0.01)' }}>
        <Container maxWidth="lg">
          <Typography variant="h2" textAlign="center" fontWeight={900} sx={{ mb: 2 }}>
            Application Analytics Platform
          </Typography>
          <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 8, maxWidth: 500, mx: 'auto' }}>
            Check real-time candidate volumes and matching metrics across active listing periods.
          </Typography>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Card className="glass-panel" sx={{ p: 2 }}>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sampleGraphData} margin={{ top: 20, right: 10, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.08)' }} />
                      <Area type="monotone" dataKey="apps" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.15} />
                      <Area type="monotone" dataKey="matches" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.05} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </Card>
            </Grid>
            <Grid item xs={12} md={5}>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h6" fontWeight={800} mb={1}>Real-time Telemetry</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Our platform tracks candidate profiles and categorizes matches on active listings dynamically.
                  </Typography>
                </Box>
                <Box display="flex" gap={2}>
                  <Box>
                    <Typography variant="h4" fontWeight={900} color="primary.light">94%</Typography>
                    <Typography variant="caption" color="text.secondary">Avg Match Quality</Typography>
                  </Box>
                  <Box>
                    <Typography variant="h4" fontWeight={900} color="secondary.light">160+</Typography>
                    <Typography variant="caption" color="text.secondary">Applications Monitored</Typography>
                  </Box>
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 9. AI Copilot Demo Section */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h2" fontWeight={900} sx={{ mb: 3 }}>
              Career Copilot Assistant
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Have questions about your compatibility index? Tap into our integrated copilot chatbot panel. Get suggestions on formatting projects, listing skills, and mock questions.
            </Typography>
            <Button variant="contained" size="large" onClick={() => navigate('/register')}>
              Try Copilot Assistant
            </Button>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card className="glass-panel" sx={{ p: 3, border: '1px solid rgba(139, 92, 246, 0.2)' }}>
              <Box display="flex" alignItems="center" gap={1.5} mb={2.5}>
                <Avatar sx={{ bgcolor: '#8B5CF6', width: 32, height: 32 }}><SmartToy sx={{ fontSize: 18 }} /></Avatar>
                <Typography variant="subtitle2" fontWeight={800}>Copilot Console</Typography>
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box height={160} display="flex" flexDirection="column" gap={2} sx={{ overflowY: 'hidden' }}>
                <AnimatePresence mode="popLayout">
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    <Box display="flex" justifyContent={copilotMessages[chatMessageIdx].sender === 'user' ? 'flex-end' : 'flex-start'}>
                      <Box 
                        p={1.5} 
                        borderRadius={2} 
                        bgcolor={copilotMessages[chatMessageIdx].sender === 'user' ? '#8B5CF6' : 'rgba(255,255,255,0.03)'}
                        border={copilotMessages[chatMessageIdx].sender === 'user' ? 'none' : '1px solid rgba(255,255,255,0.06)'}
                        maxWidth="85%"
                      >
                        <Typography variant="body2">{copilotMessages[chatMessageIdx].text}</Typography>
                      </Box>
                    </Box>
                  </motion.div>
                </AnimatePresence>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* 10. Testimonials Section */}
      <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.04)', py: 12, bgcolor: 'rgba(255,255,255,0.01)' }}>
        <Container maxWidth="lg">
          <Typography variant="h2" textAlign="center" fontWeight={900} sx={{ mb: 8 }}>
            Hiring Success Reviews
          </Typography>
          <Grid container spacing={4}>
            {[
              { name: 'Sarah Miller', role: 'Candidate / React Lead', text: 'I audit my resume keywords before applying anywhere. The skill gap analyzer recommended TS modules that helped me pass interviews.' },
              { name: 'David Lee', role: 'HR Recruiter at Cyberdyne', text: 'Our candidate review pipeline latency fell by 80%. We simply review applicant ranking scores and schedule interviews.' }
            ].map((test, idx) => (
              <Grid item xs={12} md={6} key={idx}>
                <Card className="glass-panel" sx={{ p: 4 }}>
                  <Typography variant="body1" sx={{ mb: 3, fontStyle: 'italic', fontWeight: 500, color: 'text.secondary' }}>
                    "{test.text}"
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: 'rgba(139,92,246,0.1)', color: '#8B5CF6', fontWeight: 700 }}>
                      {test.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={800}>{test.name}</Typography>
                      <Typography variant="caption" color="text.disabled">{test.role}</Typography>
                    </Box>
                  </Stack>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 11. Pricing Style Cards Section */}
      <Container maxWidth="lg" sx={{ py: 12 }}>
        <Typography variant="h2" textAlign="center" fontWeight={900} sx={{ mb: 2 }}>
          Product Tier Options
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 8, maxWidth: 500, mx: 'auto' }}>
          Choose a pipeline package customized for your career path or company scale.
        </Typography>
        <Grid container spacing={4}>
          {[
            { title: 'Candidate Path', price: '$0', desc: 'Accelerate your job search and ATS scores', features: ['PDF Resume Ingestion', '5 AI Job Match recommendations/day', 'Custom Skill Gap Analyzer', 'Standard AI Prep questions'] },
            { title: 'Recruiter Hub', price: '$199', desc: 'Optimized listings and automated rankings pipeline', features: ['Unlimited Job Listings', 'AI Applicant Matching & Ranking matrix', 'Interview Scheduling board', 'Hiring Analytics panel'] },
            { title: 'Enterprise Suite', price: 'Custom', desc: 'Custom integrations and dedicated model instances', features: ['All Recruiter Hub metrics', 'Custom model tuning (spaCy/Sentence)', 'SLA Guarantees', 'Dedicated Priority Support'] }
          ].map((plan, idx) => (
            <Grid item xs={12} md={4} key={idx}>
              <Card className="glass-panel" sx={{ height: '100%', border: idx === 1 ? '1px solid rgba(139,92,246,0.4)' : '1px solid rgba(255,255,255,0.06)' }}>
                <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Typography variant="h6" fontWeight={800} gutterBottom>{plan.title}</Typography>
                  <Typography variant="caption" color="text.disabled" display="block" mb={3}>{plan.desc}</Typography>
                  <Typography variant="h3" fontWeight={900} mb={3}>
                    {plan.price}
                    {plan.price.startsWith('$') && <Typography variant="caption" color="text.secondary">/month</Typography>}
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <Stack spacing={2} sx={{ flexGrow: 1, mb: 4 }}>
                    {plan.features.map((feat, fIdx) => (
                      <Box key={fIdx} display="flex" alignItems="center" gap={1.5}>
                        <Check color="primary" fontSize="small" />
                        <Typography variant="body2" color="text.secondary">{feat}</Typography>
                      </Box>
                    ))}
                  </Stack>
                  <Button variant={idx === 1 ? 'contained' : 'outlined'} color="primary" fullWidth onClick={() => navigate('/register')}>
                    Choose Plan
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* 12. FAQ Section */}
      <Container maxWidth="md" sx={{ py: 12 }}>
        <Typography variant="h2" textAlign="center" fontWeight={900} sx={{ mb: 6 }}>
          Frequently Asked Questions
        </Typography>
        <Stack spacing={2}>
          {faqItems.map((item, idx) => (
            <Accordion 
              key={idx} 
              sx={{ 
                backgroundColor: 'rgba(255,255,255,0.01)', 
                border: '1px solid rgba(255,255,255,0.04)',
                borderRadius: '8px !important',
                '&::before': { display: 'none' }
              }}
            >
              <AccordionSummary expandIcon={<Add sx={{ color: '#8B5CF6' }} />} sx={{ py: 1 }}>
                <Typography variant="subtitle1" fontWeight={700}>{item.q}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ borderTop: '1px solid rgba(255,255,255,0.04)', py: 2 }}>
                <Typography variant="body2" color="text.secondary">{item.a}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Container>

      {/* 13. Final CTA Section */}
      <Container maxWidth="lg" sx={{ pb: 16 }}>
        <Card 
          className="glass-panel" 
          sx={{ 
            p: { xs: 4, md: 8 }, 
            textAlign: 'center', 
            position: 'relative', 
            overflow: 'hidden',
            border: '1px solid rgba(139, 92, 246, 0.3)'
          }}
        >
          {/* Background overlay */}
          <Box 
            className="glow-orb" 
            sx={{ 
              top: '50%', 
              left: '50%', 
              width: '80%', 
              height: '80%', 
              transform: 'translate(-50%, -50%)',
              background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)' 
            }} 
          />

          <CardContent sx={{ position: 'relative', zIndex: 2 }}>
            <Typography variant="h2" fontWeight={900} sx={{ mb: 3, fontSize: { xs: '2rem', md: '3.5rem' } }}>
              Start Your AI-Powered Career Journey Today
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 5, maxWidth: 600, mx: 'auto', fontSize: '1.1rem' }}>
              Create an account now to parsing resumes, auditing matching criteria keywords, and review recommendations instantly.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} justifyContent="center">
              <Button variant="contained" size="large" onClick={() => navigate('/register')} endIcon={<ArrowForward />}>
                Create Account
              </Button>
              <Button variant="outlined" size="large" onClick={() => navigate('/jobs')}>
                Explore Vacancies
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Container>

    </Box>
  );
};

export default Landing;
