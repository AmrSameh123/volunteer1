# Volunteer Management Platform

A complete full-stack platform to manage volunteering opportunities, students, and certificates.

## Features
- **Student**: Profile management with profile picture upload, skills, apply to opportunities, recommendations, certificate download.
- **Company**: Manage opportunities, view/accept applicants, complete projects, automatic certificate generation.
- **Admin**: Dashboard with platform statistics, user and opportunity management.
- **Recommendations**: Content-based matching of student skills with opportunity requirements.
- **Certificates**: Automatically generated PDF certificates with unique verification codes.

## Tech Stack
- **Frontend**: HTML5, Bootstrap 5, Vanilla JavaScript.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (In-memory fallback included).
- **Other**: JWT for Auth, Bcrypt for hashing, Multer for file uploads, PDFKit for certificates.

## Setup & Running

### Prerequisites
- Node.js installed.
- (Optional) MongoDB service running on `localhost:27017`. If not found, the app will use an in-memory database.

### Installation
1. Open the project folder in your terminal.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Platform
1. Start the backend server:
   ```bash
   node backend/server.js
   ```
   The backend runs on `http://localhost:5000`.

2. Open the frontend:
   - Simply open `index.html` in your web browser.

## How to Test the Platform (Demo Accounts)
The platform automatically seeds demo accounts for each role. Use the following credentials to log in:

### 1. Admin Role
- **Login Page**: `login.html`
- **Email**: `admin@test.com`
- **Password**: `adminpassword`
- **What to test**: View platform statistics, manage all users, and delete opportunities.

### 2. Company Role
- **Login Page**: `login.html`
- **Email**: `company@test.com`
- **Password**: `companypassword`
- **What to test**: Create new volunteering opportunities, view applicants for each project, accept/reject students, and mark projects as completed to issue certificates.

### 3. Student/Volunteer Role
- **Login Page**: `login.html`
- **Email**: `student@test.com`
- **Password**: `studentpassword`
- **What to test**: Update profile/skills, view available opportunities, see personalized recommendations based on skills, apply to projects, and download certificates for completed work.

## Project Structure
- `/index.html`: Main entry point.
- `/dashboard-*.html`: Role-specific dashboards.
- `/js/`: Frontend logic.
- `/css/`: Styling.
- `/backend/`: Node.js/Express source code.
- `/uploads/`: User profile pictures.
- `/certificates/`: Generated PDF certificates.
