import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';

/**
 * Global error handler middleware
 * Must be last middleware in the chain
 */
export function errorHandler(
	error: Error,
	req: Request,
	res: Response,
	next: NextFunction
) {
	console.error('Error:', error);

	// Default error response
	const response = {
		success: false,
		error: error.message || 'Internal server error',
		...(config.isDevelopment && { stack: error.stack }),
	};

	// Send error response
	res.status(500).json(response);
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req: Request, res: Response) {
	res.status(404).json({
		success: false,
		error: `Route ${req.method} ${req.path} not found`,
	});
}