document.addEventListener("DOMContentLoaded", () => {
  initReferralTracking();
  initNavigation();
  initScrollSpy();
  initVideoPlate();
  initDiagramTabs();
  initPlanSelection();
  initFaqTracking();
  initShareBar();
  initPilotFunnel();
});

function trackEvent(name, props = {}) {
  if (window.posthog && typeof window.posthog.capture === "function") {
    window.posthog.capture(name, props);
  }
  if (Array.isArray(window._paq)) {
    window._paq.push(["trackEvent", "BarkGuard", name, JSON.stringify(props)]);
  }
}

function initReferralTracking() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");
  if (ref) {
    trackEvent("referral_landing", { ref });
  }
  const checklistLink = document.getElementById("lead-magnet-link");
  if (checklistLink) {
    checklistLink.addEventListener("click", () => {
      trackEvent("lead_magnet_open", { asset: "season-checklist" });
    });
  }
}

function initNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const toggleLabel = document.querySelector(".menu-toggle-label");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const setMenuState = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    if (toggleLabel) {
      toggleLabel.textContent = open ? "Close" : "Menu";
    }
  };

  toggle.addEventListener("click", () => {
    setMenuState(!nav.classList.contains("is-open"));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenuState(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (
      nav.classList.contains("is-open") &&
      !nav.contains(event.target) &&
      !toggle.contains(event.target)
    ) {
      setMenuState(false);
    }
  });
}

function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('#site-nav a[href^="#"]'));
  if (!navLinks.length || typeof IntersectionObserver !== "function") return;

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const match = Boolean(id) && link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-current", match);
      if (match) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) setActive(visible.target.id);
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));

  const hero = document.getElementById("top");
  if (hero) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0] && entries[0].isIntersecting && window.scrollY < 260) {
          setActive("");
        }
      },
      { threshold: 0.4 }
    );
    heroObserver.observe(hero);
  }
}

function initVideoPlate() {
  const video = document.getElementById("field-film");
  const playBtn = document.getElementById("video-play-btn");
  const errorBanner = document.getElementById("video-error");
  if (!video || !playBtn) return;

  playBtn.addEventListener("click", () => {
    if (errorBanner) errorBanner.hidden = true;
    video.controls = true;
    video.currentTime = 0;
    const playPromise = video.play();
    playBtn.classList.add("is-hidden");
    trackEvent("video_play", { media: "field-film" });
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        playBtn.classList.remove("is-hidden");
      });
    }
  });

  video.addEventListener("ended", () => {
    video.controls = false;
    video.load();
    playBtn.classList.remove("is-hidden");
    trackEvent("video_complete", { media: "field-film" });
  });

  video.addEventListener("error", () => {
    playBtn.classList.remove("is-hidden");
    if (errorBanner) errorBanner.hidden = false;
  });
}

function initDiagramTabs() {
  const diagram = document.getElementById("forest-diagram");
  const legend = document.getElementById("diagram-legend");
  const readout = document.getElementById("diagram-readout");
  const tabs = Array.from(document.querySelectorAll(".diagram-tab"));
  const title = document.getElementById("readout-title");
  const body = document.getElementById("readout-body");
  const specRatio = document.getElementById("spec-ratio");
  const specSignal = document.getElementById("spec-signal");
  const specLead = document.getElementById("spec-lead");

  if (!diagram || !tabs.length) return;

  const modes = {
    overview: {
      title: "Two layers working together",
      body: "Each drone box operates sky and trunk drones in a 1:2 ratio. Aerial mapping locates stressed zones across the canopy so the lower drones inspect suspect trunks directly at two meters height.",
      ratio: "1 sky : 2 trunk",
      signal: "Tree stress, beetle secretions & pheromones",
      lead: "Up to 2 weeks before visible damage"
    },
    sky: {
      title: "Canopy stress detection",
      body: "The sky drone flies above the forest crown to identify early signs of physiological stress across large stands, narrowing down priority zones before trunk drones inspect individual trees.",
      ratio: "1 sky unit per 2 trunk units",
      signal: "Early canopy stress indicators",
      lead: "Rapid stand-wide area screening"
    },
    trunk: {
      title: "Close-range trunk pheromone check",
      body: "Two lower drones fly along tree trunks at roughly two meters height in flagged zones, sensing bark beetle secretions and pheromones directly at the bark surface before visible symptoms appear.",
      ratio: "2 trunk units per sky unit",
      signal: "Bark beetle secretions & pheromones",
      lead: "Up to 2 weeks earlier intervention"
    }
  };

  const activateTab = (tab) => {
    const view = tab.dataset.view;
    const info = modes[view];
    if (!info) return;

    diagram.dataset.mode = view;
    if (legend) legend.dataset.mode = view;
    if (readout && tab.id) readout.setAttribute("aria-labelledby", tab.id);

    tabs.forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");
    });

    title.textContent = info.title;
    body.textContent = info.body;
    specRatio.textContent = info.ratio;
    specSignal.textContent = info.signal;
    specLead.textContent = info.lead;
    trackEvent("diagram_tab", { view });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));

    tab.addEventListener("keydown", (event) => {
      let nextIndex = -1;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      if (nextIndex === -1) return;

      event.preventDefault();
      tabs[nextIndex].focus();
      activateTab(tabs[nextIndex]);
    });
  });
}

