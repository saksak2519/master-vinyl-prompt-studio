import { APP_CONFIG } from "../config/appConfig";
import { OpenAIProvider } from "./openai";

const providers = {
  openai: OpenAIProvider,
};

export function getProvider(id) {
  const provider = providers[id];

  if (!provider) {
    throw new Error(`Unknown provider: ${id}`);
  }

  return provider;
}

export function getDefaultProvider() {
  const provider = providers[APP_CONFIG.defaultProvider];

  if (!provider) {
    throw new Error(`Unknown provider: ${APP_CONFIG.defaultProvider}`);
  }

  return provider;
}

export { OpenAIProvider } from "./openai";
