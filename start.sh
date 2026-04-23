#!/bin/bash

# DARPAN Quick Start Script for Linux/Mac

echo ""
echo "========================================"
echo "DARPAN - Environmental Monitoring System"
echo "========================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker not found. Please install Docker."
    echo "Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

echo "Docker found. Starting services..."
echo ""

# Start Docker services
docker-compose up --build

echo ""
echo "========================================"
echo "Services are starting..."
echo "Frontend:   http://localhost:3000"
echo "Backend:    http://localhost:5001"
echo "ML Service: http://localhost:5000"
echo "PDF Parser: http://localhost:5002"
echo "MongoDB:    localhost:27017"
echo "========================================"
echo ""