function initPlanSelection() {
  const buttons = document.querySelectorAll("[data-select-plan]");
  const planSelect = document.getElementById("pilot-plan");
  const pilotSection = document.getElementById("pilot");
  const step1 = document.getElementById("funnel-step-1");
  const step2 = document.getElementById("funnel-step-2");
  const progress = document.getElementById("funnel-progress");
  const form = document.getElementById("pilot-form");
  const confirmation = document.getElementById("pilot-confirmation");

  if (!buttons.length || !planSelect) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.dataset.selectPlan;
      planSelect.value = plan;
      planSelect.setAttribute("aria-invalid", "false");
      const errorPlan = document.getElementById("error-plan");
      if (errorPlan) errorPlan.textContent = "";

      if (confirmation && form) {
        confirmation.hidden = true;
        form.hidden = false;
      }
      if (step1 && step2 && progress) {
        step1.hidden = false;
        step2.hidden = true;
        progress.textContent = "Step 1 of 2: Stand profile & rental fit";
      }

      trackEvent("plan_select", { plan });
      if (pilotSection) {
        pilotSection.scrollIntoView({ behavior: "smooth" });
      }
      setTimeout(() => {
        const orgSelect = document.getElementById("pilot-org");
        if (orgSelect) orgSelect.focus({ preventScroll: true });
      }, 250);
    });
  });
}

function initFaqTracking() {
  document.querySelectorAll(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        const title = item.querySelector("summary span");
        trackEvent("faq_open", { question: title ? title.textContent.trim() : "" });
      }
    });
  });
}

function initShareBar() {
  const copyBtn = document.getElementById("share-copy-btn");
  const emailBtn = document.getElementById("share-email-btn");
  const status = document.getElementById("share-status");
  if (!copyBtn && !emailBtn) return;

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.hash = "";
    url.searchParams.set("ref", "colleague");
    return url.toString();
  };

  if (emailBtn) {
    const shareUrl = getShareUrl();
    const subject = "BarkGuard: Early Bark Beetle Detection Drone Box";
    const body =
      "Worth looking at for early bark beetle detection (two-step canopy + 2 m trunk pheromone scan in a ship-and-return drone box): " +
      shareUrl;
    emailBtn.href =
      "mailto:?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    emailBtn.addEventListener("click", () => {
      trackEvent("share_email");
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const shareUrl = getShareUrl();
      trackEvent("share_copy");
      try {
        await navigator.clipboard.writeText(shareUrl);
        if (status) status.textContent = "Share link copied to clipboard.";
      } catch {
        if (status) status.textContent = "Share link: " + shareUrl;
      }
    });
  }
}

function isValidContact(value) {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const emailLike = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  const digits = trimmed.replace(/\D/g, "");
  const phoneLike = digits.length >= 6 && /^[+\d\s().-]+$/.test(trimmed);
  return emailLike || phoneLike;
}

