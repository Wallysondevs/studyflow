import { mkdirSync, writeFileSync } from "node:fs";
import { libraries } from "../lib/openui";

mkdirSync("lib/specs", { recursive: true });

for (const [name, library] of Object.entries(libraries)) {
  writeFileSync(`lib/specs/${name}.json`, `${JSON.stringify(library.toSpec(), null, 2)}\n`);
  console.log(`wrote lib/specs/${name}.json`);
}
