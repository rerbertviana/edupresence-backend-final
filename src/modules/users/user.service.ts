import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { UserRepository } from "./user.repository";

export class UserService {
  constructor(private userRepository = new UserRepository()) {}

  async getAllUsers() {
    return this.userRepository.findAll();
  }

  async getUserById(id: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("USER_NOT_FOUND");
    }

    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    return user;
  }

  async createUser(
    fullName: string,
    email: string,
    password: string,
    role: string,
  ) {
    const trimmedFullName = fullName?.trim();
    const trimmedEmail = email?.trim();
    const trimmedPassword = password?.trim();

    if (!trimmedFullName || !trimmedEmail || !trimmedPassword || !role) {
      throw new Error("MISSING_FIELDS");
    }

    const validRoles = Object.values(UserRole);
    if (!validRoles.includes(role as UserRole)) {
      throw new Error("INVALID_ROLE");
    }

    const existing = await this.userRepository.findByEmail(trimmedEmail);
    if (existing) {
      throw new Error("EMAIL_ALREADY_IN_USE");
    }

    const passwordHash = await bcrypt.hash(trimmedPassword, 10);

    return this.userRepository.create(
      trimmedFullName,
      trimmedEmail,
      passwordHash,
      role,
    );
  }

  async updateUser(
    id: number,
    fullName: string,
    email: string,
    role: string,
    password?: string,
  ) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("USER_NOT_FOUND");
    }

    const trimmedFullName = fullName?.trim();
    const trimmedEmail = email?.trim();

    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    const validRoles = Object.values(UserRole);
    if (!validRoles.includes(role as UserRole)) {
      throw new Error("INVALID_ROLE");
    }

    if (!trimmedFullName || !trimmedEmail) {
      throw new Error("MISSING_FIELDS");
    }

    if (trimmedEmail !== user.email) {
      const existing = await this.userRepository.findByEmail(trimmedEmail);
      if (existing && existing.id !== id) {
        throw new Error("EMAIL_ALREADY_IN_USE");
      }
    }

    let passwordHash: string | undefined;

    if (password && password.trim().length > 0) {
      passwordHash = await bcrypt.hash(password.trim(), 10);
    }

    return this.userRepository.update(
      id,
      trimmedFullName,
      trimmedEmail,
      role,
      passwordHash,
    );
  }

  async deleteUser(id: number) {
    if (!id || isNaN(id) || id <= 0) {
      throw new Error("USER_NOT_FOUND");
    }

    await this.getUserById(id);

    try {
      await this.userRepository.delete(id);
    } catch (error: any) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as any).code === "P2003"
      ) {
        throw new Error("USER_HAS_DEPENDENCIES");
      }

      throw error;
    }
  }
}
