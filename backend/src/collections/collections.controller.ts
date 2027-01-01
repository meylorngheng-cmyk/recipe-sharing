
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common'

import type { Request as ExpressRequest } from 'express'

import { CollectionsService } from './collections.service.js'
import { CreateCollectionDto } from './dto/create-collection.dto.js'
import { UpdateCollectionDto } from './dto/update-collection.dto.js'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js'

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    sub: number
    email: string
    role: string
  }
}

@Controller('collections')
@UseGuards(JwtAuthGuard)
export class CollectionsController {
  constructor(
    private readonly collectionsService: CollectionsService,
  ) {}

  // Create a collection
  @Post()
  create(
    @Request() request: AuthenticatedRequest,
    @Body() createCollectionDto: CreateCollectionDto,
  ) {
    return this.collectionsService.create(
      request.user.sub,
      createCollectionDto,
    )
  }

  // Get all your collections
  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
  ) {
    return this.collectionsService.findAll(
      request.user.sub,
    )
  }

  // Get one collection
  @Get(':id')
  findOne(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.collectionsService.findOne(
      id,
      request.user.sub,
    )
  }

  // Update your collection
  @Patch(':id')
  update(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCollectionDto: UpdateCollectionDto,
  ) {
    return this.collectionsService.update(
      id,
      request.user.sub,
      updateCollectionDto,
    )
  }

  // Delete your collection
  @Delete(':id')
  delete(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.collectionsService.delete(
      id,
      request.user.sub,
    )
  }

  // Add a recipe to a collection
  @Post(':id/recipes/:recipeId')
  addRecipe(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('recipeId', ParseIntPipe) recipeId: number,
  ) {
    return this.collectionsService.addRecipe(
      id,
      recipeId,
      request.user.sub,
    )
  }

  // Remove a recipe from a collection
  @Delete(':id/recipes/:recipeId')
  removeRecipe(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('recipeId', ParseIntPipe) recipeId: number,
  ) {
    return this.collectionsService.removeRecipe(
      id,
      recipeId,
      request.user.sub,
    )
  }
}
