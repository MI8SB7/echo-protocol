const puppeteer = require('puppeteer');
const path = require('path');

const ARTIFACT_DIR = "C:\\Users\\acer\\.gemini\\antigravity-ide\\brain\\6da192b2-6936-4b09-9e74-235fc53c17ba";

async function capture() {
  const browser = await puppeteer.launch({ 
    headless: "new",
    defaultViewport: { width: 1280, height: 800 } 
  });
  const page = await browser.newPage();
  
  // 1. Dashboard
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'dashboard.png') });
  console.log("Captured dashboard.png");
  
  // 2. Messages
  await page.goto('http://localhost:3000/messages', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'messages.png') });
  console.log("Captured messages.png");
  
  // 3. Capsules
  await page.goto('http://localhost:3000/capsules', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'capsules.png') });
  console.log("Captured capsules.png");
  
  // 4. Profile
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'profile.png') });
  console.log("Captured profile.png");

  await browser.close();
}

capture().catch(console.error);
