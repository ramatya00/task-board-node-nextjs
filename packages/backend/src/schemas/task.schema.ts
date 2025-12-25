import { z } from 'zod';

// Task status enum
export const taskStatusEnum = z.enum(['todo', 'in_progress', 'completed', 'wont_do']);
export const taskIconEnum = z.enum(['🧑🏻‍💻', '💬', '☕️', '🏆', '📚', '⏰']);

// Create task schema
export const createTaskSchema = z.object({
	board_id: z.string().uuid('Invalid board ID format'),
	name: z
		.string()
		.min(1, 'Task name is required')
		.max(255, 'Task name is too long')
		.default('New Task'),
	description: z
		.string()
		.max(1000, 'Description is too long')
		.optional()
		.nullable(),
	icon: taskIconEnum.optional(),
	status: taskStatusEnum
		.optional()
		.default('todo'),
	position: z
		.number()
		.int()
		.min(0)
		.optional()
		.default(0),
});

// Update task schema (all fields optional except status validation)
export const updateTaskSchema = z.object({
	name: z
		.string()
		.min(1, 'Task name cannot be empty')
		.max(255, 'Task name is too long')
		.optional(),
	description: z
		.string()
		.max(1000, 'Description is too long')
		.optional()
		.nullable(),
	icon: taskIconEnum,
	status: taskStatusEnum.optional(),
	position: z
		.number()
		.int()
		.min(0)
		.optional(),
});

// Task ID param validation
export const taskIdSchema = z.object({
	id: z.string().regex(/^\d+$/, 'Invalid task ID').transform(Number),
});

// Types
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskIdParam = z.infer<typeof taskIdSchema>;
export type TaskStatus = z.infer<typeof taskStatusEnum>;