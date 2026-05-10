# ThreatCyber - Web Security Scanner

A modern, user-friendly web vulnerability scanner that automatically detects SQL Injection, Cross-Site Scripting (XSS), and Cross-Site Request Forgery (CSRF) vulnerabilities in web applications.

## 🎯 Project Overview

ThreatCyber is an intelligent security scanning platform that helps developers and organizations identify common web vulnerabilities before attackers can exploit them. Built with a modern frontend and powerful backend, it provides real-time scanning progress and detailed vulnerability reports.

### Key Features
- ✅ **Real-time Scanning Progress** - Watch the scanner work with live updates
- ✅ **SQL Injection Detection** - Identifies unsafe database query construction
- ✅ **XSS Detection** - Catches reflected and stored cross-site scripting flaws
- ✅ **CSRF Detection** - Verifies tokens, SameSite cookies, and origin protections
- ✅ **Detailed Reports** - Download PDF reports with vulnerability findings
- ✅ **Modern UI** - Clean, responsive interface that works on all devices

## 🏗️ Architecture

ThreatCyber is a two-part system:

### Frontend (`website-guardian/`)
- **Framework**: React + TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Features**: Real-time progress tracking, vulnerability visualization, report downloads
- **Port**: 8080 (development)

### Backend (`web-scanner/`)
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL (optional, falls back to in-memory)
- **Scanning Modules**: Specialized Python modules for each vulnerability type
- **Port**: 8000

## 🔄 How It Works

### Step 1: Crawling
The backend crawls the target website to discover all pages, links, and forms. This creates a map of all entry points that need to be tested.

### Step 2: SQL Injection Testing
Systematically tests each discovered page for SQL injection vulnerabilities by injecting common payloads and analyzing responses.

### Step 3: XSS Testing
Tests for cross-site scripting vulnerabilities by attempting to inject scripts and analyzing how the application handles them.

### Step 4: CSRF Testing
Analyzes CSRF protections by checking for tokens, verifying SameSite cookie settings, and validating origin headers.

### Step 5: Report Generation
After all phases complete, generates comprehensive PDF and JSON reports with detailed findings and vulnerable URLs.

## 📋 FYP Presentation Transcript

### [OPENING - 30 seconds]

Good morning/afternoon, everyone. My name is [Your Name], and today I'm presenting my Final Year Project called **ThreatCyber** — an intelligent web security scanner designed to help developers and organizations find vulnerabilities in their websites before attackers can exploit them.

Web applications are everywhere. We use them for banking, shopping, communication, and storing sensitive information. But most websites are built quickly, and security vulnerabilities often slip through during development. This project addresses that problem by automatically scanning websites for three of the most common and dangerous vulnerabilities.

### [PROBLEM STATEMENT - 1 minute]

Let me explain why this project matters. Every year, thousands of websites get hacked because they have preventable vulnerabilities. The three main attack types I'm focusing on are:

1. **SQL Injection** — where hackers inject malicious database commands through input fields
2. **Cross-Site Scripting or XSS** — where attackers inject malicious scripts that run in users' browsers
3. **CSRF or Cross-Site Request Forgery** — where unauthorized actions are performed on behalf of legitimate users

Most developers aren't security experts. They need a simple tool that can automatically check for these vulnerabilities without needing deep technical knowledge. That's exactly what ThreatCyber does.

### [PROJECT OVERVIEW - 1 minute]

ThreatCyber is built with two main parts:

**On the frontend**, we have a modern web interface where users can enter a website URL and start a security scan with just one click. The interface shows real-time progress as the scanning happens, displaying which vulnerabilities are being tested and what's been found.

**On the backend**, we have a powerful scanning engine that crawls the website, discovers all the pages and forms, and then systematically tests each one for the three types of vulnerabilities. Once the scan is complete, it generates a detailed report with all findings.

The two parts communicate over the internet, so the frontend and backend can run separately — this makes the system flexible and scalable.

