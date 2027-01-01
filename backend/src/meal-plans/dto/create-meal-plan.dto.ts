
import {
  IsDateString,
  IsEnum,
  IsInt,
  Min,
} from 'class-validator'

export enum MealType {
  BREAKFAST = 'BREAKFAST',
  LUNCH = 'LUNCH',
  DINNER = 'DINNER',
}

export class CreateMealPlanDto {
  @IsInt()
  @Min(1)
  recipeId: number

  @IsDateString()
  date: string

  @IsEnum(MealType)
  mealType: MealType
}
