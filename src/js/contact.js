/* ============================================================
   contact.js — BANT discovery form handling (front-end only)
   The submit is STUBBED. Wire it to your backend / email service
   (e.g. Formspree, HubSpot, or a serverless function) where noted.
   ============================================================ */
export function initContactForm() {
  const form = document.getElementById("discovery-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Basic native validation gate
    if (!form.checkValidity()) { form.reportValidity(); return; }

    // ---------------------------------------------------------
    // TODO (BACKEND): send `data` to your form handler here.
    // e.g.  fetch("https://formspree.io/f/XXXX", { method:"POST", body:new FormData(form) })
    // Currently we just confirm to the user (no data leaves the page).
    // ---------------------------------------------------------
    const data = Object.fromEntries(new FormData(form).entries());
    console.info("Discovery form (stub) payload:", data);

    const success = form.querySelector(".form__success");
    if (success) {
      success.classList.add("show");
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    form.reset();
  });
}
