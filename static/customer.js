(() => {
  const el = (id) => document.getElementById(id);

  let pinnedShipmentId = null;
  let lastRenderedToken = null;

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Request failed");
    return data;
  }

  function statusBadgeClass(status) {
    if (status === "DELIVERED") return "badge-pass";
    if (status === "UNDELIVERED" || status === "CARRIED_OVER") return "badge-warn";
    return "badge-neutral";
  }

  function renderQr(activeQr) {
    if (!activeQr) {
      el("qrWaitingBox").classList.remove("hidden");
      el("qrActiveBox").classList.add("hidden");
      el("qrStateBadge").textContent = "Blank";
      el("qrStateBadge").className = "badge badge-neutral";
      lastRenderedToken = null;
      return;
    }

    el("qrWaitingBox").classList.add("hidden");
    el("qrActiveBox").classList.remove("hidden");
    el("qrStateBadge").textContent = "Live QR";
    el("qrStateBadge").className = "badge badge-pass";

    const rem = Math.max(0, activeQr.seconds_remaining);
    const pct = Math.min(100, Math.round((rem / activeQr.ttl_seconds) * 100));
    el("qrCountdownText").textContent = String(rem);
    el("qrCountdownFill").style.width = `${pct}%`;
    el("qrNonceText").textContent = `nonce:${activeQr.nonce_short}`;

    if (activeQr.token !== lastRenderedToken) {
      lastRenderedToken = activeQr.token;
      const svgImg = el("qrSvgImg");
      const jsFallback = el("qrJsFallback");
      if (activeQr.qr_svg_uri) {
        svgImg.src = activeQr.qr_svg_uri;
        svgImg.style.display = "block";
        jsFallback.style.display = "none";
      } else if (typeof QRCode !== "undefined") {
        svgImg.style.display = "none";
        jsFallback.style.display = "block";
        jsFallback.innerHTML = "";
        new QRCode(jsFallback, { text: activeQr.token, width: 210, height: 210 });
      }
    }
  }

  function renderAiCall(aiCall) {
    if (!aiCall) {
      el("aiCallBadge").textContent = "Idle";
      el("aiCallIdleBox").classList.remove("hidden");
      el("aiCallRingingBox").classList.add("hidden");
      el("aiCallDoneBox").classList.add("hidden");
      return;
    }

    el("aiCallIdleBox").classList.add("hidden");
    if (aiCall.status === "RINGING") {
      el("aiCallBadge").textContent = "Ringing (2x15s)";
      el("aiCallRingingBox").classList.remove("hidden");
      el("aiCallDoneBox").classList.add("hidden");
      el("aiCallPromptText").textContent = `"${aiCall.prompt}"`;
    } else if (aiCall.status === "BRIDGED_TO_RIDER") {
      el("aiCallBadge").textContent = "Bridged to Rider";
      el("aiCallRingingBox").classList.add("hidden");
      el("aiCallDoneBox").classList.remove("hidden");
      el("aiCallDoneText").innerHTML =
        `<strong>Live Call Connected to Delivery Partner!</strong><br/><span style="color:#cbd5e1;">Clarify gate/pin location and meet the rider for QR handover.</span>`;
    } else {
      el("aiCallBadge").textContent = "Confirmed Away";
      el("aiCallRingingBox").classList.add("hidden");
      el("aiCallDoneBox").classList.remove("hidden");
      el("aiCallDoneText").innerHTML =
        `<strong>Recorded:</strong> ${escapeHtml(aiCall.customer_response || "Unavailable")}.<br/><span style="color:#cbd5e1;">Rider receives Verified Undelivered credit + wait compensation.</span>`;
    }
  }

  async function pollCustomerState() {
    try {
      const qs = pinnedShipmentId ? `?shipment_id=${encodeURIComponent(pinnedShipmentId)}` : "";
      const data = await api(`/api/customer/state${qs}`);

      const select = el("customerShipmentSelect");
      const desiredLength = data.all_shipments.length + 1;
      if (select.options.length !== desiredLength) {
        select.innerHTML = "";
        const autoOpt = document.createElement("option");
        autoOpt.value = "__AUTO__";
        autoOpt.textContent = "Auto-follow active rider delivery";
        select.appendChild(autoOpt);
        data.all_shipments.forEach((s) => {
          const opt = document.createElement("option");
          opt.value = s.id;
          opt.textContent = `${s.id} — ${s.consignee_name} [${s.status}]`;
          select.appendChild(opt);
        });
      } else {
        data.all_shipments.forEach((s, idx) => {
          select.options[idx + 1].textContent = `${s.id} — ${s.consignee_name} [${s.status}]`;
        });
      }
      select.value = pinnedShipmentId || "__AUTO__";

      el("custName").textContent = `${data.shipment.consignee_name} (${data.shipment.id})`;
      el("custName").dataset.shipmentId = data.shipment.id;
      el("custAddress").textContent = data.shipment.address;

      const badge = el("custStatusBadge");
      badge.textContent = data.shipment.status;
      badge.className = `badge ${statusBadgeClass(data.shipment.status)}`;

      renderQr(data.active_qr);
      renderAiCall(data.ai_call);
    } catch (_) {}
  }

  async function respondAiCall(outcome) {
    const shipmentId = el("custName").dataset.shipmentId;
    if (!shipmentId) return;
    try {
      await api("/api/customer/ai-call/respond", {
        method: "POST",
        body: JSON.stringify({ shipment_id: shipmentId, outcome }),
      });
      await pollCustomerState();
    } catch (err) {
      alert(err.message);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.addEventListener("DOMContentLoaded", () => {
    el("customerShipmentSelect").addEventListener("change", (ev) => {
      pinnedShipmentId = ev.target.value === "__AUTO__" ? null : ev.target.value;
      lastRenderedToken = null;
      pollCustomerState();
    });
    el("aiAnswerYesBtn").addEventListener("click", () => respondAiCall("yes_at_location"));
    el("aiAnswerNoBtn").addEventListener("click", () => respondAiCall("no_unavailable"));
    el("aiNoAnswerBtn").addEventListener("click", () => respondAiCall("no_answer"));

    pollCustomerState();
    setInterval(pollCustomerState, 1000);
  });
})();
