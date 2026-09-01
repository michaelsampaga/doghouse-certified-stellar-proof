import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  renderDeploymentEvidence,
  validatePreAwardDeployment,
} from "../site/deployment-evidence.js";

export { renderDeploymentEvidence, validatePreAwardDeployment };

const REQUIRED_COPY = [
  "Public proof. Private evidence.",
  "Doghouse Certified is the platform:",
  "Stellar is the trust rail:",
  "Stellar InstaAward · Technical baseline",
  "Synthetic Testnet proof — not a certification",
  "The Doghouse Certified platform, assessment evidence, and certification logic remain private.",
];

const PRIVATE_SYSTEM_TERMS = ["firebase", "cloud run", "customer", "venue scoring", "evidence schema"];

export function validateSiteSource(html) {
  const findings = [];
  const normalized = html.toLowerCase();

  for (const copy of REQUIRED_COPY) {
    if (!html.includes(copy)) findings.push(`missing required copy: ${copy}`);
  }

  for (const term of PRIVATE_SYSTEM_TERMS) {
    if (normalized.includes(term)) findings.push(`contains private-system term: ${term}`);
  }

  return findings;
}

export async function checkSite({ rootDir }) {
  const source = await readFile(path.join(rootDir, "site", "index.html"), "utf8");
  const deployment = JSON.parse(
    await readFile(path.join(rootDir, "deployments", "testnet.json"), "utf8"),
  );
  const findings = [...validateSiteSource(source), ...validatePreAwardDeployment(deployment)];
  if (findings.length) throw new Error(findings.join("\n"));
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isCli) {
  const rootDir = path.resolve(import.meta.dirname, "..");
  await checkSite({ rootDir });
  console.log("Static evidence page passed boundary and deployment-data checks.");
}
