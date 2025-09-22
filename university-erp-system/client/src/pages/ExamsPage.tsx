import React from 'react';
import { Typography, Card, CardContent, Box } from '@mui/material';
import { Assignment } from '@mui/icons-material';

const ExamsPage = () => (
  <Box>
    <Typography variant="h4" gutterBottom>Exam TimeTable</Typography>
    <Card><CardContent sx={{ textAlign: 'center', py: 4 }}>
      <Assignment sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
      <Typography variant="h6">Examination Schedule</Typography>
      <Typography color="text.secondary">View exam dates and download hall tickets</Typography>
    </CardContent></Card>
  </Box>
);

export default ExamsPage;