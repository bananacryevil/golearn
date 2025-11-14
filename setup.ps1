# Quick Start Script for GoLearn Setup
# Run this script once to set everything up

Write-Host "🚀 GoLearn Adaptive Curriculum - Setup Script" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# Check if in correct directory
if (-not (Test-Path ".\package.json")) {
    Write-Host "❌ Error: Please run this script from e:\repos\golearn directory" -ForegroundColor Red
    exit 1
}

# Step 1: Install root dependencies
Write-Host "📦 Step 1: Installing root dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install root dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Root dependencies installed`n" -ForegroundColor Green

# Step 2: Initialize database
Write-Host "🗄️  Step 2: Initializing SQLite database..." -ForegroundColor Yellow
node scripts/init-database.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to initialize database" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Database initialized`n" -ForegroundColor Green

# Step 3: Check N8N installation
Write-Host "🔧 Step 3: Checking N8N installation..." -ForegroundColor Yellow
$n8nInstalled = Get-Command n8n -ErrorAction SilentlyContinue
if (-not $n8nInstalled) {
    Write-Host "⚠️  N8N not found. Installing globally..." -ForegroundColor Yellow
    npm install -g n8n
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install N8N" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ N8N installed`n" -ForegroundColor Green
} else {
    Write-Host "✅ N8N already installed`n" -ForegroundColor Green
}

# Step 4: Install frontend dependencies
Write-Host "🎨 Step 4: Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install frontend dependencies" -ForegroundColor Red
    Set-Location ..
    exit 1
}
Set-Location ..
Write-Host "✅ Frontend dependencies installed`n" -ForegroundColor Green

# Step 5: Create .env.local for frontend
Write-Host "⚙️  Step 5: Creating frontend environment file..." -ForegroundColor Yellow
$envContent = "NEXT_PUBLIC_N8N_URL=http://localhost:5678/webhook"
Set-Content -Path "frontend\.env.local" -Value $envContent
Write-Host "✅ Environment file created`n" -ForegroundColor Green

# Step 6: Create data/backups directory
Write-Host "📁 Step 6: Creating backup directory..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path "data\backups" | Out-Null
Write-Host "✅ Backup directory created`n" -ForegroundColor Green

# Summary
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "✨ Setup Complete!" -ForegroundColor Green
Write-Host "============================================`n" -ForegroundColor Cyan

Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Start N8N:" -ForegroundColor White
Write-Host "   n8n start`n" -ForegroundColor Gray

Write-Host "2. Import workflows in N8N UI (http://localhost:5678):" -ForegroundColor White
Write-Host "   - n8n-workflows/1-setup-buffet.json" -ForegroundColor Gray
Write-Host "   - n8n-workflows/2-main-submit.json" -ForegroundColor Gray
Write-Host "   - n8n-workflows/3-query-status.json`n" -ForegroundColor Gray

Write-Host "3. Configure OpenAI credentials in N8N" -ForegroundColor White
Write-Host "   - Settings → Credentials → Add OpenAI`n" -ForegroundColor Gray

Write-Host "4. Run 'Setup: Generate Topic Buffet' workflow (one-time)`n" -ForegroundColor White

Write-Host "5. Activate 'Main: Submit Assignment' and 'Query: Current Status' workflows`n" -ForegroundColor White

Write-Host "6. Start frontend:" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Gray
Write-Host "   npm run dev`n" -ForegroundColor Gray

Write-Host "7. Open http://localhost:3000 and start learning! 🎓`n" -ForegroundColor White

Write-Host "📖 See SETUP.md for detailed instructions" -ForegroundColor Cyan
