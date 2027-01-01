
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator'

export class UpdateRecipeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  title?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string

  @IsOptional()
  @IsInt()
  @Min(1)
  categoryId?: number

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ingredients?: string[]

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  instructions?: string[]

  @IsOptional()
  @IsInt()
  @Min(0)
  preparationTime?: number

  @IsOptional()
  @IsInt()
  @Min(0)
  cookingTime?: number

  @IsOptional()
  @IsString()
  image?: string
}
