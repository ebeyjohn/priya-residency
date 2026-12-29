(() => {
  const PHONE_DIGITS = "918606863931";
  const ADDRESS_TEXT =
    "VKV's Priya Residency, Near Anna Aluminium, Kizhakkambalam-Pattimattom Road, Kizhakkambalam, Kochi, Kerala 683562";

  // -----------------------------------------------------------
  // Toast helper
  // -----------------------------------------------------------
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // -----------------------------------------------------------
  // Mobile menu drawer
  // -----------------------------------------------------------
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileDrawer.hidden = expanded;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // -----------------------------------------------------------
  // Stay type toggle & WhatsApp inquiry builder
  // -----------------------------------------------------------
  let selectedStay = "Daily Stay";
  const stayBtns = document.querySelectorAll(".pill-btn[data-stay]");
  const durationLabel = document.getElementById("durationLabel");
  const stayDuration = document.getElementById("stayDuration");
  const checkInDate = document.getElementById("checkInDate");
  const unitCount = document.getElementById("unitCount");
  const guestCount = document.getElementById("guestCount");
  const inquiryForm = document.getElementById("inquiryForm");

  function populateGuestOptions(units) {
    if (!guestCount) return;
    const maxGuests = Math.max(1, Number(units) || 1) * 6;
    const prevValue = parseInt(guestCount.value, 10) || 2;
    const options = [];
    for (let i = 1; i <= maxGuests; i++) {
      options.push(
        `<option value="${i} ${i === 1 ? "guest" : "guests"}">${i} ${
          i === 1 ? "guest" : "guests"
        }</option>`
      );
    }
    guestCount.innerHTML = options.join("");
    const clamped = Math.min(Math.max(prevValue, 1), maxGuests);
    guestCount.value = `${clamped} ${clamped === 1 ? "guest" : "guests"}`;
  }

  unitCount?.addEventListener("change", () => {
    populateGuestOptions(unitCount.value);
  });

  // Default check-in date to tomorrow
  if (checkInDate) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const dd = String(tomorrow.getDate()).padStart(2, "0");
    checkInDate.value = `${yyyy}-${mm}-${dd}`;
    checkInDate.min = new Date().toISOString().split("T")[0];
  }

  function populateDurationOptions(stayType) {
    if (!stayDuration || !durationLabel) return;
    if (stayType === "Monthly Rent") {
      durationLabel.textContent = "Duration";
      stayDuration.innerHTML = [
        "1 month",
        "2 months",
        "3–6 months",
        "6+ months",
      ]
        .map((opt) => `<option value="${opt}">${opt}</option>`)
        .join("");
    } else {
      durationLabel.textContent = "Nights";
      stayDuration.innerHTML = [
        "1 night",
        "2 nights",
        "3 nights",
        "4–6 nights",
        "1 week",
      ]
        .map(
          (opt) =>
            `<option value="${opt}"${opt === "2 nights" ? " selected" : ""}>${opt}</option>`
        )
        .join("");
    }
  }

  function setStayType(stayType) {
    selectedStay = stayType;
    stayBtns.forEach((btn) => {
      const active = btn.dataset.stay === stayType;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    populateDurationOptions(stayType);
  }

  stayBtns.forEach((btn) => {
    btn.addEventListener("click", () => setStayType(btn.dataset.stay));
  });

  document.querySelectorAll(".js-select-plan").forEach((btn) => {
    btn.addEventListener("click", () => {
      setStayType(btn.dataset.plan || "Daily Stay");
      const target = document.getElementById("inquiry");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      showToast(`${btn.dataset.plan} selected — send your dates below`);
    });
  });

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const unitsNum = Number(unitCount?.value || 1);
      const unitsVal = `${unitsNum} × 2BHK apartment${unitsNum > 1 ? "s" : ""}`;
      const dateVal = checkInDate?.value || "flexible dates";
      const guestsVal = guestCount?.value || "2 guests";
      const durVal = stayDuration?.value || "2 nights";

      const message = [
        `Hi! I'd like to enquire about VKV's Priya Residency, Kizhakkambalam.`,
        ``,
        `• Stay Type: ${selectedStay}`,
        `• Apartments: ${unitsVal}`,
        `• Guests: ${guestsVal}`,
        `• Check-in / Move-in: ${dateVal}`,
        `• Duration: ${durVal}`,
        ``,
        `Could you please share availability and best rate?`,
      ].join("\n");

      const waUrl = `https://wa.me/${PHONE_DIGITS}?text=${encodeURIComponent(message)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast("Opening WhatsApp inquiry…");
    });
  }

  // -----------------------------------------------------------
  // Copy Address button
  // -----------------------------------------------------------
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(ADDRESS_TEXT);
        showToast("Address copied to clipboard");
      } catch {
        // Fallback for restricted clipboard contexts
        const temp = document.createElement("textarea");
        temp.value = ADDRESS_TEXT;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast("Address copied to clipboard");
      }
    });
  }

  // -----------------------------------------------------------
  // Gallery category filters + Fullscreen Lightbox
  // -----------------------------------------------------------
  const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let activeFilter = "all";
  let currentIndex = 0;

  function visibleItems() {
    return galleryItems.filter((item) => !item.hidden);
  }

  const galleryGrid = document.getElementById("galleryGrid");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      galleryGrid?.classList.toggle("is-filtered", activeFilter !== "all");
      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle("is-active", isCurrent);
        b.setAttribute("aria-selected", String(isCurrent));
      });
      galleryItems.forEach((item) => {
        const match =
          activeFilter === "all" || item.dataset.category === activeFilter;
        item.hidden = !match;
      });
    });
  });

  function renderLightbox(index) {
    const items = visibleItems();
    if (!items.length || !lightboxImg) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const img = item.querySelector("img");
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = item.dataset.caption || img.alt;
    lightboxCounter.textContent = `${currentIndex + 1} / ${items.length}`;
  }

  function openLightbox(item) {
    const items = visibleItems();
    const idx = items.indexOf(item);
    if (idx === -1 || !lightbox) return;
    renderLightbox(idx);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => openLightbox(item));
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => renderLightbox(currentIndex - 1));
  lightboxNext?.addEventListener("click", () => renderLightbox(currentIndex + 1));

  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") renderLightbox(currentIndex - 1);
    if (event.key === "ArrowRight") renderLightbox(currentIndex + 1);
  });

  // -----------------------------------------------------------
  // Scroll Reveal Animations
  // -----------------------------------------------------------
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
