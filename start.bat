@echo off
REM DARPAN Quick Start Script for Windows

echo.
echo ========================================
echo DARPAN - Environmental Monitoring System
echo ========================================
echo.

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker not found. Please install Docker Desktop.
    echo Visit: https://www.docker.com/products/docker-desktop
    exit /b 1
)

echo Docker found. Starting services...
echo.

REM Start Docker services
docker-compose up --build

echo.
echo ========================================
echo Services are starting...
echo Frontend:   http://localhost:3000
echo Backend:    http://localhost:5001
echo ML Service: http://localhost:5000
echo PDF Parser: http://localhost:5002
echo MongoDB:    localhost:27017
echo ========================================
echo.
