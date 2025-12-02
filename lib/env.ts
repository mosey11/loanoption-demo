/**
 * PSI Engine - Environment Configuration
 *
 * Centralizes environment variable access and validation
 */

interface EnvConfig {
  // Database
  databaseUrl: string | undefined
  useLiveDatabase: boolean

  // Application
  nodeEnv: string
  isProduction: boolean
  isDevelopment: boolean

  // ETL
  etlBatchSize: number

  // Logging
  logLevel: string
}

function getEnvConfig(): EnvConfig {
  return {
    // Database
    databaseUrl: process.env.DATABASE_URL,
    useLiveDatabase: process.env.USE_LIVE_DATABASE === "true",

    // Application
    nodeEnv: process.env.NODE_ENV || "development",
    isProduction: process.env.NODE_ENV === "production",
    isDevelopment: process.env.NODE_ENV !== "production",

    // ETL
    etlBatchSize: Number.parseInt(process.env.ETL_BATCH_SIZE || "100", 10),

    // Logging
    logLevel: process.env.LOG_LEVEL || "info",
  }
}

export const env = getEnvConfig()

/**
 * Validate required environment variables
 * Call this at application startup
 */
export function validateEnv(): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (env.useLiveDatabase && !env.databaseUrl) {
    errors.push("DATABASE_URL is required when USE_LIVE_DATABASE is true")
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}
