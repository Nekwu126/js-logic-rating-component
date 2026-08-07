// ============================================================
// Contact Form — validation & submission logic
// Section 15/16 mechanics: template literals, string sanitizing,
// conditional logic, strict equality checks, console traceability.
// ============================================================

// ---- Element references ----
const form = document.getElementById("contact-form");
const toast = document.getElementById("success-toast");

const firstNameInput = document.getElementById("first-name");
const lastNameInput = document.getElementById("last-name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");
const consentInput = document.getElementById("consent");
const queryRadios = document.querySelectorAll('input[name="query-type"]');

// Map each field to the wrapper (.field) that toggles the error state,
// so we can add/remove "has-error" consistently for every input type.
const fieldWrappers = {
  "first-name": firstNameInput.closest(".field"),
  "last-name": lastNameInput.closest(".field"),
  email: emailInput.closest(".field"),
  "query-type": document.getElementById("query-type-group"),
  message: messageInput.closest(".field"),
  consent: consentInput.closest(".field"),
};

// A simple, readable email pattern — good enough for client-side sanity checks.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Toggles the visual + ARIA error state for a single field.
 * @param {string} key - key from fieldWrappers
 * @param {boolean} isValid - whether the field currently passes validation
 */
function setFieldState(key, isValid) {
  const wrapper = fieldWrappers[key];

  // Ternary operator switching the component's visual state dynamically.
  isValid ? wrapper.classList.remove("has-error") : wrapper.classList.add("has-error");

  // Console traceability: log the truthy/falsy evaluation before the DOM updates render.
  console.log(`[validate] ${key} -> valid: ${isValid}`);
}

/**
 * Validates a required plain-text field (first name, last name, message).
 * Uses .trim() to sanitize whitespace-only input before evaluating it.
 */
function validateRequiredText(inputEl, key) {
  const rawValue = inputEl.value;
  const sanitizedValue = rawValue.trim(); // strip leading/trailing whitespace

  const isValid = sanitizedValue.length > 0;
  setFieldState(key, isValid);
  return isValid;
}

/**
 * Validates the email field: required + must match a valid email shape.
 * .trim() removes stray spaces, .toLowerCase() normalizes case before testing.
 */
function validateEmail() {
  const rawValue = emailInput.value;
  const sanitizedValue = rawValue.trim().toLowerCase();

  let isValid;
  if (sanitizedValue.length === 0) {
    isValid = false;
    console.log(`[validate] email -> empty after trim, marking invalid`);
  } else if (EMAIL_PATTERN.test(sanitizedValue) === false) {
    isValid = false;
    console.log(`[validate] email -> "${sanitizedValue}" failed pattern test`);
  } else {
    isValid = true;
  }

  setFieldState("email", isValid);
  return isValid;
}

/**
 * Validates that a query-type radio has been explicitly selected.
 * Uses strict equality (===) to compare the checked state.
 */
function validateQueryType() {
  let selectedValue = null;

  queryRadios.forEach((radio) => {
    if (radio.checked === true) {
      selectedValue = radio.value;
    }
  });

  const isValid = selectedValue !== null;
  setFieldState("query-type", isValid);

  console.log(`[validate] query-type -> selection: ${selectedValue === null ? "none" : selectedValue}`);
  return isValid;
}

/**
 * Validates the consent checkbox using a strict equality check.
 */
function validateConsent() {
  const isValid = consentInput.checked === true;
  setFieldState("consent", isValid);
  return isValid;
}

/**
 * Runs every field validator and returns whether the whole form is valid.
 * Each check is evaluated independently so every relevant error shows at once.
 */
function validateForm() {
  const isFirstNameValid = validateRequiredText(firstNameInput, "first-name");
  const isLastNameValid = validateRequiredText(lastNameInput, "last-name");
  const isEmailValid = validateEmail();
  const isQueryTypeValid = validateQueryType();
  const isMessageValid = validateRequiredText(messageInput, "message");
  const isConsentValid = validateConsent();

  const isFormValid =
    isFirstNameValid === true &&
    isLastNameValid === true &&
    isEmailValid === true &&
    isQueryTypeValid === true &&
    isMessageValid === true &&
    isConsentValid === true;

  console.log(`[validate] form overall -> ${isFormValid}`);
  return isFormValid;
}

/**
 * Builds the success announcement using a template literal and reveals the toast.
 */
function showSuccessToast(firstName) {
  const cleanFirstName = firstName.trim();

  // Template literal building a dynamic string, per the string-processing spec.
  const announcement = `Message Sent! Thanks for completing the form, ${cleanFirstName}. We'll be in touch soon!`;
  console.log(`[submit] ${announcement}`);

  toast.hidden = false;
  toast.classList.add("toast--visible");

  // Auto-dismiss after 5 seconds, and reset the form for a fresh submission.
  window.setTimeout(() => {
    toast.hidden = true;
    toast.classList.remove("toast--visible");
  }, 5000);
}

// ---- Submission handler ----
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formIsValid = validateForm();

  // Conditional check gating submission: no selection/empty fields -> block + show errors.
  if (formIsValid === false) {
    console.log("[submit] blocked — one or more fields failed validation");
    const firstInvalidField = form.querySelector(".has-error input, .has-error textarea");
    if (firstInvalidField) {
      firstInvalidField.focus();
    }
    return;
  }

  console.log("[submit] all fields valid — proceeding");
  showSuccessToast(firstNameInput.value);
  form.reset();

  // Clear any lingering error styling after a successful reset.
  Object.keys(fieldWrappers).forEach((key) => setFieldState(key, true));
});

// ---- Live re-validation: clear a field's error as soon as it becomes valid ----
firstNameInput.addEventListener("input", () => validateRequiredText(firstNameInput, "first-name"));
lastNameInput.addEventListener("input", () => validateRequiredText(lastNameInput, "last-name"));
emailInput.addEventListener("input", validateEmail);
messageInput.addEventListener("input", () => validateRequiredText(messageInput, "message"));
consentInput.addEventListener("change", validateConsent);
queryRadios.forEach((radio) => radio.addEventListener("change", validateQueryType));
