import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REQUIRED_COPY = [
  "Public proof. Private evidence.",
  "Doghouse Certified is the platform:",
  "Stellar is the trust rail:",
  "Stellar InstaAward · Technical baseline",
  "Synthetic Testnet proof — not a certification",
  "The Doghouse Certified platform, assessment evidence, and certification logic remain private.",
];

const PRIVATE_SYSTEM_TERMS = ["firebase", "cloud run", "customer", "venue scoring", "evidence schema"];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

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

function evidenceRow(label, value, href) {
  const renderedValue = escapeHtml(value);
  const content = href
    ? `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${renderedValue}<span aria-hidden="true">↗</span></a>`
    : `<code>${renderedValue}</code>`;
  return `<div class="evidence-row"><dt>${escapeHtml(label)}</dt><dd>${content}</dd></div>`;
}

export function renderDeploymentEvidence(deployment) {
  if (!deployment.contract_id) {
    const checksum = deployment.wasm_sha256
      ? evidenceRow("Local WASM SHA-256", deployment.wasm_sha256)
      : "";
    return `<div class="deployment-pending"><span class="status-dot" aria-hidden="true"></span><div><strong>Local baseline verified. Testnet deployment intentionally pending.</strong><p>No Testnet transaction has been submitted. Deployment is part of the proposed 30-day scope and will begin only after award approval.</p></div></div>${checksum}`;
  }

  const contractUrl = `https://stellar.expert/explorer/testnet/contract/${encodeURIComponent(deployment.contract_id)}`;
  const deploymentUrl = `https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(deployment.deployment_transaction)}`;
  const issueUrl = `https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(deployment.issue_transaction)}`;

  return `<p class="network-notice">Testnet-only · synthetic record · not production certification</p><dl class="evidence-list">${evidenceRow("Contract ID", deployment.contract_id, contractUrl)}${evidenceRow("Deployment transaction", deployment.deployment_transaction, deploymentUrl)}${evidenceRow("Synthetic issue transaction", deployment.issue_transaction, issueUrl)}${evidenceRow("WASM SHA-256", deployment.wasm_sha256)}${evidenceRow("Deployed at", deployment.deployed_at)}</dl>`;
}

export async function checkSite({ rootDir }) {
  const source = await readFile(path.join(rootDir, "site", "index.html"), "utf8");
  const deployment = JSON.parse(
    await readFile(path.join(rootDir, "deployments", "testnet.json"), "utf8"),
  );
  const findings = validateSiteSource(source);

  if (deployment.network !== "Stellar Testnet") findings.push("deployment network must be Stellar Testnet");
  if (!deployment.contract_id && (deployment.deployment_transaction || deployment.issue_transaction)) {
    findings.push("transaction evidence cannot exist without a contract ID");
  }
  if (findings.length) throw new Error(findings.join("\n"));
}

const isCli = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isCli) {
  const rootDir = path.resolve(import.meta.dirname, "..");
  await checkSite({ rootDir });
  console.log("Static evidence page passed boundary and deployment-data checks.");
}
