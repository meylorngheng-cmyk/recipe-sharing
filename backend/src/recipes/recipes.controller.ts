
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

import { RecipesService } from './recipes.service.js'
import { CreateRecipeDto } from './dto/create-recipe.dto.js'
import { UpdateRecipeDto } from './dto/update-recipe.dto.js'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js'

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    sub: number
    email: string
    role: string
  }
}

@Controller('recipes')
export class RecipesController {
  constructor(
    private readonly recipesService: RecipesService,
  ) {}

  @Get()
  findAll() {
    return this.recipesService.findAll()
  }

  @Get('categories')
  findAllCategories() {
    return this.recipesService.findAllCategories()
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.recipesService.findOne(id)
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Request() request: AuthenticatedRequest,
    @Body() createRecipeDto: CreateRecipeDto,
  ) {
    return this.recipesService.create(
      request.user.sub,
      createRecipeDto,
    )
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRecipeDto: UpdateRecipeDto,
  ) {
    return this.recipesService.update(
      id,
      request.user.sub,
      updateRecipeDto,
    )
  }

  // Delete a recipe (login required)
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  delete(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.recipesService.delete(
      id,
      request.user.sub,
    )
  }
}
