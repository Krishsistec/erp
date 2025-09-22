import React from 'react';
import { Typography, Card, CardContent, Box } from '@mui/material';
import { LocalLibrary, Home, SmartToy, Person, Settings, Error } from '@mui/icons-material';

export const LibraryPage = () => (<Box><Typography variant="h4" gutterBottom>Library</Typography><Card><CardContent sx={{ textAlign: 'center', py: 4 }}><LocalLibrary sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} /><Typography variant="h6">Digital Library</Typography><Typography color="text.secondary">Search books and manage borrowings</Typography></CardContent></Card></Box>);

export const HostelPage = () => (<Box><Typography variant="h4" gutterBottom>Hostel Management</Typography><Card><CardContent sx={{ textAlign: 'center', py: 4 }}><Home sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} /><Typography variant="h6">Hostel Allocation</Typography><Typography color="text.secondary">View room details and occupancy status</Typography></CardContent></Card></Box>);

export const AIAssistantPage = () => (<Box><Typography variant="h4" gutterBottom>AI Assistant</Typography><Card><CardContent sx={{ textAlign: 'center', py: 4 }}><SmartToy sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} /><Typography variant="h6">University AI Assistant</Typography><Typography color="text.secondary">Get help with queries and academic support</Typography></CardContent></Card></Box>);

export const ProfilePage = () => (<Box><Typography variant="h4" gutterBottom>Profile</Typography><Card><CardContent sx={{ textAlign: 'center', py: 4 }}><Person sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} /><Typography variant="h6">User Profile</Typography><Typography color="text.secondary">Manage your account settings</Typography></CardContent></Card></Box>);

export const SettingsPage = () => (<Box><Typography variant="h4" gutterBottom>Settings</Typography><Card><CardContent sx={{ textAlign: 'center', py: 4 }}><Settings sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} /><Typography variant="h6">System Settings</Typography><Typography color="text.secondary">Configure your preferences</Typography></CardContent></Card></Box>);

export const NotFoundPage = () => (<Box sx={{ textAlign: 'center', py: 8 }}><Error sx={{ fontSize: 100, color: 'error.main', mb: 2 }} /><Typography variant="h3" gutterBottom>404 - Page Not Found</Typography><Typography color="text.secondary">The page you're looking for doesn't exist.</Typography></Box>);