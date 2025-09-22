import React from 'react';
import { Card, CardContent, Typography, Button, Box, Chip } from '@mui/material';
import { Fingerprint, QrCode } from '@mui/icons-material';

const AttendancePage: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Attendance Management
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Biometric attendance system with real-time tracking
      </Typography>

      <Card sx={{ maxWidth: 600, mx: 'auto', textAlign: 'center' }}>
        <CardContent sx={{ p: 6 }}>
          <Fingerprint sx={{ fontSize: 80, color: 'primary.main', mb: 3 }} />
          <Typography variant="h5" gutterBottom>
            Biometric Attendance System
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Mark your attendance using biometric authentication
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mb: 4 }}>
            <Chip icon={<Fingerprint />} label="Secure" color="success" />
            <Chip icon={<QrCode />} label="QR Code Backup" color="info" />
          </Box>

          <Button
            variant="contained"
            size="large"
            startIcon={<Fingerprint />}
            sx={{ py: 2, px: 4 }}
            onClick={() => alert('Biometric authentication would be implemented here')}
          >
            Mark Attendance
          </Button>
          
          <Typography variant="caption" display="block" sx={{ mt: 2, color: 'text.secondary' }}>
            Your attendance: 85.5% (Above required 75%)
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AttendancePage;