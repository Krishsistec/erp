import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Divider,
  Alert,
  IconButton,
  InputAdornment,
  Tab,
  Tabs,
  Card,
  CardContent,
  Container,
  CircularProgress,
  Link,
  Chip,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  School,
  Security,
  Fingerprint,
  CloudDone,
  Google,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { handleApiError } from '../utils/api';
import { useNavigate } from 'react-router-dom';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Email login form
  const [emailForm, setEmailForm] = useState({
    email: '',
    password: '',
  });
  
  // Student ID login form
  const [studentForm, setStudentForm] = useState({
    studentId: '',
    password: '',
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setError('');
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailForm.email || !emailForm.password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(emailForm.email, emailForm.password);
      navigate('/dashboard');
    } catch (error) {
      setError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.studentId || !studentForm.password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login('', studentForm.password, studentForm.studentId);
      navigate('/dashboard');
    } catch (error) {
      setError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // In production, this would redirect to Google OAuth
    alert('Google OAuth integration would be implemented here');
  };

  const handleMicrosoftLogin = () => {
    // In production, this would redirect to Microsoft OAuth
    alert('Microsoft 365 OAuth integration would be implemented here');
  };

  if (authLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        bgcolor="background.default"
      >
        <CircularProgress size={50} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 4,
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {/* Left Side - Branding */}
          <Box sx={{ flex: 1, color: 'white', display: { xs: 'none', md: 'block' } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <School sx={{ fontSize: 48, mr: 2 }} />
              <Typography variant="h3" fontWeight="bold">
                SiSTec University
              </Typography>
            </Box>
            <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
              Comprehensive ERP System
            </Typography>
            <Typography variant="body1" sx={{ mb: 4, fontSize: '1.1rem', opacity: 0.8 }}>
              Access your student portal, view attendance, check results, manage fees,
              and connect with faculty through our advanced university management system.
            </Typography>
            
            {/* Feature highlights */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
              <Chip
                icon={<Fingerprint />}
                label="Biometric Attendance"
                sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
              />
              <Chip
                icon={<CloudDone />}
                label="Cloud-Based"
                sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
              />
              <Chip
                icon={<Security />}
                label="Secure & Encrypted"
                sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
              />
            </Box>
            
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              Trusted by thousands of students and faculty members
            </Typography>
          </Box>

          {/* Right Side - Login Form */}
          <Box sx={{ flex: { xs: 1, md: 0.6 } }}>
            <Paper
              elevation={24}
              sx={{
                p: 4,
                borderRadius: 3,
                background: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(10px)',
              }}
            >
              {/* Logo for mobile */}
              <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', mb: 3 }}>
                <School sx={{ fontSize: 32, mr: 1, color: 'primary.main' }} />
                <Typography variant="h5" fontWeight="bold" color="primary.main">
                  SiSTec University
                </Typography>
              </Box>

              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Welcome Back
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Please sign in to your account
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              {/* OAuth Buttons */}
              <Box sx={{ mb: 3 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Google />}
                  onClick={handleGoogleLogin}
                  sx={{ mb: 2, py: 1.5 }}
                >
                  Continue with Google
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleMicrosoftLogin}
                  sx={{ mb: 2, py: 1.5 }}
                >
                  Continue with Microsoft 365
                </Button>
              </Box>

              <Divider sx={{ mb: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  OR
                </Typography>
              </Divider>

              {/* Login Tabs */}
              <Tabs
                value={tabValue}
                onChange={handleTabChange}
                variant="fullWidth"
                sx={{ mb: 2 }}
              >
                <Tab label="Email Login" />
                <Tab label="Student ID" />
              </Tabs>

              {/* Email Login Form */}
              <TabPanel value={tabValue} index={0}>
                <Box component="form" onSubmit={handleEmailLogin}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    type="email"
                    value={emailForm.email}
                    onChange={(e) =>
                      setEmailForm({ ...emailForm, email: e.target.value })
                    }
                    sx={{ mb: 3 }}
                    required
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={emailForm.password}
                    onChange={(e) =>
                      setEmailForm({ ...emailForm, password: e.target.value })
                    }
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 3 }}
                    required
                  />
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{ py: 1.5, mb: 2 }}
                  >
                    {loading ? <CircularProgress size={24} /> : 'Sign In'}
                  </Button>
                </Box>
              </TabPanel>

              {/* Student ID Login Form */}
              <TabPanel value={tabValue} index={1}>
                <Box component="form" onSubmit={handleStudentLogin}>
                  <TextField
                    fullWidth
                    label="Student ID"
                    value={studentForm.studentId}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, studentId: e.target.value })
                    }
                    sx={{ mb: 3 }}
                    required
                  />
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={studentForm.password}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, password: e.target.value })
                    }
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 3 }}
                    required
                  />
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{ py: 1.5, mb: 2 }}
                  >
                    {loading ? <CircularProgress size={24} /> : 'Sign In'}
                  </Button>
                </Box>
              </TabPanel>

              <Box sx={{ textAlign: 'center', mt: 3 }}>
                <Link href="#" color="primary" sx={{ textDecoration: 'none' }}>
                  Forgot your password?
                </Link>
              </Box>

              <Box sx={{ textAlign: 'center', mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary">
                  Don't have an account?{' '}
                  <Link href="/register" color="primary" sx={{ textDecoration: 'none', fontWeight: 500 }}>
                    Contact Admin
                  </Link>
                </Typography>
              </Box>
            </Paper>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default LoginPage;