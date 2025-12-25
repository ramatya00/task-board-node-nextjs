import dotenv from "dotenv";

dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
	"DATABASE_URL",
	"JWT_SECRET",
	"COOKIE_SECRET"
];

for (const envVar of requiredEnvVars) {
	if (!process.env[envVar]) {
		throw new Error(`Missing environment variable: ${envVar}`);
	}
}

export const config = {
	// Server
	port: parseInt(process.env.PORT || "3000", 10),
	nodeEnv: process.env.NODE_ENV || "development",

	// Database
	databaseUrl: process.env.DATABASE_URL!,

	// JWT
	jwtSecret: process.env.JWT_SECRET!,
	jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",

	// Cookie
	cookieSecret: process.env.COOKIE_SECRET!,

	// CORS
	frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

	// Feature flags
	isDevelopment: process.env.NODE_ENV === 'development',
	isProduction: process.env.NODE_ENV === 'production',
} as const;