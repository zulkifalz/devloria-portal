# Devloria Portal

A full-stack student portal for Devloria Tech (Pvt) Ltd, where students apply for courses and internships, track their progress, and submit their work, while administrators review applications, assign tasks and grade submissions.

## Features

**Students**
- Sign up and log in with email verification messages
- Apply for a course or internship with a detailed application form and photo upload
- Track application status from review to approval
- Mark daily attendance and submit daily work
- Upload weekly progress for 8 weeks and project files
- View assigned tasks, marks, feedback and badges

**Administrators**
- Separate admin login and dashboard
- Separate views for internship students and course students
- Review every application with full details and photo
- Assign a task once, attach a file, and choose which students receive it
- Review all submissions, download files, give marks and feedback
- Manage courses and internships, fees, attendance and reviews
- Approve student reviews before they appear on the website
- Export student lists to CSV

## Tech stack

React 18, Vite, React Router, Node.js, Express, MongoDB with Mongoose, JSON Web Tokens, bcrypt, Nodemailer.

## Project structure

```text
server.js            Express API and MongoDB models
mail.js              Email and notification helpers
src/
  App.jsx            Routes
  lib/               API helpers
  components/        Shared UI
  pages/             Home, courses, login, apply
  sections/          Home page sections
  student/           Student dashboard
  admin/             Admin dashboard
```

## Getting started

1. Install Node.js 20 or newer.
2. Clone the repository and run `npm install`.
3. Copy `.env.example` to `.env` and fill in your values (MongoDB connection string, JWT secret, admin credentials, SMTP settings).
4. Run `npm run dev`. The site runs on http://localhost:5173 and the API on http://localhost:5000.

For production, run `npm run build` and then `npm start`.

## Environment variables

`MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_NOTIFY_EMAIL`. See `.env.example`.

## Author

Built by Zulkifal for Devloria Tech (Pvt) Ltd.