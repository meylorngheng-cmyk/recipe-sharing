
import {
  Body,
  Controller,
  Post,
  Get,
  Patch,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { RolesGuard } from './guards/roles.guard.js';

type AuthenticatedRequest = Request & {
  user: {
    sub: number;
    email: string;
    role: string;
  };
};

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Req() request: AuthenticatedRequest) {
    const user = await this.authService.getProfile(request.user.sub);

    return {
      message: 'Profile retrieved successfully.',
      user,
    };
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const user = await this.authService.updateProfile(
      request.user.sub,
      updateProfileDto,
    );

    return {
      message: 'Profile updated successfully.',
      user,
    };
  }

  @Get('admin-test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  adminTest() {
    return {
      message:
        'Welcome, Admin! You have permission to access this endpoint.',
    };
  }
  @Get('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
async getAllUsers() {
  const users = await this.authService.getAllUsers();

  return {
    message: 'Users retrieved successfully.',
    users,
  };
}
}
