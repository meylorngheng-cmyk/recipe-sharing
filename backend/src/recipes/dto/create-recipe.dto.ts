
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator'

export class CreateRecipeDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  title: string

  @IsString()
  @IsNotEmpty()
  description: string

  @IsInt()
  @Min(1)
  categoryId: number

  @IsArray()
  @IsString({ each: true })
  ingredients: string[]

  @IsArray()
  @IsString({ each: true })
  instructions: string[]

  @IsInt()
  @Min(0)
  preparationTime: number

  @IsInt()
  @Min(0)
  cookingTime: number

  @IsOptional()
  @IsString()
  image?: string
}
