import React from 'react';
import { Typography, Card, CardContent, Box } from '@mui/material';
import { Payment } from '@mui/icons-material';
const FeesPage = () => (<Box><Typography variant="h4" gutterBottom>Fees Management</Typography><Card><CardContent sx={{ textAlign: 'center', py: 4 }}><Payment sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} /><Typography variant="h6">Fee Payment System</Typography><Typography color="text.secondary">Pay fees online and download receipts</Typography></CardContent></Card></Box>);
export default FeesPage;