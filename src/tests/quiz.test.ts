// src/tests/quiz.test.ts

import request from 'supertest';
import app from '../app';
import { UserRole } from '../models/user.model';
import mongoose from 'mongoose';
import config from '../config'; // Import config to use the admin secret

describe('Quiz and Attempt Flow', () => {
  let adminToken: string;
  let userToken: string;
  let userId: string;
  let quizId: string;
  let unpublishedQuizId: string;
  let question1Id: string;

  // Setup data before each test
  beforeEach(async () => {
    // 1. Create admin and user using the API
    await request(app)
      .post('/api/auth/register')
      .send({
        email: 'admin@example.com',
        password: 'adminpassword',
        adminSecret: config.adminSecret, // Use the secret to create an admin
      });

    await request(app)
      .post('/api/auth/register')
      .send({ email: 'user@example.com', password: 'userpassword' });

    // 2. Login users to get fresh tokens
    const adminLoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'adminpassword' });
    adminToken = adminLoginRes.body.token;

    const userLoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'userpassword' });
    userToken = userLoginRes.body.token;
    userId = userLoginRes.body.user._id;

    // 3. Create a published quiz and an unpublished quiz
    const publishedQuizRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Published Science Quiz', isPublished: true });
    quizId = publishedQuizRes.body._id;

    const unpublishedQuizRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Unpublished Draft Quiz', isPublished: false });
    unpublishedQuizId = unpublishedQuizRes.body._id;

    // 4. Add a question to the published quiz
    const questionRes = await request(app)
      .post(`/api/quizzes/${quizId}/questions`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        questionText: 'What is H2O?',
        options: ['Oxygen', 'Water'],
        correctOptionIndex: 1,
        points: 10,
      });
    question1Id = questionRes.body.questions[0]._id;
  });

  // --- Admin Flow Tests ---
  describe('Admin Quiz Management', () => {
    it('should allow an admin to see ALL quizzes (published and unpublished)', async () => {
      const res = await request(app)
        .get('/api/quizzes/all') // Test the new admin-only endpoint
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.some((q: { title: string }) => q.title === 'Published Science Quiz')).toBe(true);
      expect(res.body.some((q: { title: string }) => q.title === 'Unpublished Draft Quiz')).toBe(true);
    });

    it('should PREVENT a regular user from seeing all quizzes', async () => {
        const res = await request(app)
          .get('/api/quizzes/all')
          .set('Authorization', `Bearer ${userToken}`);
        
        expect(res.statusCode).toBe(403); // Forbidden
    });
  });

  // --- User Flow Tests ---
  describe('User Quiz Taking Flow', () => {
    it('should ONLY allow a user to see PUBLISHED quizzes', async () => {
      const res = await request(app)
        .get('/api/quizzes')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('Published Science Quiz');
    });

    it('should PREVENT a user from starting an unpublished quiz', async () => {
        const res = await request(app)
          .get(`/api/quizzes/${unpublishedQuizId}/start`)
          .set('Authorization', `Bearer ${userToken}`);
  
        expect(res.statusCode).toBe(404); // Not found for the user
    });

    it('should allow a user to submit a quiz and get a correct score', async () => {
      const res = await request(app)
        .post(`/api/quizzes/${quizId}/submit`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ answers: [{ questionId: question1Id, selectedIndex: 1 }] });
      
      expect(res.statusCode).toBe(200);
      expect(res.body.score).toBe(10);
      expect(res.body.maxScore).toBe(10);
    });

    it('should allow a user to view their own quiz history', async () => {
      // First, submit an attempt
      await request(app)
        .post(`/api/quizzes/${quizId}/submit`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ answers: [] });

      // Then, fetch the history using the NEW endpoint
      const res = await request(app)
        .get(`/api/users/${userId}/history`) // <-- USE NEW ENDPOINT
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toHaveProperty('score');
      expect(res.body[0]).toHaveProperty('quizId');
    });

    it('should PREVENT a user from viewing another user\'s history', async () => {
      const otherUserId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/users/${otherUserId}/history`) // <-- USE NEW ENDPOINT
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(res.statusCode).toBe(403);
    });

    it('should ALLOW an admin to view any user\'s history', async () => {
      // User makes an attempt
      await request(app)
        .post(`/api/quizzes/${quizId}/submit`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ answers: [] });
        
      // Admin fetches the history
      const res = await request(app)
        .get(`/api/users/${userId}/history`) // <-- USE NEW ENDPOINT
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveLength(1);
    });
  });
});