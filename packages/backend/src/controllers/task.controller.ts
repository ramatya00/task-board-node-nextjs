import { Request, Response } from 'express';
import * as taskService from '../services/task.service.js';
import { sendSuccess, sendCreated, sendError, sendNotFound } from '../utils/response.js';

/**
 * Create a new task
 * POST /api/tasks
 */
export async function createTask(req: Request, res: Response) {
	try {
		const { board_id, name, description, icon, status, position } = req.body;
		const userId = req.user?.userId || null;

		const task = await taskService.createTask(
			board_id,
			userId,
			name,
			description,
			icon,
			status,
			position
		);

		return sendCreated(res, task, 'Task created successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to create task';

		if (message.includes('permission')) {
			return sendError(res, message, 403);
		}

		return sendError(res, message, 400);
	}
}

/**
 * Get task by ID
 * GET /api/tasks/:id
 */
export async function getTask(req: Request, res: Response) {
	try {
		const { id } = req.params;
		const userId = req.user?.userId || null;

		const task = await taskService.getTask(Number(id), userId);
		return sendSuccess(res, task);
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to get task';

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
 * Update task
 * PUT /api/tasks/:id
 */
export async function updateTask(req: Request, res: Response) {
	try {
		const { id } = req.params;
		const userId = req.user?.userId || null;
		const updates = req.body;

		const task = await taskService.updateTask(Number(id), userId, updates);
		return sendSuccess(res, task, 'Task updated successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to update task';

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
 * Delete task
 * DELETE /api/tasks/:id
 */
export async function deleteTask(req: Request, res: Response) {
	try {
		const { id } = req.params;
		const userId = req.user?.userId || null;

		await taskService.deleteTask(Number(id), userId);
		return sendSuccess(res, null, 'Task deleted successfully');
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Failed to delete task';

		if (message.includes('not found')) {
			return sendNotFound(res, message);
		}
		if (message.includes('permission')) {
			return sendError(res, message, 403);
		}

		return sendError(res, message, 400);
	}
}