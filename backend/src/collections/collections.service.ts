
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common'

import { PrismaService } from '../prisma/prisma.service.js'
import { CreateCollectionDto } from './dto/create-collection.dto.js'
import { UpdateCollectionDto } from './dto/update-collection.dto.js'

@Injectable()
export class CollectionsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Create a collection
  async create(userId: number, dto: CreateCollectionDto) {
    const existingCollection = await this.prisma.collection.findUnique({
      where: {
        userId_name: {
          userId,
          name: dto.name,
        },
      },
    })

    if (existingCollection) {
      throw new ConflictException(
        'You already have a collection with this name.',
      )
    }

    return this.prisma.collection.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
      },
    })
  }

  // Get all collections belonging to the logged-in user
  async findAll(userId: number) {
    return this.prisma.collection.findMany({
      where: { userId },
      include: {
        _count: {
          select: {
            recipes: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  }

  // Get one collection belonging to the user
  async findOne(id: number, userId: number) {
    const collection = await this.prisma.collection.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        recipes: {
          include: {
            recipe: true,
          },
        },
      },
    })

    if (!collection) {
      throw new NotFoundException('Collection not found.')
    }

    return collection
  }

  // Update your own collection
  async update(
    id: number,
    userId: number,
    dto: UpdateCollectionDto,
  ) {
    await this.findOne(id, userId)

    if (dto.name !== undefined) {
      const existingCollection = await this.prisma.collection.findUnique({
        where: {
          userId_name: {
            userId,
            name: dto.name,
          },
        },
      })

      if (existingCollection && existingCollection.id !== id) {
        throw new ConflictException(
          'You already have a collection with this name.',
        )
      }
    }

    return this.prisma.collection.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && {
          description: dto.description,
        }),
      },
    })
  }

  // Delete your own collection
  async delete(id: number, userId: number) {
    await this.findOne(id, userId)

    return this.prisma.collection.delete({
      where: { id },
    })
  }

  // Add a recipe to a collection
  async addRecipe(
    collectionId: number,
    recipeId: number,
    userId: number,
  ) {
    // Check collection ownership
    await this.findOne(collectionId, userId)

    // Check whether the recipe exists
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
    })

    if (!recipe) {
      throw new NotFoundException('Recipe not found.')
    }

    // Check whether the recipe is already in the collection
    const existingRecipe =
      await this.prisma.collectionRecipe.findUnique({
        where: {
          collectionId_recipeId: {
            collectionId,
            recipeId,
          },
        },
      })

    if (existingRecipe) {
      throw new ConflictException(
        'This recipe is already in the collection.',
      )
    }

    // Add recipe to collection
    return this.prisma.collectionRecipe.create({
      data: {
        collectionId,
        recipeId,
      },
    })
  }

  // Remove a recipe from a collection
  async removeRecipe(
    collectionId: number,
    recipeId: number,
    userId: number,
  ) {
    // Check collection ownership
    await this.findOne(collectionId, userId)

    // Check whether the recipe is in the collection
    const existingRecipe =
      await this.prisma.collectionRecipe.findUnique({
        where: {
          collectionId_recipeId: {
            collectionId,
            recipeId,
          },
        },
      })

    if (!existingRecipe) {
      throw new NotFoundException(
        'Recipe not found in this collection.',
      )
    }

    // Remove recipe from collection
    return this.prisma.collectionRecipe.delete({
      where: {
        collectionId_recipeId: {
          collectionId,
          recipeId,
        },
      },
    })
  }
}
