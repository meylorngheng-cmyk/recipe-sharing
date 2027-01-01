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

import { ReviewsService } from './reviews.service.js'
import { CreateReviewDto } from './dto/create-review.dto.js'
import { UpdateReviewDto } from './dto/update-review.dto.js'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js'

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    sub: number
    email: string
    role: string
  }
}

@Controller('reviews')
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
  ) {}

  // Get all reviews for one recipe (public)
  @Get('recipe/:recipeId')
  findAllByRecipe(
    @Param('recipeId', ParseIntPipe) recipeId: number,
  ) {
    return this.reviewsService.findAllByRecipe(recipeId)
  }

  // Get one review (public)
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.reviewsService.findOne(id)
  }

  // Create review (login required)
  @Post('recipe/:recipeId')
  @UseGuards(JwtAuthGuard)
  create(
    @Request() request: AuthenticatedRequest,
    @Param('recipeId', ParseIntPipe) recipeId: number,
    @Body() createReviewDto: CreateReviewDto,
  ) {
    return this.reviewsService.create(
      recipeId,
      request.user.sub,
      createReviewDto,
    )
  }

  // Update your own review (login required)
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReviewDto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(
      id,
      request.user.sub,
      updateReviewDto,
    )
  }

  // Delete your own review (login required)
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  delete(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.reviewsService.delete(
      id,
      request.user.sub,
    )
  }
}