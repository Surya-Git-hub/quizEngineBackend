import { Schema, model, Document, Types } from 'mongoose';

interface IAnswerDetail {
  questionId: Types.ObjectId;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface IAttempt extends Document {
  userId: Types.ObjectId;
  quizId: Types.ObjectId;
  score: number;
  maxScore: number;
  answers: IAnswerDetail[];
  startedAt: Date;
  finishedAt: Date;
  attemptNumber: number;
}

const AttemptSchema = new Schema<IAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    answers: [
      {
        questionId: { type: Schema.Types.ObjectId, required: true },
        selectedIndex: { type: Number, required: true },
        correctIndex: { type: Number, required: true },
        isCorrect: { type: Boolean, required: true },
        pointsEarned: { type: Number, required: true },
      },
    ],
    startedAt: { type: Date, default: Date.now },
    finishedAt: { type: Date, default: Date.now },
    attemptNumber: { type: Number, required: true },
  },
  { timestamps: true }
);

// Indexes to improve query performance
AttemptSchema.index({ userId: 1, quizId: 1 });

export const AttemptModel = model<IAttempt>('Attempt', AttemptSchema);