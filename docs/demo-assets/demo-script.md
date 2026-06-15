# Smart Job Portal – Demo Script

Follow this step-by-step walkthrough to evaluate the application's E2E capabilities:

## Phase 1: Candidate Experience Journey
1. Navigate to `http://localhost/register`. Fill in Name, Email, Password, select **Candidate**, and Sign Up.
2. Inside the Dashboard, click **Start Onboarding** to configure your profile parameters (Headline, Skills, Career Goals).
3. Drag & drop or upload the `mock-resume.pdf` into the file zone. Verify the progress bar finishes and extracts your skills.
4. Navigate to the **ATS Analyzer** sidebar. Paste a target job description (e.g. from `sample-job-descriptions.md`) and click **Audit ATS Match**. Verify your score and keyword comparisons load.
5. Go to **Search Jobs**, click on a card to see matching details, and click **Apply**.
6. Open **AI Copilot** sidebar in the menu list. Type *"How to improve my ATS score?"* and verify the recommendations.

## Phase 2: Recruiter Experience Journey
1. Logout of your candidate account and navigate to `http://localhost/register` to create a **Recruiter** account.
2. Go to **Post a Job**. Fill in Title, Company, Location, Salary, select the **Skills Tagger** to add skills, and click **Publish Posting**.
3. Open **Manage Jobs** to verify your posting.
4. Access **Hiring Analytics** to review charts tracking applicant funnel metrics.

## Phase 3: Administration Control Center
1. Login using `admin_test@example.com` / `Password123!`.
2. Inspect the dashboard containing total user registrations, growth trends, and moderator actions.
