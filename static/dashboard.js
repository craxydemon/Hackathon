(() => {
  const el = (id) => document.getElementById(id);
  const expandedEventIds = new Set();

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Request failed");
    return data;
  }

  function decisionBadgeClass(decision) {
    if (decision === "PASS") return "badge-pass";
    if (decision === "VERIFY") return "badge-warn";
    return "badge-fail";
  }

  function formatTime(ts) {
    return new Date(ts * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  function renderChainStatus(chain) {
    const banner = el("chainBanner");
    const badge = el("chainBadge");
    const text = el("chainText");
    if (chain.valid) {
      banner.className = "alert alert-pass";
      badge.className = "badge badge-pass";
      badge.textContent = "CHAIN VALID";
      text.textContent = `${chain.length} event(s) verified via SHA-256 prev_hash linkage.`;
    } else {
      banner.className = "alert alert-fail";
      badge.className = "badge badge-fail";
      badge.textContent = "CHAIN TAMPERED";
      text.textContent = `Hash mismatch detected at index ${chain.broken_at_index}!`;
    }
  }

  function renderShipmentsStrip(shipments) {
    const strip = el("shipmentsStrip");
    if (!strip || !shipments) return;
    strip.innerHTML = shipments
      .map((s) => {
        const badgeCls =
          s.status === "DELIVERED"
            ? "badge-pass"
            : s.status === "UNDELIVERED" || s.status === "CARRIED_OVER"
            ? "badge-warn"
            : "badge-neutral";
        return `
          <div style="border:1px solid var(--border); border-radius:10px; padding:10px; background:#f8fafc;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="mono" style="font-weight:800; font-size:12px;">${escapeHtml(s.id)}</span>
              <span class="badge ${badgeCls}" style="font-size:10px; padding:2px 7px;">${escapeHtml(s.status)}</span>
            </div>
            <div style="font-weight:700; font-size:13px;">${escapeHtml(s.consignee_name)}</div>
            <div class="small" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(s.address)}</div>
          </div>
        `;
      })
      .join("");
  }

  function renderFlaggedQueue(flagged) {
    el("flagCountBadge").textContent = `${flagged.length} Flag${flagged.length === 1 ? "" : "s"}`;
    const box = el("flaggedQueue");
    if (flagged.length === 0) {
      box.innerHTML = `<div class="small">No supervisor escalations yet.</div>`;
      return;
    }
    box.innerHTML = "";
    flagged.forEach((evt) => {
      const div = document.createElement("div");
      div.className = "alert alert-fail";
      div.style.marginBottom = "8px";
      const scoreTag =
        evt.truth_score !== null && evt.truth_score !== undefined
          ? `<span class="badge badge-neutral">Score ${evt.truth_score}/100</span>`
          : "";
      div.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <strong>${escapeHtml(evt.event_id)}</strong> &bull;
            <span class="mono">${escapeHtml(evt.shipment_id)}</span> &bull;
            <span>${escapeHtml(evt.flag_category || evt.event_type)}</span>
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            ${scoreTag}
            <span class="badge ${decisionBadgeClass(evt.decision)}">${escapeHtml(evt.decision)}</span>
          </div>
        </div>
        <div style="font-size:13px; margin-top:4px;">${escapeHtml(evt.reason)}</div>
      `;
      box.appendChild(div);
    });
  }

  function renderEventDetails(evt) {
    const checksEntries = Object.values(evt.checks || {});
    let checksHtml = "";
    if (checksEntries.length > 0) {
      checksHtml = `
        <div style="margin-bottom:10px;">
          <div class="card-title" style="margin-bottom:6px;">TruthGate Factors</div>
          ${checksEntries
            .map(
              (c) => `
            <div class="check-item status-${escapeHtml(c.status)}" style="background:#fff; margin-bottom:6px;">
              <div>
                <div style="font-weight:700; font-size:13px;">${escapeHtml(c.name)} ${
                c.score !== undefined ? `(${c.score}/${c.max_score})` : ""
              }</div>
                <div style="font-size:12px; color:#334155;">${escapeHtml(c.reason)}</div>
              </div>
              <span class="badge ${decisionBadgeClass(c.status)}">${escapeHtml(c.status)}</span>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    const ev = evt.evidence || {};
    const parts = [];
    if (ev.rider_lat !== undefined && ev.rider_lng !== undefined) {
      parts.push(
        `<div><strong>Rider GPS:</strong> <span class="mono">${ev.rider_lat.toFixed(5)}, ${ev.rider_lng.toFixed(5)}</span> (acc: ${ev.accuracy_m ?? "N/A"}m)</div>`
      );
    }
    if (ev.qr_verification) {
      parts.push(
        `<div><strong>On-Spot QR:</strong> ${escapeHtml(ev.qr_verification)} ${ev.nonce_prefix ? `(nonce ${escapeHtml(ev.nonce_prefix)})` : ""}</div>`
      );
    }
    if (ev.ai_call) {
      parts.push(
        `<div><strong>Automated AI Call (2x15s):</strong> ${escapeHtml(ev.ai_call.status)} ${ev.ai_call.customer_response ? `— ${escapeHtml(ev.ai_call.customer_response)}` : ""}</div>`
      );
    }
    if (ev.waiting_payout) {
      parts.push(
        `<div><strong>Waiting Timer (₹5/min):</strong> ${ev.waiting_payout.elapsed_s}s &bull; ₹${ev.waiting_payout.amount_rs} (${ev.waiting_payout.credited ? "Credited to Rider" : "Not Credited"})</div>`
      );
    }
    if (ev.rider_credit_awarded) {
      parts.push(`<div><strong>Rider Credit:</strong> ${escapeHtml(ev.rider_credit_awarded)}</div>`);
    }

    let photosHtml = "";
    if (ev.photos && ev.photos.length > 0) {
      photosHtml = `
        <div style="margin-top:8px;">
          <strong>Surrounding Photos (${ev.photos.length}):</strong>
          <div class="photo-grid">
            ${ev.photos
              .map(
                (p) => `
              <div class="photo-card">
                <img src="${p.data_url}" alt="${escapeHtml(p.slot)}" />
                <div style="font-size:12px; font-weight:700;">${escapeHtml(p.slot)}</div>
                <div class="mono" style="font-size:10px; color:#475569;">
                  ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}<br/>
                  ${formatTime(p.timestamp)}<br/>
                  sha256:${escapeHtml(p.sha256.slice(0, 12))}...
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    }

    const evidenceHtml =
      parts.length > 0 || photosHtml
        ? `
        <div style="margin-bottom:10px; font-size:13px;">
          <div class="card-title" style="margin-bottom:6px;">Evidence Attached</div>
          <div style="background:#fff; border:1px solid var(--border); border-radius:10px; padding:10px; display:grid; gap:4px;">
            ${parts.join("")}
            ${photosHtml}
          </div>
        </div>
      `
        : "";

    const hashHtml = `
      <div class="mono" style="font-size:11px; color:#475569; background:#fff; border:1px solid var(--border); border-radius:8px; padding:8px; word-break:break-all;">
        <div><strong>prev_hash:</strong> ${escapeHtml(evt.prev_hash)}</div>
        <div><strong>event_hash:</strong> ${escapeHtml(evt.event_hash)}</div>
      </div>
    `;

    return `
      <div style="font-size:13px; margin-bottom:10px;">
        <strong>Decision Reason:</strong> ${escapeHtml(evt.reason)}
      </div>
      ${checksHtml}
      ${evidenceHtml}
      ${hashHtml}
    `;
  }

  function renderEventsFeed(events) {
    const feed = el("eventsFeed");
    if (events.length === 0) {
      feed.innerHTML = `<div class="small">Waiting for rider activity...</div>`;
      return;
    }

    feed.innerHTML = "";
    events.forEach((evt) => {
      const isExpanded = expandedEventIds.has(evt.event_id);
      const row = document.createElement("div");
      row.className = "event-row";

      const scoreBadge =
        evt.truth_score !== null && evt.truth_score !== undefined
          ? `<span class="badge badge-neutral">Score ${evt.truth_score}/100</span>`
          : "";

      const summary = document.createElement("div");
      summary.className = "event-summary";
      summary.innerHTML = `
        <div style="min-width:0;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="mono" style="font-weight:800; font-size:13px;">#${evt.seq} ${escapeHtml(evt.event_id)}</span>
            <span class="mono badge badge-neutral">${escapeHtml(evt.shipment_id)}</span>
            <strong style="font-size:14px;">${escapeHtml(evt.event_type)}</strong>
            ${scoreBadge}
            ${evt.flagged ? `<span class="badge badge-fail">HUMAN REVIEW</span>` : ""}
          </div>
          <div class="small" style="margin-top:3px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:740px;">
            ${escapeHtml(evt.reason)}
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:10px; flex-shrink:0;">
          <span class="small">${formatTime(evt.timestamp)}</span>
          <span class="badge ${decisionBadgeClass(evt.decision)}">${escapeHtml(evt.decision)}</span>
          <span class="small">${isExpanded ? "▲" : "▼"}</span>
        </div>
      `;

      summary.addEventListener("click", () => {
        if (expandedEventIds.has(evt.event_id)) expandedEventIds.delete(evt.event_id);
        else expandedEventIds.add(evt.event_id);
        renderEventsFeed(events);
      });

      row.appendChild(summary);
      if (isExpanded) {
        const details = document.createElement("div");
        details.className = "event-details";
        details.innerHTML = renderEventDetails(evt);
        row.appendChild(details);
      }
      feed.appendChild(row);
    });
  }

  async function pollDashboard() {
    try {
      const data = await api("/api/dashboard");
      el("statTotal").textContent = data.summary.total_updates;
      el("statVerified").textContent = data.summary.verified;
      el("statBlocked").textContent = data.summary.blocked;
      el("statCredits").textContent = data.summary.rider_credits;
      el("statWaitWallet").textContent = `₹${Number(data.summary.waiting_wallet_rs || 0).toFixed(2)}`;
      el("lastPollText").textContent = `Updated ${new Date().toLocaleTimeString()}`;

      renderShipmentsStrip(data.shipments);
      renderChainStatus(data.chain_status);
      renderFlaggedQueue(data.flagged_exceptions);
      renderEventsFeed(data.events);
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.addEventListener("DOMContentLoaded", () => {
    el("dashResetBtn").addEventListener("click", async () => {
      await api("/api/demo/reset", { method: "POST" });
      expandedEventIds.clear();
      await pollDashboard();
    });

    pollDashboard();
    setInterval(pollDashboard, 2000);
  });
})();
