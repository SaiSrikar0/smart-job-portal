# Acceptance Criteria

## AC-1.0: Resume Parsing Loader
- **Given** a candidate is on the Dashboard profile section.
- **When** they drag-and-drop or select a valid PDF file.
- **Then** the progress bar must render immediately, demonstrating visual loading state, and successfully extract profile skills within 5 seconds.

## AC-2.0: ATS Audit Report
- **Given** a candidate has pasted a target job description in the ATS Analyzer form.
- **When** they click "Audit ATS Match".
- **Then** the system must calculate and render the match percentage index, display correct lists of matched/missing keywords, and give at least 2 AI recommendations.

## AC-3.0: Recruiter Applicant Sorting
- **Given** a recruiter is checking applicants for an active listing.
- **When** the page loads candidate tables.
- **Then** candidates must be sorted descending by their composite match scoring, and change status buttons must update applicant stages instantly.