### [TECHNICAL ARCHITECTURE - 1.5 minutes]

Let me walk you through how it technically works:

**Step 1: Crawling**
When you submit a URL, the backend first crawls the website to discover all the pages, links, and forms. It builds a map of everything available on that site. This is important because we need to test every entry point where an attacker could inject malicious input.

**Step 2: SQL Injection Testing**
Next, the scanner tests each discovered page for SQL injection vulnerabilities. It does this by trying common injection payloads in input fields and parameters. If the application is vulnerable, these special inputs will cause unexpected behavior or expose database errors.

**Step 3: XSS Testing**
Then it moves to XSS testing. It tries injecting script tags and JavaScript code into input fields. If the website doesn't properly sanitize this input and reflects it back to users, it's vulnerable to XSS attacks.

**Step 4: CSRF Testing**
Finally, it checks for CSRF vulnerabilities by analyzing whether the website has proper protections like CSRF tokens and secure cookie settings.

All of this happens automatically and continuously updates the progress on the frontend so you can see exactly what's being scanned in real-time.

### [FEATURES & USER EXPERIENCE - 1.5 minutes]

Let me show you what the user interface looks like.

When you first load ThreatCyber, you see a clean, modern dashboard. At the top is our logo and branding. In the center, there's a large input field where you paste the URL of any website you want to scan.

When you click "Start Scan," the interface transforms. You see four progress cards:
- **Crawling** — finding all the pages and entry points
- **SQL Injection** — testing for database vulnerabilities
- **XSS** — testing for script injection vulnerabilities
- **CSRF** — testing for request forgery vulnerabilities

Each card shows the real-time progress of that particular test. There's also an overall progress bar at the top showing how far through the entire scan you are.

Below the progress cards, as soon as vulnerabilities are found, they appear as cards with severity levels — green for safe, yellow for warnings, and red for critical issues. The number on each card tells you how many vulnerable URLs were detected.

If you click on any vulnerability card, a detailed modal pops up showing exactly which URLs are vulnerable and what specific issues were found.

### [REPORT GENERATION - 1 minute]

Once the scan finishes, ThreatCyber generates a comprehensive report. You can download this report as a PDF file, which includes:
- A summary of all findings
- Detailed information about each vulnerability
- The specific URLs that are vulnerable
- Recommendations for fixing each issue

This report can be shared with your development team or security consultants to help fix the problems.

### [TECHNICAL IMPLEMENTATION - 1.5 minutes]

Now let me tell you about the technology stack:

**Frontend:** Built with React and TypeScript, using modern UI components and Tailwind CSS for styling. It's responsive, meaning it works great on phones, tablets, and desktops.

**Backend:** Built with FastAPI, a Python framework that's fast and easy to maintain. The backend handles all the heavy lifting — crawling, testing, and scanning.

**Scanning Modules:** Python-based modules that each specialize in detecting one type of vulnerability. They're modular and extensible, meaning we can easily add more vulnerability types in the future.

**Database:** Optional PostgreSQL database to store scan history and results. The system can work without a database for quick demos, but for production use, the database stores everything.

**Real-time Updates:** The frontend continuously polls the backend for status updates, creating a smooth progress experience without needing complex WebSocket connections.

### [SECURITY CONSIDERATIONS - 1 minute]

I want to emphasize that this tool is designed for **authorized testing only**. It's important to understand:

- You should only scan websites you own or have explicit permission to test
- Using this on websites without authorization is illegal in most countries
- This tool helps find vulnerabilities, but a security expert should review and fix them

In the real world, ThreatCyber could be used by:
- Development teams to test their own applications
- Security consultants during penetration testing engagements
- Organizations doing regular security audits of their infrastructure

### [DEMONSTRATION - 3-4 minutes]

Now let me show you a live demo of ThreatCyber in action.

I have a test website running locally that intentionally contains these vulnerabilities for demonstration purposes. Let me enter its URL... and click "Start Scan."

