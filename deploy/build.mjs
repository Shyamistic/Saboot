import { readFile, writeFile } from "node:fs/promises";
import { zipSync } from "fflate";
import { assets } from "../service.mjs";
import { readLibrary } from "../grounding.mjs";

// Never include local settings, Git metadata, user research or node_modules.
// Lambda Node.js 22 supplies the v3 AWS SDK. Extract the PDF during packaging.
const files={
  "index.mjs":await readFile("deploy/index.mjs"),
  "pages.json":Buffer.from(JSON.stringify(await readLibrary()))
};
for (const path of [...assets,"service.mjs","grounding.mjs","study.mjs"]) files[path]=await readFile(path);
const zip=zipSync(files,{level:6});
await writeFile("deploy/saboot.zip",zip);
console.log("Lambda package",zip.length,"bytes",Object.keys(files));
