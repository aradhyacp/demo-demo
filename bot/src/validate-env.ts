export function validateEnv(): void {
  const warnings: string[] = [];

  if (!process.env.TEAMS_APP_ID) {
    warnings.push("TEAMS_APP_ID is not set — Teams adapter will not register");
  }
  if (!process.env.TEAMS_APP_PASSWORD) {
    warnings.push("TEAMS_APP_PASSWORD is not set — Teams adapter will not register");
  }
  if (!process.env.TEAMS_APP_TENANT_ID) {
    warnings.push("TEAMS_APP_TENANT_ID is not set — SingleTenant token mint may fail");
  }
  if (!process.env.GEMINI_API_KEY) {
    warnings.push("GEMINI_API_KEY is not set — AI question commands will fail");
  }

  for (const warning of warnings) {
    console.warn(`[env] ${warning}`);
  }
}
