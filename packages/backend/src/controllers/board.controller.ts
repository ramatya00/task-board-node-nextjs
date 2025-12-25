import { Request, Response } from 'express';
import * as boardService from '../services/board.service.js';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response.js';

/**
 * Create a new board
 * POST /api/boards
 */
export async function createBoard(req: Request, res: Response) {
	try {
		const { name, description, createDefaultTasks = true } = req.body;
		const userId = req.user?.userId || null;

		const board = await boardService.createBoard(
			name,
			description,
			userId,
			createDefaultTasks
		);

		return sendCreated(res, board, 'Board created successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to create board';
		return sendError(res, message, 400);
	}
}

/**
 * Get board by ID
 * GET /api/boards/:id
 */
export async function getBoard(req: Request, res: Response) {
	try {
		const { id } = req.params;
		const userId = req.user?.userId || null;

		const board = await boardService.getBoard(id, userId);
		return sendSuccess(res, board);
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to get board';

		if (message.includes('not found')) {
			return sendNotFound(res, message);
		}
		if (message.includes('permission')) {
			return sendError(res, message, 403);
		}

		return sendError(res, message, 400);
	}
}

/**
 * Update board
 * PUT /api/boards/:id
 */
export async function updateBoard(req: Request, res: Response) {
	try {
		const { id } = req.params;
		const userId = req.user?.userId || null;
		const updates = req.body;

		const board = await boardService.updateBoard(id, userId, updates);
		return sendSuccess(res, board, 'Board updated successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to update board';

		if (message.includes('not found')) {
			return sendNotFound(res, message);
		}
		if (message.includes('permission')) {
			return sendError(res, message, 403);
		}

		return sendError(res, message, 400);
	}
}

/**
 * Delete board
 * DELETE /api/boards/:id
 */
export async function deleteBoard(req: Request, res: Response) {
	try {
		const { id } = req.params;
		const userId = req.user?.userId || null;

		await boardService.deleteBoard(id, userId);
		return sendSuccess(res, null, 'Board deleted successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to delete board';

		if (message.includes('not found')) {
			return sendNotFound(res, message);
		}
		if (message.includes('permission')) {
			return sendError(res, message, 403);
		}

		return sendError(res, message, 400);
	}
}

/**
 * Toggle board visibility (public/private)
 * POST /api/boards/:id/toggle-visibility
 */
export async function toggleVisibility(req: Request, res: Response) {
	try {
		const { id } = req.params;
		const userId = req.user?.userId || null;

		const board = await boardService.toggleBoardVisibility(id, userId);
		return sendSuccess(res, board, 'Board visibility updated');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to toggle visibility';

		if (message.includes('not found')) {
			return sendNotFound(res, message);
		}
		if (message.includes('permission')) {
			return sendError(res, message, 403);
		}

		return sendError(res, message, 400);
	}
}