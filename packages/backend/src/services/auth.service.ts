import bcrypt from 'bcryptjs';
import { generateToken } from '../utils/jwt.js';
import { AuthResponse } from '../types/index.js';
import * as userModel from '../models/user.model.js';
import * as boardModel from '../models/board.model.js';
import * as taskModel from '../models/task.model.js';

/**
 * Register a new user
 * Creates user + board + default tasks
 */
export async function register(
	email: string,
	password: string,
	username?: string | null,
	anonymousBoardId?: string | null
): Promise<AuthResponse & { boardId: string }> {
	// Check if email already exists
	const existingUser = await userModel.emailExists(email);
	if (existingUser) {
		throw new Error('Email already registered');
	}

	// Hash password
	const passwordHash = await bcrypt.hash(password, 10);

	// Create user
	const user = await userModel.createUser(email, passwordHash, username);

	// Handle board creation
	let boardId: string;

	if (anonymousBoardId) {
		// Try to transfer anonymous board to user
		const transferredBoard = await boardModel.transferBoardToUser(
			anonymousBoardId,
			user.id
		);

		if (transferredBoard) {
			boardId = transferredBoard.id;
		} else {
			// Anonymous board not found or already claimed, create new board
			const newBoard = await boardModel.createBoard(
				'My Task Board',
				'Tasks to keep organised',
				user.id,
				false
			);
			boardId = newBoard.id;
			await taskModel.createDefaultTasks(boardId);
		}
	} else {
		// No anonymous board, create new board
		const newBoard = await boardModel.createBoard(
			'My Task Board',
			'Tasks to keep organised',
			user.id,
			false
		);
		boardId = newBoard.id;
		await taskModel.createDefaultTasks(boardId);
	}

	// Generate JWT token
	const token = generateToken({
		userId: user.id,
		email: user.email,
	});

	return {
		user: {
			id: user.id,
			email: user.email,
			username: user.username,
			created_at: user.created_at,
			updated_at: user.updated_at,
		},
		token,
		boardId,
	};
}

/**
 * Login user
 */
export async function login(
	email: string,
	password: string
): Promise<AuthResponse & { boardId: string | null }> {
	// Find user by email
	const user = await userModel.findUserByEmail(email);
	if (!user) {
		throw new Error('Invalid email or password');
	}

	// Verify password
	const isPasswordValid = await bcrypt.compare(password, user.password_hash);
	if (!isPasswordValid) {
		throw new Error('Invalid email or password');
	}

	// Find user's board
	const board = await boardModel.findBoardByUserId(user.id);

	// Generate JWT token
	const token = generateToken({
		userId: user.id,
		email: user.email,
	});

	return {
		user: {
			id: user.id,
			email: user.email,
			username: user.username,
			created_at: user.created_at,
			updated_at: user.updated_at,
		},
		token,
		boardId: board?.id || null,
	};
}

/**
 * Get current user info
 */
export async function getCurrentUser(userId: number) {
	const user = await userModel.findUserById(userId);
	if (!user) {
		throw new Error('User not found');
	}

	const board = await boardModel.findBoardByUserId(userId);

	return {
		user,
		boardId: board?.id || null,
	};
}

/**
 * Delete user account
 * Cascades to delete boards and tasks
 */
export async function deleteAccount(userId: number): Promise<void> {
	const deleted = await userModel.deleteUser(userId);
	if (!deleted) {
		throw new Error('Failed to delete account');
	}
}