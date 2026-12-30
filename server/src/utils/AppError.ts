/**
 * Errores tipados de aplicación para manejo estructurado en rutas y middleware.
 * Extienden Error nativo y agregan statusCode para respuestas HTTP.
 */

export class AppError extends Error {
  readonly statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

export class NotFoundError extends AppError {
  constructor(message = "No encontrado.") {
    super(message, 404);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AppError {
  constructor(message = "Datos inválidos.") {
    super(message, 400);
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "No autorizado.") {
    super(message, 401);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Sin permisos para esta operación.") {
    super(message, 403);
    this.name = "ForbiddenError";
  }
}
