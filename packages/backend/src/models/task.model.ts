import { pool } from '../db';
import { Task, TaskStatus, TaskIcon } from '../types';

// Create a new task
export async function createTask(
	boardId: string,
	name: string,
	description: string | null,
	icon: TaskIcon,
	status: TaskStatus = 'todo',
	position?: number
): Promise<Task> {
	// If position not provided, get the next position
	if (position === undefined) {
		const maxPosResult = await pool.query<{ max_pos: number | null }>(
			`SELECT MAX(position) as max_pos FROM tasks WHERE board_id = $1`,
			[boardId]
		);
		position = (maxPosResult.rows[0].max_pos ?? -1) + 1;
	}

	const result = await pool.query<Task>(
		`INSERT INTO tasks (board_id, name, description, icon, status, position)
     	 VALUES ($1, $2, $3, $4, $5, $6)
     	 RETURNING *`,
		[boardId, name, description, icon, status, position]
	);

	return result.rows[0];
}

// Find task by ID
export async function findTaskById(taskId: number): Promise<Task | null> {
	const result = await pool.query<Task>(
		`SELECT * FROM tasks WHERE id = $1`,
		[taskId]
	);

	return result.rows[0] || null;
}

// Find all tasks for a board
export async function findTasksByBoardId(boardId: string): Promise<Task[]> {
	const result = await pool.query<Task>(
		`SELECT * FROM tasks 
     	 WHERE board_id = $1 
     	 ORDER BY position ASC, created_at ASC`,
		[boardId]
	);

	return result.rows;
}

// Update task
export async function updateTask(
	taskId: number,
	updates: {
		name?: string;
		description?: string | null;
		icon?: TaskIcon;
		status?: TaskStatus;
		position?: number;
	}
): Promise<Task | null> {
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

	if (updates.icon !== undefined) {
		fields.push(`icon = $${paramIndex++}`);
		values.push(updates.icon);
	}

	if (updates.status !== undefined) {
		fields.push(`status = $${paramIndex++}`);
		values.push(updates.status);
	}

	if (updates.position !== undefined) {
		fields.push(`position = $${paramIndex++}`);
		values.push(updates.position);
	}

	if (fields.length === 0) {
		return findTaskById(taskId);
	}

	values.push(taskId);

	const result = await pool.query<Task>(
		`UPDATE tasks
     	 SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
     	 WHERE id = $${paramIndex}
     	 RETURNING *`,
		values
	);

	return result.rows[0] || null;
}

// Delete task
export async function deleteTask(taskId: number): Promise<boolean> {
	const result = await pool.query(
		`DELETE FROM tasks WHERE id = $1`,
		[taskId]
	);

	return (result.rowCount ?? 0) > 0;
}

// Get board ID for a task (to check permissions)
export async function getTaskBoardId(taskId: number): Promise<string | null> {
	const result = await pool.query<{ board_id: string }>(
		`SELECT board_id FROM tasks WHERE id = $1`,
		[taskId]
	);

	return result.rows[0]?.board_id || null;
}

// Create default tasks for a new board
export async function createDefaultTasks(boardId: string): Promise<Task[]> {
	const defaultTasks = [
		{
			name: 'Task in Progress',
			description: null,
			icon: '⏰' as TaskIcon,
			status: 'in_progress' as TaskStatus,
			position: 0,
		},
		{
			name: 'Task Completed',
			description: null,
			icon: '🏆' as TaskIcon,
			status: 'completed' as TaskStatus,
			position: 1,
		},
		{
			name: "Task Won't Do",
			description: null,
			icon: '☕️' as TaskIcon,
			status: 'wont_do' as TaskStatus,
			position: 2,
		},
		{
			name: 'Task To Do',
			description: 'Work on a Challenge on devChallenges.io, learn TypeScript.',
			icon: '📚' as TaskIcon,
			status: 'todo' as TaskStatus,
			position: 3,
		},
	];

	const tasks: Task[] = [];

	for (const task of defaultTasks) {
		const createdTask = await createTask(
			boardId,
			task.name,
			task.description,
			task.icon,
			task.status,
			task.position
		);
		tasks.push(createdTask);
	}

	return tasks;
}