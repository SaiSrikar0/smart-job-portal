import React, { useState, useEffect, useRef } from 'react';
import { Box, Paper, Typography, IconButton, TextField, Button, Chip, Stack, Avatar, Slide, Divider } from '@mui/material';
import { SmartToy, Close, Send, AutoAwesome, Psychology, School, Assessment } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const AICopilot = ({ open, onClose }) => {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Hi ${user?.name || 'there'}! I am your AI Career Copilot. How can I help you accelerate your hiring journey today?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const promptChips = [
    { label: 'How to improve ATS score?', icon: <Assessment fontSize="small" /> },
    { label: 'Generate React interview questions', icon: <Psychology fontSize="small" /> },
    { label: 'Find jobs matching my skills', icon: <AutoAwesome fontSize="small" /> },
    { label: 'Analyze my resume gaps', icon: <School fontSize="small" /> }
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    // Add user message
    const userMsg = {
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      let botResponse = '';
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('ats') || lowerQuery.includes('improve')) {
        const currentScore = profile?.atsScore || 75;
        botResponse = `Based on your profile, your ATS Score is **${currentScore}%**. To boost it past **90%**, I recommend:
1. Adding missing keywords like **TypeScript**, **Next.js**, and **System Design** to your skills.
2. Quantifying achievements under your experience (e.g., *"Optimized page speed by 40% and grew active users by 15%"*).
3. Moving your skills block to the top. Would you like me to scan your profile skills now?`;
      } else if (lowerQuery.includes('react') || lowerQuery.includes('interview') || lowerQuery.includes('question')) {
        botResponse = `Here are some custom **React Developer Interview Questions** customized for your profile:
1. **Technical**: *How does React 18's Concurrent Mode differ from previous versions? Explain Server Components vs. Client Components.*
2. **Behavioral**: *Tell me about a time you had to optimize a slow list rendering in a high-traffic production application.*
3. **Scenario**: *Your state manager (Redux/Zustand) is causing unnecessary re-renders in a nested layout. How do you troubleshoot?*`;
      } else if (lowerQuery.includes('job') || lowerQuery.includes('skills')) {
        const userSkills = profile?.skills || ['Javascript', 'React', 'Node.js'];
        botResponse = `Analyzing your core stack: **${userSkills.join(', ')}**. 
I found 3 matching high-affinity positions:
1. **Senior Frontend Engineer** at *Linear* (94% Match - High skill match)
2. **Full Stack Engineer** at *Vercel* (88% Match - Matches your React & Node.js background)
3. **Product Developer** at *Stripe* (85% Match - Matches Javascript profile)

Would you like me to take you to the jobs list page?`;
      } else if (lowerQuery.includes('gap') || lowerQuery.includes('resume')) {
        const userSkills = profile?.skills || [];
        botResponse = `Comparing your profile against modern Senior Developer requirements:
- **Core Strengths**: Strong core Javascript, React ecosystem, and state management.
- **Identified Gaps**: Missing cloud deployment experience (AWS/Vercel pipelines) and automated testing frameworks (Jest/Playwright).
- **Roadmap**: I recommend completing a course on *Docker & CI/CD Pipelines* and adding a Jest/Testing section to your current projects.`;
      } else {
        botResponse = `I've noted your query about "${query}". As your AI Copilot, I can help you analyze resume strength, find high-accuracy job recommendations, check your ATS compatibility scores, or generate custom mock interview prep sheets. Feel free to ask about any of these!`;
      }

      setMessages(prev => [...prev, {
        sender: 'bot',
        text: botResponse,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <Slide direction="left" in={open} mountOnEnter unmountOnExit>
      <Paper
        elevation={24}
        sx={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: { xs: '100%', sm: 400 },
          height: '100vh',
          zIndex: (theme) => theme.zIndex.drawer + 5,
          backgroundColor: '#0F172A',
          borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Header */}
        <Box p={2.5} display="flex" justifyContent="space-between" alignItems="center" bgcolor="rgba(139, 92, 246, 0.05)" borderBottom="1px solid rgba(255, 255, 255, 0.06)">
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar sx={{ bgcolor: '#8B5CF6', width: 36, height: 36 }}>
              <SmartToy sx={{ fontSize: 20 }} />
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: '-0.01em' }}>
                AI Copilot
              </Typography>
              <Typography variant="caption" color="success.main" display="flex" alignItems="center" gap={0.5} fontWeight={600}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22C55E', display: 'inline-block' }}></span>
                Online & Ready
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ border: '1px solid rgba(255,255,255,0.06)', '&:hover': { backgroundColor: 'rgba(255,255,255,0.04)' } }}>
            <Close fontSize="small" />
          </IconButton>
        </Box>

        {/* Message Workspace */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {messages.map((msg, index) => (
            <Box
              key={index}
              display="flex"
              justifyContent={msg.sender === 'user' ? 'flex-end' : 'flex-start'}
              alignItems="flex-start"
              gap={1.5}
            >
              {msg.sender !== 'user' && (
                <Avatar sx={{ bgcolor: 'rgba(139, 92, 246, 0.1)', color: '#8B5CF6', width: 30, height: 30, fontSize: '0.8rem' }}>
                  AI
                </Avatar>
              )}
              <Box sx={{ maxWidth: '80%' }}>
                <Paper
                  sx={{
                    p: 2,
                    borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    backgroundColor: msg.sender === 'user' ? '#8B5CF6' : 'rgba(255, 255, 255, 0.03)',
                    color: '#FFFFFF',
                    border: msg.sender === 'user' ? 'none' : '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontWeight: 500, fontSize: '0.875rem', lineHeight: 1.5 }}>
                    {msg.text}
                  </Typography>
                </Paper>
                <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5, textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
                  {msg.time}
                </Typography>
              </Box>
            </Box>
          ))}

          {isTyping && (
            <Box display="flex" gap={1.5} alignItems="center">
              <Avatar sx={{ bgcolor: 'rgba(139, 92, 246, 0.1)', color: '#8B5CF6', width: 30, height: 30 }}>AI</Avatar>
              <Paper sx={{ p: 1.5, px: 2.5, borderRadius: '12px 12px 12px 2px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <Box display="flex" gap={0.5}>
                  <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0 }} style={{ fontWeight: 800 }}>•</motion.span>
                  <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} style={{ fontWeight: 800 }}>•</motion.span>
                  <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} style={{ fontWeight: 800 }}>•</motion.span>
                </Box>
              </Paper>
            </Box>
          )}
          <div ref={messagesEndRef} />
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

        {/* Suggestion Chips */}
        <Box px={2.5} pt={2}>
          <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 1, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Quick Prompts
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={1}>
            {promptChips.map((chip, idx) => (
              <Chip
                key={idx}
                label={chip.label}
                icon={chip.icon}
                onClick={() => handleSend(chip.label)}
                size="small"
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: '#CBD5E1',
                  borderRadius: 1.5,
                  cursor: 'pointer',
                  '&:hover': {
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                    color: '#FFFFFF'
                  }
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Action input panel */}
        <Box p={2.5} display="flex" gap={1.5}>
          <TextField
            fullWidth
            placeholder="Ask Copilot..."
            size="small"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderColor: 'rgba(255,255,255,0.06)',
              }
            }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={() => handleSend()}
            sx={{ minWidth: 46, width: 46, height: 40, p: 0 }}
          >
            <Send fontSize="small" />
          </Button>
        </Box>
      </Paper>
    </Slide>
  );
};

export default AICopilot;
