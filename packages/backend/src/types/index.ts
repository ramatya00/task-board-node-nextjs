// User types
export interface User {
	id: number;
	email: string;
	username: string | null;
	created_at: Date;
	updated_at: Date;
}

export interface UserWithPassword extends User {
	password_hash: string;
}

// Board types
export interface Board {
	id: string; // UUID
	name: string;
	description: string | null;
	user_id: number | null;
	is_public: boolean;
	created_at: Date;
	updated_at: Date;
}

export interface BoardWithTasks extends Board {
	tasks: Task[];
}

// Task types
export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'wont_do';
export type TaskIcon = '🧑🏻‍💻' | '💬' | '☕️' | '🏆' | '📚' | '⏰';

export interface Task {
	id: number;
	board_id: string;
	name: string;
	description: string | null;
	icon: TaskIcon;
	status: TaskStatus;
	position: number;
	created_at: Date;
	updated_at: Date;
}

// Auth types
export interface JWTPayload {
	userId: number;
	email: string;
}

export interface AuthResponse {
	user: Omit<User, 'password_hash'>;
	token: string;
}

// Request types (extends Express Request)
export interface AuthRequest {
	user?: JWTPayload;
	userId?: number;
}

// API Response types
export interface ApiResponse<T = any> {
	success: boolean;
	data?: T;
	message?: string;
	error?: string;
}

// Database result types
export interface QueryResult<T> {
	rows: T[];
	rowCount: number;
}