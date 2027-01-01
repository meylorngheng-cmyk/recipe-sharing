
import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  ParseIntPipe,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common'

import type { Request as ExpressRequest } from 'express'

import { UsersService } from './users.service.js'
import { UpdateUserRoleDto } from './dto/update-user-role.dto.js'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js'
import { RolesGuard } from '../auth/guards/roles.guard.js'
import { Roles } from '../auth/decorators/roles.decorator.js'

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    sub: number
    email: string
    role: string
  }
}

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  // Get all users (Admin only)
  @Get()
  findAll() {
    return this.usersService.findAll()
  }

  // Get one user (Admin only)
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usersService.findOne(id)
  }

  // Update a user's role (Admin only)
  @Patch(':id/role')
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserRoleDto: UpdateUserRoleDto,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.usersService.updateRole(
      id,
      updateUserRoleDto,
      request.user.sub,
    )
  }

  // Delete a user (Admin only)
  @Delete(':id')
  delete(
    @Param('id', ParseIntPipe) id: number,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.usersService.delete(
      id,
      request.user.sub,
    )
  }
}
