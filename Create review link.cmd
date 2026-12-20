@echo off
cd /d "%~dp0"
echo Create one private review link per completed service.
echo Send it only to the client. It expires after 30 days or one submission.
node scripts/invite.mjs
pause
