// js/admin.js - Order Management & Customer Service Dashboard
document.addEventListener("DOMContentLoaded", async () => {
  const ordersTable = document.getElementById("admin-orders-body");
  const messagesBox = document.getElementById("admin-messages-list");
  if (!ordersTable) return;

  try {
    const res = await fetch(`${LUMI_CONFIG.apiEndpoint}?action=getAll`);
    const json = await res.json();
    const { orders = [], messages = [] } = json.data || {};

    ordersTable.innerHTML = orders.length ? orders.map(o => `
      <tr>
        <td><strong>${o.orderId}</strong><br><small>${new Date(o.createdAt).toLocaleDateString()}</small></td>
        <td>${o.customerName}<br><small>${o.phone}</small></td>
        <td>${o.items}</td>
        <td><strong>₱${o.totalAmount}</strong><br><small style="color:#007dfe;">Ref: ${o.gcashRefNumber}</small></td>
        <td>
          <select class="form-control" onchange="updateStatus('${o.orderId}', this.value)">
            <option ${o.status === 'Paid - Verifying Ref' ? 'selected' : ''}>Paid - Verifying Ref</option>
            <option ${o.status === 'Confirmed & Packing' ? 'selected' : ''}>Confirmed & Packing</option>
            <option ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
            <option ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
          </select>
        </td>
      </tr>
    `).join("") : `<tr><td colspan="5" style="text-align:center;">No orders yet.</td></tr>`;

    if (messagesBox) {
      messagesBox.innerHTML = messages.length ? messages.map(m => `
        <div class="cute-card" style="margin-bottom:1rem;">
          <strong>${m.subject}</strong> — from ${m.name} (${m.email})
          <p style="margin-top:0.4rem;">${m.message}</p>
        </div>
      `).join("") : "<p>No customer messages yet.</p>";
    }
  } catch (e) {
    ordersTable.innerHTML = `<tr><td colspan="5">Connect Vercel & Google Apps Script to view live Drive JSON records.</td></tr>`;
  }
});

async function updateStatus(orderId, status) {
  await LumiAPI.postAction({ action: "updateOrderStatus", orderId, status });
  alert(`Order ${orderId} updated to: ${status}`);
}
