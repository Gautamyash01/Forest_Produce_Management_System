#!/bin/bash

# Forest Management System - Startup Script
# This script starts the local server for the Forest Management System

echo "🌲 Forest Management System - Local Server Setup"
echo "================================================"

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    echo "❌ Error: Please run this script from the project directory containing index.html"
    echo "   Current directory: $(pwd)"
    exit 1
fi

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to start server
start_server() {
    local port=$1
    echo "🚀 Starting server on port $port..."
    echo "📱 Open your browser and go to: http://localhost:$port"
    echo "🛑 Press Ctrl+C to stop the server"
    echo ""
    
    if command_exists php; then
        echo "✅ Using PHP built-in server"
        php -S localhost:$port
    elif command_exists python3; then
        echo "✅ Using Python 3 HTTP server"
        python3 -m http.server $port
    elif command_exists python; then
        echo "✅ Using Python HTTP server"
        python -m SimpleHTTPServer $port
    elif command_exists node; then
        if command_exists http-server; then
            echo "✅ Using Node.js http-server"
            http-server -p $port
        else
            echo "❌ Node.js found but http-server not installed"
            echo "   Install with: npm install -g http-server"
            exit 1
        fi
    else
        echo "❌ No suitable server found"
        echo "   Please install PHP, Python, or Node.js"
        exit 1
    fi
}

# Try port 8001 first, then 8080, then 3000
for port in 8001 8080 3000; do
    if lsof -i :$port >/dev/null 2>&1; then
        echo "⚠️  Port $port is already in use, trying next port..."
        continue
    fi
    
    start_server $port
    break
done

echo ""
echo "🎯 Server stopped"
echo "📝 For more information, see SETUP.md"
