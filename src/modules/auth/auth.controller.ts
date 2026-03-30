import { Request, Response } from "express";
import { AuthService } from "./auth.service";

export class AuthController {
  constructor(private authService = new AuthService()) {}

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      const result = await this.authService.login(email, password);

      return res.json(result);
    } catch (error: any) {
      if (error instanceof Error) {
        if (error.message === "MISSING_CREDENTIALS") {
          return res
            .status(400)
            .json({ message: "Email and password are required" });
        }

        if (error.message === "INVALID_CREDENTIALS") {
          return res.status(401).json({ message: "Invalid email or password" });
        }

        if (error.message === "JWT_SECRET_NOT_CONFIGURED") {
          return res.status(500).json({ message: "JWT secret not configured" });
        }
      }

      console.error("Error on login:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
}
