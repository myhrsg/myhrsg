import { ConsentRecord } from "../models/ConsentRecord.js";
import { User } from "../models/User.js";
import { Organisation } from "../models/Organisation.js";
import { TrainerProfile } from "../models/TrainerProfile.js";

export const CURRENT_DPDP_POLICY_VERSION = "2026-12-DPDP-v1";

/**
 * Records separate, auditable DPDP consent/preference events.
 * Unticked / missing marketing preference is NEVER saved as "granted".
 */
export const recordConsentBundle = async ({
  accountId,
  accountType,
  actorUserId = null,
  email = "",
  name = "",
  captureSource = "web_form",
  privacyNoticeAccepted,
  publicProfileConsent,
  marketingConsent,
  metadata = {},
}) => {
  if (!accountId || !accountType) return [];
  const base = {
    accountId,
    accountType,
    policyVersion: CURRENT_DPDP_POLICY_VERSION,
    captureSource,
    actorUserId: actorUserId || accountId,
    email: String(email || "").trim().toLowerCase(),
    name: String(name || "").trim(),
    metadata,
  };

  const entries = [];

  if (typeof privacyNoticeAccepted === "boolean" && privacyNoticeAccepted) {
    entries.push({
      ...base,
      purpose: "privacy_notice",
      status: "acknowledged",
    });
  }

  if (typeof publicProfileConsent === "boolean") {
    entries.push({
      ...base,
      purpose: "profile_publication",
      status: publicProfileConsent ? "granted" : "declined",
    });
  }

  if (typeof marketingConsent === "boolean") {
    let marketingStatus = "declined";
    if (marketingConsent) {
      marketingStatus = "granted";
    } else {
      const prior = await ConsentRecord.findOne({
        accountId,
        accountType,
        purpose: "marketing_communications",
      }).sort({ createdAt: -1 });
      if (prior && prior.status === "granted") {
        marketingStatus = "withdrawn";
      }
    }
    entries.push({
      ...base,
      purpose: "marketing_communications",
      status: marketingStatus,
    });
  }

  if (entries.length === 0) return [];
  return ConsentRecord.insertMany(entries);
};

const getLatestMarketingOptedInList = async () => {
  const records = await ConsentRecord.find({
    purpose: "marketing_communications",
  })
    .sort({ createdAt: -1 })
    .lean();

  const latestByKey = new Map();
  for (const r of records) {
    const key = `${r.accountType}:${r.accountId.toString()}`;
    if (!latestByKey.has(key)) {
      latestByKey.set(key, r);
    }
  }

  // Only export explicitly opted-in contacts (strictly suppress declined/withdrawn)
  return Array.from(latestByKey.values()).filter(
    (r) => r.status === "granted" && Boolean(r.email)
  );
};

