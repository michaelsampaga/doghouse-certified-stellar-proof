const PRE_AWARD_STATUS = "local-baseline-awaiting-deployment-approval";
const ONCHAIN_FIELDS = [
  "contract_id",
  "deployment_transaction",
  "issue_transaction",
  "deployed_at",
];
const SHA256_PATTERN = /^[0-9a-f]{64}$/;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function evidenceRow(label, value, href) {
  const renderedValue = escapeHtml(value);
  const content = href
    ? `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${renderedValue}<span aria-hidden="true">↗</span></a>`
    : `<code>${renderedValue}</code>`;
  return `<div class="evidence-row"><dt>${escapeHtml(label)}</dt><dd>${content}</dd></div>`;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}

function isPendingEvidence(deployment) {
  return (
    deployment.network === "Stellar Testnet" &&
    deployment.status === PRE_AWARD_STATUS &&
    ONCHAIN_FIELDS.every((field) => deployment[field] === null) &&
    SHA256_PATTERN.test(deployment.wasm_sha256)
  );
}

function isCompleteDeploymentEvidence(deployment) {
  return (
    deployment.network === "Stellar Testnet" &&
    deployment.status === "deployed" &&
    ONCHAIN_FIELDS.every((field) => isNonEmptyString(deployment[field])) &&
    SHA256_PATTERN.test(deployment.wasm_sha256)
  );
}

export function validatePreAwardDeployment(deployment) {
  const findings = [];

  if (deployment.network !== "Stellar Testnet") {
    findings.push("deployment network must be Stellar Testnet");
  }
  if (deployment.status !== PRE_AWARD_STATUS) {
    findings.push(`pre-award deployment lock requires status ${PRE_AWARD_STATUS}`);
  }
  for (const field of ONCHAIN_FIELDS) {
    if (deployment[field] !== null) {
      findings.push(`pre-award deployment lock requires ${field} to remain null`);
    }
  }
  if (!SHA256_PATTERN.test(deployment.wasm_sha256)) {
    findings.push("pre-award deployment lock requires a lowercase 64-character WASM SHA-256");
  }

  return findings;
}

export function renderDeploymentEvidence(deployment) {
  if (isPendingEvidence(deployment)) {
    return `<div class="deployment-pending"><span class="status-dot" aria-hidden="true"></span><div><strong>Local baseline verified. Testnet deployment intentionally pending.</strong><p>No Testnet transaction has been submitted. Deployment is part of the proposed 30-day scope and will begin only after award approval.</p></div></div>${evidenceRow("Local WASM SHA-256", deployment.wasm_sha256)}`;
  }

  if (!isCompleteDeploymentEvidence(deployment)) {
    return `<div class="deployment-pending error"><span class="status-dot" aria-hidden="true"></span><div><strong>Evidence incomplete</strong><p>The deployment record is missing required Testnet evidence. No explorer link is shown.</p></div></div>`;
  }

  const contractUrl = `https://stellar.expert/explorer/testnet/contract/${encodeURIComponent(deployment.contract_id)}`;
  const deploymentUrl = `https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(deployment.deployment_transaction)}`;
  const issueUrl = `https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(deployment.issue_transaction)}`;

  return `<p class="network-notice">Testnet-only · synthetic record · not production certification</p><dl class="evidence-list">${evidenceRow("Contract ID", deployment.contract_id, contractUrl)}${evidenceRow("Deployment transaction", deployment.deployment_transaction, deploymentUrl)}${evidenceRow("Synthetic issue transaction", deployment.issue_transaction, issueUrl)}${evidenceRow("WASM SHA-256", deployment.wasm_sha256)}${evidenceRow("Deployed at", deployment.deployed_at)}</dl>`;
}
