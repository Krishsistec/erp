@echo off
echo 🚀 Setting up Git repository for University ERP System...
echo.

REM Initialize git repository
git init

REM Add all files to staging
git add .

REM Create initial commit
git commit -m "🎓 Initial commit: Complete University ERP System MVP

✨ Features included:
- Professional login page with OAuth support
- Role-based dashboards (Student, Faculty, Admin)
- Biometric attendance system
- Class schedule management
- Online classes integration
- Exam and results management
- Fee payment system
- Library and hostel management
- AI assistant chatbot
- HTTPS server with SSL support

🏗️ Tech Stack:
- Backend: Node.js + Express + MySQL
- Frontend: React + TypeScript + Material-UI
- Authentication: JWT + OAuth
- Security: Rate limiting, HTTPS, input sanitization

🚀 Ready for production deployment!"

echo.
echo ✅ Git repository initialized successfully!
echo.
echo 📋 Next steps:
echo 1. Create a new repository on GitHub
echo 2. Run: git remote add origin https://github.com/yourusername/university-erp-system.git
echo 3. Run: git branch -M main
echo 4. Run: git push -u origin main
echo.
pause