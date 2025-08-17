import { Types } from 'mongoose';
import { QuizModel, IQuiz } from '../models/quiz.model';
import { AttemptModel } from '../models/attempt.model';
import { CreateQuizDto, UpdateQuizDto, CreateQuestionDto, UpdateQuestionDto, AnswerDto } from '../dtos/quiz.dto';
import { ApiError } from '../utils/ApiError';

// Admin services
export async function createQuiz(data: CreateQuizDto, adminId: Types.ObjectId): Promise<IQuiz> {
  const quiz = new QuizModel({ ...data, createdBy: adminId });
  await quiz.save();
  return quiz;
}

export async function updateQuiz(quizId: string, data: UpdateQuizDto): Promise<IQuiz> {
  const quiz = await QuizModel.findByIdAndUpdate(quizId, data, { new: true });
  if (!quiz) throw new ApiError(404, 'Quiz not found');
  return quiz;
}

export async function deleteQuiz(quizId: string): Promise<void> {
  const result = await QuizModel.findByIdAndDelete(quizId);
  if (!result) throw new ApiError(404, 'Quiz not found');
  await AttemptModel.deleteMany({ quizId });
}

export async function getQuizById(quizId: string, forAdmin = false): Promise<IQuiz> {
  const query = QuizModel.findById(quizId);
  if (!forAdmin) {
    query.select('-questions.correctOptionIndex');
  }
  const quiz = await query.exec();
  if (!quiz) throw new ApiError(404, 'Quiz not found');
  return quiz;
}

export async function addQuestionToQuiz(quizId: string, questionData: CreateQuestionDto): Promise<IQuiz> {
  const quiz = await QuizModel.findById(quizId);
  if (!quiz) throw new ApiError(404, 'Quiz not found');
  quiz.questions.push(questionData as any);
  await quiz.save();
  return quiz;
}

export async function updateQuestionInQuiz(quizId: string, questionId: string, questionData: UpdateQuestionDto): Promise<IQuiz> {
  const quiz = await QuizModel.findById(quizId);
  if (!quiz) throw new ApiError(404, 'Quiz not found');

  const question = quiz.questions.id(questionId);
  if (!question) throw new ApiError(404, 'Question not found in this quiz');

  Object.assign(question, questionData);
  await quiz.save();
  return quiz;
}

export async function deleteQuestionFromQuiz(quizId: string, questionId: string): Promise<IQuiz> {
    const quiz = await QuizModel.findById(quizId);
    if (!quiz) throw new ApiError(404, 'Quiz not found');
  
    const question = quiz.questions.id(questionId);
    if (!question) throw new ApiError(404, 'Question not found in this quiz');
    
    (question as any).remove();
    
    await quiz.save();
    return quiz;
}

// User services
export async function getPublishedQuizzes(): Promise<IQuiz[]> {
  return QuizModel.find({ isPublished: true }).select('title description');
}

export async function getAllQuizzesForAdmin(): Promise<IQuiz[]> {
  // Admin sees everything, including unpublished quizzes.
  // Populate 'createdBy' to show which admin made the quiz.
  return QuizModel.find().populate('createdBy', 'email').select('title description isPublished');
}

export async function startQuiz(quizId: string) {
  const quiz = await QuizModel.findOne({ _id: quizId, isPublished: true });
  if (!quiz) throw new ApiError(404, 'Published quiz not found or it is not available');
  
  const questionsForUser = quiz.questions.map(q => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { correctOptionIndex, ...question } = q.toObject();
    return question;
  });

  return questionsForUser;
}

export async function submitQuiz(quizId: string, userId: Types.ObjectId, answers: AnswerDto[]) {
  const quiz = await getQuizById(quizId, true); // Get full quiz with answers
  if (!quiz.isPublished) throw new ApiError(403, 'This quiz is not currently accepting submissions.');

  let score = 0;
  let maxScore = 0;
  const answerDetails = [];

  const questionMap = new Map(quiz.questions.map(q => [q._id.toString(), q]));
  const userAnswersMap = new Map(answers.map(a => [a.questionId, a.selectedIndex]));

  for (const question of quiz.questions) {
    maxScore += question.points;
    const questionIdStr = question._id.toString();
    const selectedIndex = userAnswersMap.get(questionIdStr);
    
    let isCorrect = false;
    let pointsEarned = 0;

    if (selectedIndex !== undefined && selectedIndex === question.correctOptionIndex) {
      isCorrect = true;
      pointsEarned = question.points;
      score += pointsEarned;
    }
    
    answerDetails.push({
      questionId: question._id,
      selectedIndex: selectedIndex ?? -1, // -1 for unanswered
      correctIndex: question.correctOptionIndex,
      isCorrect,
      pointsEarned,
    });
  }
  
  const previousAttempts = await AttemptModel.countDocuments({ userId, quizId });
  const attemptNumber = previousAttempts + 1;

  const attempt = new AttemptModel({
    userId,
    quizId,
    score,
    maxScore,
    answers: answerDetails,
    attemptNumber,
    finishedAt: new Date(),
  });
  await attempt.save();

  return {
    attemptId: attempt._id,
    score,
    maxScore,
    percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
    details: answerDetails,
  };
}