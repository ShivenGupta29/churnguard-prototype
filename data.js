/* =========================================================
   ChurnGuard Mock Dataset — Team 404: New Era
   Modelled on broadband/telecom churn signals (Storyboard + Telco patterns)
   ========================================================= */

window.CHURNGUARD_SEED = {
  staleData: false,
  lastUpdatedText: "Updated 14 mins ago",
  customers: [
    {
      id: "CG-1042",
      name: "Vikram Nair",
      plan: "Fiber Ultra 200 Mbps",
      mrr: 1499,
      tenureMonths: 14,
      city: "Pune",
      score: 87,
      initialScore: 87,
      status: "Pending Review",
      consent: "Opted In",
      daysSinceLogin: 19,
      complaints30d: 3,
      failedPayments: 2,
      usageDropPct: 60,
      usageTrend: [100, 96, 88, 72, 54, 40],
      tags: ["complaints", "usage", "payment", "inactivity"],
      reasons: [
        { label: "3 complaints (30d)", detail: "Slow evening speeds & router drops raised 3 times without permanent fix." },
        { label: "Usage down 60%", detail: "Weekly bandwidth fell from 142 GB to 57 GB over the last 4 weeks." },
        { label: "2 failed payments", detail: "Auto-debit bounced twice due to card expiry; grace period ends in 4 days." }
      ],
      suggestedAction: "Call with priority network diagnostics, waive late payment fee once, and help update auto-pay mandate.",
      timeline: [
        { date: "19 Dec", title: "Flagged 87/100 High Risk", desc: "Escalated to daily top-10% retention call list.", warn: true },
        { date: "16 Dec", title: "2nd auto-debit failure", desc: "Invoice #INV-99214 unpaid (₹1,499).", warn: true },
        { date: "12 Dec", title: "Support Ticket #4821", desc: "Complained about evening packet loss; still open.", warn: true },
        { date: "02 Nov", title: "Plan renewed on schedule", desc: "Paid ₹1,499 via UPI mandate.", warn: false }
      ],
      lastNote: ""
    },
    {
      id: "CG-1088",
      name: "Ananya Deshmukh",
      plan: "Home Stream 150 Mbps",
      mrr: 1199,
      tenureMonths: 9,
      city: "Bengaluru",
      score: 84,
      initialScore: 84,
      status: "Pending Review",
      consent: "Opted In",
      daysSinceLogin: 16,
      complaints30d: 2,
      failedPayments: 1,
      usageDropPct: 48,
      usageTrend: [92, 90, 82, 68, 56, 48],
      tags: ["complaints", "usage", "payment", "inactivity"],
      reasons: [
        { label: "Usage down 48%", detail: "Streaming hours dropped sharply after repeated buffering reports." },
        { label: "2 complaints (30d)", detail: "Open escalation regarding weekend downtime in Koramangala." },
        { label: "1 failed payment", detail: "Last bill payment retry pending confirmation." }
      ],
      suggestedAction: "Offer free line-check technician slot within 24 hours and confirm outage resolution credit.",
      timeline: [
        { date: "19 Dec", title: "Flagged 84/100 High Risk", desc: "Entered top priority call list.", warn: true },
        { date: "14 Dec", title: "Weekend outage ticket", desc: "Marked unresolved after 48 hours.", warn: true },
        { date: "05 Dec", title: "Payment retry pending", desc: "₹1,199 debit timed out.", warn: true }
      ],
      lastNote: ""
    },
    {
      id: "CG-1105",
      name: "Meera Krishnan",
      plan: "Fiber Pro 300 Mbps",
      mrr: 1699,
      tenureMonths: 22,
      city: "Chennai",
      score: 81,
      initialScore: 81,
      status: "Do Not Contact",
      consent: "Opted Out (DNC)",
      daysSinceLogin: 21,
      complaints30d: 2,
      failedPayments: 0,
      usageDropPct: 44,
      usageTrend: [100, 98, 90, 74, 65, 56],
      tags: ["complaints", "usage", "inactivity", "contract"],
      reasons: [
        { label: "Contract ending (11d)", detail: "Annual lock-in ends soon with no renewal intent recorded." },
        { label: "Usage down 44%", detail: "Steady drop in daytime work-from-home data consumption." },
        { label: "2 complaints (30d)", detail: "Billing discrepancy raised last month." }
      ],
      suggestedAction: "Outreach blocked under DPDP Act 2023 consent opt-out. Log an internal billing review only — do not call or message.",
      timeline: [
        { date: "18 Dec", title: "Consent status: Opted Out", desc: "Customer turned off promotional & retention calls.", warn: true },
        { date: "10 Dec", title: "Billing ticket resolved", desc: "GST invoice updated and sent to email.", warn: false },
        { date: "01 Dec", title: "Annual renewal reminder", desc: "Contract ends 30 Dec 2026.", warn: false }
      ],
      lastNote: "DPDP opt-out verified — internal billing audit only."
    },
    {
      id: "CG-1139",
      name: "Rohan Malhotra",
      plan: "Family Plus 100 Mbps",
      mrr: 899,
      tenureMonths: 6,
      city: "Jaipur",
      score: 77,
      initialScore: 77,
      status: "Unreachable",
      consent: "Opted In",
      daysSinceLogin: 15,
      complaints30d: 1,
      failedPayments: 2,
      usageDropPct: 35,
      usageTrend: [95, 88, 84, 72, 66, 62],
      tags: ["payment", "usage", "inactivity"],
      reasons: [
        { label: "2 failed payments", detail: "Two consecutive UPI auto-pay retries failed this month." },
        { label: "Usage down 35%", detail: "Average daily usage fell from 18 GB to 11.7 GB." },
        { label: "No login (15d)", detail: "Has not opened the self-care app since first failed invoice." }
      ],
      suggestedAction: "SMS retry queued for 3 days. Send simple UPI payment link & remind that service stays active during grace period.",
      timeline: [
        { date: "19 Dec", title: "Call attempt: No answer", desc: "Auto-scheduled SMS retry in 3 days (22 Dec).", warn: true },
        { date: "15 Dec", title: "Payment retry #2 failed", desc: "Bank declined mandate.", warn: true },
        { date: "03 Dec", title: "Ticket #4702 closed", desc: "Password reset completed.", warn: false }
      ],
      lastNote: "Rang twice at 11:10 AM — voicemail unavailable. SMS retry queued."
    },
    {
      id: "CG-1164",
      name: "Kabir Siddiqui",
      plan: "Fiber Standard 100 Mbps",
      mrr: 799,
      tenureMonths: 4,
      city: "Hyderabad",
      score: 73,
      initialScore: 73,
      status: "Pending Review",
      consent: "Opted In",
      daysSinceLogin: 8,
      complaints30d: 3,
      failedPayments: 0,
      usageDropPct: 28,
      usageTrend: [90, 94, 86, 80, 74, 65],
      tags: ["complaints", "contract"],
      reasons: [
        { label: "3 complaints (30d)", detail: "Repeated installation follow-ups regarding Wi-Fi dead zone." },
        { label: "New tenure (4 mo)", detail: "Short-tenure subscribers churn faster after early friction." },
        { label: "Usage down 28%", detail: "Likely relying on mobile hotspot during peak evening hours." }
      ],
      suggestedAction: "Offer free mesh placement check or dual-band router swap to resolve Wi-Fi coverage issue.",
      timeline: [
        { date: "18 Dec", title: "Repeat complaint #4850", desc: "Bedroom signal weak after router install.", warn: true },
        { date: "09 Dec", title: "Invoice paid on time", desc: "₹799 cleared via debit card.", warn: false }
      ],
      lastNote: ""
    },
    {
      id: "CG-1201",
      name: "Sneha Kulkarni",
      plan: "Fiber Ultra 200 Mbps",
      mrr: 1499,
      tenureMonths: 18,
      city: "Mumbai",
      score: 62,
      initialScore: 62,
      status: "Pending Review",
      consent: "Opted In",
      daysSinceLogin: 11,
      complaints30d: 1,
      failedPayments: 1,
      usageDropPct: 24,
      usageTrend: [100, 95, 92, 85, 81, 76],
      tags: ["payment", "usage"],
      reasons: [
        { label: "1 failed payment", detail: "Card expired notification sent 3 days ago." },
        { label: "Usage down 24%", detail: "Moderate drop compared to 3-month baseline." },
        { label: "1 complaint (30d)", detail: "Asked about switching to a lower monthly plan." }
      ],
      suggestedAction: "Suggest right-sizing to Home Stream 150 Mbps instead of losing the subscriber completely.",
      timeline: [
        { date: "17 Dec", title: "Plan inquiry logged", desc: "Asked support about ₹1,199 tier options.", warn: false },
        { date: "13 Dec", title: "Card expiry warning", desc: "Auto-pay renewal requires update.", warn: true }
      ],
      lastNote: ""
    },
    {
      id: "CG-1234",
      name: "Devansh Patel",
      plan: "Home Stream 150 Mbps",
      mrr: 1199,
      tenureMonths: 27,
      city: "Ahmedabad",
      score: 58,
      initialScore: 58,
      status: "Follow-Up Scheduled",
      consent: "Opted In",
      daysSinceLogin: 6,
      complaints30d: 2,
      failedPayments: 0,
      usageDropPct: 19,
      usageTrend: [96, 94, 92, 88, 84, 78],
      tags: ["complaints", "contract"],
      reasons: [
        { label: "2 complaints (30d)", detail: "Intermittent DNS timeout reported twice." },
        { label: "Contract ending (24d)", detail: "Competitor promo active in society complex." },
        { label: "Usage down 19%", detail: "Slight decline in weekday data volume." }
      ],
      suggestedAction: "Follow up on Friday with DNS fix confirmation and loyalty renewal option (no unapproved discount).",
      timeline: [
        { date: "18 Dec", title: "Callback scheduled", desc: "Agent Karan booked call for 20 Dec, 5:00 PM.", warn: false },
        { date: "11 Dec", title: "Ticket #4790 opened", desc: "DNS timeout escalated to NOC.", warn: true }
      ],
      lastNote: "Customer asked for Friday evening callback after tech check."
    },
    {
      id: "CG-1267",
      name: "Priya Banerjee",
      plan: "Fiber Pro 300 Mbps",
      mrr: 1699,
      tenureMonths: 31,
      city: "Kolkata",
      score: 52,
      initialScore: 52,
      status: "False Alarm",
      consent: "Opted In",
      daysSinceLogin: 24,
      complaints30d: 0,
      failedPayments: 0,
      usageDropPct: 55,
      usageTrend: [100, 99, 98, 60, 48, 45],
      tags: ["usage", "inactivity"],
      reasons: [
        { label: "Usage down 55%", detail: "Temporary drop flagged as inactivity anomaly." },
        { label: "No login (24d)", detail: "App unopened during December holiday travel." },
        { label: "Zero complaints", detail: "Account in good standing with timely billing." }
      ],
      suggestedAction: "Marked False Alarm: subscriber confirmed 3-week family trip and plans to keep service active.",
      timeline: [
        { date: "18 Dec", title: "Marked False Alarm", desc: "Logged to monthly retraining feedback queue.", warn: false },
        { date: "04 Dec", title: "Bill paid early", desc: "₹1,699 settled via netbanking.", warn: false }
      ],
      lastNote: "Away on family vacation until 28 Dec — happy with service."
    },
    {
      id: "CG-1290",
      name: "Arjun Verma",
      plan: "Family Plus 100 Mbps",
      mrr: 899,
      tenureMonths: 19,
      city: "Lucknow",
      score: 46,
      initialScore: 46,
      status: "Pending Review",
      consent: "Opted In",
      daysSinceLogin: 9,
      complaints30d: 0,
      failedPayments: 1,
      usageDropPct: 12,
      usageTrend: [88, 91, 86, 84, 80, 78],
      tags: ["payment"],
      reasons: [
        { label: "1 failed payment", detail: "Single bank outage caused delayed settlement." },
        { label: "Usage steady (-12%)", detail: "Normal seasonal variation." },
        { label: "Zero complaints", detail: "No support friction recorded in 90 days." }
      ],
      suggestedAction: "Send polite payment reminder if retry does not clear in 48 hours.",
      timeline: [
        { date: "16 Dec", title: "Payment retry scheduled", desc: "Bank gateway timeout.", warn: true }
      ],
      lastNote: ""
    },
    {
      id: "CG-1312",
      name: "Neha Joshi",
      plan: "Fiber Ultra 200 Mbps",
      mrr: 1499,
      tenureMonths: 29,
      city: "Indore",
      score: 34,
      initialScore: 76,
      status: "Retained",
      consent: "Opted In",
      daysSinceLogin: 2,
      complaints30d: 0,
      failedPayments: 0,
      usageDropPct: 4,
      usageTrend: [82, 85, 76, 88, 94, 96],
      tags: ["contract"],
      reasons: [
        { label: "Post-call recovery", detail: "Risk fell from 76 → 34 after technician visit." },
        { label: "Usage rebounding", detail: "Weekly bandwidth climbed back to 136 GB." },
        { label: "Billing healthy", detail: "Auto-pay active and cleared on time." }
      ],
      suggestedAction: "No action needed. Check satisfaction score in next monthly cycle.",
      timeline: [
        { date: "18 Dec", title: "Outcome: Retained", desc: "Router firmware updated; customer renewed 6 months.", warn: false },
        { date: "14 Dec", title: "Flagged 76/100 High Risk", desc: "Escalated after 2 speed tickets.", warn: true }
      ],
      lastNote: "Speed restored to 196 Mbps; customer confirmed staying."
    },
    {
      id: "CG-1340",
      name: "Siddharth Rao",
      plan: "Home Stream 150 Mbps",
      mrr: 1199,
      tenureMonths: 36,
      city: "Pune",
      score: 26,
      initialScore: 71,
      status: "Retained",
      consent: "Opted In",
      daysSinceLogin: 1,
      complaints30d: 0,
      failedPayments: 0,
      usageDropPct: 2,
      usageTrend: [90, 92, 95, 96, 98, 99],
      tags: [],
      reasons: [
        { label: "Issue resolved", detail: "Late fee waived once after bank switch." },
        { label: "High engagement", detail: "Daily usage consistent across 3 years." },
        { label: "Zero complaints", detail: "Strong loyalty score." }
      ],
      suggestedAction: "Account healthy — keep on regular monitoring.",
      timeline: [
        { date: "17 Dec", title: "Outcome: Retained", desc: "Updated UPI auto-pay on call with Agent Karan.", warn: false }
      ],
      lastNote: "Switched bank account; happy after single fee waiver."
    },
    {
      id: "CG-1375",
      name: "Kavita Iyer",
      plan: "Fiber Standard 100 Mbps",
      mrr: 799,
      tenureMonths: 25,
      city: "Kochi",
      score: 18,
      initialScore: 18,
      status: "Healthy",
      consent: "Opted In",
      daysSinceLogin: 3,
      complaints30d: 0,
      failedPayments: 0,
      usageDropPct: 0,
      usageTrend: [92, 93, 94, 93, 95, 96],
      tags: [],
      reasons: [
        { label: "Steady usage", detail: "Consistent home office usage every week." },
        { label: "On-time billing", detail: "25 straight months paid via auto-debit." },
        { label: "No complaints", detail: "No tickets raised in 6 months." }
      ],
      suggestedAction: "No intervention required.",
      timeline: [
        { date: "05 Dec", title: "Invoice cleared", desc: "₹799 paid on schedule.", warn: false }
      ],
      lastNote: ""
    }
  ],
  activityLog: [
    {
      time: "Today, 11:12 AM",
      actor: "Karan (Agent)",
      customer: "Rohan Malhotra (CG-1139)",
      action: "Unreachable",
      detail: "No answer — SMS retry automatically queued for 22 Dec (3 days)."
    },
    {
      time: "Yesterday, 4:40 PM",
      actor: "Karan (Agent)",
      customer: "Neha Joshi (CG-1312)",
      action: "Retained",
      detail: "Firmware fix completed; risk recalculated from 76 → 34."
    },
    {
      time: "Yesterday, 2:15 PM",
      actor: "Riya (Manager)",
      customer: "Priya Banerjee (CG-1267)",
      action: "False Alarm",
      detail: "Temporary travel drop logged to monthly retraining feedback queue."
    },
    {
      time: "17 Dec, 3:05 PM",
      actor: "Karan (Agent)",
      customer: "Siddharth Rao (CG-1340)",
      action: "Retained",
      detail: "Updated UPI mandate & saved ₹1,199 MRR account."
    }
  ]
};
