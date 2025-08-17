import { AttemptModel, IAttempt } from '../models/attempt.model';
import { ApiError } from '../utils/ApiError';

export async function getUserQuizHistory(userId: string): Promise<IAttempt[]> {
  return AttemptModel.find({ userId })
    .populate('quizId', 'title description')
    .select('quizId score maxScore createdAt attemptNumber');
}

export async function getAttemptDetails(attemptId: string, userId: string): Promise<IAttempt> {
  const attempt = await AttemptModel.findOne({ _id: attemptId, userId }).populate('quizId', 'title');
  if (!attempt) {
    throw new ApiError(404, 'Attempt not found for this user.');
  }
  return attempt;
}