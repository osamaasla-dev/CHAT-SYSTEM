import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { UsersRepository } from './repositories/users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findById(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<User | null> {
    const normalizedId = id.trim();
    if (!normalizedId) {
      return null;
    }

    return this.usersRepository.findUnique({ id: normalizedId }, tx);
  }

  async findByUsername(
    username: string,
    tx?: Prisma.TransactionClient,
  ): Promise<User | null> {
    const normalizedUsername = username.trim();
    if (!normalizedUsername) {
      return null;
    }

    return this.usersRepository.findUnique(
      { username: normalizedUsername },
      tx,
    );
  }

  async findByEmail(
    email: string,
    tx?: Prisma.TransactionClient,
  ): Promise<User | null> {
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      return null;
    }

    return this.usersRepository.findUnique({ email: normalizedEmail }, tx);
  }

  async findByPendingEmail(
    pendingEmail: string,
    tx?: Prisma.TransactionClient,
  ): Promise<User | null> {
    const normalizedPendingEmail = pendingEmail.trim();
    if (!normalizedPendingEmail) {
      return null;
    }

    return this.usersRepository.findUnique(
      { pendingEmail: normalizedPendingEmail },
      tx,
    );
  }

  async ensureUserExists(
    id: string,
    tx?: Prisma.TransactionClient,
  ): Promise<User> {
    const normalizedId = id.trim();
    if (!normalizedId) {
      throw new NotFoundException('User not found');
    }

    const user = await this.findById(normalizedId, tx);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateLastSeenAt(
    userId: string,
    lastSeenAt: Date = new Date(),
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      return;
    }

    await this.usersRepository.update(
      { id: normalizedUserId },
      { lastSeenAt },
      tx,
    );
  }
}
