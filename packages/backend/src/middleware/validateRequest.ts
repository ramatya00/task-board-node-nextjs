import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/response';

/**
 * Validate request body against Zod schema
 */
export function validateBody(schema: ZodSchema) {
	return (req: Request, res: Response, next: NextFunction) => {
		try {
			// Parse and validate request body
			req.body = schema.parse(req.body);
			next();
		} catch (error) {
			if (error instanceof ZodError) {
				const errorMessage = error.errors
					.map((err) => `${err.path.join('.')}: ${err.message}`)
					.join(', ');
				return sendError(res, errorMessage, 400);
			}
			return sendError(res, 'Validation failed', 400);
		}
	};
}

/**
 * Validate request params against Zod schema
 */
export function validateParams(schema: ZodSchema) {
	return (req: Request, res: Response, next: NextFunction) => {
		try {
			// Parse and validate request params
			req.params = schema.parse(req.params);
			next();
		} catch (error) {
			if (error instanceof ZodError) {
				const errorMessage = error.errors
					.map((err) => `${err.path.join('.')}: ${err.message}`)
					.join(', ');
				return sendError(res, errorMessage, 400);
			}
			return sendError(res, 'Validation failed', 400);
		}
	};
}

/**
 * Validate request query against Zod schema
 */
export function validateQuery(schema: ZodSchema) {
	return (req: Request, res: Response, next: NextFunction) => {
		try {
			// Parse and validate request query
			req.query = schema.parse(req.query);
			next();
		} catch (error) {
			if (error instanceof ZodError) {
				const errorMessage = error.errors
					.map((err) => `${err.path.join('.')}: ${err.message}`)
					.join(', ');
				return sendError(res, errorMessage, 400);
			}
			return sendError(res, 'Validation failed', 400);
		}
	};
}