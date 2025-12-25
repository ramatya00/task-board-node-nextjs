import { pool } from '../db';
import { User, UserWithPassword } from '../types';

// Create new user
export async function createUser(
	email: string,
	passwordHash: string,
	username?: string | null
): Promise<User> {
	const result = await pool.query<User>(
		`INSERT INTO users (email, password_hash, username)
      	 VALUES ($1, $2, $3)
      	 RETURNING id, email, username, created_at, updated_at`,
		[email, passwordHash, username || null]
	);

	return result.rows[0];
}

// Find user by email
export async function findUserByEmail(
	email: string
): Promise<UserWithPassword | null> {
	const result = await pool.query<UserWithPassword>(
		`SELECT id, email, username, password_hash, created_at, updated_at
		 FROM users
		 WHERE email = $1`,
		[email]
	);

	return result.rows[0] || null;
}

// Find user by ID
export async function findUserById(
	userId: number
): Promise<User | null> {
	const result = await pool.query<User>(
		`SELECT id, email, username, created_at, updated_at
		 FROM users
		 WHERE id = $1`,
		[userId]
	);

	return result.rows[0] || null;
}

// Check email if already exists
export async function emailExists(
	email: string
): Promise<boolean> {
	const result = await pool.query<{ exists: boolean }>(
		`SELECT EXISTS(SELECT 1 FROM users WHERE email = $1) as exists`,
		[email]
	)

	return result.rows[0].exists;
}

// Update user information
export async function updateUser(
	userId: number,
	updates: { username?: string; email?: string }
): Promise<User | null> {
	const fields: string[] = [];
	const values: any[] = [];
	let paramIndex = 1;

	if (updates.username !== undefined) {
		fields.push(`username = $${paramIndex++}`);
		values.push(updates.username);
	}

	if (updates.email !== undefined) {
		fields.push(`email = $${paramIndex++}`);
		values.push(updates.email);
	}

	if (fields.length === 0) {
		return findUserById(userId);
	}

	values.push(userId);

	const result = await pool.query<User>(
		`UPDATE users
       	 SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
       	 WHERE id = $${paramIndex}
       	 RETURNING id, email, username, created_at, updated_at`,
		values
	);

	return result.rows[0] || null;
}

// Delete user
export async function deleteUser(userId: number): Promise<boolean> {
	const result = await pool.query(
		`DELETE FROM users WHERE id = $1`,
		[userId]
	);

	return (result.rowCount ?? 0) > 0;
}