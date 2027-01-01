
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common'

import { PrismaService } from '../prisma/prisma.service.js'
import { UpdateUserRoleDto } from './dto/update-user-role.dto.js'

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // Get all users
  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  }

  // Get one user by ID
  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      throw new NotFoundException('User not found.')
    }

    return user
  }

  // Update a user's role
  async updateRole(
    id: number,
    dto: UpdateUserRoleDto,
    currentUserId: number,
  ) {
    await this.findOne(id)

    if (id === currentUserId) {
      throw new ForbiddenException(
        'You cannot change your own role.',
      )
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        role: dto.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    })
  }

  // Delete a user
 async delete(id: number, currentUserId: number) {
  await this.findOne(id);

  if (id === currentUserId) {
    throw new ForbiddenException(
      'You cannot delete your own account here.',
    );
  }

  try {
    return await this.prisma.user.delete({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 'P2003'
    ) {
      throw new ConflictException(
        'Cannot delete this user because they still have related records, such as recipes.',
      );
    }

    throw error;
  }
}
}