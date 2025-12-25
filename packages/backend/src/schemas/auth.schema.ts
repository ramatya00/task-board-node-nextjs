import { z } from "zod";

// Register schema
export const registerSchema = z.object({
	email: z
		.string()
		.email('Invalid email format')
		.min(1, 'Email is required'),
	password: z
		.string()
		.min(6, 'Password must be at least 6 characters')
		.max(100, 'Password is too long'),
	username: z
		.string()
		.min(2, 'Username must be at least 2 characters')
		.max(20, 'Username is too long')
		.optional()
		.nullable()
})

// Login schema
export const loginSchema = z.object({
	email: z
		.string()
		.email('Invalid email format')
		.min(1, 'Email is required'),
	password: z
		.string()
		.min(1, 'Password is required')
})

// Types inferred from schemas
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;