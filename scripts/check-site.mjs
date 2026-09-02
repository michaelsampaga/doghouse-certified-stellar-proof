import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  renderDeploymentEvidence,
  validateDeploymentEvidence,
} from "../site/deployment-evidence.js";

export { renderDeploymentEvidence, validateDeploymentEvidence };

const REQUIRED_COPY = [
  "Turn “dog-friendly” from a claim into a credential people can trust.",
  "Doghouse Certified is a standards-led certification platform",
  "Versioned controls across six pillars",
  "The platform is in private beta and currently demonstrates its workflow with synthetic records.",
  "Stellar is the proposed public trust rail.",
  "Public proof. Private evidence.",
  "Private beta · Synthetic demonstration records · First external café pilot in preparation",
  "30-day target on Stellar Testnet",
  "The core Soroban issue/read path is already demonstrated.",
  "Existing Testnet proof",
  "The Doghouse Certified platform, assessment evidence, and certification logic remain private.",
  "https://docs.google.com/document/d/1hCirkxDRU1Yw3OCpABh-6hY3yRVrTMP2VgZXMNNl_EA/edit?usp=sharing",
  "https://github.com/michaelsampaga/doghouse-certified-stellar-proof",
];

const PRIVATE_SYSTEM_TERMS = ["firebase", "cloud run", "customer", "venue scoring", "evidence schema"];
const UNSUPPORTED_PRODUCT_CLAIMS = ["30 controls"];
const REQUIRED_SECTION_ORDER = ['id="solution"', 'id="workflow"', 'id="stellar"', 'id="evidence"'];

export function validateSiteSource(html) {
  const findings = [];
  const normalized = html.toLowerCase();

  for (const copy of REQUIRED_COPY) {
    if (!html.includes(copy)) findings.push(`missing required copy: ${copy}`);
  }

  for (const term of PRIVATE_SYSTEM_TERMS) {
    if (normalized.includes(term)) findings.push(`contains private-system term: ${term}`);
  }

  for (const claim of UNSUPPORTED_PRODUCT_CLAIMS) {
    if (normalized.includes(claim)) findings.push(`contains unsupported product claim: ${claim}`);
  }

  const sectionPositions = REQUIRED_SECTION_ORDER.map((section) => html.indexOf(section));
  const hasEverySection = sectionPositions.every((position) => position >= 0);
  const isProductFirst = sectionPositions.every(
    (position, index) => index === 0 || position > sectionPositions[index - 1],
  );
  if (!hasEverySection || !isProductFirst) {
    findings.push("invalid reviewer section order: solution -> workflow -> stellar -> evidence");
  }

  return findings;
}

export async function checkSite({ rootDir }) {
  const source = await readFile(path.join(rootDir, "site", "index.html"), "utf8");
  const deployment = JSON.parse(
    await readFile(path.join(rootDir, "deployments", "testnet.json"), "utf8"),
  );
  const findings = [...validateSiteSource(source), ...validateDeploymentEvidence(deployment)];
  if (findings.length) throw new Error(findings.join("\n"));
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isCli) {
  const rootDir = path.resolve(import.meta.dirname, "..");
  await checkSite({ rootDir });
  console.log("Static evidence page passed boundary and deployment-data checks.");
}
