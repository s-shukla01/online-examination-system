# online-examination-system

Full-stack Online Examination System built with **React + TypeScript + Tailwind CSS** and **Node.js + Express + MongoDB**. It includes:

- Student registration/login with JWT authentication
- Exam dashboard and score analytics
- Dynamic MCQ generation via Gemini AI (with fallback question bank)
- MCQ attempt flow with mark-for-review, countdown timer, and auto-submit on timeout
- Result evaluation and profile management

## Setup

```bash
npm install
```

### Environment Variables (`server/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/online-exam
JWT_SECRET=replace_with_secure_secret
JWT_EXPIRY=2h
GEMINI_API_KEY=your_gemini_api_key
```

## Run

```bash
npm run dev
```

## Test

```bash
npm test
```
