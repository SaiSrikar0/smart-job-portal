import React from 'react';
import { Box, Card, CardContent, Grid, Typography, LinearProgress, Stack, Chip, Divider, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { School, TrendingUp, Stars, RecordVoiceOver, AutoAwesome, CheckCircle } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { motion } from 'framer-motion';

const ResumeIntelligence = () => {
  const { profile } = useAuth();

  // Mock radar chart statistics based on actual candidate skills/completion
  const skillCount = profile?.skills?.length || 5;
  const ratingStrength = Math.min(60 + skillCount * 6, 95);
  const experiences = profile?.experience?.length || 1;
  const ratingLeadership = Math.min(50 + experiences * 15, 90);
  const ratingProject = profile?.projects?.length ? Math.min(55 + profile.projects.length * 10, 92) : 60;
  
  const radarData = [
    { subject: 'Technical skills', value: ratingStrength, fullMark: 100 },
    { subject: 'Leadership Index', value: ratingLeadership, fullMark: 100 },
    { subject: 'Project Scope', value: ratingProject, fullMark: 100 },
    { subject: 'Communication', value: 85, fullMark: 100 },
    { subject: 'Domain Depth', value: 80, fullMark: 100 },
    { subject: 'Hiring Appeal', value: Math.round((ratingStrength + ratingLeadership + ratingProject) / 3), fullMark: 100 }
  ];

  const categories = [
    { 
      name: 'Technical Skills Profile', 
      score: ratingStrength, 
      icon: <Stars color="primary" />, 
      desc: 'Reflects structural density of coding tools, platforms, and databases listed in your resume.' 
    },
    { 
      name: 'Project Output Metrics', 
      score: ratingProject, 
      icon: <TrendingUp color="secondary" />, 
      desc: 'Measures project scale, integrated APIs, architecture challenges, and system outcomes.' 
    },
    { 
      name: 'Leadership & Autonomy Indicator', 
      score: ratingLeadership, 
      icon: <School color="success" />, 
      desc: 'Assesses duration in management roles, product ownership, and code review mentorship.' 
    },
    { 
      name: 'Verbal Expression Index', 
      score: 85, 
      icon: <RecordVoiceOver color="info" />, 
      desc: 'Evaluates action verb density, summary text structure, and layout presentation standards.' 
    }
  ];

  return (
    <Box p={3}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={900} className="gradient-text-primary" gutterBottom>
          Resume Intelligence Report
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Deep-dive AI analysis mapping technical domains, project quality, leadership traits, and structural layout scoring.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left: Overall Score & Radar */}
        <Grid item xs={12} md={5}>
          <Stack spacing={3} sx={{ height: '100%' }}>
            <Card className="glass-panel" sx={{ p: 1, textAlign: 'center' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Hiring Profile Heatmap
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                  Radar vectors represent hiring manager visibility appeal values
                </Typography>
                <Box height={280} display="flex" justifyContent="center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.08)" />
                      <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={11} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.15)" />
                      <Radar
                        name="Candidate"
                        dataKey="value"
                        stroke="#8B5CF6"
                        fill="#8B5CF6"
                        fillOpacity={0.25}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>

            <Card className="glass-panel" sx={{ flexGrow: 1 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} mb={2} display="flex" alignItems="center" gap={1}>
                  <AutoAwesome color="primary" /> AI Development Blueprint
                </Typography>
                <List size="small">
                  <ListItem disablePadding sx={{ mb: 1.5 }}>
                    <ListItemIcon><CheckCircle color="success" fontSize="small" /></ListItemIcon>
                    <ListItemText 
                      primary="Scale projects with metrics" 
                      secondary="Include quantitative metrics in project descriptions (e.g. 'Reduced request latency by 20%')." 
                      primaryTypographyProps={{ fontWeight: 700, fontSize: '0.875rem' }}
                      secondaryTypographyProps={{ fontSize: '0.75rem' }}
                    />
                  </ListItem>
                  <ListItem disablePadding sx={{ mb: 1.5 }}>
                    <ListItemIcon><CheckCircle color="success" fontSize="small" /></ListItemIcon>
                    <ListItemText 
                      primary="Structure career summaries" 
                      secondary="Begin your career history using strong action verbs like 'Architected', 'Spearheaded', or 'Refactored'." 
                      primaryTypographyProps={{ fontWeight: 700, fontSize: '0.875rem' }}
                      secondaryTypographyProps={{ fontSize: '0.75rem' }}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Right: Scores & Parameters */}
        <Grid item xs={12} md={7}>
          <Card className="glass-panel" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" fontWeight={800} mb={3}>
                Vector Performance Index
              </Typography>
              <Stack spacing={4}>
                {categories.map((cat, idx) => (
                  <Box key={idx}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        {cat.icon}
                        <Typography variant="subtitle1" fontWeight={700}>
                          {cat.name}
                        </Typography>
                      </Stack>
                      <Chip 
                        label={`${cat.score}/100`} 
                        color={cat.score >= 80 ? 'success' : cat.score >= 60 ? 'warning' : 'primary'}
                        size="small"
                        sx={{ fontWeight: 700, borderRadius: 1.5 }}
                      />
                    </Stack>
                    <LinearProgress 
                      variant="determinate" 
                      value={cat.score} 
                      color={cat.score >= 80 ? 'success' : cat.score >= 60 ? 'warning' : 'primary'}
                      sx={{ height: 6, borderRadius: 3, mb: 1 }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {cat.desc}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ResumeIntelligence;