// GET /api/dpdp/admin/consents (Protected: isAuth + isAdmin)
export const getAdminDpdpConsents = async (req, res) => {
  try {
    const { accountType = "all", purpose = "all", status = "all", search = "" } =
      req.query;

    const query = {};
    if (accountType !== "all") query.accountType = accountType;
    if (purpose !== "all") query.purpose = purpose;

    const allRecords = await ConsentRecord.find(query)
      .populate("actorUserId", "name email")
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();

    // Also inspect accounts without ConsentRecord history to surface "not_recorded"
    const latestMap = new Map();
    for (const r of allRecords) {
      const key = `${r.accountType}:${r.accountId.toString()}:${r.purpose}`;
      if (!latestMap.has(key)) {
        latestMap.set(key, {
          id: r._id.toString(),
          accountId: r.accountId.toString(),
          accountType: r.accountType,
          purpose: r.purpose,
          status: r.status,
          policyVersion: r.policyVersion,
          captureSource: r.captureSource,
          email: r.email || "",
          name: r.name || "",
          actorName: r.actorUserId?.name || "",
          actorEmail: r.actorUserId?.email || "",
          updatedAt: r.createdAt,
        });
      }
    }

    // Backfill unrecorded statuses for existing Trainers / Organisations / Users
    const [users, orgs, trainers] = await Promise.all([
      User.find({ role: "member" })
        .select("name email privacyNoticeAccepted publicProfileConsent marketingConsent consentUpdatedAt createdAt")
        .lean(),
      Organisation.find()
        .select("name privacyNoticeAccepted publicProfileConsent marketingConsent consentUpdatedAt createdAt")
        .lean(),
      TrainerProfile.find()
        .select("name email privacyNoticeAccepted publicProfileConsent marketingConsent consentUpdatedAt createdAt")
        .lean(),
    ]);

    const PURPOSES = [
      "privacy_notice",
      "profile_publication",
      "marketing_communications",
    ];

    const ensureEntry = (accId, accType, name, email, doc) => {
      for (const p of PURPOSES) {
        if (accountType !== "all" && accType !== accountType) continue;
        if (purpose !== "all" && p !== purpose) continue;
        const key = `${accType}:${accId}:${p}`;
        if (latestMap.has(key)) continue;

        let derivedStatus = "not_recorded";
        if (p === "privacy_notice" && doc.privacyNoticeAccepted) {
          derivedStatus = "acknowledged";
        } else if (p === "profile_publication") {
          derivedStatus =
            doc.publicProfileConsent === true
              ? "granted"
              : doc.consentUpdatedAt
              ? "declined"
              : "not_recorded";
        } else if (p === "marketing_communications") {
          derivedStatus =
            doc.marketingConsent === true
              ? "granted"
              : doc.consentUpdatedAt
              ? "declined"
              : "not_recorded";
        }

        latestMap.set(key, {
          id: `${accType}-${accId}-${p}`,
          accountId: accId,
          accountType: accType,
          purpose: p,
          status: derivedStatus,
          policyVersion: CURRENT_DPDP_POLICY_VERSION,
          captureSource: "account_record",
          email: email || "",
          name: name || "",
          actorName: name || "",
          actorEmail: email || "",
          updatedAt: doc.consentUpdatedAt || doc.createdAt || null,
        });
      }
    };

    users.forEach((u) =>
      ensureEntry(u._id.toString(), "individual", u.name, u.email, u)
    );
    orgs.forEach((o) =>
      ensureEntry(o._id.toString(), "corporate_org", o.name, "", o)
    );
    trainers.forEach((t) =>
      ensureEntry(t._id.toString(), "trainer", t.name, t.email, t)
    );

    let items = Array.from(latestMap.values());

    if (status !== "all") {
      items = items.filter((item) => item.status === status);
    }

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      items = items.filter((item) =>
        [item.name, item.email, item.accountType, item.purpose, item.actorEmail]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }

    items.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));

    const counts = {
      acknowledged: items.filter((i) => i.status === "acknowledged").length,
      granted: items.filter((i) => i.status === "granted").length,
      declined: items.filter((i) => i.status === "declined").length,
      withdrawn: items.filter((i) => i.status === "withdrawn").length,
      not_recorded: items.filter((i) => i.status === "not_recorded").length,
    };

    console.log(
      `[DPDP Audit] Consents viewed by admin ${req.user?.email} (${items.length} records)`
    );

    res.json({
      counts,
      records: items,
      audit: {
        viewedBy: req.user?.email || "",
        viewedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("getAdminDpdpConsents error:", error);
    res.status(500).json({ error: "Failed to load DPDP consent ledger." });
  }
};

// GET /api/dpdp/admin/export (Protected: isAuth + isAdmin)
// Exports ONLY contacts with latest status === "granted" for marketing_communications
export const exportAdminDpdpMarketing = async (req, res) => {
  try {
    const optedIn = await getLatestMarketingOptedInList();

    console.log(
      `[DPDP Audit] Marketing opt-in export triggered by ${req.user?.email} (${optedIn.length} contacts exported)`
    );

    res.json({
      exportedAt: new Date().toISOString(),
      exportedBy: req.user?.email || "",
      totalOptedIn: optedIn.length,
      contacts: optedIn.map((c) => ({
        accountId: c.accountId.toString(),
        accountType: c.accountType,
        name: c.name || "",
        email: c.email || "",
        policyVersion: c.policyVersion,
        consentedAt: c.createdAt,
      })),
    });
  } catch (error) {
    console.error("exportAdminDpdpMarketing error:", error);
    res.status(500).json({ error: "Failed to export opted-in marketing list." });
  }
};
