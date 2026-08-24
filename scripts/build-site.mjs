import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export async function buildSite({ rootDir, outDir }) {
  const sourceDir = path.join(rootDir, "site");
  const deploymentSource = path.join(rootDir, "deployments", "testnet.json");
  const deploymentDir = path.join(outDir, "deployments");

  await rm(outDir, { recursive: true, force: true });
  await mkdir(deploymentDir, { recursive: true });
  await cp(sourceDir, outDir, { recursive: true });
  await cp(deploymentSource, path.join(deploymentDir, "testnet.json"));
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isCli) {
  const rootDir = path.resolve(import.meta.dirname, "..");
  await buildSite({ rootDir, outDir: path.join(rootDir, "dist") });
  console.log("Built static evidence page in dist/");
}
