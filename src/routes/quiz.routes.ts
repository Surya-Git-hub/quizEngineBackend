import { Router } from 'express';
import * as quizController from '../controllers/quiz.controller';
import { authGuard } from '../middlewares/auth.middleware';
import { roleGuard } from '../middlewares/role.middleware';
import { validate } from '../middlewares/validate.middleware';
import { CreateQuizDto, UpdateQuizDto, CreateQuestionDto, UpdateQuestionDto, SubmitQuizDto } from '../dtos/quiz.dto';
import { UserRole } from '../models/user.model';

const router = Router();
/**
 * @openapi
 * tags:
 *   name: Quizzes
 *   description: Quiz management for Admins and Users
 */

// --- Admin Routes ---
/**
 * @openapi
 * /api/quizzes/all:
 *   get:
 *     tags: [Quizzes]
 *     summary: Get all quizzes (Admin only)
 *     description: Retrieve a list of all quizzes, including unpublished ones.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of all quizzes.
 *       403:
 *         description: Forbidden.
 */
router.get('/all', authGuard, roleGuard(UserRole.ADMIN), quizController.getQuizzesForAdmin); 
router.post('/', authGuard, roleGuard(UserRole.ADMIN), validate(CreateQuizDto), quizController.createQuiz);
router.put('/:quizId', authGuard, roleGuard(UserRole.ADMIN), validate(UpdateQuizDto), quizController.updateQuiz);
router.delete('/:quizId', authGuard, roleGuard(UserRole.ADMIN), quizController.deleteQuiz);
router.get('/:quizId/full', authGuard, roleGuard(UserRole.ADMIN), quizController.getQuizForAdmin);
router.post('/:quizId/questions', authGuard, roleGuard(UserRole.ADMIN), validate(CreateQuestionDto), quizController.addQuestion);
router.put('/:quizId/questions/:questionId', authGuard, roleGuard(UserRole.ADMIN), validate(UpdateQuestionDto), quizController.updateQuestion);
router.delete('/:quizId/questions/:questionId', authGuard, roleGuard(UserRole.ADMIN), quizController.deleteQuestion);

// --- User/Public Routes ---
router.get('/', authGuard, quizController.getPublishedQuizzes);
router.get('/:quizId/start', authGuard, quizController.startQuiz);
router.post('/:quizId/submit', authGuard, validate(SubmitQuizDto), quizController.submitQuiz);

export default router;