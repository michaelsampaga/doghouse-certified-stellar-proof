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
    return `<div class="deployment-pending"><span class="status-dot" aria-hidden="true"></span><div><strong>Deployment awaiting approval</strong><p>Local contract baseline is ready. No Testnet transaction has been submitted.</p></div></div>${checksum}`;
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

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    }
  },
  { threshold: 0.15 },
);

for (const element of document.querySelectorAll(".reveal")) revealObserver.observe(element);
await loadDeploymentEvidence();
