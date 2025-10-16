@echo off
echo ========================================
echo   USE YOUR LOGO FOR EXTENSION ICONS
echo ========================================
echo.
echo This will open the logo converter tool.
echo.
echo INSTRUCTIONS:
echo 1. Browser will open showing your logo
echo 2. Click "Download All 3 Icons" button
echo 3. Save to Downloads folder
echo 4. Copy the 3 PNG files to icons folder
echo 5. Reload extension in Chrome
echo.
echo Press any key to continue...
pause > nul

echo.
echo Opening logo converter...
start chrome "file:///C:/xampp/htdocs/chrome video downloader any type even 526/icons/convert-my-logo.html"

echo.
echo ✓ Converter opened in Chrome!
echo.
echo After downloading:
echo - Go to your Downloads folder
echo - Copy icon16.png, icon48.png, icon128.png
echo - Paste to: %~dp0icons\
echo - Replace existing files
echo.
pause

