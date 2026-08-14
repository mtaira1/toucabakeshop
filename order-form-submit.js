"use strict";

/**
 * Google Forms submission for the TOUCA order form.
 *
 * This follows the same approach as the supplied contact.html/form-submit.js:
 * a button calls submitForm(), which sends an application/x-www-form-urlencoded
 * POST request to Google Forms using fetch() with mode: "no-cors".
 *
 * No iframe is used, so Google's frame-ancestors policy is not triggered.
 */

const GOOGLE_FORM_URL =
  "https://docs.google.com/forms/u/0/d/e/1FAIpQLSe8Fpc0cFPP4P6kSSNRRhF8uZIRQyPSriUKTIx8aI908HoHzQ/formResponse";

const GOOGLE_ENTRY_IDS = {
  name: "entry.1417684475",
  phone: "entry.78235891",
  product: "entry.1259597680",
  quantity: "entry.592324693",
  pickupTimeHour: "entry.85267516_hour",
  pickupTimeMinute: "entry.85267516_minute",
  pickupDateYear: "entry.258548225_year",
  pickupDateMonth: "entry.258548225_month",
  pickupDateDay: "entry.258548225_day",
};

const GOOGLE_FORM_METADATA = {
  fvv: "1",
  partialResponse: '[null,null,"9138180489760469226"]',
  pageHistory: "0",
  fbzx: "9138180489760469226",
};

const FIELD_IDS = [
  "name",
  "phone",
  "product",
  "quantity",
  "pickupDate",
  "pickupTime",
];

function getLocalDateString(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().split("T")[0];
}

const pickupDateInput = document.getElementById("pickupDate");
if (pickupDateInput) {
  pickupDateInput.min = getLocalDateString();
}

function setStatus(type, message) {
  const status = document.getElementById("status");
  if (!status) return;

  status.className = type ? `status ${type}` : "status";
  status.innerHTML = message;
}

function clearFormFeedback() {
  const status = document.getElementById("status");
  if (status && status.classList.contains("error")) {
    setStatus("", "");
  }
}

function setFieldError(fieldId, message = "") {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);

  if (field) {
    field.setAttribute("aria-invalid", message ? "true" : "false");
  }
  if (error) {
    error.textContent = message;
  }
}

function clearErrors() {
  FIELD_IDS.forEach((fieldId) => setFieldError(fieldId));
}

function validateFormData(formData) {
  clearErrors();
  let valid = true;

  const name = String(formData.name || "").trim();
  const phone = String(formData.phone || "").trim();
  const phoneDigits = phone.replace(/\D/g, "");
  const product = String(formData.product || "");
  const quantity = String(formData.quantity || "");
  const pickupDate = String(formData.pickupDate || "");
  const pickupTime = String(formData.pickupTime || "");

  if (!name) {
    setFieldError("name", "お名前を入力してください。");
    valid = false;
  }

  if (!phone) {
    setFieldError("phone", "お電話番号を入力してください。");
    valid = false;
  } else if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    setFieldError("phone", "正しいお電話番号を入力してください。");
    valid = false;
  }

  if (!product) {
    setFieldError("product", "商品を選択してください。");
    valid = false;
  }

  if (!quantity) {
    setFieldError("quantity", "商品の数を選択してください。");
    valid = false;
  }

  if (!pickupDate) {
    setFieldError("pickupDate", "ご来店日を選択してください。");
    valid = false;
  } else if (pickupDate < getLocalDateString()) {
    setFieldError("pickupDate", "本日以降の日付を選択してください。");
    valid = false;
  }

  if (!pickupTime) {
    setFieldError("pickupTime", "ご来店予定時間を選択してください。");
    valid = false;
  }

  return valid;
}


async function submitForm(formData) {
  // console.log(formData, "formData");

  if (!validateFormData(formData)) {
    setStatus("error", "入力内容をご確認ください。");
    document.querySelector('[aria-invalid="true"]')?.focus();
    return;
  }

  const submitButton = document.getElementById("submitButton");
  const resetButton = document.getElementById("resetButton");
  const visitDate = formData.pickupDate;
  const visitTime = formData.pickupTime;

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "送信中…";
  }
  setStatus("", "");

  const headers = {
    accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "cache-control": "max-age=0",
    "content-type": "application/x-www-form-urlencoded",
  };

  const [year, month, day] = formData.pickupDate.split("-");
  const [hour, minute] = formData.pickupTime.split(":");

  let body = `entry.1417684475=${formData.name}&entry.1259597680=${formData.product}&entry.78235891=${formData.phone}&entry.592324693=${formData.quantity}&entry.85267516_hour=${hour}&entry.85267516_minute=${minute}&entry.258548225_year=${year}&entry.258548225_month=${month}&entry.258548225_day=${day}&fvv=1&partialResponse=%5Bnull%2Cnull%2C%229138180489760469226%22%5D&pageHistory=0&fbzx=9138180489760469226&dsdoc=true&submissionTimestamp=${Date.now()}`;
  console.log(body, "body");

  try {
    await fetch(GOOGLE_FORM_URL, {
      headers,
      method: "POST",
      body: body,
      mode: "no-cors",
    });

    // An opaque no-cors response cannot be inspected, matching the behavior of
    // the supplied working example. A resolved fetch means the browser sent it.
    if (resetButton) resetButton.click();

    setStatus(
      "success",
      `ありがとうございます。ご注文を送信しました。<br><strong>${visitDate} ${visitTime}</strong> にご来店予定です。`,
    );
  } catch (error) {
    console.error("Google Form submission failed:", error);
    setStatus(
      "error",
      "送信できませんでした。インターネット接続を確認して、もう一度お試しください。",
    );
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "注文内容を送信する";
    }
  }
}

/*

*** WARNING: Google Forms reuires valid drop down values to be in the Google Form. This affects states in the input form value, otherwise it returns 400 error. ***

*/

const orderForm = document.getElementById("orderForm");
if (orderForm) {
  // Prevent Enter from performing a normal navigation to action="#".
  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitForm({
      name: document.getElementById("name").value,
      phone: document.getElementById("phone").value,
      product: document.getElementById("product").value,
      quantity: document.getElementById("quantity").value,
      pickupDate: document.getElementById("pickupDate").value,
      pickupTime: document.getElementById("pickupTime").value,
    });
  });

  orderForm.addEventListener("reset", () => {
    clearErrors();
    setStatus("", "");
  });
}
