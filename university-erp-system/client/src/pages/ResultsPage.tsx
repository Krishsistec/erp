import React from 'react';
import { Typography, Card, CardContent, Box } from '@mui/material';
import { School } from '@mui/icons-material';
const ResultsPage = () => (<Box><Typography variant="h4" gutterBottom>Results</Typography><Card><CardContent sx={{ textAlign: 'center', py: 4 }}><School sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} /><Typography variant="h6">Academic Results</Typography><Typography color="text.secondary">View grades and download transcripts</Typography></CardContent></Card></Box>);
export default ResultsPage;