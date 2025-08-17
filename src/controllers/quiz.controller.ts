import { Request, Response, NextFunction } from 'express';
import * as quizService from '../services/quiz.service';
import { IUser } from '../models/user.model';

// Admin Controllers
export async function createQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.createQuiz(req.body, (req.user as IUser)._id);
    res.status(201).json(quiz);
  } catch (error) {
    next(error);
  }
}
export async function updateQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.updateQuiz(req.params.quizId, req.body);
    res.status(200).json(quiz);
  } catch (error) {
    next(error);
  }
}
export async function deleteQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    await quizService.deleteQuiz(req.params.quizId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
export async function getQuizForAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.getQuizById(req.params.quizId, true);
    res.status(200).json(quiz);
  } catch (error) {
    next(error);
  }
}
export async function addQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.addQuestionToQuiz(req.params.quizId, req.body);
    res.status(200).json(quiz);
  } catch (error) {
    next(error);
  }
}
export async function updateQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.updateQuestionInQuiz(req.params.quizId, req.params.questionId, req.body);
    res.status(200).json(quiz);
  } catch (error) {
    next(error);
  }
}
export async function deleteQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const quiz = await quizService.deleteQuestionFromQuiz(req.params.quizId, req.params.questionId);
    res.status(200).json(quiz);
  } catch (error) {
    next(error);
  }
}

export async function getQuizzesForAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const quizzes = await quizService.getAllQuizzesForAdmin();
    res.status(200).json(quizzes);
  } catch (error) {
    next(error);
  }
}

// User Controllers
export async function getPublishedQuizzes(req: Request, res: Response, next: NextFunction) {
  try {
    const quizzes = await quizService.getPublishedQuizzes();
    res.status(200).json(quizzes);
  } catch (error) {
    next(error);
  }
}
export async function startQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const questions = await quizService.startQuiz(req.params.quizId);
    res.status(200).json(questions);
  } catch (error) {
    next(error);
  }
}
export async function submitQuiz(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await quizService.submitQuiz(req.params.quizId, (req.user as IUser)._id, req.body.answers);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}