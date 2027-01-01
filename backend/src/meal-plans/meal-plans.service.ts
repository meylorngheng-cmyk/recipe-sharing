
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common'

import { PrismaService } from '../prisma/prisma.service.js'
import { CreateMealPlanDto } from './dto/create-meal-plan.dto.js'
import { UpdateMealPlanDto } from './dto/update-meal-plan.dto.js'

@Injectable()
export class MealPlansService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Create a meal plan
  async create(userId: number, dto: CreateMealPlanDto) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: dto.recipeId },
    })

    if (!recipe) {
      throw new NotFoundException('Recipe not found.')
    }

    const existingMealPlan = await this.prisma.mealPlan.findFirst({
      where: {
        userId,
        recipeId: dto.recipeId,
        date: new Date(dto.date),
        mealType: dto.mealType,
      },
    })

    if (existingMealPlan) {
      throw new ConflictException(
        'This recipe is already planned for this meal.',
      )
    }

    return this.prisma.mealPlan.create({
      data: {
        userId,
        recipeId: dto.recipeId,
        date: new Date(dto.date),
        mealType: dto.mealType,
      },
      include: {
        recipe: true,
      },
    })
  }

  // Get all meal plans belonging to the user
  async findAll(userId: number) {
    return this.prisma.mealPlan.findMany({
      where: { userId },
      include: {
        recipe: true,
      },
      orderBy: {
        date: 'asc',
      },
    })
  }

  // Get one meal plan belonging to the user
  async findOne(id: number, userId: number) {
    const mealPlan = await this.prisma.mealPlan.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        recipe: true,
      },
    })

    if (!mealPlan) {
      throw new NotFoundException('Meal plan not found.')
    }

    return mealPlan
  }

  // Update your own meal plan
  async update(
    id: number,
    userId: number,
    dto: UpdateMealPlanDto,
  ) {
    await this.findOne(id, userId)

    const date = dto.date ? new Date(dto.date) : undefined

    if (date || dto.mealType) {
      const existingMealPlan = await this.prisma.mealPlan.findFirst({
        where: {
          userId,
          recipeId: (await this.findOne(id, userId)).recipeId,
          date: date ?? (await this.findOne(id, userId)).date,
          mealType: dto.mealType ?? (await this.findOne(id, userId)).mealType,
          NOT: { id },
        },
      })

      if (existingMealPlan) {
        throw new ConflictException(
          'This recipe is already planned for this meal.',
        )
      }
    }

    return this.prisma.mealPlan.update({
      where: { id },
      data: {
        ...(date && { date }),
        ...(dto.mealType && { mealType: dto.mealType }),
      },
      include: {
        recipe: true,
      },
    })
  }

  // Delete your own meal plan
  async delete(id: number, userId: number) {
    await this.findOne(id, userId)

    return this.prisma.mealPlan.delete({
      where: { id },
    })
  }
}
