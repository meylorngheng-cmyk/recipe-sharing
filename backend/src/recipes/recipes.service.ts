
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common'

import { PrismaService } from '../prisma/prisma.service.js'
import { CreateRecipeDto } from './dto/create-recipe.dto.js'
import { UpdateRecipeDto } from './dto/update-recipe.dto.js'

@Injectable()
export class RecipesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get all published recipes
  async findAll() {
    return this.prisma.recipe.findMany({
      where: {
        isPublished: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        category: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  }

  // Get one recipe by ID
  async findOne(id: number) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        category: true,
      },
    })

    if (!recipe) {
      throw new NotFoundException('Recipe not found.')
    }

    return recipe
  }

  // Get all categories
  async findAllCategories() {
    return this.prisma.category.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: 'asc',
      },
    })
  }

  // Create a new recipe
  async create(
    userId: number,
    dto: CreateRecipeDto,
  ) {
    const category = await this.prisma.category.findUnique({
      where: {
        id: dto.categoryId,
      },
    })

    if (!category) {
      throw new NotFoundException('Category not found.')
    }

    return this.prisma.recipe.create({
      data: {
        userId,
        categoryId: dto.categoryId,
        title: dto.title,
        description: dto.description,
        image: dto.image ?? null,
        ingredients: dto.ingredients,
        instructions: dto.instructions.join('\n'),
        preparationTime: dto.preparationTime,
        cookingTime: dto.cookingTime,
        isPublished: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        category: true,
      },
    })
  }

  // Update an existing recipe
  async update(
    id: number,
    userId: number,
    dto: UpdateRecipeDto,
  ) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
    })

    if (!recipe) {
      throw new NotFoundException('Recipe not found.')
    }

    // Only the recipe owner can edit it
    if (recipe.userId !== userId) {
      throw new ForbiddenException(
        'You are not allowed to edit this recipe.',
      )
    }

    // Check category if the user changes it
    if (dto.categoryId !== undefined) {
      const category = await this.prisma.category.findUnique({
        where: {
          id: dto.categoryId,
        },
      })

      if (!category) {
        throw new NotFoundException('Category not found.')
      }
    }

    return this.prisma.recipe.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && {
          title: dto.title,
        }),

        ...(dto.description !== undefined && {
          description: dto.description,
        }),

        ...(dto.categoryId !== undefined && {
          categoryId: dto.categoryId,
        }),

        ...(dto.ingredients !== undefined && {
          ingredients: dto.ingredients,
        }),

        ...(dto.instructions !== undefined && {
          instructions: dto.instructions.join('\n'),
        }),

        ...(dto.preparationTime !== undefined && {
          preparationTime: dto.preparationTime,
        }),

        ...(dto.cookingTime !== undefined && {
          cookingTime: dto.cookingTime,
        }),

        // Keep the existing image if no new image is provided
        ...(dto.image !== undefined && {
          image: dto.image,
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        category: true,
      },
    })
  }

  // Delete an existing recipe
  async delete(
    id: number,
    userId: number,
  ) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
    })

    if (!recipe) {
      throw new NotFoundException('Recipe not found.')
    }

    // Only the recipe owner can delete it
    if (recipe.userId !== userId) {
      throw new ForbiddenException(
        'You are not allowed to delete this recipe.',
      )
    }

    return this.prisma.recipe.delete({
      where: { id },
    })
  }
}
