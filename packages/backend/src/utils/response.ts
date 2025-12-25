import { Response } from 'express';
import { ApiResponse } from '../types';

/**
 * Send success response
 */
export function sendSuccess<T>(
	res: Response,
	data: T,
	message?: string,
	statusCode: number = 200
): Response {
	const response: ApiResponse<T> = {
		success: true,
		data,
		...(message && { message }),
	};

	return res.status(statusCode).json(response);
}

/**
 * Send error response
 */
export function sendError(
	res: Response,
	error: string,
	statusCode: number = 400
): Response {
	const response: ApiResponse = {
		success: false,
		error,
	};

	return res.status(statusCode).json(response);
}

/**
 * Send created response (201)
 */
export function sendCreated<T>(res: Response, data: T, message?: string): Response {
	return sendSuccess(res, data, message, 201);
}

/**
 * Send no content response (204)
 */
export function sendNoContent(res: Response): Response {
	return res.status(204).send();
}

/**
 * Send not found response (404)
 */
export function sendNotFound(res: Response, message: string = 'Resource not found'): Response {
	return sendError(res, message, 404);
}

/**
 * Send unauthorized response (401)
 */
export function sendUnauthorized(res: Response, message: string = 'Unauthorized'): Response {
	return sendError(res, message, 401);
}

/**
 * Send forbidden response (403)
 */
export function sendForbidden(res: Response, message: string = 'Forbidden'): Response {
	return sendError(res, message, 403);
}

/**
 * Send internal server error (500)
 */
export function sendServerError(
	res: Response,
	message: string = 'Internal server error'
): Response {
	return sendError(res, message, 500);
}