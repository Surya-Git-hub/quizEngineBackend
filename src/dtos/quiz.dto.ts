import { IsString, IsOptional, IsBoolean, IsArray, ValidateNested, IsNumber, IsMongoId, Min, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';

class QuestionDto {
  @IsString()
  questionText!: string;

  @IsArray()
  @ArrayMinSize(2)
  @IsString({ each: true })
  options!: string[];

  @IsNumber()
  @Min(0)
  correctOptionIndex!: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  points?: number;
}

export class CreateQuizDto {
  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;
  
  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}

export class UpdateQuizDto {
    @IsString()
    @IsOptional()
    title?: string;
  
    @IsString()
    @IsOptional()
    description?: string;
    
    @IsBoolean()
    @IsOptional()
    isPublished?: boolean;
}

export class CreateQuestionDto extends QuestionDto {}

export class UpdateQuestionDto {
    @IsString()
    @IsOptional()
    questionText?: string;
  
    @IsArray()
    @ArrayMinSize(2)
    @IsString({ each: true })
    @IsOptional()
    options?: string[];
  
    @IsNumber()
    @Min(0)
    @IsOptional()
    correctOptionIndex?: number;
  
    @IsNumber()
    @IsOptional()
    @Min(0)
    points?: number;
}

export class AnswerDto {
  @IsMongoId()
  questionId!: string;

  @IsNumber()
  selectedIndex!: number;
}

export class SubmitQuizDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers!: AnswerDto[];
}