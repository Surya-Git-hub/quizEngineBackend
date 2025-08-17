import { Schema, model, Document, Types } from 'mongoose';

export interface IQuestion extends Types.Subdocument {
  _id: Types.ObjectId;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  points: number;
}

const QuestionSchema = new Schema<IQuestion>({
  questionText: { type: String, required: true },
  options: { type: [String], required: true },
  correctOptionIndex: { type: Number, required: true },
  points: { type: Number, default: 1 },
});

export interface IQuiz extends Document {
  title: string;
  description?: string;
  isPublished: boolean;
  createdBy: Types.ObjectId;
  questions: Types.DocumentArray<IQuestion>;
}

const QuizSchema = new Schema<IQuiz>(
  {
    title: { type: String, required: true },
    description: { type: String },
    isPublished: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    questions: { type: [QuestionSchema], default: [] },
  },
  { timestamps: true }
);

export const QuizModel = model<IQuiz>('Quiz', QuizSchema);