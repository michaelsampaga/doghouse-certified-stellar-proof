const evidenceContainer = document.querySelector("#deployment-evidence");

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

function renderDeploymentEvidence(deployment) {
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

async function loadDeploymentEvidence() {
  try {
    const response = await fetch("deployments/testnet.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const deployment = await response.json();
    evidenceContainer.innerHTML = renderDeploymentEvidence(deployment);
  } catch {
    evidenceContainer.innerHTML = `<div class="deployment-pending error"><span class="status-dot" aria-hidden="true"></span><div><strong>Evidence unavailable</strong><p>Deployment data could not be loaded. Reproduce locally from the public repository.</p></div></div>`;
  }
}

await loadDeploymentEvidence();
