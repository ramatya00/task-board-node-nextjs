import jwt, { SignOptions, Secret } from 'jsonwebtoken';
import { config } from '../config/env';
import { JWTPayload } from '../types';

/**
 * Generate JWT token for user
 */
export function generateToken(payload: JWTPayload): string {
	const secret: Secret = config.jwtSecret;
	const options: SignOptions = {
		expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'],
	};
	return jwt.sign(payload, secret, options);
}

/**
 * Verify and decode JWT token
 */
export function verifyToken(token: string): JWTPayload {
	try {
		const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
		return decoded;
	} catch (error) {
		if (error instanceof jwt.TokenExpiredError) {
			throw new Error('Token has expired');
		}
		if (error instanceof jwt.JsonWebTokenError) {
			throw new Error('Invalid token');
		}
		throw new Error('Token verification failed');
	}
}

/**
 * Decode token without verification (for debugging)
 */
export function decodeToken(token: string): JWTPayload | null {
	try {
		return jwt.decode(token) as JWTPayload;
	} catch {
		return null;
	}
}

/**
 * Extract token from Authorization header
 * Format: "Bearer <token>"
 */
export function extractTokenFromHeader(authHeader: string | undefined): string | null {
	if (!authHeader) {
		return null;
	}

	const parts = authHeader.split(' ');
	if (parts.length !== 2 || parts[0] !== 'Bearer') {
		return null;
	}

	return parts[1];
}