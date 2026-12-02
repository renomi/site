import { spawn } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---(?=\r?\n|$)/;
const OXFMT_BIN = path.resolve("node_modules/.bin/oxfmt");

const collectAstroFiles = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectAstroFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith(".astro")) {
      files.push(fullPath);
    }
  }

  return files.toSorted();
};

const formatWithOxfmt = (source: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const child = spawn(OXFMT_BIN, ["--stdin-filepath", "frontmatter.ts"], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];

    child.stdout.on("data", (chunk: Buffer) => stdoutChunks.push(chunk));
    child.stderr.on("data", (chunk: Buffer) => stderrChunks.push(chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        const stderr = Buffer.concat(stderrChunks).toString("utf8").trim();
        reject(new Error(stderr || `oxfmt exited with code ${code}`));
        return;
      }
      resolve(Buffer.concat(stdoutChunks).toString("utf8"));
    });

    child.stdin.end(source);
  });
};

const main = async () => {
  const checkOnly = process.argv.includes("--check");
  const files = await collectAstroFiles("src");
  const changed: string[] = [];

  for (const filePath of files) {
    const raw = await readFile(filePath, "utf8");
    const match = FRONTMATTER_RE.exec(raw);
    if (!match) continue;

    const frontmatter = match[1];
    if (!frontmatter || !frontmatter.trim()) continue;

    const formatted = await formatWithOxfmt(frontmatter);
    const rest = raw.slice(match[0].length);
    const updated = `---\n${formatted.trimEnd()}\n---${rest}`;

    if (updated !== raw) {
      changed.push(filePath);
      if (!checkOnly) {
        await writeFile(filePath, updated, "utf8");
      }
    }
  }

  if (checkOnly) {
    if (changed.length > 0) {
      console.error(`Unformatted Astro frontmatter:\n${changed.map((f) => `  - ${f}`).join("\n")}`);
      process.exitCode = 1;
      return;
    }
    process.stdout.write(`All ${files.length} Astro frontmatter blocks are formatted.\n`);
    return;
  }

  process.stdout.write(
    changed.length > 0
      ? `Formatted Astro frontmatter in ${changed.length} file(s).\n`
      : `All ${files.length} Astro frontmatter blocks already formatted.\n`,
  );
};

await main();
