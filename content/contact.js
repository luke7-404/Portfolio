"use strict";

const contactForm = document.getElementById("contact-form");
const contactFormStatus = document.getElementById("contact-form-status");
const submitButton = contactForm.querySelector('button[type="submit"]');

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (contactForm.action.endsWith("/YOUR_FORM_ID")) {
    contactFormStatus.textContent =
      "Add your Formspree form ID to the form action before sending messages.";
    return;
  }

  submitButton.disabled = true;
  contactFormStatus.textContent = "Sending your message...";

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error("Formspree rejected the submission.");
    }

    contactForm.reset();
    contactFormStatus.textContent = "Thanks, your message has been sent.";
  } catch {
    contactFormStatus.textContent =
      "Your message could not be sent. Please try again later.";
  } finally {
    submitButton.disabled = false;
  }
});
