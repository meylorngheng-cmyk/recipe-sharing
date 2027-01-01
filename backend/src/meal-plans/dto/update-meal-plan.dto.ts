
import {
  IsDateString,
  IsEnum,
  IsOptional,
} from 'class-validator'

import { MealType } from './create-meal-plan.dto.js'

export class UpdateMealPlanDto {
  @IsOptional()
  @IsDateString()
  date?: string

  @IsOptional()
  @IsEnum(MealType)
  mealType?: MealType
}
