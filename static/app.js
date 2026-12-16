/* ==========================================================================
   OAS TruthGate — Dual-Instance Delivery Verification Frontend
   ========================================================================== */
(() => {
  "use strict";

  const I18N = {
    en: {
      brandTitle: "OAS TruthGate",
      brandSub: "Doorstep verification before status is recorded",
      modeSplit: "Split View",
      modePartner: "Partner",
      modeCustomer: "Customer",
      modeSupervisor: "Supervisor",
      signals: "Signals",
      reset: "Reset",
      creditsMeta: "Credits",
      walletMeta: "Wait pay",
      ratingMeta: "Rating",
      payProtected: "Daily pay protected (AI error)",
      partnerCap: "Instance 1 — Delivery Partner",
      customerCap: "Instance 2 — Customer Phone",
      wbAssigned: "Assigned",
      wbTransit: "In transit",
      wbProvisional: "Attempt in progress (Provisional)",
      wbVerified: "Verified outcome",
      wbFlagged: "Held for human review",

      signalsTitle: "Scenario & sensor signals",
      signalsSub: "Simulate clean doorstep arrival, soft pin drift, mock GPS, rooted Android, or traffic congestion",
      presetPass: "Clean doorstep (10m)",
      presetDrift: "Pin drift (220m)",
      presetMock: "Mock GPS + far (500m)",
      presetRoot: "Rooted device",
      presetTeleport: "Impossible speed (25km)",
      grpDevice: "Device & anti-spoof",
      grpDoorstep: "Geofence & barometer",
      grpRider: "Rider credibility & traffic",
      grpMedia: "Evidence & photo checks",
      sigRooted: "Rooted / cloned app",
      sigMock: "Mock GPS provider",
      sigSelfieOk: "Selfie matches assigned rider",
      sigZeroAcc: "Zero-accuracy spoof (0.0m)",
      sigUseSimGps: "Use simulated doorstep GPS",
      sigDist: "Distance from pin (m)",
      sigBaro: "Phone has barometer",
      sigRating: "Rider rating",
      sigLate: "Slightly late delivery",
      sigTraffic: "Maps traffic feed",
      sigBlurry: "Simulate blurry photo",
      sigPressure: "Low lobby pressure delta",
      sigTeleportBtn: "Seed 25km / 30s prev scan",

      partnerTitle: "Blue Dart Partner",
      partnerSelectSub: "Select an assigned stop to begin",
      scanParcelQr: "Scan parcel AWB QR",
      parcelScanned: "Parcel AWB verified",
      chooseCustomerTitle: "Assigned route stops",
      backToStops: "All stops",
      routeBriefTitle: "Route & traffic brief",
      trafficFeedLabel: "Maps traffic feed",
      trafficLight: "Light · 18% congestion",
      trafficModerate: "Moderate · 48% congestion",
      trafficHeavy: "Heavy · 84% congestion",
      reliefBannerTitle: "Traffic relief eligible",
      reliefBannerBody: "Heavy congestion detected. Shed 1–2 overflow orders to the next slot with zero bonus penalty.",
      shedOrderBtn: "Apply traffic relief (Carry over stop)",
      startDeliveryBtn: "Start delivery",

      hudStarted: "Delivery started",
      hudDistance: "Distance covered",
      hudSpeed: "Average speed",
      selfieCardTitle: "Partner verification selfie",
      selfieCardSub: "Confirms the assigned rider is at the doorstep",
      captureSelfieBtn: "Capture selfie",
      retakeSelfieBtn: "Retake",
      useCamBtn: "Use webcam",
      selfieVerifiedTag: "Identity matched",
      selfieRequiredHint: "Capture your verification selfie above to unlock Arrival",
      arrivedBtn: "I have arrived",

      gateTitle: "Doorstep verification gate",
      gateSub: "Status remains Attempt in progress until checks clear",
      gateScoreLabel: "Truth Score",
      gateThresholdLabel: "Threshold 70",
      chkGeofence: "Soft geofence & pin-drift tolerance",
      chkSpeed: "Approach speed, ETA & dwell time",
      chkSelfie: "Partner verification selfie & liveness",
      chkBarometer: "Barometer altitude / floor delta",
      chkIntegrity: "Android root, bootloader & mock-GPS check",

      resPassTitle: "Doorstep verified",
      resPassBody: "Truth Score cleared benchmark. Proceed to customer presence check.",
      resFlagTitle: "Flagged for human review",
      resFlagBody: "Attempt held before recording any status. Review required in Supervisor Hub.",
      resClearedTitle: "Supervisor cleared (AI error — day pay safe)",
      resClearedBody: "Human supervisor confirmed a false flag. Full daily pay protected with zero penalty.",
      openSupervisorBtn: "Open Supervisor Hub",
      continuePresenceBtn: "Continue to presence check",

      presenceTitle: "Is the customer present?",
      presenceSub: "The customer's QR screen stays blank until you confirm presence.",
      presenceYes: "Yes — Customer is present",
      presenceNo: "No — Customer not home",

      qrScanTitle: "Scan customer's QR code",
      qrScanSub: "Scan the 60-second signed QR shown strictly on the customer's phone.",
      openCamScan: "Open camera scanner",
      stopCamScan: "Stop camera",
      simScanValid: "Scan active customer QR",
      simScanExpired: "Test expired QR",
      simScanTampered: "Test tampered QR",
      changePresence: "Change presence choice",

      absentTitle: "Customer not home — Proof & AI check",
      waitTimerTitle: "Waiting compensation timer",
      waitRateSub: "₹5 / min · Max 10 min (₹50)",
      fastForwardMin: "+1 min (Demo)",
      aiLiveTitle: "In-app AI confirmation call",
      aiRingingPartner: "Ringing customer app (2 × 15s)...",
      aiBridgedPartner: "Customer answered YES — Masked call bridged. Switch to QR handover.",
      aiAwayPartner: "AI confirmed customer away. Waiting pay unlocked.",
      switchToQrBtn: "Switch to QR handover",
      photosHeading: "4 mandatory camera-only photos",
      photosSub: "Geotagged with SHA-256 duplicate-photo protection",
      capturePhoto: "Capture",
      capturedTag: "Captured",
      testDupPhoto: "Test duplicate photo block",
      gateCallBtn: "Security denied gate entry — Call customer",
      gateCallLogged: "Gate-entry call logged in audit trail",
      submitUndeliveredBtn: "Submit verified undelivered",
      moveNextOrderBtn: "Not resolved — Move to next order",

      doneDeliveredTitle: "Verified Delivered",
      doneDeliveredBody: "On-spot customer QR validated. +1 rider credit recorded.",
      doneUndeliveredTitle: "Verified Undelivered",
      doneUndeliveredBody: "4 photos & AI verification passed. +1 equal credit & waiting pay logged (48h audit window).",
      doneCarryoverTitle: "Order carried over (Traffic relief)",
      doneCarryoverBody: "Shifted to next slot due to heavy congestion. Zero penalty applied.",
      nextStopBtn: "Return to route stops",

      custTitle: "Blue Dart Receiver",
      custFollowLabel: "Tracking stop",
      custQrTitle: "On-spot delivery QR",
      custQrBlankTitle: "QR screen blank",
      custQrBlankBody: "A one-time QR generates only after the rider arrives and confirms you are at the door.",
      custQrShowNote: "Show this QR to your delivery partner. Never read it aloud over a call.",
      custQrExpires: "Expires in",
      custAiTitle: "In-app AI voice call",
      custAiIdle: "No active call. Triggers only if the partner marks you unavailable.",
      custAiCaller: "Blue Dart Delivery AI",
      custAiIncoming: "Incoming in-app voice call",
      custAiConnected: "In-app call connected",
      custAiBridgedCaller: "Delivery Partner (Masked)",
      custAiBridgedSub: "Coordinate gate entry or exact door location",
      custCallMinimize: "Minimize",
      custCallReturn: "Return to active call",
      custCallAnswer: "Answer",
      custCallDecline: "Not home",
      custCallEnd: "End call",
      custCallMute: "Mute",
      custCallUnmute: "Unmute",
      custCallReplay: "Replay",
      custCallNoAnswerLink: "Let rings finish (No answer)",
      custReplyGate: "I'm home — security stopped them at the gate",
      custReplyPin: "I'm here — pin or door confusion, connect us",
      custReplyAway: "I'm not at home right now",
      custBridgedTitle: "Call connected with delivery partner",
      custBridgedSub: "Masked number active for coordination:",
      custAwayTitle: "Absence confirmed on call",
      custAwaySub: "Marked cleanly without penalizing the rider.",

      supTitle: "Supervisor Hub & SHA-256 Audit Console",
      supKpiTotal: "Audit events",
      supKpiVerified: "Auto-verified",
      supKpiFlagged: "Flagged",
      supKpiCredits: "Rider credits",
      supKpiWallet: "Waiting wallet",
      supChainValid: "SHA-256 audit chain intact",
      supChainBroken: "Chain integrity mismatch",
      supQueueTitle: "Human review queue",
      supNoFlags: "No pending flags requiring human review.",
      supApproveAiErr: "AI error — Pay full day (no penalty)",
      supApproveOverride: "Approve & clear stop",
      supConfirmFraud: "Confirm fraud",
      supAuditTitle: "Live tamper-evident audit log",
      supManifestTitle: "Route manifest (5 seeded stops)",
    },
    hi: {
      brandTitle: "OAS TruthGate",
      brandSub: "स्टेटस रिकॉर्ड होने से पहले दरवाज़े पर सत्यापन",
      modeSplit: "दोनों स्क्रीन",
      modePartner: "पार्टनर",
      modeCustomer: "ग्राहक",
      modeSupervisor: "सुपरवाइज़र",
      signals: "सिग्नल",
      reset: "रीसेट",
      creditsMeta: "क्रेडिट",
      walletMeta: "प्रतीक्षा भुगतान",
      ratingMeta: "रेटिंग",
      payProtected: "पूरे दिन का भुगतान सुरक्षित (AI त्रुटि)",
      partnerCap: "इंस्टेंस 1 — डिलीवरी पार्टनर",
      customerCap: "इंस्टेंस 2 — ग्राहक का फोन",
      wbAssigned: "असाइन",
      wbTransit: "रास्ते में",
      wbProvisional: "प्रयास जारी (अस्थायी)",
      wbVerified: "सत्यापित परिणाम",
      wbFlagged: "मानव समीक्षा हेतु रोका गया",

      signalsTitle: "परिदृश्य और सेंसर सिग्नल",
      signalsSub: "साफ़ आगमन, सॉफ्ट पिन ड्रिफ्ट, नकली GPS, रूटेड एंड्रॉइड या भारी ट्रैफिक जांचें",
      presetPass: "सही दरवाज़ा (10m)",
      presetDrift: "पिन ड्रिफ्ट (220m)",
      presetMock: "मॉक GPS + दूर (500m)",
      presetRoot: "रूटेड डिवाइस",
      presetTeleport: "असंभव गति (25km)",
      grpDevice: "डिवाइस और एंटी-स्पूफ",
      grpDoorstep: "जियोफेंस और बैरोमीटर",
      grpRider: "राइडर विश्वसनीयता और ट्रैफिक",
      grpMedia: "फोटो और प्रमाण जांच",
      sigRooted: "रूटेड / क्लोन ऐप",
      sigMock: "मॉक GPS प्रदाता",
      sigSelfieOk: "सेल्फी असाइन राइडर से मेल खाती है",
      sigZeroAcc: "ज़ीरो-एक्यूरेसी स्पूफ (0.0m)",
      sigUseSimGps: "सिमुलेटेड दरवाज़ा GPS उपयोग करें",
      sigDist: "पिन से दूरी (मीटर)",
      sigBaro: "फोन में बैरोमीटर है",
      sigRating: "राइडर रेटिंग",
      sigLate: "हल्की देरी से डिलीवरी",
      sigTraffic: "मैप्स ट्रैफिक फ़ीड",
      sigBlurry: "धुंधली फोटो जांचें",
      sigPressure: "कम लॉबी दबाव अंतर",
      sigTeleportBtn: "25km / 30s पिछला स्कैन डालें",

      partnerTitle: "ब्लू डार्ट पार्टनर",
      partnerSelectSub: "शुरू करने के लिए ग्राहक स्टॉप चुनें",
      scanParcelQr: "पार्सल AWB QR स्कैन करें",
      parcelScanned: "पार्सल AWB सत्यापित",
      chooseCustomerTitle: "रूट के स्टॉप चुनें",
      backToStops: "सभी स्टॉप",
      routeBriefTitle: "रूट और ट्रैफिक जानकारी",
      trafficFeedLabel: "मैप्स ट्रैफिक स्थिति",
      trafficLight: "हल्का · 18% भीड़",
      trafficModerate: "मध्यम · 48% भीड़",
      trafficHeavy: "भारी · 84% भीड़",
      reliefBannerTitle: "ट्रैफिक राहत उपलब्ध",
      reliefBannerBody: "भारी ट्रैफिक मिला। बिना किसी बोनस कटौती के 1–2 ऑर्डर अगले स्लॉट में शिफ्ट करें।",
      shedOrderBtn: "ट्रैफिक राहत लागू करें (ऑर्डर आगे बढ़ाएं)",
      startDeliveryBtn: "डिलीवरी शुरू करें",

      hudStarted: "डिलीवरी शुरू हुई",
      hudDistance: "तय की गई दूरी",
      hudSpeed: "औसत गति",
      selfieCardTitle: "पार्टनर वेरिफिकेशन सेल्फी",
      selfieCardSub: "सुनिश्चित करता है कि सही राइडर दरवाज़े पर है",
      captureSelfieBtn: "सेल्फी लें",
      retakeSelfieBtn: "फिर से लें",
      useCamBtn: "वेबकैम खोलें",
      selfieVerifiedTag: "पहचान सत्यापित",
      selfieRequiredHint: "आगे बढ़ने के लिए ऊपर वेरिफिकेशन सेल्फी कैप्चर करें",
      arrivedBtn: "मैं पहुंच गया",

      gateTitle: "दरवाज़ा सत्यापन गेट",
      gateSub: "जांच पूरी होने तक स्टेटस 'प्रयास जारी' में रहता है",
      gateScoreLabel: "ट्रूथ स्कोर",
      gateThresholdLabel: "सीमा 70",
      chkGeofence: "सॉफ्ट जियोफेंस और पिन-ड्रिफ्ट सहनशीलता",
      chkSpeed: "पहुंचने की गति, ETA और ठहराव समय",
      chkSelfie: "पार्टनर वेरिफिकेशन सेल्फी और लाइवनेस",
      chkBarometer: "बैरोमीटर ऊंचाई / मंज़िल अंतर",
      chkIntegrity: "एंड्रॉइड रूट, बूटलोडर और मॉक-GPS जांच",

      resPassTitle: "दरवाज़ा सत्यापित",
      resPassBody: "ट्रूथ स्कोर सीमा से ऊपर है। अब ग्राहक की मौजूदगी जांचें।",
      resFlagTitle: "मानव समीक्षा के लिए फ्लैग किया गया",
      resFlagBody: "बिना गलत स्टेटस दर्ज किए प्रयास रोका गया। सुपरवाइज़र हब में जांच आवश्यक है।",
      resClearedTitle: "सुपरवाइज़र द्वारा क्लियर (AI त्रुटि — दिन का वेतन सुरक्षित)",
      resClearedBody: "मानव समीक्षा में AI त्रुटि मिली। बिना जुर्माने के पूरे दिन का भुगतान सुरक्षित।",
      openSupervisorBtn: "सुपरवाइज़र हब खोलें",
      continuePresenceBtn: "मौजूदगी जांच पर आगे बढ़ें",

      presenceTitle: "क्या ग्राहक मौजूद है?",
      presenceSub: "ग्राहक का QR तब तक खाली रहता है जब तक आप मौजूदगी की पुष्टि नहीं करते।",
      presenceYes: "हाँ — ग्राहक मौजूद है",
      presenceNo: "नहीं — ग्राहक घर पर नहीं है",

      qrScanTitle: "ग्राहक का QR कोड स्कैन करें",
      qrScanSub: "केवल ग्राहक के फोन पर दिख रहा 60-सेकंड का साइन किया हुआ QR स्कैन करें।",
      openCamScan: "कैमरा स्कैनर खोलें",
      stopCamScan: "कैमरा बंद करें",
      simScanValid: "सक्रिय ग्राहक QR स्कैन करें",
      simScanExpired: "एक्सपायर्ड QR जांचें",
      simScanTampered: "छेड़छाड़ किया QR जांचें",
      changePresence: "विकल्प बदलें",

      absentTitle: "ग्राहक घर पर नहीं — प्रमाण और AI कॉल",
      waitTimerTitle: "प्रतीक्षा मुआवज़ा टाइमर",
      waitRateSub: "₹5 / मिनट · अधिकतम 10 मिनट (₹50)",
      fastForwardMin: "+1 मिनट (डेमो)",
      aiLiveTitle: "इन-ऐप AI पुष्टिकरण कॉल",
      aiRingingPartner: "ग्राहक के ऐप पर रिंग हो रही है (2 × 15s)...",
      aiBridgedPartner: "ग्राहक ने हाँ कहा — मास्क्ड कॉल जुड़ी। QR हैंडओवर पर जाएं।",
      aiAwayPartner: "AI ने ग्राहक की अनुपस्थिति की पुष्टि की। प्रतीक्षा भुगतान अनलॉक।",
      switchToQrBtn: "QR हैंडओवर पर जाएं",
      photosHeading: "4 अनिवार्य कैमरा-ओनली फोटो",
      photosSub: "जियोटैग और SHA-256 डुप्लीकेट-फोटो सुरक्षा सहित",
      capturePhoto: "फोटो लें",
      capturedTag: "कैप्चर किया गया",
      testDupPhoto: "डुप्लीकेट फोटो ब्लॉक जांचें",
      gateCallBtn: "गेट पर रोका गया — ग्राहक को कॉल करें",
      gateCallLogged: "गेट-एंट्री कॉल ऑडिट लॉग में दर्ज",
      submitUndeliveredBtn: "सत्यापित अनडिलीवर्ड सबमिट करें",
      moveNextOrderBtn: "हल नहीं हुआ — अगले ऑर्डर पर जाएं",

      doneDeliveredTitle: "सत्यापित डिलीवर किया गया",
      doneDeliveredBody: "ग्राहक का QR सत्यापित। +1 राइडर क्रेडिट दर्ज हुआ।",
      doneUndeliveredTitle: "सत्यापित अनडिलीवर्ड",
      doneUndeliveredBody: "4 फोटो और AI कॉल सत्यापित। +1 बराबर क्रेडिट और प्रतीक्षा भुगतान दर्ज (48 घंटे जांच विंडो)।",
      doneCarryoverTitle: "ऑर्डर अगले स्लॉट में शिफ्ट (ट्रैफिक राहत)",
      doneCarryoverBody: "भारी ट्रैफिक के कारण शिफ्ट किया गया। कोई जुर्माना नहीं।",
      nextStopBtn: "रूट स्टॉप पर लौटें",

      custTitle: "ब्लू डार्ट रिसीवर",
      custFollowLabel: "सक्रिय पार्सल",
      custQrTitle: "स्पॉट डिलीवरी QR",
      custQrBlankTitle: "QR स्क्रीन खाली है",
      custQrBlankBody: "राइडर के पहुंचने और आपकी मौजूदगी की पुष्टि करने के बाद ही वन-टाइम QR बनेगा।",
      custQrShowNote: "यह QR डिलीवरी पार्टनर को दिखाएं। फोन पर कोई कोड बोलकर न बताएं।",
      custQrExpires: "समाप्ति शेष",
      custAiTitle: "इन-ऐप AI वॉइस कॉल",
      custAiIdle: "कोई सक्रिय कॉल नहीं। केवल अनुपस्थिति दर्ज होने पर ऐप में कॉल आती है।",
      custAiCaller: "ब्लू डार्ट डिलीवरी AI",
      custAiIncoming: "इन-ऐप वॉइस कॉल आ रही है",
      custAiConnected: "कॉल जुड़ा हुआ है",
      custAiBridgedCaller: "डिलीवरी पार्टनर (मास्क्ड)",
      custAiBridgedSub: "गेट एंट्री या सही दरवाज़े के लिए बात करें",
      custCallMinimize: "छोटा करें",
      custCallReturn: "सक्रिय कॉल पर लौटें",
      custCallAnswer: "उठाएं",
      custCallDecline: "घर पर नहीं",
      custCallEnd: "कॉल काटें",
      custCallMute: "म्यूट",
      custCallUnmute: "अनम्यूट",
      custCallReplay: "फिर सुनें",
      custCallNoAnswerLink: "रिंग पूरी होने दें (कोई जवाब नहीं)",
      custReplyGate: "मैं घर पर हूँ — गेट पर सिक्योरिटी ने रोका है",
      custReplyPin: "मैं यहीं हूँ — पते या पिन में भ्रम है, जोड़ें",
      custReplyAway: "मैं अभी घर पर नहीं हूँ",
      custBridgedTitle: "डिलीवरी पार्टनर से कॉल जुड़ गई",
      custBridgedSub: "बातचीत के लिए मास्क्ड नंबर सक्रिय:",
      custAwayTitle: "कॉल पर अनुपस्थिति की पुष्टि हुई",
      custAwaySub: "पार्टनर पर बिना किसी जुर्माने के प्रयास दर्ज हुआ।",

      supTitle: "सुपरवाइज़र हब और SHA-256 ऑडिट कंसोल",
      supKpiTotal: "ऑडिट इवेंट",
      supKpiVerified: "ऑटो-सत्यापित",
      supKpiFlagged: "फ्लैग किए गए",
      supKpiCredits: "राइडर क्रेडिट",
      supKpiWallet: "प्रतीक्षा वॉलेट",
      supChainValid: "SHA-256 ऑडिट चेन सुरक्षित",
      supChainBroken: "चेन अखंडता में त्रुटि",
      supQueueTitle: "मानव समीक्षा कतार",
      supNoFlags: "समीक्षा के लिए कोई लंबित फ्लैग नहीं है।",
      supApproveAiErr: "AI त्रुटि — पूरे दिन का वेतन (कोई कटौती नहीं)",
      supApproveOverride: "मंज़ूर करें और स्टॉप क्लियर करें",
      supConfirmFraud: "धोखाधड़ी की पुष्टि करें",
      supAuditTitle: "लाइव टैम्पर-एविडेंट ऑडिट लॉग",
      supManifestTitle: "रूट मैनिफेस्ट (5 स्टॉप)",
    },
  };

  const PHOTO_SLOTS = [
    { key: "The Parcel", en: "The Parcel", hi: "पार्सल", scene: "parcel" },
    { key: "Flat / Door", en: "Flat / Door", hi: "फ्लैट / दरवाज़ा", scene: "door" },
    { key: "Building / Complex", en: "Building / Complex", hi: "बिल्डिंग / कॉम्प्लेक्स", scene: "building" },
    { key: "Nearest Road", en: "Nearest Road", hi: "निकटतम सड़क", scene: "road" },
  ];

  const ICONS = {
    qr: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3z"/><path d="M17 17h4v4h-4z"/><path d="M14 21h1"/></svg>`,
    mapPin: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    gauge: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
    userCheck: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>`,
    layers: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    radio: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>`,
    shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    camera: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    phone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    phoneOff: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/></svg>`,
    mic: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
    volumeOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    alert: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    volume: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  };

  const state = {
    lang: "en",
    viewMode: "split", // split | partner | customer | supervisor
    signalsOpen: false,

    // Runtime fleet & summary
    shipments: [],
    selectedShipmentId: null,
    customerPinnedId: null,
    riderRating: 4.8,
    riderCredits: 0,
    waitingWalletRs: 0,
    carryoverCount: 0,
    dailyPayProtected: false,
    riderPhoneMasked: "+91 98201 44***",

    // Partner flow state
    partnerPhase: "select", // select | route | transit | checking | scored | askPresent | qrScan | absentProof | done
    parcelQrVerified: false,
    routeStartedAt: null,
    routeElapsedSec: 0,
    routeDistanceKm: 0,
    routeSpeedKmh: 0,
    routeProgress: 0.14,
    mapZoom: 1,
    trafficLevel: "moderate",

    // Selfie & arrival check state
    selfieDataUrl: null,
    selfieVerified: false,
    checkSteps: [],
    checkRunningScore: 0,
    arrivalResult: null,
    arrivalLocation: null,
    lastEventId: null,
    lastActionError: null,

    // Path A / Path B state
    qrScannerRunning: false,
    html5Qr: null,
    qrActionError: null,
    photos: {}, // slotKey -> { data_url, timestamp, lat, lng, accuracy }
    waitBonusSeconds: 0, // demo fast-forward offset
    gateCallLogged: false,
    absentError: null,
    finalOutcome: null, // "delivered" | "undelivered" | "carried_over"

    // Customer live synced state
    customerState: null,
    lastQrTokenRendered: null,
    aiRingStartedAt: null,
    lastCallKey: null,
    custCallUiPhase: "incoming", // incoming | active | resolving | ended
    custCallConnectedAt: null,
    custCallDurationSec: 0,
    custCallMuted: false,
    custCallMinimized: false,
    custCallTranscript: [],
    lastCustomerSig: null,

    // Supervisor synced state
    dashboard: null,
    expandedAuditIds: new Set(),

    // Signal controls
    signals: {
      rooted: false,
      mockLocation: false,
      selfieMatch: true,
      zeroAcc: false,
      useSimGps: true,
      distanceM: 12,
      hasBaro: true,
      rating: 4.8,
      slightlyLate: false,
      traffic: "moderate",
      blurryPhoto: false,
      lobbyDump: false,
    },
  };

  const $ = (id) => document.getElementById(id);

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const r = (s % 60).toString().padStart(2, "0");
    return `${m}:${r}`;
  }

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
    return state.shipments.find((s) => s.id === state.selectedShipmentId) || state.shipments[0] || null;
  }

  /* ========================================================================
     CANVAS EVIDENCE & SELFIE SYNTHESIS (No external avatar dependencies)
     ======================================================================== */
  function createSelfieSnapshot(riderName, shipmentId) {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");

    // Clean warm interior / helmet backdrop
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 480, 360);
    ctx.fillStyle = "#334155";
    ctx.fillRect(24, 24, 432, 248);

    // Rider shoulders & helmet silhouette
    ctx.fillStyle = "#0052cc";
    ctx.beginPath();
    ctx.ellipse(240, 272, 108, 72, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(240, 148, 46, 0, Math.PI * 2);
    ctx.fill();

    // Courier cap visor
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(240, 126, 48, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(192, 122, 96, 12);

    // Metadata strip
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 286, 480, 74);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "500 15px monospace";
    ctx.fillText(`RIDER SELFIE · ${riderName}`, 18, 314);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "400 13px monospace";
    ctx.fillText(`${shipmentId} · ${new Date().toLocaleTimeString()} · LIVENESS OK`, 18, 338);

    return canvas.toDataURL("image/png");
  }

  function createEvidenceSnapshot(slotKey, shipment, loc, salt = Math.random().toString(36).slice(2, 8)) {
    const canvas = document.createElement("canvas");
    canvas.width = 520;
    canvas.height = 340;
    const ctx = canvas.getContext("2d");

    if (slotKey === "The Parcel") {
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(0, 0, 520, 340);
      ctx.fillStyle = "#d97706";
      ctx.fillRect(140, 70, 240, 175);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(140, 70, 240, 24);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(166, 112, 148, 78);
      ctx.fillStyle = "#111827";
      ctx.font = "600 16px monospace";
      ctx.fillText("BLUE DART", 178, 138);
      ctx.font = "400 14px monospace";
      ctx.fillText(shipment.id, 178, 162);
      ctx.fillText(shipment.cod_amount, 178, 180);
    } else if (slotKey === "Flat / Door") {
      ctx.fillStyle = "#d1d5db";
      ctx.fillRect(0, 0, 520, 340);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(165, 36, 190, 250);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(220, 82, 80, 34);
      ctx.fillStyle = "#111827";
      ctx.font = "600 15px monospace";
      ctx.fillText("FLAT 1402", 228, 104);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(332, 168, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (slotKey === "Building / Complex") {
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(0, 0, 520, 340);
      ctx.fillStyle = "#475569";
      ctx.fillRect(130, 44, 260, 240);
      ctx.fillStyle = "#cbd5e1";
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillRect(156 + c * 56, 68 + r * 44, 34, 26);
        }
      }
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(224, 240, 72, 44);
    } else {
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(0, 0, 520, 340);
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, 145, 520, 125);
      ctx.fillStyle = "#f8fafc";
      for (let x = 20; x < 500; x += 72) {
        ctx.fillRect(x, 204, 38, 6);
      }
      ctx.fillStyle = "#0052cc";
      ctx.fillRect(28, 56, 178, 38);
      ctx.fillStyle = "#ffffff";
      ctx.font = "500 13px sans-serif";
      ctx.fillText(shipment.address.split(",").slice(-2).join(",").trim(), 38, 80);
    }

    // Tamper-resistant footer stamp
    ctx.fillStyle = "rgba(17, 24, 39, 0.9)";
    ctx.fillRect(0, 276, 520, 64);
    ctx.fillStyle = "#f9fafb";
    ctx.font = "500 13px monospace";
    ctx.fillText(`${slotKey.toUpperCase()} · ${shipment.id} · CAMERA ONLY`, 14, 300);
    ctx.fillStyle = "#9ca3af";
    ctx.font = "400 12px monospace";
    ctx.fillText(
      `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)} · ${new Date().toLocaleTimeString()} · #${salt}`,
      14,
      322
    );

    return canvas.toDataURL("image/png");
  }

  /* ========================================================================
     GPS & SIGNAL RESOLUTION
     ======================================================================== */
  function readSignalsFromDom() {
    state.signals.rooted = Boolean($("sigRooted")?.checked);
    state.signals.mockLocation = Boolean($("sigMock")?.checked);
    state.signals.selfieMatch = Boolean($("sigSelfieOk")?.checked);
    state.signals.zeroAcc = Boolean($("sigZeroAcc")?.checked);
    state.signals.useSimGps = Boolean($("sigUseSimGps")?.checked);
    state.signals.distanceM = Number($("sigDistanceM")?.value || 12);
    state.signals.hasBaro = Boolean($("sigHasBaro")?.checked);
    state.signals.rating = Number($("sigRating")?.value || 4.8);
    state.signals.slightlyLate = Boolean($("sigLate")?.checked);
    state.signals.traffic = $("sigTraffic")?.value || "moderate";
    state.signals.blurryPhoto = Boolean($("sigBlurry")?.checked);
    state.signals.lobbyDump = Boolean($("sigLobbyDump")?.checked);
  }

  function writeSignalsToDom() {
    if ($("sigRooted")) $("sigRooted").checked = state.signals.rooted;
    if ($("sigMock")) $("sigMock").checked = state.signals.mockLocation;
    if ($("sigSelfieOk")) $("sigSelfieOk").checked = state.signals.selfieMatch;
    if ($("sigZeroAcc")) $("sigZeroAcc").checked = state.signals.zeroAcc;
    if ($("sigUseSimGps")) $("sigUseSimGps").checked = state.signals.useSimGps;
    if ($("sigDistanceM")) $("sigDistanceM").value = String(state.signals.distanceM);
    if ($("sigHasBaro")) $("sigHasBaro").checked = state.signals.hasBaro;
    if ($("sigRating")) $("sigRating").value = String(state.signals.rating);
    if ($("sigLate")) $("sigLate").checked = state.signals.slightlyLate;
    if ($("sigTraffic")) $("sigTraffic").value = state.signals.traffic;
    if ($("sigBlurry")) $("sigBlurry").checked = state.signals.blurryPhoto;
    if ($("sigLobbyDump")) $("sigLobbyDump").checked = state.signals.lobbyDump;
  }

  async function resolveCurrentLocation() {
    const s = getSelectedShipment();
    if (!s) throw new Error("No stop selected");
    if (state.signals.useSimGps || !navigator.geolocation) {
      const latOffset = state.signals.distanceM / 111000.0;
      return {
        lat: Number((s.lat + latOffset).toFixed(6)),
        lng: s.lng,
        accuracy: state.signals.zeroAcc ? 0 : 12,
        source: "simulated",
      };
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: state.signals.zeroAcc ? 0 : pos.coords.accuracy,
            source: "browser",
          }),
        () => {
          const latOffset = state.signals.distanceM / 111000.0;
          resolve({
            lat: Number((s.lat + latOffset).toFixed(6)),
            lng: s.lng,
            accuracy: state.signals.zeroAcc ? 0 : 14,
            source: "fallback",
          });
        },
        { enableHighAccuracy: true, timeout: 4500, maximumAge: 0 }
      );
    });
  }

  /* ========================================================================
     BACKEND POLLING & MUTATIONS
     ======================================================================== */
  async function syncAll() {
    try {
      const [shipData, custData, dashData] = await Promise.all([
        api("/api/shipments"),
        api(
          state.customerPinnedId
            ? `/api/customer/state?shipment_id=${encodeURIComponent(state.customerPinnedId)}`
            : "/api/customer/state"
        ),
        api("/api/dashboard"),
      ]);
      state.shipments = shipData.shipments || [];
      if (!state.selectedShipmentId && state.shipments.length > 0) {
        state.selectedShipmentId = state.shipments[0].id;
      }
      state.riderRating = shipData.rider_rating ?? 4.8;
      state.riderCredits = shipData.rider_credits ?? 0;
      state.waitingWalletRs = shipData.waiting_wallet_rs ?? 0;
      state.carryoverCount = shipData.carryover_count ?? 0;
      state.trafficLevel = shipData.traffic_level || state.signals.traffic;
      state.dailyPayProtected = Boolean(shipData.daily_pay_protected);
      state.riderPhoneMasked = shipData.rider_phone_masked || "+91 98201 44***";

      state.customerState = custData;
      state.dashboard = dashData;

      // Sync AI call lifecycle cleanly without clobbering active call state
      const ai = custData?.ai_call;
      const callKey = ai ? `${ai.shipment_id}:${ai.started_at}` : null;
      if (ai && ai.status === "RINGING") {
        if (state.lastCallKey !== callKey) {
          state.lastCallKey = callKey;
          state.aiRingStartedAt = Date.now();
          state.custCallUiPhase = "incoming";
          state.custCallMinimized = false;
          state.custCallConnectedAt = null;
          state.custCallDurationSec = 0;
          state.custCallTranscript = [];
          playIncomingRingChime();
        }
      } else if (!ai) {
        state.lastCallKey = null;
        state.aiRingStartedAt = null;
        state.custCallUiPhase = "incoming";
        state.custCallMinimized = false;
        state.custCallConnectedAt = null;
        state.custCallTranscript = [];
      } else {
        state.aiRingStartedAt = null;
      }

      renderWorkspaceChrome();
      renderCustomerScreen();
      if (state.viewMode === "supervisor") {
        renderSupervisorDeck();
      }
    } catch (err) {
      // Keep UI responsive even during brief local hiccups
      console.warn("Sync warning:", err.message);
    }
  }

  function playIncomingRingChime() {
    if (state.custCallMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const playTone = (start, dur) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.frequency.value = 440;
        osc2.frequency.value = 480;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.035, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(start);
        osc2.start(start);
        osc1.stop(start + dur);
        osc2.stop(start + dur);
      };
      playTone(now, 0.24);
      playTone(now + 0.34, 0.24);
    } catch (_) {}
  }

  function speakVoiceLine(text) {
    if (state.custCallMuted || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = state.lang === "hi" ? "hi-IN" : "en-IN";
      utter.rate = 0.98;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  function buildNaturalGreeting(shipment) {
    const first = (shipment?.consignee_name || (state.lang === "hi" ? "ग्राहक" : "there")).split(" ")[0];
    const id = shipment?.id || "BD-8849201";
    if (state.lang === "hi") {
      return `नमस्ते ${first}, मैं ब्लू डार्ट डिलीवरी असिस्टेंट बोल रहा हूँ। आपका पार्सल ${id} लेकर पार्टनर दरवाज़े पर पहुंचा है, पर संपर्क नहीं हो पाया। क्या आप अभी घर पर हैं, या गेट या पते में कोई समस्या है?`;
    }
    return `Hi ${first}, this is Blue Dart's delivery assistant calling about shipment ${id}. Our partner is outside your address but couldn't reach your door. Are you home right now, or is there an entry or pin issue?`;
  }

  function answerIncomingCall() {
    const s = state.customerState?.shipment || getSelectedShipment();
    const greeting = buildNaturalGreeting(s);
    state.custCallUiPhase = "active";
    state.custCallMinimized = false;
    state.custCallConnectedAt = Date.now();
    state.custCallDurationSec = 0;
    state.custCallTranscript = [{ who: "ai", text: greeting }];
    state.lastCustomerSig = null;
    speakVoiceLine(greeting);
    renderCustomerScreen();
  }

  async function replyInCall(choice) {
    if (state.custCallUiPhase === "resolving") return;
    const isHi = state.lang === "hi";
    let userLine = "";
    let aiReply = "";
    let outcome = "yes_at_location";

    if (choice === "gate") {
      userLine = t("custReplyGate");
      aiReply = isHi
        ? "ठीक है, मैं अभी आपकी कॉल डिलीवरी पार्टनर से जोड़ रहा हूँ ताकि वे गेट पर आपसे मिल सकें।"
        : "Got it. Connecting you with your delivery partner now and sharing their masked number for gate entry.";
      outcome = "yes_at_location";
    } else if (choice === "pin") {
      userLine = t("custReplyPin");
      aiReply = isHi
        ? "कोई बात नहीं, मैं पार्टनर को आपकी लोकेशन के लिए लाइव कॉल से जोड़ रहा हूँ।"
        : "No problem. Bridging you to your delivery partner now so they can reach your exact door.";
      outcome = "yes_at_location";
    } else {
      userLine = t("custReplyAway");
      aiReply = isHi
        ? "समझ गया। हम अनुपस्थिति साफ़ तौर पर दर्ज कर रहे हैं और पार्सल फिर से शेड्यूल होगा। धन्यवाद।"
        : "Understood. We're confirming your absence cleanly and rescheduling delivery. Thank you.";
      outcome = "no_unavailable";
    }

    state.custCallUiPhase = "resolving";
    state.custCallTranscript = [
      ...state.custCallTranscript,
      { who: "you", text: userLine },
      { who: "ai", text: aiReply },
    ];
    state.lastCustomerSig = null;
    speakVoiceLine(aiReply);
    renderCustomerScreen();

    await new Promise((r) => setTimeout(r, 950));
    await respondAiCall(outcome);
  }

  /* ========================================================================
     PARTNER FLOW ACTIONS
     ======================================================================== */
  function selectStop(id) {
    stopCameraScanner();
    state.selectedShipmentId = id;
    state.customerPinnedId = id;
    state.partnerPhase = "route";
    state.parcelQrVerified = false;
    state.selfieDataUrl = null;
    state.selfieVerified = false;
    state.arrivalResult = null;
    state.photos = {};
    state.waitBonusSeconds = 0;
    state.gateCallLogged = false;
    state.lastActionError = null;
    state.qrActionError = null;
    state.absentError = null;
    state.finalOutcome = null;
    renderAll();
    syncAll();
  }

  function scanParcelManifestQr() {
    state.parcelQrVerified = true;
    renderPartnerScreen();
  }

  async function setTrafficCondition(cond) {
    state.signals.traffic = cond;
    state.trafficLevel = cond;
    writeSignalsToDom();
    try {
      await api("/api/traffic/check", {
        method: "POST",
        body: JSON.stringify({ shipment_id: state.selectedShipmentId, condition: cond }),
      });
    } catch (_) {}
    renderPartnerScreen();
  }

  async function applyTrafficRelief() {
    const s = getSelectedShipment();
    if (!s) return;
    state.lastActionError = null;
    try {
      await api("/api/rider/carryover", {
        method: "POST",
        body: JSON.stringify({ shipment_id: s.id }),
      });
      state.finalOutcome = "carried_over";
      state.partnerPhase = "done";
      await syncAll();
      renderAll();
    } catch (err) {
      state.lastActionError = err.message;
      renderPartnerScreen();
    }
  }

  function startDeliveryRoute() {
    state.routeStartedAt = Date.now();
    state.routeElapsedSec = 0;
    state.routeDistanceKm = 0.0;
    state.routeSpeedKmh = state.trafficLevel === "heavy" ? 14.2 : state.trafficLevel === "light" ? 31.4 : 23.6;
    state.routeProgress = 0.18;
    state.partnerPhase = "transit";
    renderAll();
  }

  function captureVerificationSelfie(fromWebcam = false) {
    const s = getSelectedShipment();
    if (!s) return;
    if (fromWebcam && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: "user" } })
        .then((stream) => {
          const video = document.createElement("video");
          video.srcObject = stream;
          video.play();
          setTimeout(() => {
            const canvas = document.createElement("canvas");
            canvas.width = 480;
            canvas.height = 360;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(video, 0, 0, 480, 360);
            ctx.fillStyle = "rgba(17,24,39,0.85)";
            ctx.fillRect(0, 304, 480, 56);
            ctx.fillStyle = "#f9fafb";
            ctx.font = "500 13px monospace";
            ctx.fillText(`WEBCAM SELFIE · ${s.id} · ${new Date().toLocaleTimeString()}`, 14, 336);
            stream.getTracks().forEach((tr) => tr.stop());
            state.selfieDataUrl = canvas.toDataURL("image/png");
            state.selfieVerified = true;
            renderPartnerScreen();
          }, 500);
        })
        .catch(() => {
          state.selfieDataUrl = createSelfieSnapshot("Vikram S. (#BD-409)", s.id);
          state.selfieVerified = true;
          renderPartnerScreen();
        });
      return;
    }
    state.selfieDataUrl = createSelfieSnapshot("Vikram S. (#BD-409)", s.id);
    state.selfieVerified = true;
    renderPartnerScreen();
  }

  async function tapArrived() {
    const s = getSelectedShipment();
    if (!s) return;

    if (!state.selfieVerified) {
      state.lastActionError = t("selfieRequiredHint");
      renderPartnerScreen();
      return;
    }

    state.lastActionError = null;
    state.partnerPhase = "checking";
    state.checkRunningScore = 0;
    state.checkSteps = [
      { key: "geofence", label: t("chkGeofence"), icon: ICONS.mapPin, status: "pending", detail: "" },
      { key: "speed", label: t("chkSpeed"), icon: ICONS.gauge, status: "pending", detail: "" },
      { key: "selfie", label: t("chkSelfie"), icon: ICONS.userCheck, status: "pending", detail: "" },
      { key: "baro", label: t("chkBarometer"), icon: ICONS.layers, status: "pending", detail: "" },
      { key: "integrity", label: t("chkIntegrity"), icon: ICONS.shield, status: "pending", detail: "" },
    ];
    renderAll();

    const loc = await resolveCurrentLocation();
    state.arrivalLocation = loc;

    let backendRes;
    try {
      backendRes = await api("/api/arrived", {
        method: "POST",
        body: JSON.stringify({
          shipment_id: s.id,
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          flags: {
            rooted: state.signals.rooted,
            bootloader_unlocked: false,
            mock_location: state.signals.mockLocation,
          },
          has_barometer: state.signals.hasBaro,
          pressure_drop_pa: state.signals.lobbyDump ? 2.0 : 48.0,
          is_slightly_late: state.signals.slightlyLate,
          selfie_verified: state.selfieVerified && state.signals.selfieMatch,
          selfie_data_url: state.selfieDataUrl,
        }),
      });
    } catch (err) {
      state.lastActionError = err.message;
      state.partnerPhase = "transit";
      renderAll();
      return;
    }

    state.arrivalResult = backendRes;
    state.lastEventId = backendRes.event_id;

    // ~5.5-second multi-factor staged verification animation (~1s per check)
    const checks = backendRes.checks || {};
    const selfieOk = state.selfieVerified && state.signals.selfieMatch;
    const stepMappings = [
      {
        idx: 0,
        ok: checks.geofence?.status !== "FAIL",
        warn: checks.geofence?.status === "WARN",
        pts: checks.geofence?.score ?? 0,
        detail: checks.geofence?.reason || `${state.signals.distanceM}m from pin`,
      },
      {
        idx: 1,
        ok: checks.speed_timing?.status !== "FAIL",
        warn: checks.speed_timing?.status === "WARN",
        pts: checks.speed_timing?.score ?? 0,
        detail: checks.speed_timing?.reason || "Pace normal",
      },
      {
        idx: 2,
        ok: selfieOk,
        warn: false,
        pts: 0,
        detail: selfieOk ? "Rider face & liveness verified" : "Selfie mismatch — identity unverified",
      },
      {
        idx: 3,
        ok: checks.barometer?.status !== "FAIL",
        warn: checks.barometer?.status === "WARN",
        pts: checks.barometer?.score ?? 0,
        detail: checks.barometer?.reason || "Pressure checked",
      },
      {
        idx: 4,
        ok: checks.device_trust?.status !== "FAIL" && !state.signals.rooted && !state.signals.mockLocation,
        warn: checks.device_trust?.status === "WARN",
        pts: checks.device_trust?.score ?? 0,
        detail: checks.device_trust?.reason || "Device clean",
      },
    ];

    for (let i = 0; i < stepMappings.length; i++) {
      if (state.partnerPhase !== "checking") return; // aborted via reset
      state.checkSteps[i].status = "active";
      renderPartnerScreen();
      await new Promise((r) => setTimeout(r, 1000));
      if (state.partnerPhase !== "checking") return;
      const m = stepMappings[i];
      state.checkSteps[i].status = !m.ok ? "fail" : m.warn ? "warn" : "pass";
      state.checkSteps[i].detail = m.detail;
      state.checkRunningScore = Math.min(backendRes.truth_score, state.checkRunningScore + m.pts);
      if (i === stepMappings.length - 1) {
        state.checkRunningScore = backendRes.truth_score;
      }
      renderPartnerScreen();
    }

    await new Promise((r) => setTimeout(r, 450));
    if (state.partnerPhase !== "checking") return;
    state.partnerPhase = "scored";
    await syncAll();
    renderAll();
  }

  async function chooseCustomerPresence(present) {
    const s = getSelectedShipment();
    if (!s) return;
    state.lastActionError = null;
    try {
      await api("/api/presence", {
        method: "POST",
        body: JSON.stringify({ shipment_id: s.id, customer_present: present }),
      });
      state.partnerPhase = present ? "qrScan" : "absentProof";
      state.qrActionError = null;
      state.absentError = null;
      state.lastCustomerSig = null;
      if (!present) {
        state.lastCallKey = null;
        state.aiRingStartedAt = Date.now();
        state.custCallUiPhase = "incoming";
        state.custCallMinimized = false;
        state.custCallTranscript = [];
      } else {
        state.custCallMinimized = false;
      }
      await syncAll();
      renderAll();
    } catch (err) {
      state.lastActionError = err.message;
      renderPartnerScreen();
    }
  }

  async function simulateQrScan(mode) {
    const s = getSelectedShipment();
    if (!s) return;
    state.qrActionError = null;
    try {
      await api("/api/deliver/simulate", {
        method: "POST",
        body: JSON.stringify({ shipment_id: s.id, mode }),
      });
      stopCameraScanner();
      state.finalOutcome = "delivered";
      state.partnerPhase = "done";
      await syncAll();
      renderAll();
    } catch (err) {
      state.qrActionError = err.message;
      await syncAll();
      renderPartnerScreen();
    }
  }

  async function startCameraScanner() {
    const s = getSelectedShipment();
    if (!s || typeof Html5Qrcode === "undefined") {
      state.qrActionError = "Camera QR library unavailable — use 'Scan active customer QR'.";
      renderPartnerScreen();
      return;
    }
    state.qrScannerRunning = true;
    state.qrActionError = null;
    renderPartnerScreen();

    try {
      state.html5Qr = new Html5Qrcode("partnerQrReader");
      await state.html5Qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 180, height: 180 } },
        async (decodedText) => {
          await stopCameraScanner();
          try {
            await api("/api/deliver", {
              method: "POST",
              body: JSON.stringify({ shipment_id: s.id, qr_token: decodedText }),
            });
            state.finalOutcome = "delivered";
            state.partnerPhase = "done";
            await syncAll();
            renderAll();
          } catch (err) {
            state.qrActionError = err.message;
            renderPartnerScreen();
          }
        },
        () => {}
      );
    } catch (err) {
      state.qrScannerRunning = false;
      state.qrActionError = `Camera unavailable (${err?.message || "permission denied"}). Use 'Scan active customer QR' below.`;
      renderPartnerScreen();
    }
  }

  async function stopCameraScanner() {
    if (state.html5Qr && state.qrScannerRunning) {
      try {
        await state.html5Qr.stop();
        await state.html5Qr.clear();
      } catch (_) {}
    }
    state.html5Qr = null;
    state.qrScannerRunning = false;
  }

  function captureProofPhoto(slotKey, duplicateTest = false) {
    const s = getSelectedShipment();
    if (!s) return;
    const loc = state.arrivalLocation || { lat: s.lat, lng: s.lng, accuracy: 12 };
    let dataUrl;
    if (duplicateTest && Object.values(state.photos).length > 0) {
      // Reuse an existing photo's exact bytes to trigger SHA-256 duplicate-hash detection
      dataUrl = Object.values(state.photos)[0].data_url;
    } else {
      dataUrl = createEvidenceSnapshot(slotKey, s, loc);
    }
    state.photos[slotKey] = {
      slot: slotKey,
      data_url: dataUrl,
      timestamp: Date.now() / 1000,
      lat: loc.lat,
      lng: loc.lng,
      accuracy: loc.accuracy ?? 12,
    };
    state.absentError = null;
    renderPartnerScreen();
  }

  async function logGateCall() {
    const s = getSelectedShipment();
    if (!s) return;
    try {
      await api("/api/call/gate-entry", {
        method: "POST",
        body: JSON.stringify({ shipment_id: s.id }),
      });
      state.gateCallLogged = true;
      await syncAll();
      renderPartnerScreen();
    } catch (err) {
      state.absentError = err.message;
      renderPartnerScreen();
    }
  }

  async function submitUndelivered() {
    const s = getSelectedShipment();
    if (!s) return;
    state.absentError = null;
    const photoList = PHOTO_SLOTS.map((p) => state.photos[p.key]).filter(Boolean);
    if (photoList.length < 4) {
      state.absentError = "All 4 camera photos are required before submitting.";
      renderPartnerScreen();
      return;
    }
    const loc = state.arrivalLocation || (await resolveCurrentLocation());
    try {
      const res = await api("/api/undelivered", {
        method: "POST",
        body: JSON.stringify({
          shipment_id: s.id,
          lat: loc.lat,
          lng: loc.lng,
          accuracy: loc.accuracy,
          flags: {
            rooted: state.signals.rooted,
            bootloader_unlocked: false,
            mock_location: state.signals.mockLocation,
          },
          has_barometer: state.signals.hasBaro,
          pressure_drop_pa: state.signals.lobbyDump ? 2.0 : 48.0,
          is_slightly_late: state.signals.slightlyLate,
          photo_clarity_ok: !state.signals.blurryPhoto,
          selfie_verified: state.selfieVerified && state.signals.selfieMatch,
          photos: photoList,
        }),
      });
      state.arrivalResult = res;
      state.finalOutcome = "undelivered";
      state.partnerPhase = "done";
      await syncAll();
      renderAll();
    } catch (err) {
      state.absentError = err.message;
      await syncAll();
      renderPartnerScreen();
    }
  }

  async function respondAiCall(outcome) {
    const s = state.customerState?.shipment || getSelectedShipment();
    if (!s) return;
    try {
      await api("/api/customer/ai-call/respond", {
        method: "POST",
        body: JSON.stringify({ shipment_id: s.id, outcome }),
      });
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      await syncAll();
      renderAll();
    } catch (err) {
      console.warn(err.message);
    }
  }

  async function resolveSupervisorFlag(eventId, shipmentId, resolution) {
    try {
      await api("/api/supervisor/resolve", {
        method: "POST",
        body: JSON.stringify({ event_id: eventId, shipment_id: shipmentId, resolution }),
      });
      if (
        (resolution === "ai_error_pay" || resolution === "approve_override") &&
        state.selectedShipmentId === shipmentId &&
        state.arrivalResult
      ) {
        state.arrivalResult.can_proceed = true;
        state.arrivalResult.human_needed = false;
        state.arrivalResult.decision = "PASS";
        state.arrivalResult.supervisor_resolution = resolution;
      }
      await syncAll();
      renderAll();
    } catch (err) {
      console.warn(err.message);
    }
  }

  async function resetDemo() {
    await stopCameraScanner();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    try {
      await api("/api/demo/reset", { method: "POST" });
    } catch (_) {}
    state.selectedShipmentId = null;
    state.customerPinnedId = null;
    state.partnerPhase = "select";
    state.parcelQrVerified = false;
    state.routeStartedAt = null;
    state.routeElapsedSec = 0;
    state.routeDistanceKm = 0;
    state.routeSpeedKmh = 0;
    state.routeProgress = 0.14;
    state.selfieDataUrl = null;
    state.selfieVerified = false;
    state.checkSteps = [];
    state.arrivalResult = null;
    state.photos = {};
    state.waitBonusSeconds = 0;
    state.gateCallLogged = false;
    state.lastActionError = null;
    state.qrActionError = null;
    state.absentError = null;
    state.finalOutcome = null;
    state.aiRingStartedAt = null;
    state.lastCallKey = null;
    state.custCallUiPhase = "incoming";
    state.custCallConnectedAt = null;
    state.custCallDurationSec = 0;
    state.custCallMinimized = false;
    state.custCallTranscript = [];
    state.lastCustomerSig = null;
    state.lastQrTokenRendered = null;
    state.signals = {
      rooted: false,
      mockLocation: false,
      selfieMatch: true,
      zeroAcc: false,
      useSimGps: true,
      distanceM: 12,
      hasBaro: true,
      rating: 4.8,
      slightlyLate: false,
      traffic: "moderate",
      blurryPhoto: false,
      lobbyDump: false,
    };
    writeSignalsToDom();
    await syncAll();
    renderAll();
  }

  /* ========================================================================
     RENDERING — CHROME & STATUS STRIP
     ======================================================================== */
  function renderWorkspaceChrome() {
    document.documentElement.lang = state.lang;
    $("hdrBrandTitle").textContent = t("brandTitle");
    $("hdrBrandSub").textContent = t("brandSub");
    $("modeSplitBtn").textContent = t("modeSplit");
    $("modePartnerBtn").textContent = t("modePartner");
    $("modeCustomerBtn").textContent = t("modeCustomer");
    $("lblSupervisorTab").textContent = t("modeSupervisor");
    $("lblSignalsBtn").textContent = t("signals");
    $("lblResetBtn").textContent = t("reset");
    $("lblCreditsMeta").textContent = t("creditsMeta");
    $("lblWalletMeta").textContent = t("walletMeta");
    $("lblRatingMeta").textContent = t("ratingMeta");
    $("stripPayProtected").textContent = t("payProtected");
    $("lblPartnerCap").textContent = t("partnerCap");
    $("lblCustomerCap").textContent = t("customerCap");

    // Signals Drawer Labels
    $("lblSignalsTitle").textContent = t("signalsTitle");
    $("lblSignalsSub").textContent = t("signalsSub");
    $("presetPassBtn").textContent = t("presetPass");
    $("presetDriftBtn").textContent = t("presetDrift");
    $("presetMockBtn").textContent = t("presetMock");
    $("presetRootBtn").textContent = t("presetRoot");
    $("presetTeleportBtn").textContent = t("presetTeleport");
    $("lblGrpDevice").textContent = t("grpDevice");
    $("lblGrpDoorstep").textContent = t("grpDoorstep");
    $("lblGrpRider").textContent = t("grpRider");
    $("lblGrpMedia").textContent = t("grpMedia");
    $("lblSigRooted").textContent = t("sigRooted");
    $("lblSigMock").textContent = t("sigMock");
    if ($("lblSigSelfieOk")) $("lblSigSelfieOk").textContent = t("sigSelfieOk");
    $("lblSigZeroAcc").textContent = t("sigZeroAcc");
    $("lblSigUseSimGps").textContent = t("sigUseSimGps");
    $("lblSigDist").textContent = t("sigDist");
    $("lblSigBaro").textContent = t("sigBaro");
    $("lblSigRating").textContent = t("sigRating");
    $("lblSigLate").textContent = t("sigLate");
    $("lblSigTraffic").textContent = t("sigTraffic");
    $("lblSigBlurry").textContent = t("sigBlurry");
    $("lblSigPressure").textContent = t("sigPressure");
    $("sigSeedImpossibleBtn").textContent = t("sigTeleportBtn");

    // View mode active states
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      const active = btn.dataset.mode === state.viewMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    $("langEnBtn").classList.toggle("active", state.lang === "en");
    $("langHiBtn").classList.toggle("active", state.lang === "hi");

    const dualStage = $("dualStage");
    const supDeck = $("supervisorDeck");
    const pInst = $("partnerInstance");
    const cInst = $("customerInstance");

    if (state.viewMode === "supervisor") {
      dualStage.classList.add("hidden");
      supDeck.classList.remove("hidden");
    } else {
      dualStage.classList.remove("hidden");
      supDeck.classList.add("hidden");
      if (state.viewMode === "split") {
        dualStage.classList.remove("single-col");
        pInst.classList.remove("hidden");
        cInst.classList.remove("hidden");
      } else if (state.viewMode === "partner") {
        dualStage.classList.add("single-col");
        pInst.classList.remove("hidden");
        cInst.classList.add("hidden");
      } else {
        dualStage.classList.add("single-col");
        pInst.classList.add("hidden");
        cInst.classList.remove("hidden");
      }
    }

    // Telemetry strip
    $("stripCredits").textContent = String(state.riderCredits);
    $("stripWallet").textContent = `₹${Number(state.waitingWalletRs).toFixed(2)}`;
    $("stripRating").textContent = `${state.riderRating.toFixed(1)} ★`;
    $("stripPayProtected").classList.toggle("hidden", !state.dailyPayProtected);

    const pendingCount = state.dashboard?.summary?.pending_reviews ?? 0;
    const badge = $("hdrPendingBadge");
    if (pendingCount > 0) {
      badge.textContent = String(pendingCount);
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }

    // Waybill step bar
    const flagged =
      state.partnerPhase === "scored" &&
      state.arrivalResult &&
      !state.arrivalResult.can_proceed;
    const stepIdx =
      state.partnerPhase === "select" || state.partnerPhase === "route"
        ? 0
        : state.partnerPhase === "transit"
        ? 1
        : state.partnerPhase === "done"
        ? 3
        : 2;
    const steps = [
      { label: t("wbAssigned"), state: stepIdx > 0 ? "done" : "current" },
      { label: t("wbTransit"), state: stepIdx > 1 ? "done" : stepIdx === 1 ? "current" : "" },
      {
        label: flagged ? t("wbFlagged") : t("wbProvisional"),
        state: flagged ? "flagged" : stepIdx > 2 ? "done" : stepIdx === 2 ? "current" : "",
      },
      { label: t("wbVerified"), state: stepIdx === 3 ? "done" : "" },
    ];
    $("waybillTrack").innerHTML = steps
      .map(
        (st, idx) =>
          `${idx > 0 ? `<span class="waybill-sep" aria-hidden="true">/</span>` : ""}
           <span class="waybill-step ${st.state}">${esc(st.label)}</span>`
      )
      .join("");

    // Instance caption pills
    const pBadge = $("partnerCapBadge");
    const pDot = $("partnerCapDot");
    const cBadge = $("customerCapBadge");
    const cDot = $("customerCapDot");

    const phasePillMap = {
      select: [t("wbAssigned"), "pill", "accent"],
      route: [getSelectedShipment()?.id || "Route", "pill pill-accent", "accent"],
      transit: [t("wbTransit"), "pill pill-accent", "accent"],
      checking: ["Checking", "pill pill-warn", "warn"],
      scored: [flagged ? "Flagged" : "Verified", flagged ? "pill pill-bad" : "pill pill-ok", flagged ? "bad" : "ok"],
      askPresent: ["Presence", "pill pill-accent", "accent"],
      qrScan: ["QR Scanner", "pill pill-ok", "ok"],
      absentProof: ["4 Photos + Wait", "pill pill-warn", "warn"],
      done: ["Complete", "pill pill-ok", "ok"],
    };
    const [pText, pCls, pDotCls] = phasePillMap[state.partnerPhase] || ["Idle", "pill", "accent"];
    pBadge.textContent = pText;
    pBadge.className = pCls;
    pDot.className = `status-dot ${pDotCls}`;

    const custQr = state.customerState?.active_qr;
    const custAi = state.customerState?.ai_call;
    if (custAi?.status === "RINGING") {
      cBadge.textContent = state.custCallUiPhase === "incoming" ? "Incoming call" : "In AI call";
      cBadge.className = state.custCallUiPhase === "incoming" ? "pill pill-warn" : "pill pill-ok";
      cDot.className = state.custCallUiPhase === "incoming" ? "status-dot warn" : "status-dot ok";
    } else if (custQr) {
      cBadge.textContent = `QR live (${custQr.seconds_remaining}s)`;
      cBadge.className = "pill pill-ok";
      cDot.className = "status-dot ok";
    } else if (custAi?.status === "BRIDGED_TO_RIDER") {
      cBadge.textContent = "Call bridged";
      cBadge.className = "pill pill-accent";
      cDot.className = "status-dot accent";
    } else {
      cBadge.textContent = "QR blank";
      cBadge.className = "pill";
      cDot.className = "status-dot";
    }
  }

  /* ========================================================================
     RENDERING — ROUTE MAP SVG
     ======================================================================== */
  function routeCoordsAt(progress) {
    const pt = Math.max(0.08, Math.min(0.98, progress));
    const u = 1 - pt;
    const x =
      u * u * u * 44 +
      3 * u * u * pt * 134 +
      3 * u * pt * pt * 214 +
      pt * pt * pt * 316;
    const y =
      u * u * u * 186 +
      3 * u * u * pt * 158 +
      3 * u * pt * pt * 104 +
      pt * pt * pt * 68;
    return { x, y };
  }

  function renderRouteSvg(shipment, progress, traffic) {
    const trafficColorMap = { light: "#1e8e3e", moderate: "#f9ab00", heavy: "#d93025" };
    const trafficStroke = trafficColorMap[traffic] || "#f9ab00";
    const etaMins = traffic === "heavy" ? 18 : traffic === "light" ? 7 : 11;
    const remKm = Math.max(0.1, (1 - progress) * 2.4).toFixed(1);
    const { x: rx, y: ry } = routeCoordsAt(progress);

    const areaTag = esc((shipment.address.split(",")[2] || shipment.address.split(",")[1] || "Sector").trim());
    const vb =
      state.mapZoom > 1.15
        ? "140 24 235 145"
        : state.mapZoom < 0.9
        ? "-24 -14 428 262"
        : "0 0 380 236";

    return `
      <div class="gmap-frame">
        <svg viewBox="${vb}" role="img" aria-label="Google Maps style delivery navigation map">
          <!-- Dark map base -->
          <rect x="-40" y="-40" width="460" height="320" fill="#1d222a" />

          <!-- Coastal/creek water feature -->
          <path d="M -20 32 Q 56 54 96 18 T 192 -10 L -20 -10 Z" fill="#152538" />

          <!-- Parks & green zones -->
          <polygon points="108,28 182,22 188,68 114,74" fill="#1d3126" rx="4" />
          <polygon points="242,148 334,140 342,198 250,206" fill="#1d3126" />
          <text x="148" y="52" text-anchor="middle" font-size="8" fill="#5e9a78" font-family="IBM Plex Sans, sans-serif">${areaTag} Park</text>

          <!-- Urban building footprints -->
          <g fill="#242a34">
            <rect x="26" y="88" width="44" height="28" rx="3" />
            <rect x="82" y="92" width="38" height="24" rx="3" />
            <rect x="132" y="102" width="46" height="30" rx="3" />
            <rect x="194" y="42" width="42" height="26" rx="3" />
            <rect x="248" y="34" width="38" height="22" rx="3" />
            <rect x="200" y="138" width="32" height="38" rx="3" />
            <rect x="92" y="182" width="54" height="28" rx="3" />
            <rect x="336" y="92" width="34" height="34" rx="3" />
          </g>

          <!-- Secondary streets -->
          <g stroke="#2d3543" stroke-width="5" stroke-linecap="round">
            <line x1="-20" y1="126" x2="400" y2="108" />
            <line x1="-20" y1="78" x2="400" y2="62" />
            <line x1="76" y1="-10" x2="64" y2="246" />
            <line x1="186" y1="-10" x2="178" y2="246" />
            <line x1="286" y1="-10" x2="296" y2="246" />
          </g>

          <!-- Major highway (Google Maps dark amber casing) -->
          <path d="M -20 206 L 154 148 L 398 52" fill="none" stroke="#151920" stroke-width="14" stroke-linecap="round" />
          <path d="M -20 206 L 154 148 L 398 52" fill="none" stroke="#6d5628" stroke-width="9" stroke-linecap="round" />

          <!-- Arterial avenues -->
          <path d="M 38 196 L 38 118 L 184 74 L 352 146" fill="none" stroke="#161a21" stroke-width="10" stroke-linejoin="round" />
          <path d="M 38 196 L 38 118 L 184 74 L 352 146" fill="none" stroke="#394354" stroke-width="6.5" stroke-linejoin="round" />

          <!-- Street labels -->
          <text x="118" y="114" font-size="8" fill="#8b95a7" transform="rotate(-3 118 114)" font-family="IBM Plex Sans, sans-serif">Link Rd</text>
          <text x="234" y="112" font-size="8" fill="#c5ab70" transform="rotate(-21 234 112)" font-family="IBM Plex Sans, sans-serif">Express Hwy</text>
          <text x="256" y="190" font-size="8" fill="#8b95a7" font-family="IBM Plex Sans, sans-serif">${areaTag}</text>

          <!-- Soft pin-drift tolerance (400m) & strict geofence (100m) -->
          <circle cx="316" cy="68" r="44" fill="#4285F4" fill-opacity="0.08" stroke="#60a5fa" stroke-dasharray="4 3" stroke-width="1.2" />
          <circle cx="316" cy="68" r="18" fill="#4cc38a" fill-opacity="0.16" stroke="#4cc38a" stroke-width="1.4" />

          <!-- Google Maps navigation route line + live traffic overlay -->
          <path d="M 44 186 C 134 158 214 104 316 68" fill="none" stroke="#174ea6" stroke-width="9.5" stroke-linecap="round" />
          <path d="M 44 186 C 134 158 214 104 316 68" fill="none" stroke="#4285F4" stroke-width="5.5" stroke-linecap="round" />
          <path d="M 156 144 C 204 118 248 94 292 77" fill="none" stroke="${trafficStroke}" stroke-width="5.5" stroke-linecap="round" />

          <!-- Origin hub dot -->
          <circle cx="44" cy="186" r="5" fill="#ededed" stroke="#1d222a" stroke-width="2" />

          <!-- Google Maps Red Teardrop Pin -->
          <g transform="translate(316,68)">
            <ellipse cx="0" cy="1" rx="6" ry="2.2" fill="rgba(0,0,0,0.45)" />
            <path d="M 0 0 C -6 -9 -10 -14 -10 -19 A 10 10 0 1 1 10 -19 C 10 -14 6 -9 0 0 Z" fill="#ea4335" stroke="#ffffff" stroke-width="1.5" />
            <circle cx="0" cy="-19" r="3.6" fill="#7f1d1d" />
          </g>

          <!-- Google Maps Blue Navigation Arrow Puck -->
          <g id="gmapPuck" transform="translate(${rx.toFixed(1)}, ${ry.toFixed(1)})">
            <circle cx="0" cy="0" r="14" fill="#4285F4" fill-opacity="0.24" />
            <circle cx="0" cy="0" r="8" fill="#4285F4" stroke="#ffffff" stroke-width="2" />
            <polygon points="0,-5 3.6,3.2 0,1.4 -3.6,3.2" fill="#ffffff" transform="rotate(68)" />
          </g>

          <!-- Scale bracket -->
          <g transform="translate(12, 220)">
            <path d="M 0 -4 L 0 0 L 42 0 L 42 -4" fill="none" stroke="#a1a1a6" stroke-width="1.2" />
            <text x="48" y="0" font-size="9" fill="#a1a1a6" font-family="IBM Plex Mono, monospace">100 m · Maps</text>
          </g>
        </svg>

        <div class="gmap-eta-pill">
          <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${trafficStroke};"></span>
          <span class="tnum">${etaMins} min · ${remKm} km</span>
        </div>

        <div class="gmap-controls">
          <button type="button" class="gmap-ctrl-btn" id="pMapZoomIn" aria-label="Zoom in map">+</button>
          <button type="button" class="gmap-ctrl-btn" id="pMapZoomOut" aria-label="Zoom out map">−</button>
        </div>

        <div class="map-footer">
          <span class="mono tnum">${shipment.lat.toFixed(4)}, ${shipment.lng.toFixed(4)}</span>
          <span>100m geofence · 400m pin drift</span>
        </div>
      </div>`;
  }

  /* ========================================================================
     RENDERING — PARTNER SCREEN
     ======================================================================== */
  function renderPartnerScreen() {
    const root = $("partnerScreen");
    if (!root) return;
    const s = getSelectedShipment();
    const ph = state.partnerPhase;

    if (ph === "select") {
      root.innerHTML = `
        <div class="app-bar">
          <div>
            <div class="app-bar-title">${esc(t("partnerTitle"))}</div>
            <div class="app-bar-sub">${esc(t("partnerSelectSub"))}</div>
          </div>
          <span class="pill pill-accent tnum">${state.shipments.length} stops</span>
        </div>
        <div class="screen-body">
          <div class="card-box subtle">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <div>
                <div style="font-size:13px; font-weight:500;">${esc(t("chooseCustomerTitle"))}</div>
                <div style="font-size:12px; color:var(--ink-muted);">Click any stop to open route &amp; verification</div>
              </div>
              <span class="pill">${state.riderRating.toFixed(1)} ★</span>
            </div>
          </div>
          <div class="stop-list">
            ${state.shipments
              .map((item) => {
                const badgeCls =
                  item.status === "DELIVERED"
                    ? "pill-ok"
                    : item.status === "UNDELIVERED" || item.status === "CARRIED_OVER"
                    ? "pill-warn"
                    : "pill-accent";
                return `
                  <button type="button" class="stop-row ${item.id === s?.id ? "selected" : ""}" data-select-stop="${esc(item.id)}">
                    <div style="min-width:0;">
                      <div class="stop-name">${esc(item.consignee_name)}</div>
                      <div class="stop-addr">${esc(item.address)}</div>
                      <div class="stop-meta">
                        <span class="mono">${esc(item.id)}</span>
                        <span>·</span>
                        <span>${esc(item.cod_amount)}</span>
                      </div>
                    </div>
                    <span class="pill ${badgeCls}">${esc(item.status)}</span>
                  </button>`;
              })
              .join("")}
          </div>
        </div>`;
      root.querySelectorAll("[data-select-stop]").forEach((btn) => {
        btn.addEventListener("click", () => selectStop(btn.dataset.selectStop));
      });
      return;
    }

    if (!s) return;

    if (ph === "route") {
      const trafficLabel =
        state.trafficLevel === "heavy"
          ? t("trafficHeavy")
          : state.trafficLevel === "light"
          ? t("trafficLight")
          : t("trafficModerate");
      const trafficPillCls =
        state.trafficLevel === "heavy" ? "pill-bad" : state.trafficLevel === "light" ? "pill-ok" : "pill-warn";

      root.innerHTML = `
        <div class="app-bar">
          <div>
            <div class="app-bar-title">${esc(s.consignee_name)}</div>
            <div class="app-bar-sub mono">${esc(s.id)} · ${esc(s.cod_amount)}</div>
          </div>
          <button type="button" class="btn btn-outline btn-compact" id="pBackToStops">${esc(t("backToStops"))}</button>
        </div>
        <div class="screen-body">
          ${state.lastActionError ? `<div class="notice notice-bad">${esc(state.lastActionError)}</div>` : ""}

          ${renderRouteSvg(s, 0.08, state.trafficLevel)}

          <div class="card-box">
            <div style="font-size:13px; color:var(--ink-secondary);">${esc(s.address)}</div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <span style="font-size:12px; color:var(--ink-muted);">${esc(t("trafficFeedLabel"))}</span>
              <div style="display:flex; align-items:center; gap:6px;">
                <span class="pill ${trafficPillCls}">${esc(trafficLabel)}</span>
                <select id="pTrafficSelect" class="field-input" style="width:auto; min-height:30px; padding:2px 8px; font-size:12px;">
                  <option value="light" ${state.trafficLevel === "light" ? "selected" : ""}>Light</option>
                  <option value="moderate" ${state.trafficLevel === "moderate" ? "selected" : ""}>Moderate</option>
                  <option value="heavy" ${state.trafficLevel === "heavy" ? "selected" : ""}>Heavy</option>
                </select>
              </div>
            </div>
            ${
              state.trafficLevel === "heavy" && s.status === "OUT_FOR_DELIVERY"
                ? `<div class="notice notice-warn">
                     <div style="font-weight:500;">${esc(t("reliefBannerTitle"))}</div>
                     <div style="font-size:12px;">${esc(t("reliefBannerBody"))}</div>
                     <button type="button" class="btn btn-warn btn-compact" id="pShedOrderBtn" style="margin-top:8px;">${esc(t("shedOrderBtn"))}</button>
                   </div>`
                : ""
            }
          </div>

          <div class="card-box subtle">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <div style="display:flex; align-items:center; gap:8px;">
                ${ICONS.qr}
                <div>
                  <div style="font-size:13px; font-weight:500;">${esc(state.parcelQrVerified ? t("parcelScanned") : t("scanParcelQr"))}</div>
                  <div style="font-size:12px; color:var(--ink-muted);">AWB ${esc(s.id)}</div>
                </div>
              </div>
              <button type="button" class="btn ${state.parcelQrVerified ? "btn-ok" : "btn-outline"} btn-compact" id="pScanParcelBtn">
                ${state.parcelQrVerified ? ICONS.check : ICONS.qr}
              </button>
            </div>
          </div>

          <button type="button" class="btn btn-primary" id="pStartDeliveryBtn">${esc(t("startDeliveryBtn"))}</button>
        </div>`;

      $("pBackToStops").addEventListener("click", () => {
        state.partnerPhase = "select";
        renderAll();
      });
      $("pTrafficSelect").addEventListener("change", (e) => setTrafficCondition(e.target.value));
      $("pScanParcelBtn").addEventListener("click", scanParcelManifestQr);
      $("pStartDeliveryBtn").addEventListener("click", startDeliveryRoute);
      if ($("pMapZoomIn")) $("pMapZoomIn").addEventListener("click", () => { state.mapZoom = Math.min(1.3, state.mapZoom + 0.25); renderPartnerScreen(); });
      if ($("pMapZoomOut")) $("pMapZoomOut").addEventListener("click", () => { state.mapZoom = Math.max(0.85, state.mapZoom - 0.25); renderPartnerScreen(); });
      if ($("pShedOrderBtn")) $("pShedOrderBtn").addEventListener("click", applyTrafficRelief);
      return;
    }

    if (ph === "transit") {
      root.innerHTML = `
        <div class="app-bar">
          <div>
            <div class="app-bar-title">${esc(s.consignee_name)}</div>
            <div class="app-bar-sub mono">${esc(s.id)} · ${esc(t("wbTransit"))}</div>
          </div>
          <button type="button" class="btn btn-outline btn-compact" id="pBackRouteBtn">${esc(t("backToStops"))}</button>
        </div>
        <div class="screen-body">
          <!-- Top live delivery timer HUD -->
          <div class="transit-hud">
            <div class="transit-hud-top">
              <span>${esc(t("hudStarted"))}</span>
              <span class="mono tnum" id="pHudClock">${fmtClock(state.routeElapsedSec)}</span>
            </div>
            <div class="hud-metrics">
              <div class="hud-metric">
                <div class="hud-metric-label">${esc(t("hudStarted"))}</div>
                <div class="hud-metric-val" id="pHudTimeVal">${fmtClock(state.routeElapsedSec)}</div>
              </div>
              <div class="hud-metric">
                <div class="hud-metric-label">${esc(t("hudDistance"))}</div>
                <div class="hud-metric-val" id="pHudDistVal">${state.routeDistanceKm.toFixed(2)} km</div>
              </div>
              <div class="hud-metric">
                <div class="hud-metric-label">${esc(t("hudSpeed"))}</div>
                <div class="hud-metric-val" id="pHudSpeedVal">${state.routeSpeedKmh.toFixed(1)} km/h</div>
              </div>
            </div>
          </div>

          ${state.lastActionError ? `<div class="notice notice-bad">${esc(state.lastActionError)}</div>` : ""}

          ${renderRouteSvg(s, state.routeProgress, state.trafficLevel)}

          <!-- Partner Verification Selfie -->
          <div class="card-box">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <div>
                <div style="font-size:13px; font-weight:500;">${esc(t("selfieCardTitle"))}</div>
                <div style="font-size:12px; color:var(--ink-muted);">${esc(t("selfieCardSub"))}</div>
              </div>
              ${
              state.selfieVerified
                ? `<span class="pill pill-ok">${esc(t("selfieVerifiedTag"))}</span>`
                : `<span class="pill pill-warn">Mandatory</span>`
            }
            </div>
            ${
              state.selfieDataUrl
                ? `<div style="display:flex; align-items:center; gap:12px;">
                     <img src="${state.selfieDataUrl}" alt="Partner verification selfie" style="width:76px; height:58px; border-radius:8px; object-fit:cover; border:1px solid var(--hairline);" />
                     <div style="display:flex; gap:8px; flex:1;">
                       <button type="button" class="btn btn-outline btn-compact" id="pSelfieQuickBtn">${esc(t("retakeSelfieBtn"))}</button>
                       <button type="button" class="btn btn-outline btn-compact" id="pSelfieCamBtn">${esc(t("useCamBtn"))}</button>
                     </div>
                   </div>`
                : `<div class="btn-grid-2">
                     <button type="button" class="btn btn-secondary btn-compact" style="width:100%;" id="pSelfieQuickBtn">${ICONS.camera} ${esc(t("captureSelfieBtn"))}</button>
                     <button type="button" class="btn btn-outline btn-compact" style="width:100%;" id="pSelfieCamBtn">${esc(t("useCamBtn"))}</button>
                   </div>`
            }
          </div>

          ${!state.selfieVerified ? `<div style="font-size:12px; color:var(--warn); text-align:center;">${esc(t("selfieRequiredHint"))}</div>` : ""}

          <button type="button" class="btn btn-primary" id="pArrivedBtn" ${!state.selfieVerified ? "disabled" : ""}>${ICONS.mapPin} ${esc(t("arrivedBtn"))}</button>
        </div>`;

      $("pBackRouteBtn").addEventListener("click", () => {
        state.partnerPhase = "route";
        renderAll();
      });
      if ($("pMapZoomIn")) $("pMapZoomIn").addEventListener("click", () => { state.mapZoom = Math.min(1.3, state.mapZoom + 0.25); renderPartnerScreen(); });
      if ($("pMapZoomOut")) $("pMapZoomOut").addEventListener("click", () => { state.mapZoom = Math.max(0.85, state.mapZoom - 0.25); renderPartnerScreen(); });
      $("pSelfieQuickBtn").addEventListener("click", () => captureVerificationSelfie(false));
      $("pSelfieCamBtn").addEventListener("click", () => captureVerificationSelfie(true));
      $("pArrivedBtn").addEventListener("click", tapArrived);
      return;
    }

    if (ph === "checking") {
      const doneCount = state.checkSteps.filter((st) => st.status !== "pending" && st.status !== "active").length;
      const pct = Math.round((doneCount / Math.max(1, state.checkSteps.length)) * 100);
      const stepsMarkup = state.checkSteps
        .map((st) => {
          const statusText =
            st.status === "pass"
              ? "Pass"
              : st.status === "warn"
              ? "Warn"
              : st.status === "fail"
              ? "Flag"
              : st.status === "active"
              ? "Checking"
              : "Queued";
          const pillCls =
            st.status === "pass"
              ? "pill-ok"
              : st.status === "warn"
              ? "pill-warn"
              : st.status === "fail"
              ? "pill-bad"
              : st.status === "active"
              ? "pill-accent"
              : "";
          return `
            <div class="check-row ${st.status}">
              <div class="check-row-left">
                <div class="check-icon-box">${st.icon}</div>
                <div style="min-width:0;">
                  <div class="check-title">${esc(st.label)}</div>
                  ${st.detail ? `<div class="check-sub">${esc(st.detail)}</div>` : ""}
                </div>
              </div>
              <span class="pill ${pillCls}">${statusText}</span>
            </div>`;
        })
        .join("");

      const scoreMarkup = `
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:13px; color:var(--ink-secondary);">${esc(t("gateScoreLabel"))}</span>
          <span class="mono tnum" style="font-size:20px; font-weight:500;">${state.checkRunningScore} / 100</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%;"></div>
        </div>
        <div style="font-size:12px; color:var(--ink-muted);">${esc(t("gateThresholdLabel"))} · ${pct}%</div>`;

      const existingSteps = $("gateStepsList");
      const existingScore = $("gateScoreBox");
      if (existingSteps && existingScore) {
        existingSteps.innerHTML = stepsMarkup;
        existingScore.innerHTML = scoreMarkup;
        return;
      }

      root.innerHTML = `
        <div class="gate-overlay" role="dialog" aria-label="${esc(t("gateTitle"))}">
          <div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px;">
              <span class="pill pill-accent">Provisional</span>
              <span class="mono tnum" style="font-size:12px; color:var(--ink-muted);">${esc(s.id)}</span>
            </div>
            <h2 style="font-size:18px; font-weight:500; margin:8px 0 4px;">${esc(t("gateTitle"))}</h2>
            <p style="font-size:13px; color:var(--ink-secondary); margin:0 0 16px;">${esc(t("gateSub"))}</p>
            <div id="gateStepsList" style="display:flex; flex-direction:column; gap:8px;">${stepsMarkup}</div>
          </div>
          <div id="gateScoreBox" class="card-box subtle">${scoreMarkup}</div>
        </div>`;
      return;
    }

    if (ph === "scored") {
      const res = state.arrivalResult;
      if (!res) return;
      const clearedBySup = Boolean(res.supervisor_resolution);
      const canProceed = Boolean(res.can_proceed);
      const checksList = Object.values(res.checks || {});

      root.innerHTML = `
        <div class="app-bar">
          <div>
            <div class="app-bar-title">${esc(s.consignee_name)}</div>
            <div class="app-bar-sub mono">${esc(s.id)}</div>
          </div>
          <span class="pill ${canProceed ? "pill-ok" : "pill-bad"} tnum">Score ${res.truth_score}/100</span>
        </div>
        <div class="screen-body">
          <div class="notice ${clearedBySup ? "notice-ok" : canProceed ? "notice-ok" : "notice-bad"}">
            <div style="font-weight:500;">
              ${esc(clearedBySup ? t("resClearedTitle") : canProceed ? t("resPassTitle") : t("resFlagTitle"))}
            </div>
            <div style="font-size:12px;">
              ${esc(clearedBySup ? t("resClearedBody") : canProceed ? t("resPassBody") : t("resFlagBody"))}
            </div>
          </div>

          ${
            !canProceed && res.triggered_by?.length
              ? `<div class="card-box subtle">
                   <div class="section-heading">Triggered flags</div>
                   ${res.triggered_by.map((r) => `<div style="font-size:12px; color:var(--bad);">· ${esc(r)}</div>`).join("")}
                 </div>`
              : ""
          }

          <div style="display:flex; flex-direction:column; gap:8px;">
            ${checksList
              .map((c) => {
                const cls = c.status === "PASS" ? "pass" : c.status === "WARN" ? "warn" : "fail";
                const pill = c.status === "PASS" ? "pill-ok" : c.status === "WARN" ? "pill-warn" : "pill-bad";
                return `
                  <div class="check-row ${cls}">
                    <div style="min-width:0;">
                      <div class="check-title">${esc(c.name)}</div>
                      <div class="check-sub">${esc(c.reason)}</div>
                    </div>
                    <span class="pill ${pill} mono tnum">${c.score}/${c.max_score}</span>
                  </div>`;
              })
              .join("")}
          </div>

          ${
            canProceed
              ? `<button type="button" class="btn btn-primary" id="pContinuePresenceBtn">${esc(t("continuePresenceBtn"))}</button>`
              : `<div style="display:flex; flex-direction:column; gap:8px;">
                   <button type="button" class="btn btn-bad" id="pOpenSupBtn">${ICONS.shield} ${esc(t("openSupervisorBtn"))}</button>
                   <button type="button" class="btn btn-outline" id="pRetryArrivedBtn">${esc(t("backToStops"))}</button>
                 </div>`
          }
        </div>`;

      if ($("pContinuePresenceBtn")) {
        $("pContinuePresenceBtn").addEventListener("click", () => {
          state.partnerPhase = "askPresent";
          renderAll();
        });
      }
      if ($("pOpenSupBtn")) {
        $("pOpenSupBtn").addEventListener("click", () => {
          state.viewMode = "supervisor";
          renderAll();
        });
      }
      if ($("pRetryArrivedBtn")) {
        $("pRetryArrivedBtn").addEventListener("click", () => {
          state.partnerPhase = "select";
          renderAll();
        });
      }
      return;
    }

    if (ph === "askPresent") {
      root.innerHTML = `
        <div class="app-bar">
          <div>
            <div class="app-bar-title">${esc(s.consignee_name)}</div>
            <div class="app-bar-sub mono">${esc(s.id)} · ${esc(t("wbProvisional"))}</div>
          </div>
          <span class="pill pill-ok tnum">Score ${state.arrivalResult?.truth_score ?? 100}</span>
        </div>
        <div class="screen-body" style="justify-content:center;">
          <div class="card-box">
            <h2 style="font-size:18px; font-weight:500; margin:0;">${esc(t("presenceTitle"))}</h2>
            <p style="font-size:13px; color:var(--ink-secondary); margin:0;">${esc(t("presenceSub"))}</p>
            ${state.lastActionError ? `<div class="notice notice-bad">${esc(state.lastActionError)}</div>` : ""}
            <div style="display:flex; flex-direction:column; gap:10px; margin-top:4px;">
              <button type="button" class="btn btn-ok" id="pYesPresentBtn">${ICONS.check} ${esc(t("presenceYes"))}</button>
              <button type="button" class="btn btn-warn" id="pNoPresentBtn">${ICONS.alert} ${esc(t("presenceNo"))}</button>
            </div>
          </div>
        </div>`;

      $("pYesPresentBtn").addEventListener("click", () => chooseCustomerPresence(true));
      $("pNoPresentBtn").addEventListener("click", () => chooseCustomerPresence(false));
      return;
    }

    if (ph === "qrScan") {
      root.innerHTML = `
        <div class="app-bar">
          <div>
            <div class="app-bar-title">${esc(t("qrScanTitle"))}</div>
            <div class="app-bar-sub mono">${esc(s.id)} · Path A</div>
          </div>
          <span class="pill pill-ok">QR live on Customer</span>
        </div>
        <div class="screen-body">
          <p style="font-size:13px; color:var(--ink-secondary); margin:0;">${esc(t("qrScanSub"))}</p>

          <div class="scanner-viewport">
            <div id="partnerQrReader" style="width:100%;"></div>
            ${
              state.qrScannerRunning
                ? ""
                : `<div class="scanner-reticle">
                     <div class="scanner-beam"></div>
                     <span class="mono" style="font-size:12px; color:#d1fae5;">Ready to scan</span>
                   </div>`
            }
          </div>

          ${state.qrActionError ? `<div class="notice notice-bad">${esc(state.qrActionError)}</div>` : ""}

          <button type="button" class="btn btn-primary" id="pSimValidQrBtn">${ICONS.qr} ${esc(t("simScanValid"))}</button>
          <div class="btn-grid-2">
            <button type="button" class="btn btn-outline btn-compact" style="width:100%;" id="pCamToggleBtn">
              ${esc(state.qrScannerRunning ? t("stopCamScan") : t("openCamScan"))}
            </button>
            <button type="button" class="btn btn-outline btn-compact" style="width:100%;" id="pChangePresenceBtn">${esc(t("changePresence"))}</button>
          </div>
          <div class="btn-grid-2">
            <button type="button" class="btn btn-secondary btn-compact" style="width:100%;" id="pSimExpiredBtn">${esc(t("simScanExpired"))}</button>
            <button type="button" class="btn btn-secondary btn-compact" style="width:100%;" id="pSimTamperedBtn">${esc(t("simScanTampered"))}</button>
          </div>
        </div>`;

      $("pSimValidQrBtn").addEventListener("click", () => simulateQrScan("valid"));
      $("pSimExpiredBtn").addEventListener("click", () => simulateQrScan("expired"));
      $("pSimTamperedBtn").addEventListener("click", () => simulateQrScan("tampered"));
      $("pCamToggleBtn").addEventListener("click", () => {
        if (state.qrScannerRunning) {
          stopCameraScanner().then(renderPartnerScreen);
        } else {
          startCameraScanner();
        }
      });
      $("pChangePresenceBtn").addEventListener("click", () => {
        stopCameraScanner();
        state.partnerPhase = "askPresent";
        renderAll();
      });
      return;
    }

    if (ph === "absentProof") {
      const wt = state.customerState?.waiting_timer || { elapsed_s: 0, amount_rs: 0 };
      const totalSec = Math.min(600, Math.round((wt.elapsed_s || 0) + state.waitBonusSeconds));
      const waitRupees = Math.min(50, (totalSec / 60) * 5).toFixed(2);
      const ai = state.customerState?.ai_call;
      const capturedCount = PHOTO_SLOTS.filter((p) => Boolean(state.photos[p.key])).length;

      let aiBannerHtml = `<div class="notice notice-warn">${esc(t("aiRingingPartner"))}</div>`;
      if (ai?.status === "BRIDGED_TO_RIDER") {
        aiBannerHtml = `
          <div class="notice notice-ok">
            <div>${esc(t("aiBridgedPartner"))}</div>
            <button type="button" class="btn btn-ok btn-compact" id="pSwitchToQrBtn" style="margin-top:8px;">${esc(t("switchToQrBtn"))}</button>
          </div>`;
      } else if (ai?.status === "CONFIRMED_UNAVAILABLE") {
        aiBannerHtml = `<div class="notice notice-accent">${esc(t("aiAwayPartner"))}</div>`;
      }

      root.innerHTML = `
        <div class="app-bar">
          <div>
            <div class="app-bar-title">${esc(t("absentTitle"))}</div>
            <div class="app-bar-sub mono">${esc(s.id)} · Path B</div>
          </div>
          <span class="pill pill-warn tnum">${capturedCount}/4 photos</span>
        </div>
        <div class="screen-body">
          <!-- Waiting Pay Timer -->
          <div class="card-box subtle">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <div>
                <div style="font-size:13px; font-weight:500;">${esc(t("waitTimerTitle"))}</div>
                <div style="font-size:12px; color:var(--ink-muted);">${esc(t("waitRateSub"))}</div>
              </div>
              <div style="text-align:right;">
                <div class="mono tnum" id="pWaitClock" style="font-size:18px; font-weight:500;">${fmtClock(totalSec)}</div>
                <div class="mono tnum" id="pWaitRupees" style="font-size:13px; color:var(--warn);">₹${waitRupees}</div>
              </div>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-outline btn-compact" id="pFastWaitBtn">${esc(t("fastForwardMin"))}</button>
              <button type="button" class="btn btn-outline btn-compact" id="pGateCallBtn">${ICONS.phone} ${esc(t("gateCallBtn"))}</button>
            </div>
            ${state.gateCallLogged ? `<div style="font-size:12px; color:var(--ok);">${esc(t("gateCallLogged"))}</div>` : ""}
          </div>

          ${aiBannerHtml}

          <!-- 4 Mandatory Camera Photos -->
          <div>
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
              <div>
                <div style="font-size:13px; font-weight:500;">${esc(t("photosHeading"))}</div>
                <div style="font-size:12px; color:var(--ink-muted);">${esc(t("photosSub"))}</div>
              </div>
            </div>
            <div class="photo-grid-4">
              ${PHOTO_SLOTS.map((slot) => {
                const item = state.photos[slot.key];
                const label = state.lang === "hi" ? slot.hi : slot.en;
                return `
                  <div class="photo-slot ${item ? "captured" : ""}">
                    <div class="photo-preview">
                      ${
                        item
                          ? `<img src="${item.data_url}" alt="${esc(label)}" />`
                          : `<span style="font-size:12px;">${ICONS.camera}</span>`
                      }
                    </div>
                    <div class="photo-slot-foot">
                      <div class="photo-slot-label">${esc(label)}</div>
                      <button type="button" class="btn ${item ? "btn-outline" : "btn-secondary"} btn-compact" style="width:100%;" data-cap-slot="${esc(slot.key)}">
                        ${esc(item ? t("capturedTag") : t("capturePhoto"))}
                      </button>
                    </div>
                  </div>`;
              }).join("")}
            </div>
          </div>

          ${state.absentError ? `<div class="notice notice-bad">${esc(state.absentError)}</div>` : ""}

          <div style="display:flex; flex-direction:column; gap:8px;">
            <button type="button" class="btn btn-warn" id="pSubmitUndelBtn" ${capturedCount < 4 ? "disabled" : ""}>
              ${esc(t("submitUndeliveredBtn"))}
            </button>
            <div class="btn-grid-2">
              <button type="button" class="btn btn-outline btn-compact" style="width:100%;" id="pTestDupBtn" ${capturedCount === 0 ? "disabled" : ""}>
                ${esc(t("testDupPhoto"))}
              </button>
              <button type="button" class="btn btn-outline btn-compact" style="width:100%;" id="pMoveNextBtn">
                ${esc(t("moveNextOrderBtn"))}
              </button>
            </div>
          </div>
        </div>`;

      root.querySelectorAll("[data-cap-slot]").forEach((btn) => {
        btn.addEventListener("click", () => captureProofPhoto(btn.dataset.capSlot, false));
      });
      $("pFastWaitBtn").addEventListener("click", async () => {
        try {
          await api("/api/waiting/fast-forward", {
            method: "POST",
            body: JSON.stringify({ shipment_id: s.id, seconds: 60 }),
          });
          await syncAll();
        } catch (_) {
          state.waitBonusSeconds = Math.min(600, state.waitBonusSeconds + 60);
        }
        renderPartnerScreen();
      });
      $("pGateCallBtn").addEventListener("click", logGateCall);
      $("pSubmitUndelBtn").addEventListener("click", submitUndelivered);
      $("pTestDupBtn").addEventListener("click", () => {
        const missing = PHOTO_SLOTS.find((p) => !state.photos[p.key]) || PHOTO_SLOTS[3];
        captureProofPhoto(missing.key, true);
      });
      $("pMoveNextBtn").addEventListener("click", () => {
        const idx = state.shipments.findIndex((x) => x.id === s.id);
        const next = state.shipments[(idx + 1) % state.shipments.length];
        if (next) selectStop(next.id);
      });
      if ($("pSwitchToQrBtn")) {
        $("pSwitchToQrBtn").addEventListener("click", () => chooseCustomerPresence(true));
      }
      return;
    }

    // Done view
    const outcome = state.finalOutcome;
    const doneTitle =
      outcome === "delivered"
        ? t("doneDeliveredTitle")
        : outcome === "carried_over"
        ? t("doneCarryoverTitle")
        : t("doneUndeliveredTitle");
    const doneBody =
      outcome === "delivered"
        ? t("doneDeliveredBody")
        : outcome === "carried_over"
        ? t("doneCarryoverBody")
        : t("doneUndeliveredBody");

    root.innerHTML = `
      <div class="app-bar">
        <div>
          <div class="app-bar-title">${esc(s.consignee_name)}</div>
          <div class="app-bar-sub mono">${esc(s.id)}</div>
        </div>
        <span class="pill pill-ok">${esc(s.status)}</span>
      </div>
      <div class="screen-body" style="justify-content:center;">
        <div class="card-box">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="pill pill-ok">${ICONS.check}</span>
            <h2 style="font-size:18px; font-weight:500; margin:0;">${esc(doneTitle)}</h2>
          </div>
          <p style="font-size:13px; color:var(--ink-secondary); margin:0;">${esc(doneBody)}</p>
          <div class="card-box subtle">
            <div style="display:flex; justify-content:space-between; font-size:12px;">
              <span style="color:var(--ink-muted);">Shipment</span>
              <span class="mono">${esc(s.id)}</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:12px;">
              <span style="color:var(--ink-muted);">Credits earned</span>
              <span class="mono tnum">${state.riderCredits}</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:12px;">
              <span style="color:var(--ink-muted);">Wait pay wallet</span>
              <span class="mono tnum">₹${Number(state.waitingWalletRs).toFixed(2)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-primary" id="pNextStopBtn">${esc(t("nextStopBtn"))}</button>
        </div>
      </div>`;

    $("pNextStopBtn").addEventListener("click", () => {
      state.partnerPhase = "select";
      renderAll();
    });
  }

  /* ========================================================================
     RENDERING — CUSTOMER SCREEN
     ======================================================================== */
  function renderCustomerScreen() {
    const root = $("customerScreen");
    if (!root) return;
    const cs = state.customerState;
    const s = cs?.shipment || getSelectedShipment();
    if (!s) {
      root.innerHTML = `<div class="screen-body"><div class="card-box">Loading shipment…</div></div>`;
      return;
    }

    const activeQr = cs?.active_qr;
    const ai = cs?.ai_call;
    const allList = cs?.all_shipments || state.shipments;

    const sig = JSON.stringify([
      s.id,
      s.status,
      activeQr?.token || "",
      activeQr?.seconds_remaining ?? "",
      ai?.status || "",
      ai?.started_at || "",
      state.lang,
      state.custCallUiPhase,
      state.custCallMinimized,
      state.custCallMuted,
      state.custCallTranscript.length,
      allList.map((x) => `${x.id}:${x.status}`).join(","),
    ]);
    if (sig === state.lastCustomerSig) return;
    state.lastCustomerSig = sig;

    // Build QR section
    let qrHtml;
    if (activeQr) {
      const rem = Math.max(0, activeQr.seconds_remaining ?? 60);
      const pct = Math.min(100, Math.round((rem / (activeQr.ttl_seconds || 60)) * 100));
      qrHtml = `
        <div class="qr-live-box">
          <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
            <span style="font-size:13px; font-weight:500;">${esc(t("custQrTitle"))}</span>
            <span class="pill pill-ok tnum">${esc(t("custQrExpires"))} ${rem}s</span>
          </div>
          <div class="qr-code-frame">
            ${
              activeQr.qr_svg_uri
                ? `<img src="${activeQr.qr_svg_uri}" alt="Delivery verification QR code" style="width:196px; height:196px; display:block;" />`
                : `<div id="custQrCanvasBox" style="width:196px; height:196px;"></div>`
            }
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>
          <div style="display:flex; justify-content:space-between; width:100%; font-size:12px; color:var(--ink-muted);">
            <span class="mono">nonce:${esc(activeQr.nonce_short)}</span>
            <span>60s signed</span>
          </div>
          <p style="font-size:12px; color:var(--ink-secondary); margin:0; text-align:center;">${esc(t("custQrShowNote"))}</p>
        </div>`;
    } else {
      qrHtml = `
        <div class="qr-blank-box">
          <span class="pill">${ICONS.qr} ${esc(t("custQrBlankTitle"))}</span>
          <div style="font-size:12px; color:var(--ink-secondary); max-width:300px;">${esc(t("custQrBlankBody"))}</div>
        </div>`;
    }

    // Build Full-Screen Incoming / Active / Bridged Call Overlay OR Inline Status Card
    let callOverlayHtml = "";
    let aiInlineHtml = "";

    const showCallOverlay =
      !activeQr &&
      !state.custCallMinimized &&
      ai &&
      (ai.status === "RINGING" || ai.status === "BRIDGED_TO_RIDER");

    if (showCallOverlay && ai.status === "RINGING" && state.custCallUiPhase === "incoming") {
      const ringElapsed = state.aiRingStartedAt ? Math.floor((Date.now() - state.aiRingStartedAt) / 1000) : 0;
      const ringNum = ringElapsed >= 15 ? 2 : 1;
      const ringRem = Math.max(1, 15 - (ringElapsed % 15));
      callOverlayHtml = `
        <div class="call-screen" role="dialog" aria-label="${esc(t("custAiIncoming"))}">
          <div class="call-topbar">
            <span>${esc(t("custAiIncoming"))}</span>
            <button type="button" class="btn btn-outline btn-compact" id="cCallMinBtn">${esc(t("custCallMinimize"))}</button>
          </div>

          <div class="call-center">
            <div class="call-avatar-wrap">
              <div class="call-ring-halo" aria-hidden="true"></div>
              <div class="call-avatar live">${ICONS.phone}</div>
            </div>
            <div class="call-caller-name">${esc(t("custAiCaller"))}</div>
            <div class="call-caller-sub mono">${esc(s.id)} · ${esc(s.consignee_name)}</div>
            <div class="call-caller-sub" id="cCallRingSub">Ring ${ringNum}/2 · ${ringRem}s</div>
          </div>

          <div style="display:flex; flex-direction:column; gap:14px;">
            <div class="call-actions-bar">
              <div class="call-action-item">
                <button type="button" class="call-circle-btn decline" id="cCallDeclineBtn" aria-label="${esc(t("custCallDecline"))}">
                  ${ICONS.phoneOff}
                </button>
                <span class="call-action-label">${esc(t("custCallDecline"))}</span>
              </div>
              <div class="call-action-item">
                <button type="button" class="call-circle-btn accept" id="cCallAnswerBtn" aria-label="${esc(t("custCallAnswer"))}">
                  ${ICONS.phone}
                </button>
                <span class="call-action-label">${esc(t("custCallAnswer"))}</span>
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-compact" style="margin:0 auto;" id="cCallTimeoutBtn">
              ${esc(t("custCallNoAnswerLink"))}
            </button>
          </div>
        </div>`;
    } else if (showCallOverlay && ai.status === "RINGING") {
      const resolving = state.custCallUiPhase === "resolving";
      callOverlayHtml = `
        <div class="call-screen" role="dialog" aria-label="${esc(t("custAiConnected"))}">
          <div class="call-topbar">
            <span>${esc(t("custAiConnected"))} · <span class="mono tnum" id="cCallDuration">${fmtClock(state.custCallDurationSec)}</span></span>
            <button type="button" class="btn btn-outline btn-compact" id="cCallMinBtn">${esc(t("custCallMinimize"))}</button>
          </div>

          <div class="call-center" style="padding:4px 0;">
            <div class="call-avatar live" style="width:56px; height:56px;">
              <div class="voice-wave" aria-hidden="true">
                <div class="voice-bar"></div><div class="voice-bar"></div><div class="voice-bar"></div><div class="voice-bar"></div>
              </div>
            </div>
            <div class="call-caller-name" style="font-size:17px;">${esc(t("custAiCaller"))}</div>
            <div class="call-caller-sub mono">${esc(s.id)}</div>
          </div>

          <div class="call-transcript">
            ${state.custCallTranscript
              .map(
                (m) => `
                  <div class="call-msg">
                    <div class="call-msg-who">
                      ${m.who === "ai" ? `<span class="pill pill-accent" style="padding:2px 6px; font-size:11px;">Blue Dart AI</span>` : `<span class="pill" style="padding:2px 6px; font-size:11px;">You</span>`}
                    </div>
                    <div class="call-msg-text">${esc(m.text)}</div>
                  </div>`
              )
              .join("")}
          </div>

          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="call-replies">
              <button type="button" class="call-reply-btn" id="cReplyGateBtn" ${resolving ? "disabled" : ""}>
                <span>${esc(t("custReplyGate"))}</span>
                ${ICONS.mic}
              </button>
              <button type="button" class="call-reply-btn" id="cReplyPinBtn" ${resolving ? "disabled" : ""}>
                <span>${esc(t("custReplyPin"))}</span>
                ${ICONS.mic}
              </button>
              <button type="button" class="call-reply-btn" id="cReplyAwayBtn" ${resolving ? "disabled" : ""}>
                <span>${esc(t("custReplyAway"))}</span>
                ${ICONS.mic}
              </button>
            </div>

            <div class="call-actions-bar" style="gap:24px; padding-top:4px;">
              <div class="call-action-item">
                <button type="button" class="call-circle-btn utility" id="cCallMuteBtn" aria-label="${esc(state.custCallMuted ? t("custCallUnmute") : t("custCallMute"))}">
                  ${state.custCallMuted ? ICONS.volumeOff : ICONS.volume}
                </button>
                <span class="call-action-label">${esc(state.custCallMuted ? t("custCallUnmute") : t("custCallMute"))}</span>
              </div>
              <div class="call-action-item">
                <button type="button" class="call-circle-btn decline" id="cCallEndBtn" aria-label="${esc(t("custCallEnd"))}" ${resolving ? "disabled" : ""}>
                  ${ICONS.phoneOff}
                </button>
                <span class="call-action-label">${esc(t("custCallEnd"))}</span>
              </div>
              <div class="call-action-item">
                <button type="button" class="call-circle-btn utility" id="cCallReplayBtn" aria-label="${esc(t("custCallReplay"))}">
                  ${ICONS.mic}
                </button>
                <span class="call-action-label">${esc(t("custCallReplay"))}</span>
              </div>
            </div>
          </div>
        </div>`;
    } else if (showCallOverlay && ai.status === "BRIDGED_TO_RIDER") {
      callOverlayHtml = `
        <div class="call-screen" role="dialog" aria-label="${esc(t("custAiBridgedCaller"))}">
          <div class="call-topbar">
            <span>${esc(t("custAiConnected"))} · <span class="mono tnum" id="cCallDuration">${fmtClock(state.custCallDurationSec)}</span></span>
            <button type="button" class="btn btn-outline btn-compact" id="cCallMinBtn">${esc(t("custCallMinimize"))}</button>
          </div>

          <div class="call-center">
            <div class="call-avatar bridged">${ICONS.phone}</div>
            <div class="call-caller-name">${esc(t("custAiBridgedCaller"))}</div>
            <div class="call-caller-sub mono">${esc(state.riderPhoneMasked)}</div>
            <div class="call-caller-sub">${esc(t("custAiBridgedSub"))}</div>
          </div>

          <div class="notice notice-ok">
            <div style="font-weight:500;">${esc(t("custBridgedTitle"))}</div>
            <div style="font-size:12px;">${esc(t("custBridgedSub"))} <strong class="mono">${esc(state.riderPhoneMasked)}</strong></div>
          </div>

          <div class="call-actions-bar">
            <div class="call-action-item">
              <button type="button" class="call-circle-btn decline" id="cCallEndBridgeBtn" aria-label="${esc(t("custCallEnd"))}">
                ${ICONS.phoneOff}
              </button>
              <span class="call-action-label">${esc(t("custCallEnd"))}</span>
            </div>
          </div>
        </div>`;
    }

    if (!ai) {
      aiInlineHtml = `
        <div class="card-box subtle">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <span style="font-size:13px; font-weight:500;">${esc(t("custAiTitle"))}</span>
            <span class="pill">Idle</span>
          </div>
          <div style="font-size:12px; color:var(--ink-secondary);">${esc(t("custAiIdle"))}</div>
        </div>`;
    } else if (ai.status === "RINGING" || ai.status === "BRIDGED_TO_RIDER") {
      aiInlineHtml = `
        <div class="notice ${ai.status === "BRIDGED_TO_RIDER" ? "notice-ok" : "notice-warn"}">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <span style="font-weight:500;">${esc(ai.status === "BRIDGED_TO_RIDER" ? t("custBridgedTitle") : t("custAiIncoming"))}</span>
            <button type="button" class="btn btn-primary btn-compact" id="cCallReturnBtn">${esc(t("custCallReturn"))}</button>
          </div>
        </div>`;
    } else {
      aiInlineHtml = `
        <div class="notice notice-accent">
          <div style="font-weight:500;">${esc(t("custAwayTitle"))}</div>
          <div style="font-size:12px;">${esc(t("custAwaySub"))} (${esc(ai.customer_response || "")})</div>
        </div>`;
    }

    root.innerHTML = `
      <div class="app-bar">
        <div>
          <div class="app-bar-title">${esc(t("custTitle"))}</div>
          <div class="app-bar-sub mono">${esc(s.id)} · ${esc(s.status)}</div>
        </div>
        <span class="pill ${s.status === "DELIVERED" ? "pill-ok" : "pill-accent"}">${esc(s.status)}</span>
      </div>
      <div class="screen-body">
        <div class="card-box">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <label for="cShipmentSelect" style="font-size:12px; color:var(--ink-muted);">${esc(t("custFollowLabel"))}</label>
            <select id="cShipmentSelect" class="field-input" style="width:auto; max-width:240px;">
              <option value="__AUTO__" ${!state.customerPinnedId ? "selected" : ""}>Auto-follow partner</option>
              ${allList
                .map(
                  (item) =>
                    `<option value="${esc(item.id)}" ${state.customerPinnedId === item.id ? "selected" : ""}>${esc(item.id)} — ${esc(item.consignee_name)}</option>`
                )
                .join("")}
            </select>
          </div>
          <div>
            <div style="font-size:15px; font-weight:500;">${esc(s.consignee_name)}</div>
            <div style="font-size:12px; color:var(--ink-secondary); margin-top:2px;">${esc(s.address)}</div>
          </div>
        </div>

        ${qrHtml}
        ${aiInlineHtml}
      </div>
      ${callOverlayHtml}`;

    $("cShipmentSelect").addEventListener("change", (e) => {
      state.customerPinnedId = e.target.value === "__AUTO__" ? null : e.target.value;
      state.lastCustomerSig = null;
      syncAll();
    });

    if ($("cCallMinBtn")) {
      $("cCallMinBtn").addEventListener("click", () => {
        state.custCallMinimized = true;
        renderCustomerScreen();
      });
    }
    if ($("cCallReturnBtn")) {
      $("cCallReturnBtn").addEventListener("click", () => {
        state.custCallMinimized = false;
        renderCustomerScreen();
      });
    }
    if ($("cCallAnswerBtn")) $("cCallAnswerBtn").addEventListener("click", answerIncomingCall);
    if ($("cCallDeclineBtn")) $("cCallDeclineBtn").addEventListener("click", () => respondAiCall("no_unavailable"));
    if ($("cCallTimeoutBtn")) $("cCallTimeoutBtn").addEventListener("click", () => respondAiCall("no_answer"));
    if ($("cReplyGateBtn")) $("cReplyGateBtn").addEventListener("click", () => replyInCall("gate"));
    if ($("cReplyPinBtn")) $("cReplyPinBtn").addEventListener("click", () => replyInCall("pin"));
    if ($("cReplyAwayBtn")) $("cReplyAwayBtn").addEventListener("click", () => replyInCall("away"));
    if ($("cCallEndBtn")) $("cCallEndBtn").addEventListener("click", () => replyInCall("away"));
    if ($("cCallEndBridgeBtn")) {
      $("cCallEndBridgeBtn").addEventListener("click", () => {
        state.custCallMinimized = true;
        renderCustomerScreen();
      });
    }
    if ($("cCallMuteBtn")) {
      $("cCallMuteBtn").addEventListener("click", () => {
        state.custCallMuted = !state.custCallMuted;
        if (state.custCallMuted && "speechSynthesis" in window) window.speechSynthesis.cancel();
        renderCustomerScreen();
      });
    }
    if ($("cCallReplayBtn")) {
      $("cCallReplayBtn").addEventListener("click", () => {
        const lastAi = [...state.custCallTranscript].reverse().find((m) => m.who === "ai");
        if (lastAi) speakVoiceLine(lastAi.text);
      });
    }

    if (activeQr && !activeQr.qr_svg_uri && typeof QRCode !== "undefined") {
      const qrBox = $("custQrCanvasBox");
      if (qrBox && qrBox.childElementCount === 0) {
        state.lastQrTokenRendered = activeQr.token;
        new QRCode(qrBox, { text: activeQr.token, width: 196, height: 196 });
      }
    }
  }

  /* ========================================================================
     RENDERING — SUPERVISOR HUB DECK
     ======================================================================== */
  function renderSupervisorDeck() {
    const deck = $("supervisorDeck");
    if (!deck) return;
    const d = state.dashboard;
    if (!d) {
      deck.innerHTML = `<div class="card-box">Loading Supervisor Hub…</div>`;
      return;
    }

    const sum = d.summary || {};
    const chain = d.chain_status || { valid: true, length: 0 };
    const resolutions = d.supervisor_resolutions || {};
    const flagged = (d.flagged_exceptions || []).filter((e) => !resolutions[e.event_id]);

    deck.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
        <h1 style="font-size:22px; font-weight:500; margin:0;">${esc(t("supTitle"))}</h1>
        <span class="pill ${chain.valid ? "pill-ok" : "pill-bad"}">
          ${esc(chain.valid ? t("supChainValid") : t("supChainBroken"))} · ${chain.length} events
        </span>
      </div>

      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-label">${esc(t("supKpiTotal"))}</div>
          <div class="kpi-value">${sum.total_updates ?? 0}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(t("supKpiVerified"))}</div>
          <div class="kpi-value" style="color:var(--ok);">${sum.verified ?? 0}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(t("supKpiFlagged"))}</div>
          <div class="kpi-value" style="color:var(--bad);">${sum.blocked ?? 0}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(t("supKpiCredits"))}</div>
          <div class="kpi-value" style="color:var(--accent);">${sum.rider_credits ?? 0}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(t("supKpiWallet"))}</div>
          <div class="kpi-value">₹${Number(sum.waiting_wallet_rs ?? 0).toFixed(2)}</div>
        </div>
      </div>

      <div class="sup-split">
        <!-- Left: Human Review Queue & Audit Trail -->
        <div style="display:flex; flex-direction:column; gap:16px;">
          <div class="card-box">
            <div style="display:flex; align-items:center; justify-content:space-between;">
              <h2 style="font-size:15px; font-weight:500; margin:0;">${esc(t("supQueueTitle"))}</h2>
              <span class="pill ${flagged.length ? "pill-bad" : "pill-ok"} tnum">${flagged.length} pending</span>
            </div>
            ${
              flagged.length === 0
                ? `<div style="font-size:13px; color:var(--ink-muted);">${esc(t("supNoFlags"))}</div>`
                : flagged
                    .map(
                      (evt) => `
                        <div class="notice notice-bad" style="gap:8px;">
                          <div style="display:flex; justify-content:space-between; align-items:center;">
                            <span class="mono" style="font-weight:500;">${esc(evt.event_id)} · ${esc(evt.shipment_id)}</span>
                            <span class="pill pill-bad mono tnum">Score ${evt.truth_score ?? 0}/100</span>
                          </div>
                          <div style="font-size:13px;">${esc(evt.reason)}</div>
                          ${
                            evt.evidence?.selfie_data_url
                              ? `<img src="${evt.evidence.selfie_data_url}" alt="Partner selfie evidence" style="width:96px; height:72px; object-fit:cover; border-radius:6px; border:1px solid var(--hairline);" />`
                              : ""
                          }
                          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:4px;">
                            <button type="button" class="btn btn-ok btn-compact" data-sup-resolve="ai_error_pay" data-eid="${esc(evt.event_id)}" data-sid="${esc(evt.shipment_id)}">
                              ${esc(t("supApproveAiErr"))}
                            </button>
                            <button type="button" class="btn btn-primary btn-compact" data-sup-resolve="approve_override" data-eid="${esc(evt.event_id)}" data-sid="${esc(evt.shipment_id)}">
                              ${esc(t("supApproveOverride"))}
                            </button>
                            <button type="button" class="btn btn-bad btn-compact" data-sup-resolve="confirm_fraud" data-eid="${esc(evt.event_id)}" data-sid="${esc(evt.shipment_id)}">
                              ${esc(t("supConfirmFraud"))}
                            </button>
                          </div>
                        </div>`
                    )
                    .join("")
            }
          </div>

          <div class="card-box">
            <h2 style="font-size:15px; font-weight:500; margin:0;">${esc(t("supAuditTitle"))}</h2>
            ${
              (d.events || []).length === 0
                ? `<div style="font-size:13px; color:var(--ink-muted);">No events recorded yet.</div>`
                : (d.events || [])
                    .map((evt) => {
                      const expanded = state.expandedAuditIds.has(evt.event_id);
                      const pill =
                        evt.decision === "PASS"
                          ? "pill-ok"
                          : evt.decision === "VERIFY"
                          ? "pill-warn"
                          : "pill-bad";
                      const photos = evt.evidence?.photos || [];
                      return `
                        <div class="audit-row">
                          <div class="audit-row-head" data-toggle-evt="${esc(evt.event_id)}" tabindex="0" role="button">
                            <div style="min-width:0;">
                              <div style="font-size:13px; font-weight:500;">
                                <span class="mono">${esc(evt.event_id)}</span> · ${esc(evt.event_type)} · <span class="mono">${esc(evt.shipment_id)}</span>
                              </div>
                              <div style="font-size:12px; color:var(--ink-secondary);">${esc(evt.reason)}</div>
                            </div>
                            <span class="pill ${pill}">${esc(evt.decision)}</span>
                          </div>
                          ${
                            expanded
                              ? `<div class="audit-row-body">
                                   <div class="mono" style="font-size:11px; color:var(--ink-muted); word-break:break-all;">
                                     prev: ${esc(evt.prev_hash)}<br/>hash: ${esc(evt.event_hash)}
                                   </div>
                                   ${
                                     photos.length
                                       ? `<div class="photo-grid-4">
                                            ${photos
                                              .map(
                                                (ph) => `
                                                  <div class="photo-slot captured">
                                                    <div class="photo-preview"><img src="${ph.data_url}" alt="${esc(ph.slot)}" /></div>
                                                    <div class="photo-slot-foot"><span class="photo-slot-label">${esc(ph.slot)}</span></div>
                                                  </div>`
                                              )
                                              .join("")}
                                          </div>`
                                       : ""
                                   }
                                 </div>`
                              : ""
                          }
                        </div>`;
                    })
                    .join("")
            }
          </div>
        </div>

        <!-- Right: 5-Stop Fleet Manifest -->
        <div class="card-box">
          <h2 style="font-size:15px; font-weight:500; margin:0;">${esc(t("supManifestTitle"))}</h2>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${(d.shipments || [])
              .map((item) => {
                const pill =
                  item.status === "DELIVERED"
                    ? "pill-ok"
                    : item.status === "UNDELIVERED" || item.status === "CARRIED_OVER"
                    ? "pill-warn"
                    : "pill-accent";
                return `
                  <div style="border:1px solid var(--hairline); border-radius:8px; padding:10px; background:var(--surface-subtle);">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                      <span class="mono" style="font-size:12px; font-weight:500;">${esc(item.id)}</span>
                      <span class="pill ${pill}">${esc(item.status)}</span>
                    </div>
                    <div style="font-size:13px; font-weight:500; margin-top:4px;">${esc(item.consignee_name)}</div>
                    <div style="font-size:12px; color:var(--ink-muted);">${esc(item.address)}</div>
                  </div>`;
              })
              .join("")}
          </div>
        </div>
      </div>`;

    deck.querySelectorAll("[data-sup-resolve]").forEach((btn) => {
      btn.addEventListener("click", () =>
        resolveSupervisorFlag(btn.dataset.eid, btn.dataset.sid, btn.dataset.supResolve)
      );
    });
    deck.querySelectorAll("[data-toggle-evt]").forEach((row) => {
      const toggle = () => {
        const eid = row.dataset.toggleEvt;
        if (state.expandedAuditIds.has(eid)) state.expandedAuditIds.delete(eid);
        else state.expandedAuditIds.add(eid);
        renderSupervisorDeck();
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function renderAll() {
    renderWorkspaceChrome();
    renderPartnerScreen();
    renderCustomerScreen();
    if (state.viewMode === "supervisor") {
      renderSupervisorDeck();
    }
  }

  /* ========================================================================
     TIMERS & EVENT WIRING
     ======================================================================== */
  function startBackgroundLoops() {
    // 1-second local live HUD & waiting clock ticker (does NOT wipe interactive inputs)
    setInterval(() => {
      if (state.partnerPhase === "transit" && state.routeStartedAt) {
        state.routeElapsedSec += 1;
        const speedBase = state.trafficLevel === "heavy" ? 13.5 : state.trafficLevel === "light" ? 32.0 : 23.5;
        state.routeSpeedKmh = Math.max(8, speedBase + (Math.sin(state.routeElapsedSec * 0.6) * 2.4));
        state.routeDistanceKm += state.routeSpeedKmh / 3600;
        state.routeProgress = Math.min(0.95, state.routeProgress + 0.012);

        if ($("pHudClock")) $("pHudClock").textContent = fmtClock(state.routeElapsedSec);
        if ($("pHudTimeVal")) $("pHudTimeVal").textContent = fmtClock(state.routeElapsedSec);
        if ($("pHudDistVal")) $("pHudDistVal").textContent = `${state.routeDistanceKm.toFixed(2)} km`;
        if ($("pHudSpeedVal")) $("pHudSpeedVal").textContent = `${state.routeSpeedKmh.toFixed(1)} km/h`;
        if ($("gmapPuck")) {
          const { x: px, y: py } = routeCoordsAt(state.routeProgress);
          $("gmapPuck").setAttribute("transform", `translate(${px.toFixed(1)}, ${py.toFixed(1)})`);
        }
      }

      if (state.partnerPhase === "absentProof") {
        const wt = state.customerState?.waiting_timer || { elapsed_s: 0 };
        const totalSec = Math.min(600, Math.round((wt.elapsed_s || 0) + state.waitBonusSeconds));
        if ($("pWaitClock")) $("pWaitClock").textContent = fmtClock(totalSec);
        if ($("pWaitRupees")) $("pWaitRupees").textContent = `₹${Math.min(50, (totalSec / 60) * 5).toFixed(2)}`;
      }

      const ai = state.customerState?.ai_call;
      if (ai && ai.status === "RINGING" && state.custCallUiPhase === "incoming" && state.aiRingStartedAt) {
        const ringElapsed = Math.floor((Date.now() - state.aiRingStartedAt) / 1000);
        if (ringElapsed === 15) playIncomingRingChime();
        if (ringElapsed >= 30) {
          state.aiRingStartedAt = null;
          respondAiCall("no_answer");
        } else if ($("cCallRingSub")) {
          const ringNum = ringElapsed >= 15 ? 2 : 1;
          const ringRem = Math.max(1, 15 - (ringElapsed % 15));
          $("cCallRingSub").textContent = `Ring ${ringNum}/2 · ${ringRem}s`;
        }
      }

      if (
        ai &&
        ((ai.status === "RINGING" && state.custCallUiPhase !== "incoming") || ai.status === "BRIDGED_TO_RIDER") &&
        state.custCallConnectedAt
      ) {
        state.custCallDurationSec = Math.floor((Date.now() - state.custCallConnectedAt) / 1000);
        if ($("cCallDuration")) {
          $("cCallDuration").textContent = fmtClock(state.custCallDurationSec);
        }
      }
    }, 1000);

    // 2-second backend sync
    setInterval(syncAll, 2000);
  }

  function bindGlobalEvents() {
    document.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.viewMode = btn.dataset.mode;
        renderAll();
      });
    });

    $("langEnBtn").addEventListener("click", () => {
      state.lang = "en";
      renderAll();
    });
    $("langHiBtn").addEventListener("click", () => {
      state.lang = "hi";
      renderAll();
    });

    $("toggleSignalsBtn").addEventListener("click", () => {
      state.signalsOpen = !state.signalsOpen;
      $("signalsDrawer").classList.toggle("hidden", !state.signalsOpen);
      $("toggleSignalsBtn").classList.toggle("active", state.signalsOpen);
      $("toggleSignalsBtn").setAttribute("aria-expanded", state.signalsOpen ? "true" : "false");
    });

    $("resetDemoBtn").addEventListener("click", resetDemo);

    // Signal input listeners
    [
      "sigRooted",
      "sigMock",
      "sigSelfieOk",
      "sigZeroAcc",
      "sigUseSimGps",
      "sigDistanceM",
      "sigHasBaro",
      "sigRating",
      "sigLate",
      "sigTraffic",
      "sigBlurry",
      "sigLobbyDump",
    ].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener("change", async () => {
        readSignalsFromDom();
        if (id === "sigRating") {
          await api("/api/rider/rating", {
            method: "POST",
            body: JSON.stringify({ rating: state.signals.rating }),
          }).catch(() => {});
        }
        if (id === "sigTraffic") {
          await setTrafficCondition(state.signals.traffic);
        }
        await syncAll();
      });
    });

    // Presets
    $("presetPassBtn").addEventListener("click", async () => {
      Object.assign(state.signals, {
        rooted: false,
        mockLocation: false,
        selfieMatch: true,
        zeroAcc: false,
        useSimGps: true,
        distanceM: 12,
        lobbyDump: false,
        blurryPhoto: false,
      });
      writeSignalsToDom();
      await api("/api/demo/clear-prev-scan", { method: "POST" }).catch(() => {});
      await syncAll();
    });

    $("presetDriftBtn").addEventListener("click", async () => {
      Object.assign(state.signals, {
        rooted: false,
        mockLocation: false,
        zeroAcc: false,
        useSimGps: true,
        distanceM: 220,
      });
      writeSignalsToDom();
      await api("/api/demo/clear-prev-scan", { method: "POST" }).catch(() => {});
      await syncAll();
    });

    $("presetMockBtn").addEventListener("click", () => {
      Object.assign(state.signals, {
        mockLocation: true,
        useSimGps: true,
        distanceM: 500,
      });
      writeSignalsToDom();
    });

    $("presetRootBtn").addEventListener("click", () => {
      Object.assign(state.signals, {
        rooted: true,
        mockLocation: false,
        useSimGps: true,
        distanceM: 12,
      });
      writeSignalsToDom();
    });

    $("presetTeleportBtn").addEventListener("click", async () => {
      await api("/api/demo/seed-previous-scan", {
        method: "POST",
        body: JSON.stringify({ distance_km: 25.0, seconds_ago: 30.0 }),
      }).catch(() => {});
      await syncAll();
    });

    $("sigSeedImpossibleBtn").addEventListener("click", async () => {
      await api("/api/demo/seed-previous-scan", {
        method: "POST",
        body: JSON.stringify({ distance_km: 25.0, seconds_ago: 30.0 }),
      }).catch(() => {});
      await syncAll();
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    bindGlobalEvents();
    writeSignalsToDom();
    await syncAll();
    renderAll();
    startBackgroundLoops();
  });
})();
