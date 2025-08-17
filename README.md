# Quiz Engine API

A robust and scalable backend API for a quiz engine, built with Node.js, Express, TypeScript, and MongoDB. This project is a complete solution for a developer challenge, demonstrating best practices in API design, authentication, data modeling, and automated testing.

The system supports two distinct user roles (`admin`, `user`) for managing quiz content and allowing users to register, take quizzes, and track their performance history.

## Live API Documentation

Once the application is running, a complete, interactive API documentation powered by Swagger/OpenAPI is available at:

**[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

---

## Core Features

-   **Role-Based Access Control (RBAC):**
    -   **Admin Role:** Full CRUD (Create, Read, Update, Delete) capabilities for quizzes and questions. Can view all quizzes (published and unpublished) and any user's quiz history.
    -   **User Role:** Can register, log in, view published quizzes, take quizzes, and review their own history.

-   **Secure Authentication:**
    -   User registration and login functionality using JWT (JSON Web Tokens) for secure, stateless authentication.
    -   Secure admin creation using a secret key provided during registration.

-   **Comprehensive Quiz Management:**
    -   Admins can create quizzes with titles and descriptions.
    -   Admins can add, update, and delete multiple-choice questions within a quiz. Each question includes text, options, a correct answer index, and points.
    -   Quizzes can be saved as drafts (`isPublished: false`) and published when ready.

-   **End-to-End Quiz Taking Flow:**
    -   Users can fetch a list of all *published* quizzes.
    -   When starting a quiz, questions are served **without** the correct answers to prevent cheating.
    -   Users can submit their answers and receive immediate, detailed feedback, including their final score, max score, percentage, and a breakdown of each question.

-   **Persistent Result Tracking:**
    -   Every quiz attempt is saved to the database, linked to the user.
    -   Supports quiz retakes, with each attempt tracked by an incrementing `attemptNumber`.
    -   A dedicated `GET /api/users/{userId}/history` endpoint provides a summary of a user's past performance.

-   **Robust Testing Suite:**
    -   High test coverage using **Jest** and **Supertest**.
    -   Tests run against an isolated **in-memory MongoDB server** to ensure they are fast, reliable, and do not interfere with development data.
    -   The suite validates the entire API lifecycle, including permissions, endpoint logic, and edge cases.

---

## Tech Stack & Design Choices

| Category         | Technology / Pattern                               | Rationale                                                                                                                              |
| ---------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Backend**      | Node.js, Express.js                                | A standard, minimalist, and powerful choice for building fast and scalable REST APIs.                                                  |
| **Language**     | TypeScript                                         | Ensures type safety, improves code readability and maintainability, and enables better developer tooling.                              |
| **Database**     | MongoDB (with Mongoose)                            | The flexible, document-based nature of MongoDB is ideal for quiz structures with nested questions, making it fast and easy to develop. |
| **Authentication** | JSON Web Tokens (JWT)                              | Provides a stateless, secure, and widely adopted standard for authenticating API requests.                                             |
| **Validation**   | `class-validator`                                  | Uses decorator-based rules on DTOs (Data Transfer Objects) for clean, declarative, and reusable request body validation.               |
| **Testing**      | Jest, Supertest, MongoDB-Memory-Server             | A powerful combination for creating fast, independent integration tests that accurately mimic API requests and assert responses.       |
| **API Docs**     | Swagger / OpenAPI                                  | Auto-generates interactive documentation from code comments, making the API easy to explore and consume.                               |
| **Architecture** | Service-Repository Pattern (Modular Monolith)      | The code is structured with a clear separation of concerns (Routes -> Controllers -> Services), making it highly modular and "microservice-ready". |

---

## Setup and Installation

### Prerequisites

-   Node.js (v18 or later is recommended)
-   npm (or yarn)
-   A running local instance of MongoDB Server

### Instructions

1.  **Clone the Repository**
    ```bash
    git clone <your-repo-url>
    cd <project-directory>
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**
    Create a file named `.env` in the project's root directory. Copy the contents of `.env.example` (if provided) or use the template below.

    ```env
    # Server Configuration
    PORT=3000

    # Database Configuration
    MONGO_URI=mongodb://localhost:27017/quizdb

    # Security Configuration
    JWT_SECRET=a_very_strong_and_secret_key_that_is_at_least_32_characters_long
    ADMIN_SECRET=make_me_an_admin_please
    ```

---

## How to Run

### 1. Start the Development Server

This command starts the server using `ts-node-dev`, which provides live reloading on file changes.

```bash
npm run dev
```

The API will be running on `http://localhost:3000`.

### 2. Run the Test Suite

To execute all integration tests, run the following command. The tests will start a dedicated in-memory database and will not affect your development data.

```bash
npm test
```

---

## API Usage Examples

### 1. Create an Admin User

Send a `POST` request to `/api/auth/register` with the `adminSecret`.

```json
{
  "email": "admin@example.com",
  "password": "strongpassword123",
  "adminSecret": "make_me_an_admin_please"
}
```

### 2. Login and Get a Token

Send a `POST` request to `/api/auth/login`.

```json
{
  "email": "admin@example.com",
  "password": "strongpassword123"
}
```
> **Response:** You will receive a JWT `token`. Use this token in the `Authorization: Bearer <token>` header for all protected requests.

### 3. Create a Quiz (as Admin)

Send a `POST` request to `/api/quizzes`.

```json
{
    "title": "Advanced JavaScript Concepts",
    "description": "A quiz for seasoned developers.",
    "isPublished": false
}
```

### 4. Submit a Quiz (as User)

Send a `POST` request to `/api/quizzes/{quizId}/submit`.

```json
{
    "answers": [
        {
            "questionId": "60d5ec49e7a5c13e8c8e8f8a",
            "selectedIndex": 2
        },
        {
            "questionId": "60d5ec49e7a5c13e8c8e8f8b",
            "selectedIndex": 0
        }
    ]
}
```

---
