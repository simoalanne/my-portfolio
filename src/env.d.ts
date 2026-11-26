declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    OWNER_TOKEN?: string;
    ANTHROPIC_API_KEY?: string;
  }
}
