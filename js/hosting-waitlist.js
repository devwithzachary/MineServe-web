document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("hosting-waitlist-form");
  if (!form) return;

  const emailEl = document.getElementById("waitlist-email");
  const regionEl = document.getElementById("waitlist-region");
  const planEl = document.getElementById("waitlist-plan");
  const billingEl = document.getElementById("waitlist-billing");
  const consentEl = document.getElementById("waitlist-consent");
  const submitBtn = document.getElementById("waitlist-submit-btn");
  const feedbackEl = document.getElementById("waitlist-feedback");
  const tierCards = document.querySelectorAll(".hosting-tier-card[data-plan-tier]");

  const isStaging = window.location.hostname.includes("staging") ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";
  const apiUrl = isStaging
    ? "https://api-staging.mineserve.app/v1/waitlist/hosting"
    : "https://api.mineserve.app/v1/waitlist/hosting";

  const syncSelectedTierCard = (tier) => {
    tierCards.forEach((card) => {
      const match = card.getAttribute("data-plan-tier") === tier;
      card.classList.toggle("is-selected", match);
      card.setAttribute("aria-pressed", match ? "true" : "false");
    });
  };

  tierCards.forEach((card) => {
    card.addEventListener("click", () => {
      const tier = card.getAttribute("data-plan-tier");
      if (!tier || !planEl) return;
      planEl.value = tier;
      syncSelectedTierCard(tier);
    });
  });

  if (planEl) {
    planEl.addEventListener("change", () => syncSelectedTierCard(planEl.value));
    syncSelectedTierCard(planEl.value);
  }

  const showFeedback = (message, isError) => {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.classList.toggle("is-error", !!isError);
    feedbackEl.classList.remove("hidden");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = (emailEl?.value || "").trim();
    if (!email || !email.includes("@")) {
      showFeedback("Please enter a valid email address.", true);
      return;
    }
    if (!consentEl?.checked) {
      showFeedback("Please tick the consent box so we have permission to email you when hosting launches.", true);
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Joining Waitlist...";
    }

    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          region: regionEl?.value || "eu",
          planTier: planEl?.value || "4gb",
          billingPref: billingEl?.value || "monthly",
          consentAccepted: true
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Request failed (HTTP ${res.status})`);
      }
      showFeedback(
        data.message || "You are on the MineServe Hosting Early Access waitlist.",
        false
      );
      if (typeof window.umami?.track === "function") {
        window.umami.track("hosting_waitlist_joined", {
          region: regionEl?.value || "eu",
          plan: planEl?.value || "4gb"
        });
      }
    } catch (err) {
      showFeedback(err.message || "Unable to join the waitlist right now. Please try again.", true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Join Early Access Waitlist";
      }
    }
  });
});