You can see the Crawling phase starting — it's discovering pages on the test site. Once it finds about 5 pages, the crawler finishes and moves to the SQL Injection testing phase.

Notice how the SQL Injection card starts blinking and showing progress. The system is systematically testing each page. As it finds vulnerable pages, the counter increases and the card turns red indicating critical vulnerabilities.

Now it's moving to XSS testing... and finally CSRF testing. Each phase runs sequentially so we can see clear progress.

And there we have it! The scan is complete. We found vulnerabilities in all three categories. Looking at the results:
- SQL Injection vulnerabilities on several pages
- XSS vulnerabilities detected
- CSRF protection issues found

If I click on any of these cards, I can see the exact URLs that are vulnerable. And here's the download button for the full PDF report.

### [RESULTS & IMPACT - 1 minute]

The results show us exactly what needs to be fixed. For each vulnerability, developers would:
- For SQL Injection: Use prepared statements instead of string concatenation
- For XSS: Properly escape and sanitize all user input before displaying it
- For CSRF: Implement token-based protection and secure cookie settings

With ThreatCyber, organizations can identify and fix these issues before deploying to production, preventing real-world attacks.

### [CONCLUSION & FUTURE WORK - 1 minute]

In summary, ThreatCyber is a practical security tool that makes vulnerability scanning accessible and easy to understand, even for developers who aren't security experts.

In the future, this project could be enhanced by:
- Adding detection for more vulnerability types like authentication bypass or insecure deserialization
- Integrating with popular development tools and CI/CD pipelines
- Adding remediation suggestions with code examples
- Supporting more complex testing scenarios

The goal of this project was to create something that's both technically sophisticated and user-friendly — proving that good security doesn't have to be complicated.

Thank you for your time. I'm happy to answer any questions you might have.

## 📚 Delivery Tips

- **Pace yourself:** Aim for about 130-150 words per minute to stay within the 10-12 minute window
- **Use pauses:** Let information sink in before moving to the next point
- **Emphasize key points:** Slow down when discussing vulnerabilities and the scanning process
- **Watch your audience:** Adjust speed based on their engagement
- **Live demo timing:** The demo should take 3-4 minutes; adjust talking points if scans run faster/slower
- **Confidence:** Practice once or twice beforehand so you sound natural

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ (for frontend)
- Python 3.8+ (for backend)
- PostgreSQL (optional)

### Frontend Setup
```bash
cd website-guardian
npm install
npm run dev
```
The frontend will be available at `http://localhost:8080`

### Backend Setup
```bash
cd web-scanner
pip install -r requirements.txt
uvicorn api.main:app --reload
```
The backend will be available at `http://localhost:8000`

## 📁 Project Structure

```
├── website-guardian/          # Frontend React application
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   └── hooks/            # Custom React hooks
│   └── index.html            # Entry HTML
│
└── web-scanner/              # Backend Python application
    ├── api/                  # FastAPI server
    ├── crawler/              # Website crawler
    ├── scanner/              # Vulnerability detectors
    ├── database/             # Database integration
    └── reports/              # Report generation
```

## 🛠️ Technologies Used

### Frontend
- React 18
- TypeScript
- Tailwind CSS
- Radix UI Components
- Lucide Icons

### Backend
- FastAPI
- Python 3.8+
- SQLite / PostgreSQL
- BeautifulSoup (Web Crawling)

## ⚖️ Legal & Ethical Usage

⚠️ **IMPORTANT:** This tool is for educational and authorized security testing only.

- Only scan websites you own or have explicit written permission to test
- Unauthorized access to computer systems is illegal
- Use this tool responsibly and ethically
- Always get proper authorization before testing

## 📝 License

This project is created for educational purposes as a Final Year Project.

## 👨‍💻 Author

[Your Name]

---

**Total Presentation Duration:** 10-12 minutes  
**Status:** Ready for FYP Defense
