import * as boardModel from '../models/board.model.js';
import * as taskModel from '../models/task.model.js';
import { BoardWithTasks } from '../types/index.js';

/**
 * Create a new board (anonymous or for user)
 */
export async function createBoard(
	name: string,
	description: string | null,
	userId: number | null,
	createDefaultTasks: boolean = true
): Promise<BoardWithTasks> {
	// Check if user already has a board
	if (userId) {
		const existingBoard = await boardModel.findBoardByUserId(userId);
		if (existingBoard) {
			throw new Error('User already has a board. Only one board per user is allowed.');
		}
	}

	// Create board (default is_public = false)
	const board = await boardModel.createBoard(name, description, userId, false);

	// Create default tasks if requested
	if (createDefaultTasks) {
		await taskModel.createDefaultTasks(board.id);
	}

	// Fetch board with tasks
	const boardWithTasks = await boardModel.findBoardWithTasks(board.id);
	if (!boardWithTasks) {
		throw new Error('Failed to create board');
	}

	return boardWithTasks;
}

/**
 * Get board by ID with permission check
 */
export async function getBoard(
	boardId: string,
	userId: number | null
): Promise<BoardWithTasks> {
	// Check if board exists
	const board = await boardModel.findBoardWithTasks(boardId);
	if (!board) {
		throw new Error('Board not found');
	}

	// Check if user can access this board
	const canAccess = await boardModel.canAccessBoard(boardId, userId);
	if (!canAccess) {
		throw new Error('You do not have permission to access this board');
	}

	return board;
}

/**
 * Update board with permission check
 */
export async function updateBoard(
	boardId: string,
	userId: number | null,
	updates: {
		name?: string;
		description?: string | null;
		is_public?: boolean;
	}
): Promise<BoardWithTasks> {
	// Check if user can edit this board
	const canEdit = await boardModel.canEditBoard(boardId, userId);
	if (!canEdit) {
		throw new Error('You do not have permission to edit this board');
	}

	// Update board
	const updatedBoard = await boardModel.updateBoard(boardId, updates);
	if (!updatedBoard) {
		throw new Error('Failed to update board');
	}

	// Return board with tasks
	const boardWithTasks = await boardModel.findBoardWithTasks(boardId);
	if (!boardWithTasks) {
		throw new Error('Failed to fetch updated board');
	}

	return boardWithTasks;
}

/**
 * Delete board with permission check
 */
export async function deleteBoard(
	boardId: string,
	userId: number | null
): Promise<void> {
	// Check if user can edit this board
	const canEdit = await boardModel.canEditBoard(boardId, userId);
	if (!canEdit) {
		throw new Error('You do not have permission to delete this board');
	}

	const deleted = await boardModel.deleteBoard(boardId);
	if (!deleted) {
		throw new Error('Failed to delete board');
	}
}

/**
 * Toggle board public/private status
 */
export async function toggleBoardVisibility(
	boardId: string,
	userId: number | null
): Promise<BoardWithTasks> {
	// Get current board
	const board = await boardModel.findBoardById(boardId);
	if (!board) {
		throw new Error('Board not found');
	}

	// Check permission
	const canEdit = await boardModel.canEditBoard(boardId, userId);
	if (!canEdit) {
		throw new Error('You do not have permission to edit this board');
	}

	// Anonymous boards cannot change visibility
	if (board.user_id === null) {
		throw new Error('Anonymous boards are always accessible');
	}

	// Toggle is_public
	return updateBoard(boardId, userId, {
		is_public: !board.is_public,
	});
}