import { renderDeploymentEvidence } from "./deployment-evidence.js";

const evidenceContainer = document.querySelector("#deployment-evidence");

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
