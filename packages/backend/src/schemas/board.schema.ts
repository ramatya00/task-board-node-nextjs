import { z } from 'zod';

// Create board schema
export const createBoardSchema = z.object({
	name: z
		.string()
		.min(1, 'Board name is required')
		.max(255, 'Board name is too long')
		.default('My Task Board'),
	description: z
		.string()
		.max(1000, 'Description is too long')
		.optional()
		.nullable()
		.default('Tasks to keep organised'),
	is_public: z
		.boolean()
		.optional()
		.default(false),
});

// Update board schema (all fields optional)
export const updateBoardSchema = z.object({
	name: z
		.string()
		.min(1, 'Board name cannot be empty')
		.max(255, 'Board name is too long')
		.optional(),
	description: z
		.string()
		.max(1000, 'Description is too long')
		.optional()
		.nullable(),
	is_public: z
		.boolean()
		.optional(),
});

// Board ID param validation
export const boardIdSchema = z.object({
	id: z.string().uuid('Invalid board ID format'),
});

// Types
export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;
export type BoardIdParam = z.infer<typeof boardIdSchema>;