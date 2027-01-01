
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

import { MealPlansService } from './meal-plans.service.js'
import { CreateMealPlanDto } from './dto/create-meal-plan.dto.js'
import { UpdateMealPlanDto } from './dto/update-meal-plan.dto.js'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js'

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    sub: number
    email: string
    role: string
  }
}

@Controller('meal-plans')
@UseGuards(JwtAuthGuard)
export class MealPlansController {
  constructor(
    private readonly mealPlansService: MealPlansService,
  ) {}

  // Create a meal plan
  @Post()
  create(
    @Request() request: AuthenticatedRequest,
    @Body() createMealPlanDto: CreateMealPlanDto,
  ) {
    return this.mealPlansService.create(
      request.user.sub,
      createMealPlanDto,
    )
  }

  // Get all your meal plans
  @Get()
  findAll(
    @Request() request: AuthenticatedRequest,
  ) {
    return this.mealPlansService.findAll(
      request.user.sub,
    )
  }

  // Get one meal plan
  @Get(':id')
  findOne(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.mealPlansService.findOne(
      id,
      request.user.sub,
    )
  }

  // Update your meal plan
  @Patch(':id')
  update(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMealPlanDto: UpdateMealPlanDto,
  ) {
    return this.mealPlansService.update(
      id,
      request.user.sub,
      updateMealPlanDto,
    )
  }

  // Delete your meal plan
  @Delete(':id')
  delete(
    @Request() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.mealPlansService.delete(
      id,
      request.user.sub,
    )
  }
}
