const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    res.json({ success: true, message: 'AI Assistant API' });
});

router.post('/chat', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Hello! I am your AI assistant. How can I help you today?',
        response: 'This is a simulated response. In production, this would connect to OpenAI or another AI service.'
    });
});

module.exports = router;