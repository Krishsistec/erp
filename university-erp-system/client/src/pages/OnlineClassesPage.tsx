import React from 'react';
import { Typography, Card, CardContent, Box } from '@mui/material';
import { VideoCall } from '@mui/icons-material';

const OnlineClassesPage = () => (
  <Box>
    <Typography variant="h4" gutterBottom>Online Classes</Typography>
    <Card><CardContent sx={{ textAlign: 'center', py: 4 }}>
      <VideoCall sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
      <Typography variant="h6">Microsoft Teams & Google Meet Integration</Typography>
      <Typography color="text.secondary">Join virtual classes and view recordings</Typography>
    </CardContent></Card>
  </Box>
);

export default OnlineClassesPage;