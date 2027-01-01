import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common'

import { PrismaService } from '../prisma/prisma.service.js'
import { CreateReviewDto } from './dto/create-review.dto.js'
import { UpdateReviewDto } from './dto/update-review.dto.js'

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get all reviews for one recipe
  async findAllByRecipe(recipeId: number) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
    })

    if (!recipe) {
      throw new NotFoundException('Recipe not found.')
    }

    return this.prisma.review.findMany({
      where: { recipeId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  }

  // Get one review by ID
  async findOne(id: number) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    })

    if (!review) {
      throw new NotFoundException('Review not found.')
    }

    return review
  }

  // Create a review
  async create(
    recipeId: number,
    userId: number,
    dto: CreateReviewDto,
  ) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
    })

    if (!recipe) {
      throw new NotFoundException('Recipe not found.')
    }

    const existingReview = await this.prisma.review.findUnique({
      where: {
        userId_recipeId: {
          userId,
          recipeId,
        },
      },
    })

    if (existingReview) {
      throw new ConflictException(
        'You have already reviewed this recipe.',
      )
    }

    return this.prisma.review.create({
      data: {
        userId,
        recipeId,
        rating: dto.rating,
        comment: dto.comment,
      },
    })
  }

  // Update your own review
  async update(
    id: number,
    userId: number,
    dto: UpdateReviewDto,
  ) {
    const review = await this.findOne(id)

    if (review.userId !== userId) {
      throw new ForbiddenException(
        'You are not allowed to update this review.',
      )
    }

    return this.prisma.review.update({
      where: { id },
      data: {
        ...(dto.rating !== undefined && {
          rating: dto.rating,
        }),
        ...(dto.comment !== undefined && {
          comment: dto.comment,
        }),
      },
    })
  }

  // Delete your own review
  async delete(id: number, userId: number) {
    const review = await this.findOne(id)

    if (review.userId !== userId) {
      throw new ForbiddenException(
        'You are not allowed to delete this review.',
      )
    }

    return this.prisma.review.delete({
      where: { id },
    })
  }
}