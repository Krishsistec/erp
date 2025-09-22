import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Avatar,
  IconButton,
  Chip,
  Button,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  useTheme,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp,
  Schedule,
  Assignment,
  Payment,
  Person,
  Refresh,
  CalendarToday,
  CheckCircle,
  Warning,
  School,
  Groups,
  MenuBook,
  Fingerprint,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { dashboardApi } from '../utils/api';
import { DashboardData } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line } from 'recharts';

const COLORS = ['#1976d2', '#42a5f5', '#90caf9', '#e3f2fd'];

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      let response;
      switch (user?.role) {
        case 'student':
          response = await dashboardApi.getStudentDashboard();
          break;
        case 'faculty':
          response = await dashboardApi.getFacultyDashboard();
          break;
        case 'admin':
          response = await dashboardApi.getAdminDashboard();
          break;
        default:
          throw new Error('Invalid user role');
      }

      if (response.success) {
        setDashboardData(response.data);
      } else {
        setError(response.message || 'Failed to fetch dashboard data');
      }
    } catch (error) {
      console.error('Dashboard error:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const getDisplayName = () => {
    if (!user) return 'User';
    if (user.role === 'student') {
      return `${user.s_first_name || ''} ${user.s_last_name || ''}`.trim() || user.email;
    } else if (user.role === 'faculty') {
      return `${user.f_first_name || ''} ${user.f_last_name || ''}`.trim() || user.email;
    }
    return user.email;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              {getGreeting()}, {getDisplayName().split(' ')[0]}! 👋
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Welcome to your university dashboard
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={fetchDashboardData}
            disabled={loading}
          >
            Refresh
          </Button>
        </Box>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
      </Box>

      {/* Student Dashboard */}
      {user?.role === 'student' && dashboardData && (
        <StudentDashboard data={dashboardData} />
      )}

      {/* Faculty Dashboard */}
      {user?.role === 'faculty' && dashboardData && (
        <FacultyDashboard data={dashboardData} />
      )}

      {/* Admin Dashboard */}
      {user?.role === 'admin' && dashboardData && (
        <AdminDashboard data={dashboardData} />
      )}

      {/* Fallback for no data */}
      {!loading && !dashboardData && !error && (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <School sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Welcome to University ERP System
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your dashboard is being set up. Please check back later.
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

// Student Dashboard Component
const StudentDashboard: React.FC<{ data: DashboardData }> = ({ data }) => {
  const attendancePercentage = data.attendanceSummary?.attendance_percentage || 0;
  const attendanceColor = attendancePercentage >= 75 ? 'success' : 'warning';

  return (
    <Grid container spacing={3}>
      {/* Quick Stats */}
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Fingerprint sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  {attendancePercentage}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Attendance
                </Typography>
              </Box>
            </Box>
            <LinearProgress
              variant="determinate"
              value={attendancePercentage}
              color={attendanceColor}
              sx={{ mt: 2 }}
            />
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Schedule sx={{ fontSize: 40, color: 'info.main', mr: 2 }} />
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  {data.upcomingClasses?.length || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Classes Today
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Assignment sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  {data.recentResults?.length || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Recent Results
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Payment sx={{ fontSize: 40, color: 'warning.main', mr: 2 }} />
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  ₹{data.feeStatus?.total_paid || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Fees Paid
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Today's Schedule */}
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Today's Schedule
            </Typography>
            {data.upcomingClasses && data.upcomingClasses.length > 0 ? (
              <List>
                {data.upcomingClasses.map((class_, index) => (
                  <React.Fragment key={class_.id}>
                    <ListItem>
                      <ListItemIcon>
                        <CalendarToday />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${class_.course_code} - ${class_.course_name}`}
                        secondary={`${class_.start_time} - ${class_.end_time} | ${class_.room_number}`}
                      />
                      <Chip
                        label="Upcoming"
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </ListItem>
                    {index < data.upcomingClasses!.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                No classes scheduled for today
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Activity */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recent Results
            </Typography>
            {data.recentResults && data.recentResults.length > 0 ? (
              <List dense>
                {data.recentResults.slice(0, 5).map((result, index) => (
                  <React.Fragment key={result.id}>
                    <ListItem>
                      <ListItemIcon>
                        <CheckCircle color="success" />
                      </ListItemIcon>
                      <ListItemText
                        primary={result.exam_name}
                        secondary={`${result.marks_obtained}/${result.total_marks}`}
                      />
                    </ListItem>
                    {index < Math.min(4, data.recentResults!.length - 1) && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                No recent results available
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

// Faculty Dashboard Component
const FacultyDashboard: React.FC<{ data: DashboardData }> = ({ data }) => {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Faculty Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Today's Classes: {data.todayClasses?.length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active Sessions: {data.activeSessions?.length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Courses Taught: {data.coursesTaught?.length || 0}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

// Admin Dashboard Component
const AdminDashboard: React.FC<{ data: DashboardData }> = ({ data }) => {
  const stats = data.statistics;
  
  return (
    <Grid container spacing={3}>
      {stats && (
        <>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Groups sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      {stats.totalUsers}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Users
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Person sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      {stats.totalStudents}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Students
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <School sx={{ fontSize: 40, color: 'info.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      {stats.totalFaculty}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Faculty
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <MenuBook sx={{ fontSize: 40, color: 'warning.main', mr: 2 }} />
                  <Box>
                    <Typography variant="h6" fontWeight="bold">
                      {stats.totalCourses}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Courses
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </>
      )}
    </Grid>
  );
};

export default DashboardPage;