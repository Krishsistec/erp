import React from 'react';
import { Typography, Card, CardContent, Box } from '@mui/material';
import { Schedule } from '@mui/icons-material';

const SchedulePage = () => (
  <Box>
    <Typography variant="h4" gutterBottom>Class Schedule</Typography>
    <Card><CardContent sx={{ textAlign: 'center', py: 4 }}>
      <Schedule sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
      <Typography variant="h6">Weekly Class Schedule</Typography>
      <Typography color="text.secondary">View your timetable and upcoming classes</Typography>
    </CardContent></Card>
  </Box>
);

export default SchedulePage;