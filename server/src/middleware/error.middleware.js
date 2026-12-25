import { ZodError } from 'zod';

/**
 * Handle unmatched routes with a 404 JSON response.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Global error handler that avoids leaking internal stack traces.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return res.status(400).json({
      message: errors[0]?.message || 'Validation failed',
      errors,
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      message: 'An account with this email already exists.',
    });
  }

  if (err?.name === 'ValidationError') {
    const firstError = Object.values(err.errors || {})[0];
    return res.status(400).json({
      message: firstError?.message || 'Validation failed',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  const payload = { message };
  if (err.errors) {
    payload.errors = err.errors;
  }

  return res.status(statusCode).json(payload);
}
