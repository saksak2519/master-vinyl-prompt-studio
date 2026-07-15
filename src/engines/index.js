import { VinylEngine } from "./vinyl";

const engines = {
  vinyl: VinylEngine,
};

export function getEngine(id) {
  const engine = engines[id];

  if (!engine) {
    throw new Error(`Unknown engine: ${id}`);
  }

  return engine;
}

export { VinylEngine } from "./vinyl";
