const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d';
const MOCK_RESUME_PATH = 'c:/Users/bsais/OneDrive/Desktop/aiml-ds/smart job portal/docs/demo-assets/mock-resume.pdf';

const consoleErrors = [];
const networkErrors = [];
const failedInteractions = [];

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Listen for console logs/errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push({
        text: msg.text(),
        location: msg.location()
      });
      console.error(`[Browser Console Error] ${msg.text()} (${JSON.stringify(msg.location())})`);
    }
  });

  // Listen for uncaught exceptions
  page.on('pageerror', exception => {
    consoleErrors.push({
      text: exception.message,
      stack: exception.stack
    });
    console.error(`[Browser Uncaught Page Error] ${exception.message}\n${exception.stack}`);
  });

  // Listen for network failures
  page.on('requestfailed', request => {
    networkErrors.push({
      url: request.url(),
      errorText: request.failure()?.errorText || 'Failed'
    });
    console.error(`[Browser Network Request Failed] ${request.url()}: ${request.failure()?.errorText}`);
  });

  page.on('response', response => {
    if (response.status() >= 400) {
      networkErrors.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText()
      });
      console.error(`[Browser Network Response HTTP Error] ${response.url()} status ${response.status()}: ${response.statusText()}`);
    }
  });

  // -------------------------------------------------------------
  // FORM & RESPONSIVENESS AUDIT ON LANDING PAGE
  // -------------------------------------------------------------
  console.log('--- Navigating to landing page ---');
  await page.goto('http://localhost/');
  await delay(1500);

  // Capture responsiveness viewports on landing page
  const viewports = [
    { name: 'resp_1920', width: 1920, height: 1080 },
    { name: 'resp_1440', width: 1440, height: 900 },
    { name: 'resp_768', width: 768, height: 1024 },
    { name: 'resp_390', width: 390, height: 844 }
  ];

  for (const vp of viewports) {
    console.log(`Setting viewport to ${vp.width}x${vp.height} (${vp.name})`);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await delay(1000);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, `test_${vp.name}.png`), fullPage: false });
  }

  // Restore default viewport size
  await page.setViewportSize({ width: 1440, height: 900 });

  // -------------------------------------------------------------
  // CANDIDATE FLOW TEST
  // -------------------------------------------------------------
  console.log('--- Starting Candidate Flow Test ---');
  await page.goto('http://localhost/register');
  await delay(1000);

  // Test empty inputs
  console.log('Testing empty sign up submission...');
  await page.click('button[type="submit"]');
  await delay(1000);
  const nameErrorVisible = await page.locator('text=Name is required').isVisible();
  console.log(`Empty input validation: Name error visible = ${nameErrorVisible}`);

  // Fill candidate registration
  console.log('Registering candidate...');
  const testCandidateEmail = `candidate_${Date.now()}@example.com`;
  await page.fill('#name', 'Candidate Test User');
  await page.fill('#email', testCandidateEmail);
  await page.fill('#password', 'Password123!');
  await page.click('button[type="submit"]');
  await delay(3000);

  // Ensure navigated to dashboard
  console.log(`Current URL after signup: ${page.url()}`);
  if (page.url().includes('/login')) {
    console.log('Redirected to login. Signing in...');
    await page.fill('#email', testCandidateEmail);
    await page.fill('#password', 'Password123!');
    await page.click('button[type="submit"]');
    await delay(3000);
  }

  // Take candidate dashboard screenshot
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_candidate_dashboard_blank.png') });

  // Onboarding Setup Wizard
  console.log('Starting Onboarding Wizard...');
  let startOnboardingBtn = page.locator('button:has-text("Start Onboarding")');
  if (await startOnboardingBtn.count() === 0 || !(await startOnboardingBtn.isVisible())) {
    startOnboardingBtn = page.locator('button:has-text("Fill Parameters")');
  }
  if (await startOnboardingBtn.isVisible()) {
    await startOnboardingBtn.click();
    await delay(1000);
    
    // Step 0: Headline and Summary
    console.log('Filling onboarding step 1 (Headline & Summary)...');
    await page.fill('input[label*="Headline"], label:has-text("Headline") + div input', 'Senior React Frontend Architect');
    await page.fill('textarea[label*="Summary"], label:has-text("Summary Description") + div textarea', 'Experienced React developer specializing in front-end architecture, performance optimization, and premium UI design patterns.');
    await page.click('button:has-text("Next")');
    await delay(1000);

    // Step 1: Core Skills
    console.log('Filling onboarding step 2 (Skills)...');
    await page.fill('textarea[placeholder*="React"], label:has-text("Core Skills") + div textarea', 'React, JavaScript, CSS, HTML, Node.js, Webpack, Playwright, Jest');
    await page.click('button:has-text("Next")');
    await delay(1000);

    // Step 2: Goals
    console.log('Filling onboarding step 3 (Goals)...');
    await page.fill('textarea[label*="Goals"], label:has-text("Career Goals") + div textarea', 'Staff Engineer roles, remote or hybrid, tech lead opportunities.');
    await page.click('button:has-text("Next")');
    await delay(1000);

    // Step 3: Finish & Sync
    console.log('Submitting Onboarding Wizard...');
    await page.click('button:has-text("Finish & Sync")');
    await delay(4000);
  }

  // Upload Resume
  console.log('Uploading mock PDF resume...');
  const fileInput = await page.locator('#resume-upload');
  if (await fileInput.count() > 0) {
    await fileInput.setInputFiles(MOCK_RESUME_PATH);
    console.log('Selected file. Waiting for progress completion...');
    await delay(8000); // Wait for extraction upload completion
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_candidate_dashboard_uploaded.png') });
  } else {
    console.error('Resume upload input selector not found on dashboard!');
    failedInteractions.push({ action: 'upload_resume', error: 'Input #resume-upload selector not found' });
  }

  // Navigate ATS Analyzer
  console.log('Navigating to ATS Analyzer page...');
  await page.goto('http://localhost/ats-analyzer');
  await delay(1000);
  
  // Fill target JD
  await page.fill('textarea[placeholder*="Paste details"], label:has-text("Paste Target") + div textarea', 'We are looking for a Senior React Developer who has strong expertise in JavaScript, HTML, and CSS. Node.js experience is required. TypeScript and Jest are a plus.');
  await page.click('button:has-text("Audit ATS Match")');
  console.log('Scanning keywords...');
  await delay(4000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_ats_analyzer_results.png') });

  // Navigate to Jobs
  console.log('Navigating to Jobs list...');
  await page.goto('http://localhost/jobs');
  await delay(2000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_jobs_list.png') });

  // Apply for first job card
  const applyBtn = page.locator('button:has-text("Apply Now"), button:has-text("Quick Apply"), button:has-text("Apply")').first();
  if (await applyBtn.isVisible()) {
    console.log('Applying for the first job...');
    await applyBtn.click();
    await delay(2000);
    // If modal/drawer opens, handle submit
    const submitAppBtn = page.locator('button:has-text("Submit Application"), button:has-text("Confirm Application")');
    if (await submitAppBtn.isVisible()) {
      await submitAppBtn.click();
      await delay(2500);
    }
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_job_applied_page.png') });
  }

  // Track Application
  console.log('Navigating to Applications page...');
  await page.goto('http://localhost/applications');
  await delay(2000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_applications_tracking.png') });

  // Interview Prep
  console.log('Navigating to Interview Prep...');
  await page.goto('http://localhost/interview-prep');
  await delay(2000);
  await page.click('button:has-text("Generate Prep Material")');
  console.log('Generating interview prep questions...');
  await delay(3000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_interview_prep.png') });

  // AI Copilot Drawer Panel
  console.log('Opening AI Copilot sidebar panel...');
  await page.goto('http://localhost/dashboard'); // Go back to dashboard where copilot drawer can be opened
  await delay(2000);
  const copilotToggle = page.locator('div[role="button"]:has-text("AI Copilot")');
  if (await copilotToggle.isVisible()) {
    await copilotToggle.click();
    await delay(2000);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_ai_copilot_drawer.png') });

    // Send a message
    console.log('Sending message to Copilot...');
    await page.fill('input[placeholder*="Ask Copilot"]', 'How to improve ATS score?');
    await page.press('input[placeholder*="Ask Copilot"]', 'Enter');
    await delay(4000);
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_ai_copilot_response.png') });
  }

  // Logout Candidate
  console.log('Logging out candidate (clearing token)...');
  await page.evaluate(() => localStorage.removeItem('token'));
  await delay(1500);

  // -------------------------------------------------------------
  // RECRUITER FLOW TEST
  // -------------------------------------------------------------
  console.log('--- Starting Recruiter Flow Test ---');
  await page.goto('http://localhost/register');
  await delay(1000);

  // Fill recruiter registration
  console.log('Registering Recruiter...');
  const testRecruiterEmail = `recruiter_${Date.now()}@example.com`;
  
  // Select Recruiter radio option
  await page.click('label:has-text("Recruiter")');
  await delay(1000);

  await page.fill('#name', 'Recruiter Test User');
  await page.fill('#email', testRecruiterEmail);
  await page.fill('#password', 'Password123!');
  await page.fill('#companyName', 'Acme Systems Inc');
  await page.fill('#companyWebsite', 'https://acme.example.com');
  await page.fill('#companyDescription', 'Global cloud computing and collaboration platform.');
  await page.click('button[type="submit"]');
  await delay(3000);

  console.log(`Current URL after recruiter signup: ${page.url()}`);
  if (page.url().includes('/login')) {
    console.log('Redirected to login. Signing in recruiter...');
    await page.fill('#email', testRecruiterEmail);
    await page.fill('#password', 'Password123!');
    await page.click('button[type="submit"]');
    await delay(3000);
  }

  // View Recruiter Dashboard
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_recruiter_dashboard.png') });

  // Create Job
  console.log('Navigating to Post a Job page...');
  await page.goto('http://localhost/post-job');
  await delay(2000);
  await page.fill('label:has-text("Job Title") + div input, input[label*="Job Title"]', 'Staff React Engineer (AI Platform)');
  await page.fill('label:has-text("Company Name") + div input, input[label*="Company Name"]', 'Acme Systems Inc');
  await page.fill('label:has-text("Location") + div input, input[placeholder*="Remote"]', 'Remote (US/Europe)');
  await page.fill('label:has-text("Experience Required") + div input, input[type="number"]', '5');
  await page.fill('label:has-text("Salary Range") + div input, input[placeholder*="100k"]', '$160,000 - $210,000');
  
  // Add required skills
  await page.fill('label:has-text("Add Required Skill") + div input, input[label*="Add Required Skill"]', 'React');
  await page.click('button:has-text("Add")');
  await delay(500);
  await page.fill('label:has-text("Add Required Skill") + div input, input[label*="Add Required Skill"]', 'JavaScript');
  await page.click('button:has-text("Add")');
  await delay(500);
  await page.fill('label:has-text("Add Required Skill") + div input, input[label*="Add Required Skill"]', 'Node.js');
  await page.click('button:has-text("Add")');
  await delay(500);

  // Description
  await page.fill('label:has-text("Job Description") + div textarea, textarea[placeholder*="Detail job"]', 'We are looking for a Staff Frontend Engineer specializing in React, Node.js, and browser performance optimization. You will design the main AI core interfaces.');
  
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_recruiter_post_job_form.png') });
  await page.click('button:has-text("Publish Posting")');
  await delay(3000);

  // Manage Jobs
  console.log('Navigating to Manage Jobs page...');
  await page.goto('http://localhost/manage-jobs');
  await delay(2000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_recruiter_manage_jobs.png') });

  // Review Recruiter Analytics
  console.log('Navigating to Recruiter Analytics page...');
  await page.goto('http://localhost/recruiter-analytics');
  await delay(2500);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_recruiter_analytics.png') });

  // Logout Recruiter
  console.log('Logging out recruiter (clearing token)...');
  await page.evaluate(() => localStorage.removeItem('token'));
  await delay(1500);

  // -------------------------------------------------------------
  // ADMIN FLOW TEST
  // -------------------------------------------------------------
  console.log('--- Starting Admin Flow Test ---');
  await page.goto('http://localhost/login');
  await delay(1000);

  await page.fill('#email', 'admin_test@example.com');
  await page.fill('#password', 'Password123!');
  await page.click('button[type="submit"]');
  await delay(3000);

  console.log(`Current URL after admin login: ${page.url()}`);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_admin_dashboard.png') });

  console.log('Navigating to Admin Users list...');
  await page.goto('http://localhost/admin-users');
  await delay(2000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_admin_users.png') });

  console.log('Navigating to Admin Moderation (Jobs) page...');
  await page.goto('http://localhost/admin-jobs');
  await delay(2000);
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'test_admin_jobs.png') });

  console.log('Cleaning up browser context...');
  await context.close();
  await browser.close();

  // Save the report summaries to a temp file so Antigravity can read it.
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'scratch/test_report_summary.json'), JSON.stringify({
    consoleErrors,
    networkErrors,
    failedInteractions
  }, null, 2));

  console.log('QA RUNTIME TESTS COMPLETED SUCCESSFULLY!');
})().catch(err => {
  console.error('Fatal testing exception: ', err);
  process.exit(1);
});
