import { SubjectService } from "../../../../modules/subjects/subject.service";

describe("SubjectService", () => {
  const subjectRepositoryMock = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let service: SubjectService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new SubjectService(subjectRepositoryMock as any);
  });

  describe("getAllSubjects", () => {
    it("should return all subjects", async () => {
      subjectRepositoryMock.findAll.mockResolvedValue([{ id: 1 }]);

      const result = await service.getAllSubjects();

      expect(subjectRepositoryMock.findAll).toHaveBeenCalled();
      expect(result).toEqual([{ id: 1 }]);
    });
  });

  describe("getSubjectById", () => {
    it("should throw SUBJECT_NOT_FOUND when id is invalid", async () => {
      await expect(service.getSubjectById(0)).rejects.toThrow(
        "SUBJECT_NOT_FOUND",
      );
    });

    it("should throw SUBJECT_NOT_FOUND when subject does not exist", async () => {
      subjectRepositoryMock.findById.mockResolvedValue(null);

      await expect(service.getSubjectById(1)).rejects.toThrow(
        "SUBJECT_NOT_FOUND",
      );
    });

    it("should return subject", async () => {
      subjectRepositoryMock.findById.mockResolvedValue({
        id: 1,
        name: "Algoritmos",
      });

      const result = await service.getSubjectById(1);

      expect(subjectRepositoryMock.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual({
        id: 1,
        name: "Algoritmos",
      });
    });
  });

  describe("createSubject", () => {
    it("should throw INVALID_NAME when name is invalid", async () => {
      await expect(service.createSubject("", 80)).rejects.toThrow(
        "INVALID_NAME",
      );
    });

    it("should throw INVALID_WORKLOAD when workload is invalid", async () => {
      await expect(service.createSubject("Algoritmos", 0)).rejects.toThrow(
        "INVALID_WORKLOAD",
      );
    });

    it("should create subject", async () => {
      subjectRepositoryMock.create.mockResolvedValue({
        id: 1,
        name: "Algoritmos",
        workload: 80,
      });

      const result = await service.createSubject(" Algoritmos ", 80);

      expect(subjectRepositoryMock.create).toHaveBeenCalledWith(
        "Algoritmos",
        80,
      );
      expect(result).toEqual({
        id: 1,
        name: "Algoritmos",
        workload: 80,
      });
    });

    it("should map P2002 to SUBJECT_NAME_ALREADY_EXISTS", async () => {
      subjectRepositoryMock.create.mockRejectedValue({ code: "P2002" });

      await expect(service.createSubject("Algoritmos", 80)).rejects.toThrow(
        "SUBJECT_NAME_ALREADY_EXISTS",
      );
    });
  });

  describe("updateSubject", () => {
    it("should throw SUBJECT_NOT_FOUND when id is invalid", async () => {
      await expect(service.updateSubject(0, "Algoritmos", 80)).rejects.toThrow(
        "SUBJECT_NOT_FOUND",
      );
    });

    it("should throw INVALID_NAME when name is invalid", async () => {
      await expect(service.updateSubject(1, "", 80)).rejects.toThrow(
        "INVALID_NAME",
      );
    });

    it("should throw INVALID_WORKLOAD when workload is invalid", async () => {
      await expect(service.updateSubject(1, "Algoritmos", 0)).rejects.toThrow(
        "INVALID_WORKLOAD",
      );
    });

    it("should update subject", async () => {
      subjectRepositoryMock.findById.mockResolvedValue({
        id: 1,
        name: "Algoritmos",
        workload: 80,
      });

      subjectRepositoryMock.update.mockResolvedValue({
        id: 1,
        name: "Estruturas de Dados",
        workload: 60,
      });

      const result = await service.updateSubject(
        1,
        " Estruturas de Dados ",
        60,
      );

      expect(subjectRepositoryMock.update).toHaveBeenCalledWith(
        1,
        "Estruturas de Dados",
        60,
      );
      expect(result).toEqual({
        id: 1,
        name: "Estruturas de Dados",
        workload: 60,
      });
    });

    it("should map P2002 to SUBJECT_NAME_ALREADY_EXISTS", async () => {
      subjectRepositoryMock.findById.mockResolvedValue({
        id: 1,
        name: "Algoritmos",
        workload: 80,
      });

      subjectRepositoryMock.update.mockRejectedValue({ code: "P2002" });

      await expect(service.updateSubject(1, "Algoritmos", 80)).rejects.toThrow(
        "SUBJECT_NAME_ALREADY_EXISTS",
      );
    });
  });

  describe("deleteSubject", () => {
    it("should throw SUBJECT_NOT_FOUND when id is invalid", async () => {
      await expect(service.deleteSubject(0)).rejects.toThrow(
        "SUBJECT_NOT_FOUND",
      );
    });

    it("should delete subject", async () => {
      subjectRepositoryMock.findById.mockResolvedValue({
        id: 1,
        name: "Algoritmos",
      });
      subjectRepositoryMock.delete.mockResolvedValue(undefined);

      await service.deleteSubject(1);

      expect(subjectRepositoryMock.delete).toHaveBeenCalledWith(1);
    });

    it("should map P2003 to SUBJECT_HAS_DEPENDENCIES", async () => {
      subjectRepositoryMock.findById.mockResolvedValue({
        id: 1,
        name: "Algoritmos",
      });
      subjectRepositoryMock.delete.mockRejectedValue({ code: "P2003" });

      await expect(service.deleteSubject(1)).rejects.toThrow(
        "SUBJECT_HAS_DEPENDENCIES",
      );
    });
  });
});
