import { pool } from "../db";
import { Board, BoardWithTasks } from "../types";

// Create new board
export async function createBoard(
	name: string,
	description: string | null,
	userId: number | null,
	isPublic: boolean
): Promise<Board> {
	const result = await pool.query<Board>(
		`INSERT INTO boards (name, description, user_id, is_public)
		VALUES ($1, $2, $3, $4)
		RETURNING *`,
		[name, description, userId, isPublic]
	);
	return result.rows[0];
}

// Find board by ID (without tasks)
export async function findBoardById(boardId: string): Promise<Board | null> {
	const result = await pool.query<Board>(
		`SELECT * FROM boards WHERE id = $1`,
		[boardId]
	);

	return result.rows[0] || null;
}

// Find board by ID (with tasks)
export async function findBoardWithTasks(boardId: string): Promise<BoardWithTasks | null> {
	const boardResult = await pool.query<Board>(
		`SELECT * FROM boards WHERE id = $1`,
		[boardId]
	);

	if (boardResult.rows.length === 0) {
		return null;
	}

	const tasksResult = await pool.query(
		`SELECT * FROM tasks 
      	 WHERE board_id = $1 
      	 ORDER BY position ASC, created_at ASC`,
		[boardId]
	);

	return {
		...boardResult.rows[0],
		tasks: tasksResult.rows,
	};
}

// Find board by user ID, Users can only have ONE board
export async function findBoardByUserId(userId: number): Promise<Board | null> {
	const result = await pool.query<Board>(
		`SELECT * FROM boards WHERE user_id = $1 LIMIT 1`,
		[userId]
	);

	return result.rows[0] || null;
}

// Update board
export async function updateBoard(
	boardId: string,
	updates: {
		name?: string;
		description?: string | null;
		is_public?: boolean;
	}
): Promise<Board | null> {
	const fields: string[] = [];
	const values: any[] = [];
	let paramIndex = 1;

	if (updates.name !== undefined) {
		fields.push(`name = $${paramIndex++}`);
		values.push(updates.name);
	}

	if (updates.description !== undefined) {
		fields.push(`description = $${paramIndex++}`);
		values.push(updates.description);
	}

	if (updates.is_public !== undefined) {
		fields.push(`is_public = $${paramIndex++}`);
		values.push(updates.is_public);
	}

	if (fields.length === 0) {
		return findBoardById(boardId);
	}

	values.push(boardId);

	const result = await pool.query<Board>(
		`UPDATE boards
      	 SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      	 WHERE id = $${paramIndex}
      	 RETURNING *`,
		values
	);

	return result.rows[0] || null;
}

// Transfer anonymous board to user
// Used when anonymous user registers
export async function transferBoardToUser(
	boardId: string,
	userId: number
): Promise<Board | null> {
	const result = await pool.query<Board>(
		`UPDATE boards
       	 SET user_id = $1, updated_at = CURRENT_TIMESTAMP
       	 WHERE id = $2 AND user_id IS NULL
       	 RETURNING *`,
		[userId, boardId]
	);

	return result.rows[0] || null;
}

// Delete board
export async function deleteBoard(boardId: string): Promise<boolean> {
	const result = await pool.query(
		`DELETE FROM boards WHERE id = $1`,
		[boardId]
	);

	return (result.rowCount ?? 0) > 0;
}

// Check if user owns the board
export async function userOwnsBoard(userId: number, boardId: string): Promise<boolean> {
	const result = await pool.query<{ exists: boolean }>(
		`SELECT EXISTS(
       	 SELECT 1 FROM boards 
       	 WHERE id = $1 AND user_id = $2
       	) as exists`,
		[boardId, userId]
	);

	return result.rows[0].exists;
}

/**
 * Check if user can VIEW the board
 * Returns true if:
 * - Board is public (is_public = true)
 * - User owns it (user_id matches)
 * - Board is anonymous (user_id = null)
 */
export async function canAccessBoard(
	boardId: string,
	userId: number | null
): Promise<boolean> {
	const result = await pool.query<{ can_access: boolean }>(
		`SELECT (is_public = true OR user_id = $2 OR user_id IS NULL) as can_access
     	 FROM boards
     	 WHERE id = $1`,
		[boardId, userId]
	);

	return result.rows[0]?.can_access ?? false;
}

/**
 * Check if user can EDIT the board
 * Returns true if:
 * - User owns it (user_id matches)
 * - Board is anonymous (user_id = null - anyone can edit)
 */
export async function canEditBoard(
	boardId: string,
	userId: number | null
): Promise<boolean> {
	const board = await findBoardById(boardId);

	if (!board) return false;

	// Anonymous boards can be edited by anyone
	if (board.user_id === null) return true;

	// Owned boards can only be edited by owner
	return board.user_id === userId;
}