function initPilotFunnel() {
  const form = document.getElementById("pilot-form");
  const step1 = document.getElementById("funnel-step-1");
  const step2 = document.getElementById("funnel-step-2");
  const progress = document.getElementById("funnel-progress");
  const nextBtn = document.getElementById("funnel-next-btn");
  const backBtn = document.getElementById("funnel-back-btn");
  const confirmation = document.getElementById("pilot-confirmation");
  const summaryOutput = document.getElementById("summary-output");
  const mailtoBtn = document.getElementById("mailto-summary-btn");
  const copyBtn = document.getElementById("copy-summary-btn");
  const resetBtn = document.getElementById("reset-form-btn");
  const copyStatus = document.getElementById("copy-status");

  if (!form || !step1 || !step2 || !confirmation || !summaryOutput) return;

  const step1Fields = [
    {
      input: document.getElementById("pilot-org"),
      error: document.getElementById("error-org"),
      validate: (val) => val.trim().length > 0,
      message: "Please select your organization type."
    },
    {
      input: document.getElementById("pilot-plan"),
      error: document.getElementById("error-plan"),
      validate: (val) => val.trim().length > 0,
      message: "Please select a preferred rental model."
    }
  ];

  const step2Fields = [
    {
      input: document.getElementById("pilot-name"),
      error: document.getElementById("error-name"),
      validate: (val) => val.trim().length >= 2,
      message: "Please enter your name (at least 2 characters)."
    },
    {
      input: document.getElementById("pilot-contact"),
      error: document.getElementById("error-contact"),
      validate: isValidContact,
      message: "Enter a valid email address or phone number (at least 6 digits)."
    }
  ];

  const bindLiveClear = (fields) => {
    fields.forEach(({ input, error, validate }) => {
      const eventName = input.tagName === "SELECT" ? "change" : "input";
      input.addEventListener(eventName, () => {
        if (input.getAttribute("aria-invalid") === "true" && validate(input.value)) {
          input.setAttribute("aria-invalid", "false");
          error.textContent = "";
        }
      });
    });
  };

  bindLiveClear(step1Fields);
  bindLiveClear(step2Fields);

  const validateGroup = (fields) => {
    let valid = true;
    fields.forEach(({ input, error, validate, message }) => {
      const ok = validate(input.value);
      input.setAttribute("aria-invalid", String(!ok));
      error.textContent = ok ? "" : message;
      if (!ok) valid = false;
    });
    if (!valid) {
      const firstInvalid = fields.find((item) => !item.validate(item.input.value));
      if (firstInvalid) firstInvalid.input.focus();
    }
    return valid;
  };

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (!validateGroup(step1Fields)) return;
      step1.hidden = true;
      step2.hidden = false;
      if (progress) progress.textContent = "Step 2 of 2: Contact & stand details";
      trackEvent("funnel_step_2", {
        org: document.getElementById("pilot-org").value,
        plan: document.getElementById("pilot-plan").value
      });
      const nameInput = document.getElementById("pilot-name");
      if (nameInput) nameInput.focus();
    });
  }

  if (backBtn) {
    backBtn.addEventListener("click", () => {
      step2.hidden = true;
      step1.hidden = false;
      if (progress) progress.textContent = "Step 1 of 2: Stand profile & rental fit";
      const orgInput = document.getElementById("pilot-org");
      if (orgInput) orgInput.focus();
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateGroup(step2Fields)) return;

    const org = document.getElementById("pilot-org").value.trim();
    const plan = document.getElementById("pilot-plan").value.trim();
    const budget = document.getElementById("pilot-budget").value.trim();
    const priorities = Array.from(form.querySelectorAll('input[name="priorities"]:checked'))
      .map((cb) => cb.value)
      .join(", ") || "Standard two-step scan";
    const name = document.getElementById("pilot-name").value.trim();
    const contact = document.getElementById("pilot-contact").value.trim();
    const area = document.getElementById("pilot-area").value.trim() || "Not specified";
    const season = document.getElementById("pilot-season").value.trim() || "Next beetle season";
    const notes = document.getElementById("pilot-notes").value.trim() || "None";

    const summaryText = [
      "BarkGuard Pilot Box Request",
      "Name: " + name,
      "Contact: " + contact,
      "Organization: " + org,
      "Rental Model: " + plan,
      "Priorities: " + priorities,
      "Budget Range: " + budget,
      "Approximate Area: " + area,
      "Target Season: " + season,
      "Notes: " + notes
    ].join("\n");

    summaryOutput.textContent = summaryText;

    if (mailtoBtn) {
      const subject = "BarkGuard " + plan + " Inquiry - " + org;
      mailtoBtn.href =
        "mailto:pilot@barkguard.de?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(summaryText);
    }

    trackEvent("pilot_brief_ready", { org, plan });
    form.hidden = true;
    confirmation.hidden = false;
    copyStatus.textContent = "";
    confirmation.focus();
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(summaryOutput.textContent);
        copyStatus.textContent = "Inquiry summary copied to clipboard.";
      } catch {
        copyStatus.textContent = "Copy unavailable in this browser. Select the text above manually.";
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      confirmation.hidden = true;
      form.hidden = false;
      step1.hidden = false;
      step2.hidden = true;
      if (progress) progress.textContent = "Step 1 of 2: Stand profile & rental fit";
      copyStatus.textContent = "";
      document.getElementById("pilot-org").focus();
    });
  }
}
