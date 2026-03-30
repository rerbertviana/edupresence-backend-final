import bcrypt from "bcryptjs";
import jwt, { SignOptions, Secret } from "jsonwebtoken";
import { UserRepository } from "../users/user.repository";

export class AuthService {
  constructor(private userRepository = new UserRepository()) {}

  async login(email: string, password: string) {
    if (!email || !password) {
      throw new Error("MISSING_CREDENTIALS");
    }

    const user = await this.userRepository.findByEmail(email);

    if (!user || !user.passwordHash) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const secretEnv = process.env.JWT_SECRET;

    if (!secretEnv) {
      throw new Error("JWT_SECRET_NOT_CONFIGURED");
    }

    const secret: Secret = secretEnv;

    const expiresInEnv = process.env.JWT_EXPIRES_IN || "1d";

    const signOptions: SignOptions = {
      expiresIn: expiresInEnv as SignOptions["expiresIn"],
    };

    const payload = {
      userId: user.id,
      role: user.role,
    };

    const token = jwt.sign(payload, secret, signOptions);

    return {
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }
}
