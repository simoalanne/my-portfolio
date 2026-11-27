declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string;
    OWNER_TOKEN?: string;
    AI_BASE_URL?: string;
    AI_MODEL?: string;
    AI_API_KEY?: string;
  }
}

declare module "*.css";

declare module "*.woff2" {
  const path: string;
  export default path;
}
