import { pool } from './index';
import bcrypt from 'bcryptjs';

async function seed() {
	const client = await pool.connect();

	try {
		await client.query('BEGIN');

		console.log('🌱 Seeding database...');

		// Create a test user
		const hashedPassword = await bcrypt.hash('password123', 10);
		const userResult = await client.query(
			`INSERT INTO users (email, password_hash, username)
       		VALUES ($1, $2, $3)
      		 ON CONFLICT (email) DO NOTHING
       		RETURNING id`,
			['test@example.com', hashedPassword, 'Test User']
		);

		if (userResult.rows.length > 0) {
			const userId = userResult.rows[0].id;
			console.log('✅ Created test user:', userId);

			// Create a board for the test user
			const boardResult = await client.query(
				`INSERT INTO boards (name, description, user_id, is_public)
         		VALUES ($1, $2, $3, $4)
         		RETURNING id`,
				['My Task Board', 'Tasks to keep organised', userId, true]
			);

			const boardId = boardResult.rows[0].id;
			console.log('✅ Created test board:', boardId);

			// Create default tasks
			const defaultTasks = [
				{
					name: 'Task in Progress',
					description: null,
					icon: '⏰',
					status: 'in_progress',
					position: 0
				},
				{
					name: 'Task Completed',
					description: null,
					icon: '🏆',
					status: 'completed',
					position: 1
				},
				{
					name: "Task Won't Do",
					description: null,
					icon: '☕️',
					status: 'wont_do',
					position: 2
				},
				{
					name: 'Task To Do',
					description: 'Work on a Challenge on devChallenges.io, learn TypeScript.',
					icon: '📚',
					status: 'todo',
					position: 3
				}
			];

			for (const task of defaultTasks) {
				await client.query(
					`INSERT INTO tasks (board_id, name, description, icon, status, position)
           			VALUES ($1, $2, $3, $4, $5, $6)`,
					[boardId, task.name, task.description, task.icon, task.status, task.position]
				);
			}

			console.log('✅ Created default tasks');
		} else {
			console.log('ℹ️  Test user already exists');
		}

		// Create an anonymous board
		const anonBoardResult = await client.query(
			`INSERT INTO boards (name, description, user_id, is_public)
        	VALUES ($1, $2, $3, $4)
        	RETURNING id`,
			['My Task Board', 'Tasks to keep organised', null, true]
		);

		const anonBoardId = anonBoardResult.rows[0].id;
		console.log('✅ Created anonymous board:', anonBoardId);

		await client.query('COMMIT');
		console.log('✅ Database seeded successfully!');

		console.log('\n📝 Test credentials:');
		console.log('Email: test@example.com');
		console.log('Password: password123');
		console.log(`Anonymous Board ID: ${anonBoardId}`);

	} catch (error) {
		await client.query('ROLLBACK');
		console.error('❌ Error seeding database:', error);
		throw error;
	} finally {
		client.release();
		await pool.end();
	}
}

seed().catch(console.error);