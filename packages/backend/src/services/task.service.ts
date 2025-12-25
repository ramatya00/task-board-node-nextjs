import * as taskModel from '../models/task.model.js';
import * as boardModel from '../models/board.model.js';
import { Task, TaskStatus, TaskIcon } from '../types/index.js';

/**
 * Create a new task with permission check
 */
export async function createTask(
	boardId: string,
	userId: number | null,
	name: string,
	description: string | null,
	icon: TaskIcon,
	status: TaskStatus = 'todo',
	position?: number
): Promise<Task> {
	// Check if user can edit this board
	const canEdit = await boardModel.canEditBoard(boardId, userId);
	if (!canEdit) {
		throw new Error('You do not have permission to add tasks to this board');
	}

	// Create task
	const task = await taskModel.createTask(
		boardId,
		name,
		description,
		icon,
		status,
		position
	);

	return task;
}

/**
 * Get task by ID with permission check
 */
export async function getTask(
	taskId: number,
	userId: number | null
): Promise<Task> {
	const task = await taskModel.findTaskById(taskId);
	if (!task) {
		throw new Error('Task not found');
	}

	// Check if user can access the board this task belongs to
	const canAccess = await boardModel.canAccessBoard(task.board_id, userId);
	if (!canAccess) {
		throw new Error('You do not have permission to access this task');
	}

	return task;
}

/**
 * Update task with permission check
 */
export async function updateTask(
	taskId: number,
	userId: number | null,
	updates: {
		name?: string;
		description?: string | null;
		icon?: TaskIcon;
		status?: TaskStatus;
		position?: number;
	}
): Promise<Task> {
	// Get task to find its board
	const task = await taskModel.findTaskById(taskId);
	if (!task) {
		throw new Error('Task not found');
	}

	// Check if user can edit the board
	const canEdit = await boardModel.canEditBoard(task.board_id, userId);
	if (!canEdit) {
		throw new Error('You do not have permission to edit this task');
	}

	// Update task
	const updatedTask = await taskModel.updateTask(taskId, updates);
	if (!updatedTask) {
		throw new Error('Failed to update task');
	}

	return updatedTask;
}

/**
 * Delete task with permission check
 */
export async function deleteTask(
	taskId: number,
	userId: number | null
): Promise<void> {
	// Get task to find its board
	const task = await taskModel.findTaskById(taskId);
	if (!task) {
		throw new Error('Task not found');
	}

	// Check if user can edit the board
	const canEdit = await boardModel.canEditBoard(task.board_id, userId);
	if (!canEdit) {
		throw new Error('You do not have permission to delete this task');
	}

	const deleted = await taskModel.deleteTask(taskId);
	if (!deleted) {
		throw new Error('Failed to delete task');
	}
}

/**
 * Get all tasks for a board with permission check
 */
export async function getTasksByBoard(
	boardId: string,
	userId: number | null
): Promise<Task[]> {
	// Check if user can access this board
	const canAccess = await boardModel.canAccessBoard(boardId, userId);
	if (!canAccess) {
		throw new Error('You do not have permission to access this board');
	}

	return taskModel.findTasksByBoardId(boardId);
}