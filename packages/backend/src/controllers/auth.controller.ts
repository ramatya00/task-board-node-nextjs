import { Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { sendSuccess, sendCreated, sendError, sendNoContent } from '../utils/response';
import { config } from '../config/env';

/**
 * Register a new user
 * POST /api/auth/register
 */
export async function register(req: Request, res: Response) {
	try {
		const { email, password, username, anonymousBoardId } = req.body;

		const result = await authService.register(
			email,
			password,
			username,
			anonymousBoardId
		);

		// Set JWT token in httpOnly cookie
		res.cookie('token', result.token, {
			httpOnly: true,
			secure: config.isProduction,
			sameSite: 'strict',
			maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
		});

		return sendCreated(res, {
			user: result.user,
			boardId: result.boardId,
		}, 'Account created successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Registration failed';
		return sendError(res, message, 400);
	}
}

/**
 * Login user
 * POST /api/auth/login
 */
export async function login(req: Request, res: Response) {
	try {
		const { email, password } = req.body;

		const result = await authService.login(email, password);

		// Set JWT token in httpOnly cookie
		res.cookie('token', result.token, {
			httpOnly: true,
			secure: config.isProduction,
			sameSite: 'strict',
			maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
		});

		return sendSuccess(res, {
			user: result.user,
			boardId: result.boardId,
		}, 'Login successful');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Login failed';
		return sendError(res, message, 401);
	}
}

/**
 * Logout user
 * POST /api/auth/logout
 */
export async function logout(req: Request, res: Response) {
	// Clear JWT cookie
	res.clearCookie('token');
	return sendSuccess(res, null, 'Logout successful');
}

/**
 * Get current user
 * GET /api/auth/me
 */
export async function getCurrentUser(req: Request, res: Response) {
	try {
		if (!req.user) {
			return sendError(res, 'Not authenticated', 401);
		}

		const result = await authService.getCurrentUser(req.user.userId);
		return sendSuccess(res, result);
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to get user';
		return sendError(res, message, 400);
	}
}

/**
 * Delete user account
 * DELETE /api/auth/account
 */
export async function deleteAccount(req: Request, res: Response) {
	try {
		if (!req.user) {
			return sendError(res, 'Not authenticated', 401);
		}

		await authService.deleteAccount(req.user.userId);

		// Clear JWT cookie
		res.clearCookie('token');

		return sendSuccess(res, null, 'Account deleted successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to delete account';
		return sendError(res, message, 400);
	}
}