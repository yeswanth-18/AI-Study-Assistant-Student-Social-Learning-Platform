# AI Study Assistant - Student Social Learning Platform

A full-stack, AI-powered educational platform designed to elevate the student learning experience with intelligent features, a modern UI, and social learning capabilities.

## 🚀 Features

*   **AI Study Assistant (Gemini)**: An intelligent chat interface to ask questions, explain complex topics, and summarize notes. Features a robust fallback mechanism that automatically switches to a local AI model if API limits are reached.
*   **AI Quiz Generation**: Automatically generate multiple-choice quizzes on any topic to test your knowledge.
*   **AI Flashcards**: Instantly create digital flashcard decks for quick revision and spaced repetition.
*   **Real-time Social Learning**: Search for users, send friend requests, and collaborate via a real-time messaging interface built with Socket.io.
*   **Personalized Dashboard**: Track your learning progress, view recent quiz scores, and stay motivated with daily quotes.
*   **Responsive Design**: A sleek, dark-themed UI built with Tailwind CSS that looks great on both desktop and mobile devices.
*   **Admin Panel**: Monitor platform usage, user statistics, and manage accounts.

## 🛠️ Technology Stack

**Frontend:**
*   Next.js (React Framework)
*   Tailwind CSS (Styling & Responsiveness)
*   Socket.io-client (Real-time features)

**Backend:**
*   Node.js & Express
*   MongoDB & Mongoose (Database)
*   Socket.io (WebSockets)
*   Google Gemini API (Generative AI)
*   JSON Web Tokens (JWT) & bcryptjs (Authentication)

## 📦 Getting Started

### Prerequisites
*   Node.js (v18+ recommended)
*   MongoDB instance (local or Atlas)
*   Google Gemini API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yeswanth-18/AI-Study-Assistant-Student-Social-Learning-Platform.git
   cd AI-Study-Assistant-Student-Social-Learning-Platform
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory with the following variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   GEMINI_API_KEY=your_gemini_api_key
   ```
   Start the backend server:
   ```bash
   npm run dev
   ```

3. **Frontend Setup:**
   ```bash
   cd ../frontend
   npm install
   ```
   Start the frontend development server:
   ```bash
   npm run dev
   ```

4. **Access the application:**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🛡️ Fallback AI System
To ensure uninterrupted service, this platform features a local Fallback AI module. If the primary Gemini API exceeds its quota (429 errors) or becomes unavailable, the system instantly and seamlessly routes requests to the fallback engine, providing basic responses for common subjects (Math, Python, JavaScript, Study Skills) so students can keep learning.

## 📱 Mobile Responsiveness
The entire application has been meticulously designed using Tailwind utility classes to ensure a seamless and intuitive experience across all screen sizes, featuring mobile-optimized navigations, stacked layouts, and scaling typography.
