(() => {
  const PHOTO_SLOTS = [
    "Flat / Door",
    "The Parcel",
    "Nearest Road",
    "Building / Complex",
  ];

  const state = {
    shipments: [],
    selectedShipmentId: null,
    arrivalResult: null,
    photos: {},
    waitPollId: null,
    html5Qr: null,
    scannerRunning: false,
  };

  const el = (id) => document.getElementById(id);

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        typeof data.detail === "string"
          ? data.detail
          : data.detail?.message || JSON.stringify(data.detail || "Request failed");
      const err = new Error(msg);
      err.payload = data;
      throw err;
    }
    return data;
  }

  function getSelectedShipment() {
    return state.shipments.find((s) => s.id === state.selectedShipmentId) || null;
  }

  function setDebugCoordsToSelected(offsetMetersLat = 0.00009, acc = 12) {
    const s = getSelectedShipment();
    if (!s) return;
    el("dbgLat").value = (s.lat + offsetMetersLat).toFixed(6);
    el("dbgLng").value = s.lng.toFixed(6);
    el("dbgAcc").value = acc;
    el("dbgUseFakeGps").checked = true;
    updateGpsModePill();
  }

  function updateGpsModePill() {
    const useFake = el("dbgUseFakeGps").checked;
    const pill = el("gpsModePill");
    if (useFake) {
      pill.textContent = "Fake GPS (Debug)";
      pill.className = "badge badge-sim";
    } else {
      pill.textContent = "Browser GPS";
      pill.className = "badge badge-neutral";
    }
  }

  async function resolveCurrentLocation() {
    if (el("dbgUseFakeGps").checked) {
      const lat = parseFloat(el("dbgLat").value);
      const lng = parseFloat(el("dbgLng").value);
      const accuracy = parseFloat(el("dbgAcc").value);
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        throw new Error("Enter valid Lat and Lng in the Debug Panel.");
      }
      return { lat, lng, accuracy: Number.isNaN(accuracy) ? 15 : accuracy, source: "debug" };
    }
    if (!navigator.geolocation) {
      throw new Error("Browser GPS unavailable. Click 'Simulate GPS at Consignee' below.");
    }
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            source: "browser",
          }),
        (err) =>
          reject(new Error(`GPS error (${err.message}). Click 'Simulate GPS at Consignee' below.`)),
        { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 }
      );
    });
  }

  function statusBadgeClass(status) {
    if (status === "PASS" || status === "DELIVERED") return "badge-pass";
    if (status === "VERIFY" || status === "UNDELIVERED" || status === "CARRIED_OVER") return "badge-warn";
    if (status === "FAIL" || status === "FAIL+FLAG") return "badge-fail";
    return "badge-neutral";
  }

  function renderRiderStrip(data) {
    const rating = data.rider_rating ?? 4.8;
    const badge = el("riderRatingBadge");
    badge.textContent =
      rating >= 4.0 ? `${rating.toFixed(1)} ★ Cushion Active` : `${rating.toFixed(1)} ★ (<4★ Strict)`;
    badge.className = `badge ${rating >= 4.0 ? "badge-pass" : "badge-warn"}`;
    el("riderCreditsVal").textContent = String(data.rider_credits ?? 0);
    el("waitingWalletVal").textContent = `₹${Number(data.waiting_wallet_rs ?? 0).toFixed(2)}`;
    el("dbgRating").value = rating >= 4.0 ? "4.8" : "3.5";
  }

  function renderShipmentList() {
    const select = el("shipmentSelect");
    const prevVal = state.selectedShipmentId;
    select.innerHTML = "";
    state.shipments.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = `${s.id} — ${s.consignee_name} [${s.status}]`;
      select.appendChild(opt);
    });
    if (prevVal && state.shipments.some((s) => s.id === prevVal)) {
      select.value = prevVal;
    } else if (state.shipments.length > 0) {
      state.selectedShipmentId = state.shipments[0].id;
      select.value = state.selectedShipmentId;
    }
    renderSelectedShipment();
  }

  function renderSelectedShipment() {
    const s = getSelectedShipment();
    if (!s) return;
    el("shipmentIdLabel").textContent = s.id;
    el("consigneeName").textContent = s.consignee_name;
    el("consigneeAddress").textContent = s.address;
    el("shipmentCod").textContent = s.cod_amount;
    el("consigneeCoords").textContent = `${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}`;

    const badge = el("shipmentStatusBadge");
    badge.textContent = s.status;
    badge.className = `badge ${statusBadgeClass(s.status)}`;

    const isFinal = s.status !== "OUT_FOR_DELIVERY";
    el("arrivedBtn").disabled = isFinal;
    el("alreadyCompletedNotice").classList.toggle("hidden", !isFinal);

    if (!el("dbgLat").value) {
      el("dbgLat").value = (s.lat + 0.00009).toFixed(6);
      el("dbgLng").value = s.lng.toFixed(6);
    }
  }

  function resetFlowPanels() {
    stopScanner();
    clearInterval(state.waitPollId);
    state.arrivalResult = null;
    state.photos = {};

    el("step2Section").classList.add("hidden");
    el("step3Section").classList.add("hidden");
    el("pathASection").classList.add("hidden");
    el("pathBSection").classList.add("hidden");
    el("blockedStopBox").classList.add("hidden");
    el("pathAResult").classList.add("hidden");
    el("pathBResult").classList.add("hidden");
    el("nextDeliveryFromABtn").classList.add("hidden");
    el("nextDeliveryFromBBtn").classList.add("hidden");
    el("gpsQuickHelper").classList.add("hidden");
    el("gateCallStatus").classList.add("hidden");
    el("switchToQrFromBridgeBtn").classList.add("hidden");
    renderPhotoSlots();
  }

  async function loadInitialData() {
    const data = await api("/api/shipments");
    state.shipments = data.shipments;
    renderRiderStrip(data);
    renderShipmentList();
    renderPhotoSlots();
  }

  function gatherSignalInputs() {
    return {
      flags: {
        rooted: el("dbgRooted").checked,
        bootloader_unlocked: el("dbgBootloader").checked,
        mock_location: el("dbgMockLoc").checked,
      },
      has_barometer: el("dbgHasBarometer").checked,
      pressure_drop_pa: parseFloat(el("dbgPressurePa").value) || 0,
      is_slightly_late: el("dbgSlightlyLate").checked,
    };
  }

  async function handleArrived() {
    const shipment = getSelectedShipment();
    if (!shipment) return;
    resetFlowPanels();

    const btn = el("arrivedBtn");
    btn.disabled = true;
    btn.textContent = "Checking TruthGate...";

    try {
      const loc = await resolveCurrentLocation();
      el("gpsPreviewText").textContent = `Captured (${loc.source}): ${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)} (±${Math.round(loc.accuracy ?? 0)}m)`;
      const signals = gatherSignalInputs();

      const res = await api("/api/arrived", {
        method: "POST",
        body: JSON.stringify({
          shipment_id: shipment.id,
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          ...signals,
        }),
      });
      state.arrivalResult = res;
      renderStep2Results(res);
    } catch (err) {
      el("gpsQuickHelperMsg").textContent = err.message;
      el("gpsQuickHelper").classList.remove("hidden");
    } finally {
      btn.disabled = shipment.status !== "OUT_FOR_DELIVERY";
      btn.textContent = "ARRIVED";
    }
  }

  function renderStep2Results(res) {
    el("step2Section").classList.remove("hidden");

    const badge = el("decisionBadge");
    badge.textContent = `${res.decision} • Score ${res.truth_score}/100`;
    badge.className = `badge ${statusBadgeClass(res.decision)}`;

    const banner = el("decisionBanner");
    const triggersHtml = res.triggered_by.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    if (res.decision === "PASS") {
      banner.className = "alert alert-pass";
      banner.innerHTML = `<strong>PASS (Truth Score ${res.truth_score}/100)</strong><ul style="margin:4px 0 0; padding-left:18px;">${triggersHtml}</ul>`;
    } else if (res.decision === "VERIFY") {
      banner.className = "alert alert-warn";
      banner.innerHTML = `<strong>VERIFY (Score ${res.truth_score}/100)</strong><ul style="margin:4px 0 0; padding-left:18px;">${triggersHtml}</ul>`;
    } else {
      banner.className = "alert alert-fail";
      banner.innerHTML = `<strong>FAIL+FLAG (Score ${res.truth_score}/100)</strong><ul style="margin:4px 0 0; padding-left:18px;">${triggersHtml}</ul>`;
    }

    const list = el("checksList");
    list.innerHTML = "";
    ["geofence", "speed_timing", "barometer", "device_trust"].forEach((key) => {
      const c = res.checks[key];
      const div = document.createElement("div");
      div.className = `check-item status-${c.status}`;
      div.innerHTML = `
        <div>
          <div style="font-weight:700; font-size:13px;">${escapeHtml(c.name)} (${c.score}/${c.max_score})</div>
          <div style="font-size:12px; color:#334155; margin-top:2px;">${escapeHtml(c.reason)}</div>
        </div>
        <span class="badge ${statusBadgeClass(c.status)}">${c.status}</span>
      `;
      list.appendChild(div);
    });

    if (!res.can_proceed) {
      el("blockedStopBox").classList.remove("hidden");
      el("step3Section").classList.add("hidden");
    } else {
      el("blockedStopBox").classList.add("hidden");
      el("step3Section").classList.remove("hidden");
    }
  }

  async function choosePresence(isPresent) {
    try {
      await api("/api/presence", {
        method: "POST",
        body: JSON.stringify({
          shipment_id: state.selectedShipmentId,
          customer_present: isPresent,
        }),
      });
      if (isPresent) {
        clearInterval(state.waitPollId);
        el("pathBSection").classList.add("hidden");
        el("pathASection").classList.remove("hidden");
      } else {
        stopScanner();
        el("pathASection").classList.add("hidden");
        el("pathBSection").classList.remove("hidden");
        startLiveWaitAndAiPoll();
      }
    } catch (err) {
      alert(err.message);
    }
  }

  function startLiveWaitAndAiPoll() {
    clearInterval(state.waitPollId);
    const tick = async () => {
      try {
        const res = await api(`/api/rider/live-status/${encodeURIComponent(state.selectedShipmentId)}`);
        const wt = res.waiting_timer;
        const secs = Math.floor(wt.elapsed_s || 0);
        const mm = String(Math.floor(secs / 60)).padStart(2, "0");
        const ss = String(secs % 60).padStart(2, "0");
        el("waitTimerClock").textContent = `${mm}:${ss}`;
        el("waitTimerRupees").textContent = `₹${Number(wt.amount_rs || 0).toFixed(2)}`;

        const ai = res.ai_call;
        const box = el("riderAiStatusBox");
        const txt = el("riderAiStatusText");
        const switchBtn = el("switchToQrFromBridgeBtn");
        if (!ai) return;

        if (ai.status === "RINGING") {
          box.className = "alert alert-info";
          txt.innerHTML = `<strong>Automated AI Call Ringing Customer (2&times;15s)...</strong><br/><span class="small">Asking if customer is at location (check /customer).</span>`;
          switchBtn.classList.add("hidden");
        } else if (ai.status === "BRIDGED_TO_RIDER") {
          box.className = "alert alert-pass";
          txt.innerHTML = `<strong>AI Call Bridged!</strong> Customer says they ARE at location — live call connected for pin/gate clarification.`;
          switchBtn.classList.remove("hidden");
        } else {
          box.className = "alert alert-pass";
          txt.innerHTML = `<strong>AI Confirmed Unavailable:</strong> ${escapeHtml(ai.customer_response)}. No rider flag; &#8377;5/min wait payout ready.`;
          switchBtn.classList.add("hidden");
        }
      } catch (_) {}
    };
    tick();
    state.waitPollId = setInterval(tick, 1000);
  }

  // ============================================================================
  // PATH A — QR SCANNER
  // ============================================================================
  async function startScanner() {
    if (state.scannerRunning) return;
    if (typeof Html5Qrcode === "undefined") {
      showPathAResult(false, "Camera QR library not loaded. Use 'Simulate Scan' below.");
      return;
    }
    const onDecode = async (decodedText) => {
      await stopScanner();
      await submitScannedQr(decodedText);
    };
    try {
      state.html5Qr = new Html5Qrcode("qrReader");
      const scanConfig = { fps: 10, qrbox: { width: 220, height: 220 } };
      try {
        await state.html5Qr.start({ facingMode: "environment" }, scanConfig, onDecode, () => {});
      } catch (_envErr) {
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras || cameras.length === 0) throw _envErr;
        await state.html5Qr.start(cameras[0].id, scanConfig, onDecode, () => {});
      }
      state.scannerRunning = true;
      el("startScannerBtn").classList.add("hidden");
      el("stopScannerBtn").classList.remove("hidden");
    } catch (err) {
      showPathAResult(false, `Camera unavailable (${err?.message || err}). Use 'Simulate Scan' below.`);
    }
  }

  async function stopScanner() {
    if (state.html5Qr && state.scannerRunning) {
      try {
        await state.html5Qr.stop();
        await state.html5Qr.clear();
      } catch (_) {}
    }
    state.scannerRunning = false;
    el("startScannerBtn").classList.remove("hidden");
    el("stopScannerBtn").classList.add("hidden");
  }

  async function submitScannedQr(qrToken) {
    try {
      const res = await api("/api/deliver", {
        method: "POST",
        body: JSON.stringify({ shipment_id: state.selectedShipmentId, qr_token: qrToken }),
      });
      showPathAResult(true, `DELIVERED! Truth Score ${res.truth_score}/100 (+1 credit) [${res.event_id}]`);
      await refreshShipmentsPreserveView();
    } catch (err) {
      showPathAResult(false, `QR Rejected: ${err.message}`);
    }
  }

  async function simulateQrScan(mode) {
    try {
      const res = await api("/api/deliver/simulate", {
        method: "POST",
        body: JSON.stringify({ shipment_id: state.selectedShipmentId, mode }),
      });
      showPathAResult(true, `DELIVERED! Truth Score ${res.truth_score}/100 (+1 credit) [${res.event_id}]`);
      await refreshShipmentsPreserveView();
    } catch (err) {
      showPathAResult(false, `QR Rejected (${mode}): ${err.message}`);
    }
  }

  function showPathAResult(ok, message) {
    const box = el("pathAResult");
    box.className = `alert ${ok ? "alert-pass" : "alert-fail"}`;
    box.textContent = message;
    box.classList.remove("hidden");
    el("nextDeliveryFromABtn").classList.toggle("hidden", !ok);
  }

  // ============================================================================
  // PATH B — 4 CAMERA PHOTOS + TRUTH SCORE SUBMISSION
  // ============================================================================
  async function sha256HexFromDataUrl(dataUrl) {
    const res = await fetch(dataUrl);
    const buf = await res.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function renderPhotoSlots() {
    const grid = el("photoSlotsGrid");
    grid.innerHTML = "";
    PHOTO_SLOTS.forEach((slot, idx) => {
      const p = state.photos[slot];
      const card = document.createElement("div");
      card.style.cssText =
        "border:1.5px solid var(--border); border-radius:12px; padding:10px; background:#f8fafc; display:flex; flex-direction:column; gap:6px;";

      const title = document.createElement("div");
      title.style.cssText = "font-size:13px; font-weight:700;";
      title.textContent = `${idx + 1}. ${slot}`;
      card.appendChild(title);

      if (p) {
        const img = document.createElement("img");
        img.src = p.data_url;
        img.alt = slot;
        img.style.cssText = "width:100%; height:84px; object-fit:cover; border-radius:8px;";
        card.appendChild(img);

        const meta = document.createElement("div");
        meta.className = "mono";
        meta.style.cssText = "font-size:10px; color:#475569;";
        meta.textContent = `${p.lat.toFixed(4)},${p.lng.toFixed(4)} | #${p.sha256_preview.slice(0, 8)}`;
        card.appendChild(meta);
      }

      const label = document.createElement("label");
      label.className = "btn btn-outline btn-sm";
      label.style.width = "100%";
      label.textContent = p ? "Retake Photo" : "Capture Photo";

      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.setAttribute("capture", "environment");
      input.style.display = "none";
      input.addEventListener("change", (ev) => handlePhotoFile(slot, ev.target.files[0]));

      label.appendChild(input);
      card.appendChild(label);
      grid.appendChild(card);
    });
  }

  async function handlePhotoFile(slot, file) {
    if (!file) return;
    try {
      const [dataUrl, loc] = await Promise.all([
        fileToCompressedDataUrl(file),
        resolveCurrentLocation(),
      ]);
      const hash = await sha256HexFromDataUrl(dataUrl);
      state.photos[slot] = {
        slot,
        data_url: dataUrl,
        timestamp: Date.now() / 1000,
        lat: loc.lat,
        lng: loc.lng,
        accuracy: loc.accuracy,
        sha256_preview: hash,
      };
      renderPhotoSlots();
    } catch (err) {
      alert(`Photo capture failed: ${err.message}`);
    }
  }

  function fileToCompressedDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          const maxDim = 640;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function generate4TestPhotos() {
    try {
      const loc = await resolveCurrentLocation();
      const colors = ["#1e3a8a", "#065f46", "#7c2d12", "#4c1d95"];
      for (let i = 0; i < PHOTO_SLOTS.length; i++) {
        const slot = PHOTO_SLOTS[i];
        const canvas = document.createElement("canvas");
        canvas.width = 480;
        canvas.height = 360;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = colors[i];
        ctx.fillRect(0, 0, 480, 360);
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fillRect(24, 24, 432, 312);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText(`TRUTHGATE PROOF #${i + 1}`, 40, 88);
        ctx.font = "22px sans-serif";
        ctx.fillText(slot, 40, 136);
        ctx.font = "15px monospace";
        ctx.fillText(`GPS: ${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`, 40, 198);
        ctx.fillText(`TS: ${new Date().toISOString()}`, 40, 232);
        ctx.fillText(`ID: ${Math.random().toString(36).slice(2, 10)}`, 40, 266);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const hash = await sha256HexFromDataUrl(dataUrl);
        state.photos[slot] = {
          slot,
          data_url: dataUrl,
          timestamp: Date.now() / 1000,
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          sha256_preview: hash,
        };
      }
      renderPhotoSlots();
    } catch (err) {
      alert(err.message);
    }
  }

  async function submitUndelivered() {
    const box = el("pathBResult");
    const photosArr = PHOTO_SLOTS.map((slot) => state.photos[slot]).filter(Boolean);
    if (photosArr.length !== 4) {
      box.className = "alert alert-fail";
      box.textContent = "Capture all 4 photos (Flat/Door, Parcel, Nearest Road, Building/Complex) first.";
      box.classList.remove("hidden");
      return;
    }

    const btn = el("submitUndeliveredBtn");
    btn.disabled = true;
    btn.textContent = "Computing Truth Score...";
    try {
      const loc = await resolveCurrentLocation();
      const signals = gatherSignalInputs();
      const res = await api("/api/undelivered", {
        method: "POST",
        body: JSON.stringify({
          shipment_id: state.selectedShipmentId,
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          ...signals,
          photo_clarity_ok: !el("dbgBlurryPhoto").checked,
          photos: photosArr.map((p) => ({
            slot: p.slot,
            data_url: p.data_url,
            timestamp: p.timestamp,
            lat: p.lat,
            lng: p.lng,
            accuracy: p.accuracy,
          })),
        }),
      });
      clearInterval(state.waitPollId);
      const payoutStr = res.waiting_payout?.credited
        ? `Wait pay ₹${res.waiting_payout.amount_rs} credited.`
        : "";
      box.className = `alert ${res.human_needed ? "alert-warn" : "alert-pass"}`;
      box.textContent = res.human_needed
        ? `Truth Score ${res.truth_score}/100 (<70) — Flagged for Real Supervisor Review [${res.event_id}].`
        : `Verified Undelivered! Truth Score ${res.truth_score}/100 (No human needed; +1 equal credit). ${payoutStr} [${res.event_id}]`;
      box.classList.remove("hidden");
      el("nextDeliveryFromBBtn").classList.remove("hidden");
      await refreshShipmentsPreserveView();
    } catch (err) {
      box.className = "alert alert-fail";
      box.textContent = err.message;
      box.classList.remove("hidden");
    } finally {
      btn.disabled = false;
      btn.textContent = "Submit Verified Undelivered Proof";
    }
  }

  async function refreshShipmentsPreserveView() {
    const data = await api("/api/shipments");
    state.shipments = data.shipments;
    renderRiderStrip(data);
    renderShipmentList();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ============================================================================
  // EVENT WIRING
  // ============================================================================
  window.addEventListener("DOMContentLoaded", () => {
    loadInitialData().catch((err) => alert(err.message));

    el("toggleDebugBtn").addEventListener("click", () => el("debugPanel").classList.toggle("hidden"));
    el("closeDebugBtn").addEventListener("click", () => el("debugPanel").classList.add("hidden"));
    el("dbgUseFakeGps").addEventListener("change", updateGpsModePill);

    el("presetNearBtn").addEventListener("click", () => {
      el("dbgRooted").checked = false;
      el("dbgBootloader").checked = false;
      el("dbgMockLoc").checked = false;
      el("dbgPressurePa").value = "48";
      setDebugCoordsToSelected(0.00009, 12);
    });
    el("presetDriftBtn").addEventListener("click", () => {
      el("dbgRooted").checked = false;
      el("dbgBootloader").checked = false;
      el("dbgMockLoc").checked = false;
      setDebugCoordsToSelected(0.002, 18);
    });
    el("presetFarBtn").addEventListener("click", () => {
      el("dbgMockLoc").checked = false;
      setDebugCoordsToSelected(0.0046, 15);
    });
    el("presetZeroAccBtn").addEventListener("click", () => setDebugCoordsToSelected(0.00009, 0));
    el("presetImpossibleBtn").addEventListener("click", async () => {
      await api("/api/demo/seed-previous-scan", {
        method: "POST",
        body: JSON.stringify({ distance_km: 25, seconds_ago: 30 }),
      });
      setDebugCoordsToSelected(0.00009, 12);
      alert("Seeded previous scan 25 km away (30s ago). Now tap ARRIVED!");
    });

    el("dbgRating").addEventListener("change", async (ev) => {
      await api("/api/rider/rating", {
        method: "POST",
        body: JSON.stringify({ rating: parseFloat(ev.target.value) }),
      });
      await refreshShipmentsPreserveView();
    });

    el("trafficCarryoverBtn").addEventListener("click", async () => {
      try {
        const res = await api("/api/rider/carryover", {
          method: "POST",
          body: JSON.stringify({ shipment_id: state.selectedShipmentId }),
        });
        alert(`No-Fault Traffic Carryover logged [${res.event_id}] — zero bonus penalty!`);
        resetFlowPanels();
        await refreshShipmentsPreserveView();
      } catch (err) {
        alert(err.message);
      }
    });

    el("fillTestPhotosBtn").addEventListener("click", generate4TestPhotos);

    el("resetDemoBtn").addEventListener("click", async () => {
      await api("/api/demo/reset", { method: "POST" });
      el("dbgRooted").checked = false;
      el("dbgBootloader").checked = false;
      el("dbgMockLoc").checked = false;
      el("dbgSlightlyLate").checked = false;
      el("dbgBlurryPhoto").checked = false;
      el("dbgPressurePa").value = "48";
      resetFlowPanels();
      await loadInitialData();
    });

    el("shipmentSelect").addEventListener("change", (ev) => {
      state.selectedShipmentId = ev.target.value;
      resetFlowPanels();
      renderSelectedShipment();
      if (el("dbgUseFakeGps").checked) setDebugCoordsToSelected(0.00009, 12);
    });

    el("arrivedBtn").addEventListener("click", handleArrived);
    el("retryFromBlockedBtn").addEventListener("click", resetFlowPanels);
    el("quickUseConsigneeGpsBtn").addEventListener("click", () => {
      el("dbgRooted").checked = false;
      el("dbgBootloader").checked = false;
      el("dbgMockLoc").checked = false;
      setDebugCoordsToSelected(0.00009, 12);
      el("gpsQuickHelper").classList.add("hidden");
      el("gpsPreviewText").textContent = "Demo GPS active at consignee (~10m). Tap ARRIVED!";
    });
    el("blockedUseConsigneeGpsBtn").addEventListener("click", () => {
      el("dbgRooted").checked = false;
      el("dbgBootloader").checked = false;
      el("dbgMockLoc").checked = false;
      setDebugCoordsToSelected(0.00009, 12);
      resetFlowPanels();
      el("gpsPreviewText").textContent = "Demo GPS active at consignee (~10m). Tap ARRIVED!";
    });

    const moveToNextShipment = () => {
      const next = state.shipments.find((s) => s.status === "OUT_FOR_DELIVERY");
      if (next) {
        state.selectedShipmentId = next.id;
        el("shipmentSelect").value = next.id;
        renderSelectedShipment();
        if (el("dbgUseFakeGps").checked) setDebugCoordsToSelected(0.00009, 12);
      }
      resetFlowPanels();
    };
    el("nextDeliveryFromABtn").addEventListener("click", moveToNextShipment);
    el("nextDeliveryFromBBtn").addEventListener("click", moveToNextShipment);

    el("availYesBtn").addEventListener("click", () => choosePresence(true));
    el("availNoBtn").addEventListener("click", () => choosePresence(false));
    el("switchToQrFromBridgeBtn").addEventListener("click", () => choosePresence(true));

    el("gateCallBtn").addEventListener("click", async () => {
      const res = await api("/api/call/gate-entry", {
        method: "POST",
        body: JSON.stringify({ shipment_id: state.selectedShipmentId }),
      });
      el("gateCallStatus").textContent = `Gate-entry call logged [${res.event_id}].`;
      el("gateCallStatus").classList.remove("hidden");
    });

    el("startScannerBtn").addEventListener("click", startScanner);
    el("stopScannerBtn").addEventListener("click", stopScanner);
    el("simScanValidBtn").addEventListener("click", () => simulateQrScan("valid"));
    el("simScanExpiredBtn").addEventListener("click", () => simulateQrScan("expired"));
    el("simScanTamperedBtn").addEventListener("click", () => simulateQrScan("tampered"));
    el("submitUndeliveredBtn").addEventListener("click", submitUndelivered);

    async function runDemoPassCase() {
      await api("/api/demo/clear-prev-scan", { method: "POST" });
      await refreshShipmentsPreserveView();
      const target =
        state.shipments.find((s) => s.id === "BD-8849201" && s.status === "OUT_FOR_DELIVERY") ||
        state.shipments.find((s) => s.status === "OUT_FOR_DELIVERY");
      if (!target) {
        await api("/api/demo/reset", { method: "POST" });
        await loadInitialData();
      } else {
        state.selectedShipmentId = target.id;
        el("shipmentSelect").value = target.id;
        renderSelectedShipment();
      }
      el("dbgRooted").checked = false;
      el("dbgBootloader").checked = false;
      el("dbgMockLoc").checked = false;
      el("dbgPressurePa").value = "48";
      setDebugCoordsToSelected(0.00009, 12);
      await handleArrived();
    }

    async function runDemoFailCase() {
      await refreshShipmentsPreserveView();
      const target =
        state.shipments.find((s) => s.id === "BD-8849202" && s.status === "OUT_FOR_DELIVERY") ||
        state.shipments.find((s) => s.status === "OUT_FOR_DELIVERY") ||
        state.shipments[1] ||
        state.shipments[0];
      state.selectedShipmentId = target.id;
      el("shipmentSelect").value = target.id;
      renderSelectedShipment();
      el("dbgRooted").checked = true;
      el("dbgBootloader").checked = false;
      el("dbgMockLoc").checked = true;
      setDebugCoordsToSelected(0.0046, 15);
      await handleArrived();
    }

    el("demoCasePassBtn").addEventListener("click", runDemoPassCase);
    el("demoCaseFailBtn").addEventListener("click", runDemoFailCase);

    window.addEventListener("message", (ev) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data?.type === "RUN_CASE_PASS") runDemoPassCase();
      if (ev.data?.type === "RUN_CASE_FAIL") runDemoFailCase();
    });
  });
})();
