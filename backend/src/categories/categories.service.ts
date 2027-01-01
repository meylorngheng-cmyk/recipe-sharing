
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common'

import { PrismaService } from '../prisma/prisma.service.js'
import { CreateCategoryDto } from './dto/create-category.dto.js'
import { UpdateCategoryDto } from './dto/update-category.dto.js'

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get all categories
  async findAll() {
    return this.prisma.category.findMany({
      include: {
        _count: {
          select: {
            recipes: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    })
  }

  // Get one category by ID
  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            recipes: true,
          },
        },
      },
    })

    if (!category) {
      throw new NotFoundException('Category not found.')
    }

    return category
  }

  // Create a new category
  async create(dto: CreateCategoryDto) {
    const existingCategory = await this.prisma.category.findUnique({
      where: {
        name: dto.name,
      },
    })

    if (existingCategory) {
      throw new ConflictException(
        'A category with this name already exists.',
      )
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        description: dto.description,
        image: dto.image,
      },
    })
  }

  // Update an existing category
  async update(
    id: number,
    dto: UpdateCategoryDto,
  ) {
    await this.findOne(id)

    if (dto.name !== undefined) {
      const existingCategory = await this.prisma.category.findUnique({
        where: {
          name: dto.name,
        },
      })

      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException(
          'A category with this name already exists.',
        )
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && {
          name: dto.name,
        }),
        ...(dto.description !== undefined && {
          description: dto.description,
        }),
        ...(dto.image !== undefined && {
          image: dto.image,
        }),
      },
    })
  }

  // Delete an existing category
  async delete(id: number) {
    await this.findOne(id)

    const recipeCount = await this.prisma.recipe.count({
      where: {
        categoryId: id,
      },
    })

    if (recipeCount > 0) {
      throw new ConflictException(
        'Cannot delete a category that still contains recipes.',
      )
    }

    return this.prisma.category.delete({
      where: { id },
    })
  }
}
