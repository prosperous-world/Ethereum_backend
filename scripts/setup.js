#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Ethereum API Backend...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file from template...');
  const envExamplePath = path.join(__dirname, '..', 'env.example');
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created successfully');
    console.log('⚠️  Please update the .env file with your Etherscan API key and database credentials\n');
  } else {
    console.log('❌ env.example file not found');
    process.exit(1);
  }
} else {
  console.log('✅ .env file already exists');
}

// Check if logs directory exists
const logsPath = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsPath)) {
  console.log('📁 Creating logs directory...');
  fs.mkdirSync(logsPath, { recursive: true });
  console.log('✅ Logs directory created');
}

// Install dependencies
console.log('\n📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully');
} catch (error) {
  console.log('❌ Failed to install dependencies');
  process.exit(1);
}

// Run database migration
console.log('\n🗄️  Setting up database...');
try {
  execSync('npm run migrate', { stdio: 'inherit' });
  console.log('✅ Database setup completed');
} catch (error) {
  console.log('⚠️  Database setup failed (this is normal if PostgreSQL is not running)');
  console.log('   You can run "npm run migrate" later when PostgreSQL is available');
}

console.log('\n🎉 Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('1. Update your .env file with your Etherscan API key');
console.log('2. Start Redis and PostgreSQL (or use Docker Compose)');
console.log('3. Run "npm run dev" to start the development server');
console.log('4. Visit http://localhost:3000/api/v1/ethereum for API documentation');
console.log('\n🐳 Or use Docker Compose:');
console.log('   docker-compose up -d');
