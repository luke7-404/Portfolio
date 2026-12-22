"use strict";

const contactEmail = "ADD_YOUR_EMAIL_HERE";
const contactForm = document.getElementById("contact-form");
const contactFormStatus = document.getElementById("contact-form-status");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (contactEmail === "ADD_YOUR_EMAIL_HERE") {
    contactFormStatus.textContent =
      "Add your email address in contact.js to enable message sending.";
    return;
  }

  const formData = new FormData(contactForm);
  const mailtoParameters = new URLSearchParams({
    subject: String(formData.get("subject")),
    body: String(formData.get("message")),
  });

  contactFormStatus.textContent = "Opening your email app...";
  window.location.href = `mailto:${contactEmail}?${mailtoParameters.toString()}`;
});
