import { promises as fs } from "fs";
import os from "os";
import path from "path";

const resolvedPaths = new Map<string, string>();

async function ensureJsonFile(filePath: string, defaultContent: string): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, defaultContent, "utf-8");
  }
}

/**
 * Resolves a writable JSON fallback file under `.data/` in dev, falling back to
 * `os.tmpdir()` on read-only serverless filesystems when Supabase is unconfigured.
 */
export async function getWritableJsonStorePath(
  primaryFileName: string,
  tmpFileName: string,
  defaultContent = "[]"
): Promise<string> {
  const cached = resolvedPaths.get(primaryFileName);
  if (cached) return cached;

  const primaryPath = path.join(process.cwd(), ".data", primaryFileName);
  const tmpPath = path.join(os.tmpdir(), tmpFileName);

  try {
    await ensureJsonFile(primaryPath, defaultContent);
    resolvedPaths.set(primaryFileName, primaryPath);
    return primaryPath;
  } catch {
    await ensureJsonFile(tmpPath, defaultContent);
    resolvedPaths.set(primaryFileName, tmpPath);
    return tmpPath;
  }
}
