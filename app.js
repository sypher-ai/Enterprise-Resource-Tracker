const STORAGE_KEY = "sypher_resource_ledger_v1";

const defaultData = [
  { id: 1, hub: "Central Hub A", item: "Primary Curriculum Kits", total: 1200, allocated: 1050 },
  { id: 2, hub: "District Hub B", item: "Student Desk Units", total: 450, allocated: 430 },
  { id: 3, hub: "Northern Depot C", item: "Intermediate Lab Sets", total: 800, allocated: 420 },
  { id: 4, hub: "Eastern Hub D", item: "Administrative Workstations", total: 150, allocated: 145 }
];

let ledger = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultData;

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ledger));
  renderTable();
  updateKPIs();
}

function updateKPIs() {
  let totalAllocated = 0;
  let totalRemaining = 0;
  let deficitCount = 0;

  ledger.forEach(entry => {
    const rem = Math.max(0, entry.total - entry.allocated);
    totalAllocated += entry.allocated;
    totalRemaining += rem;
    if (rem <= entry.total * 0.15) deficitCount++;
  });

  document.getElementById("kpi-items").textContent = ledger.length;
  document.getElementById("kpi-allocated").textContent = totalAllocated.toLocaleString();
  document.getElementById("kpi-stock").textContent = totalRemaining.toLocaleString();
  document.getElementById("kpi-alerts").textContent = deficitCount;
}

function renderTable() {
  const tbody = document.getElementById("ledger-body");
  tbody.innerHTML = "";

  ledger.forEach(entry => {
    const remaining = Math.max(0, entry.total - entry.allocated);
    const isLow = remaining <= entry.total * 0.15;
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td><strong>${escapeHTML(entry.hub)}</strong></td>
      <td>${escapeHTML(entry.item)}</td>
      <td>${entry.total.toLocaleString()}</td>
      <td>${entry.allocated.toLocaleString()}</td>
      <td><strong>${remaining.toLocaleString()}</strong></td>
      <td><span class="badge ${isLow ? "low" : "ok"}">${isLow ? "LOW STOCK" : "OPTIMAL"}</span></td>
      <td><button class="del-btn" onclick="deleteEntry(${entry.id})">Remove</button></td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("resource-form").addEventListener("submit", e => {
  e.preventDefault();
  const hub = document.getElementById("hub").value.trim();
  const item = document.getElementById("item").value.trim();
  const total = parseInt(document.getElementById("total").value, 10);
  const allocated = parseInt(document.getElementById("allocated").value, 10);

  if (!hub || !item || isNaN(total) || isNaN(allocated)) return;

  ledger.unshift({ id: Date.now(), hub, item, total, allocated });
  e.target.reset();
  saveAndRender();
});

function deleteEntry(id) {
  ledger = ledger.filter(item => item.id !== id);
  saveAndRender();
}

function exportCSV() {
  const headers = ["Distribution Hub,Resource Item,Total Stock,Allocated,Remaining,Status"];
  const rows = ledger.map(r => {
    const rem = Math.max(0, r.total - r.allocated);
    const status = rem <= r.total * 0.15 ? "LOW STOCK" : "OPTIMAL";
    return `"${r.hub}","${r.item}",${r.total},${r.allocated},${rem},${status}`;
  });
  const blob = new Blob([headers.concat(rows).join("\n")], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "resource_supply_report.csv";
  link.click();
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

saveAndRender();