import { Router } from 'express';
import * as attemptController from '../controllers/attempt.controller';
import { authGuard } from '../middlewares/auth.middleware';

const router = Router();
/**
 * @openapi
 * tags:
 *   name: Attempts
 *   description: Viewing quiz attempt history
 */

/**
 * @openapi
 * /api/users/{userId}/history:
 *   get:
 *     tags: [Attempts]
 *     summary: Get a user's quiz history with scores
 *     description: Retrieve a summary of all quiz attempts for a specific user. Admins can view any user's history.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A list of quiz attempts with scores.
 */
router.get('/users/:userId/history', authGuard, attemptController.getUserQuizHistory);

/**
 * @openapi
 * /api/users/{userId}/attempts/{attemptId}:
 *   get:
 *     tags: [Attempts]
 *     summary: Get details of a specific attempt
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: attemptId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Attempt details
 */
router.get('/users/:userId/attempts/:attemptId', authGuard, attemptController.getAttemptDetails);

export default router;