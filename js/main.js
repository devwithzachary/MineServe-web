document.addEventListener("DOMContentLoaded", () => {
  // Brand asset SVG fallback (assets/logo.svg -> assets/logo.png)
  document.querySelectorAll("img[data-fallback-src]").forEach((img) => {
    img.addEventListener("error", () => {
      const fallback = img.getAttribute("data-fallback-src");
      if (fallback && img.getAttribute("src") !== fallback) {
        img.setAttribute("src", fallback);
      }
    });
  });

  // Sticky M3 top bar scroll state (surface -> surfaceContainerLow)
  const siteHeader = document.getElementById("site-header");
  const syncHeaderScroll = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle("scrolled", window.scrollY > 12);
  };
  syncHeaderScroll();
  window.addEventListener("scroll", syncHeaderScroll, { passive: true });

  // Light / Dark M3 theme toggle
  const themeBtn = document.getElementById("theme-toggle-btn");
  const sunIcon = document.getElementById("theme-icon-sun");
  const moonIcon = document.getElementById("theme-icon-moon");

  const applyTheme = (theme) => {
    const resolved = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = resolved;
    try {
      localStorage.setItem("mineserve_web_theme", resolved);
    } catch (_) { /* Ignore unavailable browser storage */ }
    if (sunIcon && moonIcon) {
      sunIcon.classList.toggle("hidden", resolved === "light");
      moonIcon.classList.toggle("hidden", resolved === "dark");
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        resolved === "light" ? "Switch to dark mode" : "Switch to light mode"
      );
    }
  };

  applyTheme(document.documentElement.dataset.theme || "dark");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      applyTheme(next);
    });
  }

  // Mobile navigation toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const navInner = document.getElementById("nav-inner");
  if (menuBtn && navInner) {
    menuBtn.addEventListener("click", () => {
      const open = navInner.classList.toggle("mobile-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    navInner.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navInner.classList.remove("mobile-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // OS detection for Hero CTA, platform chips, and Download Hub tab
  const detectOS = () => {
    const ua = (navigator.userAgent || "").toLowerCase();
    const plat = (navigator.userAgentData?.platform || navigator.platform || "").toLowerCase();
    if (ua.includes("android")) return "android";
    if (plat.includes("win") || ua.includes("windows")) return "windows";
    if (plat.includes("mac") || ua.includes("macintosh") || ua.includes("mac os")) return "macos";
    return "linux";
  };

  const detectedOs = detectOS();
  const osConfig = {
    linux: { label: "Download for Linux", href: "#download", tab: "linux" },
    windows: { label: "Download for Windows", href: "#download", tab: "windows" },
    macos: { label: "Download for macOS", href: "#download", tab: "macos" },
    android: {
      label: "Get on Google Play",
      href: "https://play.google.com/store/apps/details?id=com.devwithzachary.mineserve",
      tab: "android",
      external: true
    }
  };

  const heroPrimary = document.getElementById("hero-primary-download");
  const heroPrimaryLabel = document.getElementById("hero-primary-label");
  const activeOs = osConfig[detectedOs] || osConfig.linux;
  if (heroPrimary && heroPrimaryLabel) {
    heroPrimaryLabel.textContent = activeOs.label;
    heroPrimary.setAttribute("href", activeOs.href);
    if (activeOs.external) {
      heroPrimary.setAttribute("target", "_blank");
      heroPrimary.setAttribute("rel", "noopener noreferrer");
    }
  }

  document.querySelectorAll("[data-os-chip]").forEach((chip) => {
    chip.classList.toggle("is-detected", chip.getAttribute("data-os-chip") === detectedOs);
  });

  // Download platform tabs
  const downloadTabs = document.querySelectorAll("[data-download-tab]");
  const downloadPanels = {
    linux: document.getElementById("download-panel-linux"),
    windows: document.getElementById("download-panel-windows"),
    macos: document.getElementById("download-panel-macos"),
    android: document.getElementById("download-panel-android"),
    docker: document.getElementById("download-panel-docker")
  };

  const selectDownloadTab = (tabName) => {
    downloadTabs.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-download-tab") === tabName);
    });
    Object.entries(downloadPanels).forEach(([key, panel]) => {
      if (panel) panel.classList.toggle("active", key === tabName);
    });
  };

  downloadTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-download-tab");
      if (target) selectDownloadTab(target);
    });
  });

  document.querySelectorAll("[data-select-download]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = el.getAttribute("data-select-download");
      if (target) selectDownloadTab(target);
    });
  });

  selectDownloadTab(activeOs.tab);

  // Interactive 28px-radius Screenshot Switcher + Lightbox (Desktop, Android, Web-Only Mode)
  const platformTabs = document.querySelectorAll("[data-platform]");
  const stageImg = document.getElementById("showcase-img");
  const phoneGrid = document.getElementById("showcase-phone-grid");
  const stageFallback = document.getElementById("showcase-fallback");
  const fallbackTitle = document.getElementById("showcase-fallback-title");
  const fallbackDesc = document.getElementById("showcase-fallback-desc");
  const fallbackPath = document.getElementById("showcase-fallback-path");
  const captionEl = document.getElementById("showcase-caption");
  const subtabsWrap = document.getElementById("showcase-subtabs");
  const lightbox = document.getElementById("showcase-lightbox");
  const lightboxImg = document.getElementById("showcase-lightbox-img");
  const lightboxCaption = document.getElementById("showcase-lightbox-caption");
  const lightboxClose = document.getElementById("showcase-lightbox-close");

  const showcaseData = {
    desktop: {
      mode: "wide",
      caption: "Desktop app for Windows, macOS, and Linux with live console, performance charts, and one-click server controls.",
      slotTitle: "Desktop Screenshot Slot",
      slotDesc: "Drop a Compose Multiplatform Desktop screenshot into this slot to display it automatically.",
      screens: [
        {
          label: "Console & Workspace",
          src: "assets/screenshots/desktop.webp",
          alt: "MineServe desktop Minecraft server manager showing live console and telemetry"
        }
      ]
    },
    android: {
      mode: "phone-grid",
      caption: "Android app (no root): run Paper, Modded, Bedrock, and Proxy servers directly on your phone.",
      slotTitle: "Android Screenshot Slot",
      slotDesc: "Android screenshots are loaded from assets/screenshots/.",
      sets: [
        {
          label: "Core Screens",
          screens: [
            { label: "Dashboard", src: "assets/screenshots/dashboard.webp", alt: "MineServe Android dashboard showing local Minecraft servers" },
            { label: "Live Console", src: "assets/screenshots/console.webp", alt: "MineServe Android PTY server console and quick macros" },
            { label: "Performance", src: "assets/screenshots/server_detail.webp", alt: "MineServe Android CPU, RAM, and TPS telemetry" }
          ]
        },
        {
          label: "Tools & Setup",
          screens: [
            { label: "Modrinth Browser", src: "assets/screenshots/plugins_search.webp", alt: "MineServe Modrinth plugin and mod browser on Android" },
            { label: "Networking & Tunnels", src: "assets/screenshots/settings_tab.webp", alt: "MineServe UPnP, bore.pub, Playit.gg, and Cloud tunneling" },
            { label: "App Settings", src: "assets/screenshots/settings.webp", alt: "MineServe Android theme, Cloud sync, and container runtime settings" }
          ]
        }
      ]
    },
    webui: {
      mode: "wide",
      caption: "Web-Only Mode: manage servers, team permissions, live console logs, and files from any browser.",
      slotTitle: "Web-Only Mode Screenshot Slot",
      slotDesc: "Drop a Web-Only Mode browser screenshot into this slot to display it automatically.",
      screens: [
        {
          label: "Console & Web Admin",
          src: "assets/screenshots/webui.webp",
          alt: "MineServe browser Web Admin panel managing a running PaperMC server"
        }
      ]
    }
  };

  const openLightbox = (src, alt) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    if (lightboxCaption) lightboxCaption.textContent = alt;
    lightbox.classList.remove("hidden");
  };

  const closeLightbox = () => {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.add("hidden");
    lightboxImg.src = "";
  };

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });

  if (stageImg && stageFallback) {
    stageImg.addEventListener("load", () => {
      stageFallback.classList.add("hidden");
      stageImg.classList.remove("hidden");
    });
    stageImg.addEventListener("error", () => {
      if (stageImg.src.endsWith(".webp") && !stageImg.dataset.pngTried) {
        stageImg.dataset.pngTried = "1";
        stageImg.src = stageImg.src.replace(/\.webp$/, ".png");
        return;
      }
      stageImg.classList.add("hidden");
      stageFallback.classList.remove("hidden");
    });
    stageImg.addEventListener("click", () => {
      if (stageImg.src) openLightbox(stageImg.src, stageImg.alt);
    });
  }

  const showWideScreen = (screen) => {
    if (!stageImg || !phoneGrid || !stageFallback) return;
    phoneGrid.classList.add("hidden");
    stageFallback.classList.add("hidden");
    if (fallbackPath) fallbackPath.textContent = screen.src;
    delete stageImg.dataset.pngTried;
    stageImg.classList.remove("hidden");
    stageImg.alt = screen.alt;
    stageImg.src = screen.src;
  };

  const showPhoneSet = (screens) => {
    if (!stageImg || !phoneGrid || !stageFallback) return;
    stageImg.classList.add("hidden");
    stageFallback.classList.add("hidden");
    phoneGrid.replaceChildren();
    screens.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "showcase-phone-card";
      card.addEventListener("click", () => openLightbox(item.src, item.alt));

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt;
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => {
        if (img.src.endsWith(".webp") && !img.dataset.pngTried) {
          img.dataset.pngTried = "1";
          img.src = img.src.replace(/\.webp$/, ".png");
        }
      });

      const label = document.createElement("span");
      label.className = "showcase-phone-label";
      label.textContent = item.label;

      card.append(img, label);
      phoneGrid.appendChild(card);
    });
    phoneGrid.classList.remove("hidden");
  };

  const renderPlatformShowcase = (key) => {
    const data = showcaseData[key];
    if (!data) return;

    platformTabs.forEach((t) => {
      const isActive = t.getAttribute("data-platform") === key;
      t.classList.toggle("active", isActive);
      t.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    if (captionEl) captionEl.textContent = data.caption;
    if (fallbackTitle) fallbackTitle.textContent = data.slotTitle;
    if (fallbackDesc) fallbackDesc.textContent = data.slotDesc;

    const items = data.mode === "phone-grid" ? data.sets : data.screens;
    if (subtabsWrap) {
      subtabsWrap.replaceChildren();
      subtabsWrap.classList.toggle("hidden", items.length <= 1);
      if (items.length > 1) {
        items.forEach((item, idx) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = idx === 0 ? "showcase-subchip active" : "showcase-subchip";
          chip.textContent = item.label;
          chip.addEventListener("click", () => {
            subtabsWrap.querySelectorAll(".showcase-subchip").forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");
            if (data.mode === "phone-grid") showPhoneSet(item.screens);
            else showWideScreen(item);
          });
          subtabsWrap.appendChild(chip);
        });
      }
    }

    if (data.mode === "phone-grid") {
      showPhoneSet(data.sets[0].screens);
    } else {
      showWideScreen(data.screens[0]);
    }
  };

  platformTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      renderPlatformShowcase(tab.getAttribute("data-platform"));
    });
  });

  renderPlatformShowcase(detectedOs === "android" ? "android" : "desktop");

  // FAQ accordion
  document.querySelectorAll(".faq-item .faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((i) => {
        i.classList.remove("open");
        const sign = i.querySelector(".faq-q span:last-child");
        if (sign) sign.textContent = "+";
      });
      if (!isOpen) {
        item.classList.add("open");
        const sign = item.querySelector(".faq-q span:last-child");
        if (sign) sign.textContent = "-";
      }
    });
  });

  // Copy command buttons for Linux 1-line installer snippets
  document.querySelectorAll(".copy-cmd-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cmd = btn.getAttribute("data-copy");
      if (!cmd) return;
      navigator.clipboard.writeText(cmd).then(() => {
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = prev;
        }, 1800);
      });
    });
  });

  const trackWebEvent = (name, data) => {
    try {
      if (typeof window.umami?.track === "function") {
        if (data) window.umami.track(name, data);
        else window.umami.track(name);
      }
    } catch (_) { /* Ignore blocked analytics */ }
  };

  // Localized pricing display (matching Stripe Adaptive Pricing estimates)
  const pricingTable = {
    GBP: { code: "GBP", free: "£0", plus: "£2.99", plusYearly: "£29.99", pro: "£6.99", proYearly: "£69.99", managed: "£10+" },
    USD: { code: "USD", free: "$0", plus: "$3.99", plusYearly: "$39.99", pro: "$8.99", proYearly: "$89.99", managed: "$12+" },
    EUR: { code: "EUR", free: "€0", plus: "€3.49", plusYearly: "€34.99", pro: "€7.99", proYearly: "€79.99", managed: "€11+" },
    CAD: { code: "CAD", free: "CA$0", plus: "CA$5.49", plusYearly: "CA$54.99", pro: "CA$12.49", proYearly: "CA$124.99", managed: "CA$16+" },
    AUD: { code: "AUD", free: "A$0", plus: "A$5.99", plusYearly: "A$59.99", pro: "A$13.99", proYearly: "A$139.99", managed: "A$18+" },
    NZD: { code: "NZD", free: "NZ$0", plus: "NZ$6.49", plusYearly: "NZ$64.99", pro: "NZ$14.99", proYearly: "NZ$149.99", managed: "NZ$20+" },
    BRL: { code: "BRL", free: "R$0", plus: "R$21.90", plusYearly: "R$219", pro: "R$49.90", proYearly: "R$499", managed: "R$60+" },
    INR: { code: "INR", free: "₹0", plus: "₹319", plusYearly: "₹3,190", pro: "₹749", proYearly: "₹7,490", managed: "₹999+" },
    JPY: { code: "JPY", free: "¥0", plus: "¥590", plusYearly: "¥5,900", pro: "¥1,390", proYearly: "¥13,900", managed: "¥1,600+" },
    PLN: { code: "PLN", free: "0 zł", plus: "14.99 zł", plusYearly: "149.99 zł", pro: "34.99 zł", proYearly: "349.99 zł", managed: "45+ zł" },
    SEK: { code: "SEK", free: "0 kr", plus: "39 kr", plusYearly: "399 kr", pro: "89 kr", proYearly: "899 kr", managed: "120+ kr" }
  };

  function detectWebPricing() {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
    const lang = (navigator.language || "en-GB").toUpperCase();
    const region = lang.includes("-") ? lang.split("-").pop() : "";
    const euroRegions = new Set(["AT", "BE", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"]);

    if (tz === "europe/london" || region === "GB" || region === "UK") return pricingTable.GBP;
    if (tz.startsWith("america/toronto") || tz.startsWith("america/vancouver") || tz.startsWith("america/montreal") || region === "CA") return pricingTable.CAD;
    if (tz.startsWith("australia/") || region === "AU") return pricingTable.AUD;
    if (tz.startsWith("pacific/auckland") || region === "NZ") return pricingTable.NZD;
    if (tz.startsWith("america/sao_paulo") || region === "BR") return pricingTable.BRL;
    if (tz.startsWith("asia/kolkata") || tz.startsWith("asia/calcutta") || region === "IN") return pricingTable.INR;
    if (tz.startsWith("asia/tokyo") || region === "JP") return pricingTable.JPY;
    if (tz.startsWith("europe/warsaw") || region === "PL") return pricingTable.PLN;
    if (tz.startsWith("europe/stockholm") || region === "SE") return pricingTable.SEK;
    if (euroRegions.has(region) || (tz.startsWith("europe/") && !tz.includes("london") && !tz.includes("warsaw") && !tz.includes("stockholm"))) return pricingTable.EUR;
    if (tz.startsWith("america/") || region === "US") return pricingTable.USD;
    return pricingTable.GBP;
  }

  const p = detectWebPricing();
  const freeEl = document.getElementById("web-price-free");
  const plusEl = document.getElementById("web-price-plus");
  const proEl = document.getElementById("web-price-pro");
  const periodPlusEl = document.getElementById("web-period-plus");
  const periodProEl = document.getElementById("web-period-pro");
  const toggleMonthlyBtn = document.getElementById("web-toggle-monthly");
  const toggleYearlyBtn = document.getElementById("web-toggle-yearly");
  const noteEl = document.getElementById("web-currency-note");

  const comparePlusHeader = document.getElementById("web-compare-plus-header");
  const compareManagedHeader = document.getElementById("web-compare-managed-header");

  function renderWebPricing(interval) {
    const isYearly = interval === "yearly";
    if (freeEl) freeEl.textContent = p.free;
    if (plusEl) plusEl.textContent = isYearly ? p.plusYearly : p.plus;
    if (proEl) proEl.textContent = isYearly ? p.proYearly : p.pro;
    if (periodPlusEl) periodPlusEl.textContent = isYearly ? "/ year" : "/ month";
    if (periodProEl) periodProEl.textContent = isYearly ? "/ year" : "/ month";
    if (comparePlusHeader) comparePlusHeader.textContent = `MineServe Plus (${p.plus}/mo)`;
    if (compareManagedHeader) compareManagedHeader.textContent = `Managed Hosts (${p.managed}/mo)`;
    if (toggleMonthlyBtn) {
      toggleMonthlyBtn.classList.toggle("active", !isYearly);
      toggleMonthlyBtn.setAttribute("aria-selected", !isYearly ? "true" : "false");
    }
    if (toggleYearlyBtn) {
      toggleYearlyBtn.classList.toggle("active", isYearly);
      toggleYearlyBtn.setAttribute("aria-selected", isYearly ? "true" : "false");
    }
  }

  renderWebPricing("monthly");
  if (toggleMonthlyBtn) {
    toggleMonthlyBtn.addEventListener("click", () => renderWebPricing("monthly"));
  }
  if (toggleYearlyBtn) {
    toggleYearlyBtn.addEventListener("click", () => renderWebPricing("yearly"));
  }
  if (noteEl && p.code !== "GBP") {
    noteEl.textContent = `Estimated local pricing (${p.code}) - Stripe Checkout confirms your exact local currency.`;
    noteEl.classList.remove("hidden");
  }

  // Live Subdomain Availability Checker on mineserve.app/#cloud
  const subInput = document.getElementById("web-sub-input");
  const subDomainSel = document.getElementById("web-sub-domain");
  const subCheckBtn = document.getElementById("web-sub-check-btn");
  const subResultEl = document.getElementById("web-sub-result");

  const escapeWebHtml = (str) => String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const runWebSubdomainCheck = async () => {
    if (!subInput || !subResultEl) return;
    const sub = (subInput.value || "").trim().toLowerCase();
    const domain = subDomainSel ? subDomainSel.value : "play.mineserve.app";
    if (!sub) {
      subResultEl.className = "cloud-checker-result is-warn";
      subResultEl.textContent = "Enter a server name (e.g. my-smp) to check availability.";
      return;
    }
    const isLocalHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.hostname.includes("staging");
    const apiBase = isLocalHost ? "https://api-staging.mineserve.app" : "https://api.mineserve.app";
    subResultEl.className = "cloud-checker-result";
    subResultEl.textContent = `Checking ${sub}.${domain}...`;
    trackWebEvent("web-subdomain-check", { domain });
    try {
      const res = await fetch(`${apiBase}/v1/tunnels/check?subdomain=${encodeURIComponent(sub)}&domain=${encodeURIComponent(domain)}`);
      const data = await res.json();
      if (data.available) {
        const intent = domain === "playms.uk" ? "pro" : "trial";
        const ctaLabel = domain === "playms.uk" ? "Claim with Pro" : "Claim Free for 7 Days";
        const claimUrl = `https://cloud.mineserve.app/?intent=${intent}&sub=${encodeURIComponent(sub)}&domain=${encodeURIComponent(domain)}`;
        subResultEl.className = "cloud-checker-result is-ok";
        subResultEl.innerHTML = `<span><strong class="mono">${escapeWebHtml(data.hostname)}</strong> is available!</span><a href="${claimUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" id="web-sub-claim-link">${ctaLabel}</a>`;
        document.getElementById("web-sub-claim-link")?.addEventListener("click", () => {
          trackWebEvent("web-subdomain-claim-click", { domain, intent });
        });
      } else {
        subResultEl.className = "cloud-checker-result is-warn";
        subResultEl.textContent = data.reason || `${data.hostname || sub} is not available.`;
      }
    } catch (_) {
      subResultEl.className = "cloud-checker-result is-error";
      subResultEl.textContent = "Unable to check availability right now. Please try again.";
    }
  };

  if (subCheckBtn) {
    subCheckBtn.addEventListener("click", runWebSubdomainCheck);
  }
  if (subInput) {
    subInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        runWebSubdomainCheck();
      }
    });
  }

  // Homepage funnel click tracking
  document.getElementById("hero-primary-download")?.addEventListener("click", () => {
    trackWebEvent("hero-download-click", { os: detectedOs });
  });
  document.querySelectorAll('#cloud a[href*="cloud.mineserve.app"]').forEach((link) => {
    link.addEventListener("click", () => {
      trackWebEvent("cloud-cta-click", { href: link.getAttribute("href") || "" });
    });
  });
  document.querySelectorAll(".guide-link-card").forEach((card) => {
    card.addEventListener("click", () => {
      trackWebEvent("guide-card-click", { href: card.getAttribute("href") || "" });
    });
  });
  document.querySelectorAll("a[data-asset-match]").forEach((link) => {
    link.addEventListener("click", () => {
      trackWebEvent("download-asset-click", { pattern: link.getAttribute("data-asset-match") || "" });
    });
  });

  // Resolve 1-click GitHub Release asset download URLs (cached in sessionStorage for 10 min)
  const applyReleaseAssets = (releases) => {
    if (!Array.isArray(releases) || releases.length === 0) return;
    const stable = releases.find((r) => !r.draft && !r.prerelease) || null;
    const pre = releases.find((r) => !r.draft && r.prerelease) || null;

    document.querySelectorAll("a[data-asset-match]").forEach((link) => {
      const pattern = link.getAttribute("data-asset-match");
      if (!pattern) return;
      const re = new RegExp(pattern, "i");
      const allowPre = link.getAttribute("data-allow-prerelease") === "true";

      let matchedRelease = stable;
      let asset = stable?.assets?.find((a) => re.test(a.name)) || null;
      if (!asset && allowPre && pre) {
        matchedRelease = pre;
        asset = pre.assets?.find((a) => re.test(a.name)) || null;
      }

      if (asset && asset.browser_download_url) {
        link.setAttribute("href", asset.browser_download_url);
        if (matchedRelease?.prerelease && !link.textContent.includes(matchedRelease.tag_name)) {
          link.textContent = `${link.textContent.trim()} (${matchedRelease.tag_name})`;
        }
      }
    });
  };

  const CACHE_KEY = "mineserve_gh_releases_v1";
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
      applyReleaseAssets(cached.data);
      return;
    }
  } catch (_) { /* Ignore unavailable browser storage */ }

  fetch("https://api.github.com/repos/devwithzachary/MineServe/releases?per_page=5")
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!Array.isArray(data)) return;
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      } catch (_) { /* Ignore unavailable browser storage */ }
      applyReleaseAssets(data);
    })
    .catch(() => {});
});
