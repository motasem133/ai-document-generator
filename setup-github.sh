#!/bin/bash

# GitHub Repository Setup Script
# Run this script to initialize git and prepare for GitHub push

echo "🚀 Setting up Git repository for GitHub..."

# Initialize git repository
echo "📦 Initializing git repository..."
git init

# Add all files
echo "📝 Adding files to git..."
git add .

# Create initial commit
echo "💾 Creating initial commit..."
git commit -m "Initial commit: Full-stack AI Document Generator SaaS

- Backend: Node.js/Express with PostgreSQL
- Frontend: Angular 17 with standalone components
- Features: User auth, AI document generation, PDF export, subscription management
- Database schema with users, subscriptions, documents, and usage tracking"

# Rename branch to main
echo "🌿 Setting default branch to main..."
git branch -M main

echo ""
echo "✅ Git repository initialized successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Create a new repository on GitHub (https://github.com/new)"
echo "2. Run these commands (replace YOUR_USERNAME with your GitHub username):"
echo ""
echo "   git remote add origin https://github.com/YOUR_USERNAME/ai-document-generator.git"
echo "   git push -u origin main"
echo ""
echo "Or use SSH:"
echo "   git remote add origin git@github.com:YOUR_USERNAME/ai-document-generator.git"
echo "   git push -u origin main"
echo ""

