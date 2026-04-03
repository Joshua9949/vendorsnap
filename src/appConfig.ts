export const appConfig = {
  "slug": "vendorsnap",
  "name": "VendorSnap",
  "oneLiner": "Pick the stronger supplier without waiting for a committee meeting.",
  "pitch": "Paste the supplier proposal and the sourcing requirements. The contract gives a consensus-backed go, review, or no-go with the key fit gaps.",
  "mode": "comparative",
  "primaryLabel": "Vendor proposal or capability summary",
  "secondaryLabel": "Sourcing requirements and must-haves",
  "primaryPlaceholder": "Vendor offers 14 day onboarding, SOC2, 99.95% uptime, shared Slack support, and usage-based pricing...",
  "secondaryPlaceholder": "Need sub-30 day launch, audit logs, fixed annual budget option, multi-region hosting, and enterprise support.",
  "task": "Compare the vendor proposal to the sourcing requirements and decide whether it should be approved, reviewed, or rejected.",
  "principle": "The verdict must match exactly. Scores can differ by at most 10 points. Reasons must align on fit, missing capabilities, and procurement risk.",
  "judgingPoints": [
    "Comparative equivalence fits vendor evaluation well.",
    "Procurement is a real and expensive bottleneck.",
    "The output is crisp enough for judges immediately."
  ],
  "theme": {
    "accent": "#0891b2",
    "accentSoft": "#cffafe",
    "surface": "#ecfeff",
    "ink": "#102328"
  },
  "modeLabel": "Comparative equivalence"
} as const;
