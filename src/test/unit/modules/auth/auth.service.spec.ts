import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthService } from "../../../../modules/auth/auth.service";

jest.mock("bcryptjs", () => ({
  __esModule: true,
  default: {
    compare: jest.fn(),
  },
}));

jest.mock("jsonwebtoken", () => ({
  __esModule: true,
  default: {
    sign: jest.fn(),
  },
}));

describe("AuthService", () => {
  const userRepositoryMock = {
    findByEmail: jest.fn(),
  };

  let service: AuthService;
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    service = new AuthService(userRepositoryMock as any);
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("should throw MISSING_CREDENTIALS when email is missing", async () => {
    await expect(service.login("", "123456")).rejects.toThrow(
      "MISSING_CREDENTIALS",
    );
  });

  it("should throw MISSING_CREDENTIALS when password is missing", async () => {
    await expect(service.login("teste@email.com", "")).rejects.toThrow(
      "MISSING_CREDENTIALS",
    );
  });

  it("should throw INVALID_CREDENTIALS when user is not found", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue(null);

    await expect(service.login("teste@email.com", "123456")).rejects.toThrow(
      "INVALID_CREDENTIALS",
    );

    expect(userRepositoryMock.findByEmail).toHaveBeenCalledWith(
      "teste@email.com",
    );
  });

  it("should throw INVALID_CREDENTIALS when user has no passwordHash", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({
      id: 1,
      email: "teste@email.com",
      fullName: "Rebert",
      role: "ADMIN",
      passwordHash: null,
    });

    await expect(service.login("teste@email.com", "123456")).rejects.toThrow(
      "INVALID_CREDENTIALS",
    );
  });

  it("should throw INVALID_CREDENTIALS when password does not match", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({
      id: 1,
      email: "teste@email.com",
      fullName: "Rebert",
      role: "ADMIN",
      passwordHash: "hashed-password",
    });

    (bcrypt.compare as jest.Mock).mockResolvedValue(false);

    await expect(service.login("teste@email.com", "123456")).rejects.toThrow(
      "INVALID_CREDENTIALS",
    );

    expect(bcrypt.compare).toHaveBeenCalledWith("123456", "hashed-password");
  });

  it("should throw JWT_SECRET_NOT_CONFIGURED when JWT_SECRET is missing", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({
      id: 1,
      email: "teste@email.com",
      fullName: "Rebert",
      role: "ADMIN",
      passwordHash: "hashed-password",
    });

    (bcrypt.compare as jest.Mock).mockResolvedValue(true);

    delete process.env.JWT_SECRET;

    await expect(service.login("teste@email.com", "123456")).rejects.toThrow(
      "JWT_SECRET_NOT_CONFIGURED",
    );
  });

  it("should login successfully and return token and user", async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({
      id: 1,
      email: "teste@email.com",
      fullName: "Rebert",
      role: "ADMIN",
      passwordHash: "hashed-password",
    });

    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (jwt.sign as jest.Mock).mockReturnValue("fake-jwt-token");

    process.env.JWT_SECRET = "secret-key";
    process.env.JWT_EXPIRES_IN = "2d";

    const result = await service.login("teste@email.com", "123456");

    expect(jwt.sign).toHaveBeenCalledWith(
      {
        userId: 1,
        role: "ADMIN",
      },
      "secret-key",
      {
        expiresIn: "2d",
      },
    );

    expect(result).toEqual({
      token: "fake-jwt-token",
      user: {
        id: 1,
        fullName: "Rebert",
        email: "teste@email.com",
        role: "ADMIN",
      },
    });
  });

  it('should use "1d" as default expiration when JWT_EXPIRES_IN is missing', async () => {
    userRepositoryMock.findByEmail.mockResolvedValue({
      id: 1,
      email: "teste@email.com",
      fullName: "Rebert",
      role: "TEACHER",
      passwordHash: "hashed-password",
    });

    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    (jwt.sign as jest.Mock).mockReturnValue("fake-jwt-token");

    process.env.JWT_SECRET = "secret-key";
    delete process.env.JWT_EXPIRES_IN;

    await service.login("teste@email.com", "123456");

    expect(jwt.sign).toHaveBeenCalledWith(
      {
        userId: 1,
        role: "TEACHER",
      },
      "secret-key",
      {
        expiresIn: "1d",
      },
    );
  });
});
