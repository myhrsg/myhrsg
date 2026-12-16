export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const LINKEDIN_REGEX =
  /^https?:\/\/(www\.)?linkedin\.com\/(in|company)\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/i;
export const PINCODE_REGEX = /^[1-9][0-9]{5}$|^[A-Za-z0-9\s-]{4,10}$/;
export const IMAGE_URL_REGEX = /^https?:\/\/.+/i;
export const PHONE_REGEX = /^[+\d][\d\s().-]{6,19}$/;

export function validateTrainerForm(values, { requireConsent = false } = {}) {
  const errors = {};

  if (!IMAGE_URL_REGEX.test(String(values.profilePicture || "").trim())) {
    errors.profilePicture = "Please upload a profile picture or provide a valid image URL.";
  }
  if (!String(values.name || "").trim()) {
    errors.name = "Full Name is required.";
  }
  if (!EMAIL_REGEX.test(String(values.email || "").trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!LINKEDIN_REGEX.test(String(values.linkedinUrl || "").trim())) {
    errors.linkedinUrl =
      "Please enter a valid LinkedIn profile URL (e.g. https://www.linkedin.com/in/username).";
  }
  if (!String(values.city || "").trim()) {
    errors.city = "City is required.";
  }
  if (!PINCODE_REGEX.test(String(values.pincode || "").trim())) {
    errors.pincode = "Please enter a valid 6-digit Indian pincode or postal code.";
  }
  if (!String(values.designation || "").trim()) {
    errors.designation = "Current Designation / Trainer Title is required.";
  }

  const totalExpRaw = values.totalExperienceYears;
  if (
    totalExpRaw === "" ||
    totalExpRaw === null ||
    totalExpRaw === undefined ||
    Number.isNaN(Number(totalExpRaw)) ||
    Number(totalExpRaw) < 0
  ) {
    errors.totalExperienceYears = "Total work experience (years) is required.";
  }

  const trainingExpRaw = values.trainingExperienceYears;
  if (
    trainingExpRaw === "" ||
    trainingExpRaw === null ||
    trainingExpRaw === undefined ||
    Number.isNaN(Number(trainingExpRaw)) ||
    Number(trainingExpRaw) < 0
  ) {
    errors.trainingExperienceYears =
      "Corporate training experience (years) is required.";
  }

  if (!Array.isArray(values.specializations) || values.specializations.length === 0) {
    errors.specializations = "Please select at least one Trainer Specialization.";
  }
  if (!Array.isArray(values.deliveryModes) || values.deliveryModes.length === 0) {
    errors.deliveryModes = "Please select at least one Delivery Mode.";
  }

  if (requireConsent) {
    if (!values.privacyNoticeAccepted) {
      errors.privacyNoticeAccepted =
        "You must agree to the Trainer Membership Privacy Notice.";
    }
    if (!values.publicProfileConsent) {
      errors.publicProfileConsent =
        "You must grant permission to publish your trainer profile in the directory.";
    }
  }

  return errors;
}

export function validateCorporateInquiry(values) {
  const errors = {};

  if (!String(values.companyName || "").trim()) {
    errors.companyName = "Company / Organisation Name is required.";
  }
  if (!String(values.contactName || "").trim()) {
    errors.contactName = "Contact Person Name is required.";
  }
  if (!EMAIL_REGEX.test(String(values.workEmail || "").trim())) {
    errors.workEmail = "Please enter a valid official work email address.";
  }
  if (!PHONE_REGEX.test(String(values.phone || "").trim())) {
    errors.phone = "Please enter a valid contact phone number.";
  }
  if (!String(values.designation || "").trim()) {
    errors.designation = "Designation is required.";
  }
  if (!["associate", "plus", "premier"].includes(values.preferredTier)) {
    errors.preferredTier = "Please select a Preferred Membership Tier.";
  }
  if (!values.privacyNoticeAccepted) {
    errors.privacyNoticeAccepted =
      "You must agree to the Corporate Membership Privacy Notice.";
  }
  if (!values.publicProfileConsent) {
    errors.publicProfileConsent =
      "You must authorise display of your Public Corporate Profile upon admin approval.";
  }

  return errors;
}

export function validateCompleteProfile(
  values,
  { isMemberRole = true, requireName = true } = {}
) {
  const errors = {};

  if (requireName && !String(values.name || "").trim()) {
    errors.name = "Full Name is required.";
  }
  if (!String(values.dob || "").trim()) {
    errors.dob = "Date of Birth is required.";
  }
  if (!String(values.company || "").trim()) {
    errors.company = "Company Name is required.";
  }
  if (!String(values.position || "").trim()) {
    errors.position = "Position / Title is required.";
  }
  if (isMemberRole) {
    if (!String(values.city || "").trim()) {
      errors.city = "City is required.";
    }
    if (!PINCODE_REGEX.test(String(values.pincode || "").trim())) {
      errors.pincode = "Please enter a valid pincode / postal code.";
    }
  }
  if (!LINKEDIN_REGEX.test(String(values.linkedin || "").trim())) {
    errors.linkedin =
      "Please enter a valid LinkedIn profile URL (e.g. https://linkedin.com/in/username).";
  }

  return errors;
}

export function validateIndividualApplication(values) {
  const errors = validateCompleteProfile(values, {
    isMemberRole: true,
    requireName: true,
  });

  if (!EMAIL_REGEX.test(String(values.email || "").trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!values.privacyNoticeAccepted) {
    errors.privacyNoticeAccepted =
      "Please read and agree to the Individual Membership Privacy Notice.";
  }
  if (
    values.publicProfileConsent !== true &&
    values.publicProfileConsent !== false
  ) {
    errors.publicProfileConsent =
      "Please choose Yes or No for Public Member Profile permission.";
  }

  return errors;
}

export function getValidationBannerText(errors) {
  const count = Object.keys(errors || {}).length;
  if (count === 0) return "";
  return `Please complete ${count} required ${count === 1 ? "field" : "fields"} highlighted below.`;
}

export function scrollToFirstInvalidField(errors, fieldOrder = []) {
  if (typeof document === "undefined" || !errors) return;
  const errorKeys = Object.keys(errors);
  if (errorKeys.length === 0) return;

  const firstKey =
    fieldOrder.find((k) => Boolean(errors[k])) || errorKeys[0];

  const target =
    document.querySelector(`[data-field="${firstKey}"]`) ||
    document.getElementById(firstKey) ||
    document.querySelector(`[name="${firstKey}"]`);

  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    const focusable = target.matches("input, select, textarea, button")
      ? target
      : target.querySelector("input, select, textarea, button");
    if (focusable && typeof focusable.focus === "function") {
      setTimeout(() => focusable.focus({ preventScroll: true }), 220);
    }
  }
}
