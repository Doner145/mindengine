// Cargador de herramientas (plugins).
//
// Cada archivo .js dentro de ./tools exporta por defecto un objeto:
//
//   export default {
//     name: "nombre_unico",
//     description: "Qué hace y cuándo usarla",
//     input: z.object({ ... }),          // esquema zod de los parámetros
//     async run(input, ctx) { return "resultado en texto o un objeto"; },
//   };
//
// Un archivo también puede exportar un array de herramientas.
// Para añadir una capacidad nueva a Jarvis basta con crear un archivo en ./tools
// y reiniciar el servidor. No hay que tocar nada más.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { z } from "zod";

const here = path.dirname(fileURLToPath(import.meta.url));
const TOOLS_DIR = path.resolve(here, "..", "tools");

export async function loadTools() {
  const tools = new Map();
  const files = fs
    .readdirSync(TOOLS_DIR)
    .filter((f) => f.endsWith(".js") && !f.startsWith("_"))
    .sort();

  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(TOOLS_DIR, file)).href);
    const list = Array.isArray(mod.default) ? mod.default : [mod.default];
    for (const tool of list) {
      if (!tool?.name || !tool?.input || typeof tool.run !== "function") {
        console.warn(`[tools] ${file}: herramienta inválida, se ignora`);
        continue;
      }
      if (tools.has(tool.name)) {
        console.warn(`[tools] ${file}: nombre duplicado "${tool.name}", se ignora`);
        continue;
      }
      tools.set(tool.name, tool);
    }
  }
  return tools;
}

// Convierte las herramientas al formato que espera la API de Claude.
// El orden es determinista (alfabético) para que la caché de prompts funcione.
export function toApiTools(tools) {
  return [...tools.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((t) => {
      const { $schema, ...schema } = z.toJSONSchema(t.input);
      return {
        name: t.name,
        description: t.description,
        input_schema: schema,
        // Las peticiones van en streaming: los parámetros llegan según se generan.
        // Por eso validamos cada entrada con zod antes de ejecutar la herramienta.
        eager_input_streaming: true,
      };
    });
}
