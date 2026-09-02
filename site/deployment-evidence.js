const PRE_AWARD_STATUS = "local-baseline-awaiting-deployment-approval";
const ONCHAIN_FIELDS = [
  "contract_id",
  "deployment_transaction",
  "issue_transaction",
  "deployed_at",
];
const CONTRACT_ID_PATTERN = /^C[A-Z2-7]{55}$/;
const TRANSACTION_HASH_PATTERN = /^[0-9a-f]{64}$/;
const SHA256_PATTERN = /^[0-9a-f]{64}$/;
const RFC3339_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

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

function isRfc3339Timestamp(value) {
  return (
    typeof value === "string" &&
    RFC3339_PATTERN.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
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
    CONTRACT_ID_PATTERN.test(deployment.contract_id) &&
    TRANSACTION_HASH_PATTERN.test(deployment.deployment_transaction) &&
    TRANSACTION_HASH_PATTERN.test(deployment.issue_transaction) &&
    isRfc3339Timestamp(deployment.deployed_at) &&
    SHA256_PATTERN.test(deployment.wasm_sha256)
  );
}

export function validateDeploymentEvidence(deployment) {
  const findings = [];

  if (deployment.network !== "Stellar Testnet") {
    findings.push("deployment network must be Stellar Testnet");
  }

  if (deployment.status === PRE_AWARD_STATUS) {
    for (const field of ONCHAIN_FIELDS) {
      if (deployment[field] !== null) {
        findings.push(`pre-award deployment lock requires ${field} to remain null`);
      }
    }
    if (!SHA256_PATTERN.test(deployment.wasm_sha256)) {
      findings.push("pending evidence requires a lowercase 64-character WASM SHA-256");
    }
    return findings;
  }

  if (deployment.status === "deployed") {
    if (!CONTRACT_ID_PATTERN.test(deployment.contract_id)) {
      findings.push("deployed evidence requires a valid contract_id");
    }
    for (const field of ["deployment_transaction", "issue_transaction"]) {
      if (!TRANSACTION_HASH_PATTERN.test(deployment[field])) {
        findings.push(`deployed evidence requires a lowercase 64-character ${field}`);
      }
    }
    if (!SHA256_PATTERN.test(deployment.wasm_sha256)) {
      findings.push("deployed evidence requires a lowercase 64-character WASM SHA-256");
    }
    if (!isRfc3339Timestamp(deployment.deployed_at)) {
      findings.push("deployed evidence requires an RFC 3339 deployed_at timestamp");
    }
    return findings;
  }

  findings.push(`deployment status must be ${PRE_AWARD_STATUS} or deployed`);

  return findings;
}

export function renderDeploymentEvidence(deployment) {
  if (isPendingEvidence(deployment)) {
    return `<div class="deployment-pending"><span class="status-dot" aria-hidden="true"></span><div><strong>Local baseline verified. Testnet deployment pending.</strong><p>No Testnet transaction is represented in this evidence record yet.</p></div></div>${evidenceRow("Local WASM SHA-256", deployment.wasm_sha256)}`;
  }

  if (!isCompleteDeploymentEvidence(deployment)) {
    return `<div class="deployment-pending error"><span class="status-dot" aria-hidden="true"></span><div><strong>Evidence incomplete</strong><p>The deployment record is missing required Testnet evidence. No explorer link is shown.</p></div></div>`;
  }

  const contractUrl = `https://stellar.expert/explorer/testnet/contract/${encodeURIComponent(deployment.contract_id)}`;
  const deploymentUrl = `https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(deployment.deployment_transaction)}`;
  const issueUrl = `https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(deployment.issue_transaction)}`;

  return `<p class="network-notice">Testnet-only · synthetic record · not production certification</p><dl class="evidence-list">${evidenceRow("Contract ID", deployment.contract_id, contractUrl)}${evidenceRow("Deployment transaction", deployment.deployment_transaction, deploymentUrl)}${evidenceRow("Synthetic issue transaction", deployment.issue_transaction, issueUrl)}${evidenceRow("WASM SHA-256", deployment.wasm_sha256)}${evidenceRow("Deployed at", deployment.deployed_at)}</dl>`;
}
