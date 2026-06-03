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
  if (!process.env.AZURE_FOUNDRY_API_KEY_FR) {
    warnings.push("AZURE_FOUNDRY_API_KEY_FR is not set — AI question commands will fail");
  }
  if (!process.env.AZURE_FOUNDRY_RESOURCE_NAME_FR) {
    warnings.push("AZURE_FOUNDRY_RESOURCE_NAME_FR is not set — AI question commands will fail");
  }
  if (!process.env.AZURE_OPENAI_GPT_4_1) {
    warnings.push("AZURE_OPENAI_GPT_4_1 is not set — AI question commands will fail");
  }

  for (const warning of warnings) {
    console.warn(`[env] ${warning}`);
  }
}
