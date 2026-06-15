import React from 'react';
import { Box, Card, CardContent, Grid, Typography, Stack, Chip, Divider, LinearProgress } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, AreaChart, Area } from 'recharts';
import { TrendingUp, Timeline, QueryStats, AssignmentInd } from '@mui/icons-material';

const RecruiterAnalytics = () => {
  // Mock analytics charts data
  const funnelData = [
    { name: 'Sourced', count: 120, fill: '#8B5CF6' },
    { name: 'Applied', count: 95, fill: '#A78BFA' },
    { name: 'Screened', count: 60, fill: '#06B6D4' },
    { name: 'Interviews', count: 24, fill: '#22D3EE' },
    { name: 'Offers', count: 4, fill: '#22C55E' }
  ];

  const pipelineGrowth = [
    { month: 'Jan', candidates: 400, listings: 12 },
    { month: 'Feb', candidates: 600, listings: 15 },
    { month: 'Mar', candidates: 900, listings: 22 },
    { month: 'Apr', candidates: 1400, listings: 30 },
    { month: 'May', candidates: 2100, listings: 45 },
    { month: 'Jun', candidates: 3200, listings: 68 }
  ];

  const skillsTrends = [
    { skill: 'React', demand: 92 },
    { skill: 'Node.js', demand: 85 },
    { skill: 'TypeScript', demand: 78 },
    { skill: 'Python', demand: 65 },
    { skill: 'Docker', demand: 55 },
    { skill: 'Kubernetes', demand: 42 }
  ];

  return (
    <Box p={3}>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={900} className="gradient-text-primary" gutterBottom>
          Talent Analytics Command Center
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Track hiring pipeline stages, monitor candidate submission metrics, and check skill-demand telemetry across current job postings.
        </Typography>
      </Box>

      {/* Analytics KPI Widgets */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Total Talent Pool</Typography>
                <AssignmentInd color="primary" />
              </Stack>
              <Typography variant="h3" fontWeight={900}>3,200</Typography>
              <Typography variant="caption" color="success.main" fontWeight={600}>+32% since last month</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Average Time to Hire</Typography>
                <Timeline color="secondary" />
              </Stack>
              <Typography variant="h3" fontWeight={900}>14 Days</Typography>
              <Typography variant="caption" color="success.main" fontWeight={600}>Reduced by 4 days</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Active Job Openings</Typography>
                <QueryStats color="info" />
              </Stack>
              <Typography variant="h3" fontWeight={900}>68</Typography>
              <Typography variant="caption" color="text.secondary">Across 4 departments</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600}>Interview Conversion Rate</Typography>
                <TrendingUp color="success" />
              </Stack>
              <Typography variant="h3" fontWeight={900}>16.6%</Typography>
              <Typography variant="caption" color="success.main" fontWeight={600}>High quality matching</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3}>
        {/* Candidate pipeline growth */}
        <Grid item xs={12} md={6}>
          <Card className="glass-panel" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={800} mb={2}>Candidate Submissions Telemetry</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={pipelineGrowth} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorCandidates" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.08)' }} />
                    <Area type="monotone" dataKey="candidates" stroke="#8B5CF6" fillOpacity={1} fill="url(#colorCandidates)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Hiring Stages Funnel */}
        <Grid item xs={12} md={6}>
          <Card className="glass-panel" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={800} mb={2}>Hiring Funnel Status</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData} layout="vertical" margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                    <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.08)' }} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Skills Demand Trends */}
        <Grid item xs={12} md={12}>
          <Card className="glass-panel">
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" fontWeight={800} mb={2}>Top Keyword Demand Trends</Typography>
              <Divider sx={{ mb: 3 }} />
              <Grid container spacing={4} alignItems="center">
                <Grid item xs={12} md={6}>
                  <Box height={280}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={skillsTrends} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                        <XAxis dataKey="skill" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid rgba(255,255,255,0.08)' }} />
                        <Bar dataKey="demand" fill="#06B6D4" radius={[4, 4, 0, 0]} barSize={25} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Stack spacing={2.5}>
                    {skillsTrends.slice(0, 4).map((item, idx) => (
                      <Box key={idx}>
                        <Stack direction="row" justifyContent="space-between" mb={1}>
                          <Typography variant="body2" fontWeight={700}>{item.skill}</Typography>
                          <Typography variant="caption" fontWeight={700} color="secondary.light">{item.demand}% demand index</Typography>
                        </Stack>
                        <LinearProgress variant="determinate" value={item.demand} color="secondary" sx={{ height: 6, borderRadius: 3 }} />
                      </Box>
                    ))}
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RecruiterAnalytics;
