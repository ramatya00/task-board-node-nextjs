import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader } from '../utils/jwt';
import { sendUnauthorized } from '../utils/response';

// Extend Express Request type to include user
declare global {
	namespace Express {
		interface Request {
			user?: {
				userId: number;
				email: string;
			};
		}
	}
}

/**
 * Middleware to authenticate user (REQUIRED)
 * User must be logged in
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
	try {
		// Extract token from Authorization header
		const token = extractTokenFromHeader(req.headers.authorization);

		if (!token) {
			return sendUnauthorized(res, 'Authentication required');
		}

		// Verify token
		const payload = verifyToken(token);

		// Attach user to request
		req.user = payload;

		next();
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Invalid token';
		return sendUnauthorized(res, message);
	}
}

/**
 * Middleware to optionally authenticate user
 * User can be logged in or anonymous
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
	try {
		// Extract token from Authorization header
		const token = extractTokenFromHeader(req.headers.authorization);

		if (token) {
			// Verify token if provided
			const payload = verifyToken(token);
			req.user = payload;
		}
		// If no token, req.user remains undefined (anonymous)

		next();
	} catch (error) {
		// If token is invalid, treat as anonymous
		req.user = undefined;
		next();
	}
}