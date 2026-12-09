(() => {
  "use strict";

  // =========================================================================
  // 1. Mobile Navigation Drawer
  // =========================================================================
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (burgerBtn && mobileMenu) {
    const toggleMenu = (force) => {
      const open = typeof force === "boolean" ? force : !mobileMenu.classList.contains("is-open");
      mobileMenu.classList.toggle("is-open", open);
      burgerBtn.setAttribute("aria-expanded", String(open));
      mobileMenu.setAttribute("aria-hidden", String(!open));
    };
    burgerBtn.addEventListener("click", () => toggleMenu());
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => toggleMenu(false));
    });
  }

  // =========================================================================
  // 2. Before / After Interactive Video Timelapse + Pixel-Locked Slider
  // =========================================================================
  const SCENES = [
    {
      title: "01 · Кухня-гостиная",
      video: "assets/generated/ba-1-video.mp4",
      before: "assets/generated/ba-1-before.jpg",
      after: "assets/generated/ba-1-after.jpg",
      caption: "<strong>Кухня-гостиная:</strong> бетонная коробка → современный интерьер, который продаётся без торга в первые недели экспозиции."
    },
    {
      title: "02 · Мастер-спальня",
      video: "assets/generated/ba-2-video.mp4",
      before: "assets/generated/ba-2-before.jpg",
      after: "assets/generated/ba-2-after.jpg",
      caption: "<strong>Мастер-спальня:</strong> выверенная геометрия, тёплый свет и нейтральная палитра под максимум целевых покупателей."
    },
    {
      title: "03 · Студия под ключ",
      video: "assets/generated/ba-3-video.mp4",
      before: "assets/generated/ba-3-before.jpg",
      after: "assets/generated/ba-3-after.jpg",
      caption: "<strong>Студия под ключ:</strong> максимальная ликвидность в сегменте от 6 млн ₽ — быстрая продажа в ипотеку или за наличные."
    }
  ];

  const baStage = document.getElementById("baStage");
  const baVideoLayer = document.getElementById("baVideoLayer");
  const baCompareLayer = document.getElementById("baCompareLayer");
  const baVideo = document.getElementById("baVideo");
  const baBeforeImg = document.getElementById("baBeforeImg");
  const baAfterImg = document.getElementById("baAfterImg");
  const baRange = document.getElementById("baRange");
  const baCaptionText = document.getElementById("baCaptionText");
  const baReplayBtn = document.getElementById("baReplayBtn");
  const baSwitchSliderBtn = document.getElementById("baSwitchSliderBtn");
  const baTabs = [...document.querySelectorAll(".ba-tab")];
  const baModes = [...document.querySelectorAll(".ba-mode")];

  let currentScene = 0;
  let currentMode = "video";
  let userScrolledDown = false;
  let autoPlayedOnce = false;

  const setSliderPos = (pct) => {
    const clamped = Math.max(0, Math.min(100, Number(pct)));
    if (baCompareLayer) {
      baCompareLayer.style.setProperty("--pos", `${clamped}%`);
    }
    if (baRange && Number(baRange.value) !== clamped) {
      baRange.value = String(clamped);
    }
  };

  const setMode = (mode) => {
    currentMode = mode;
    baModes.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.mode === mode));
    if (mode === "video") {
      baVideoLayer.hidden = false;
      baCompareLayer.hidden = true;
    } else {
      baVideoLayer.hidden = true;
      baCompareLayer.hidden = false;
      if (baVideo && !baVideo.paused) baVideo.pause();
      setSliderPos(50);
    }
  };

  const loadScene = (idx, autoPlay) => {
    currentScene = idx;
    const s = SCENES[idx];
    baTabs.forEach((btn, i) => {
      btn.classList.toggle("is-active", i === idx);
      btn.setAttribute("aria-selected", String(i === idx));
    });
    baBeforeImg.src = s.before;
    baAfterImg.src = s.after;
    baCaptionText.innerHTML = s.caption;

    baVideo.pause();
    baVideo.poster = s.before;
    baVideo.src = s.video;
    baVideo.currentTime = 0;
    baVideo.load();

    if (autoPlay && currentMode === "video") {
      baVideo.play().catch(() => {});
    }
  };

  baTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.scene);
      loadScene(idx, true);
    });
  });

  baModes.forEach((btn) => {
    btn.addEventListener("click", () => {
      setMode(btn.dataset.mode);
      if (btn.dataset.mode === "video") {
        baVideo.currentTime = 0;
        baVideo.play().catch(() => {});
      }
    });
  });

  if (baReplayBtn) {
    baReplayBtn.addEventListener("click", () => {
      setMode("video");
      baVideo.currentTime = 0;
      baVideo.play().catch(() => {});
    });
  }

  if (baSwitchSliderBtn) {
    baSwitchSliderBtn.addEventListener("click", () => setMode("slider"));
  }

  if (baRange) {
    baRange.addEventListener("input", (e) => setSliderPos(e.target.value));
    setSliderPos(50);
  }

  // Strict scroll-triggered autoplay: stays paused on frame 0 until user scrolls down
  // and at least 62% of the showcase is visible in viewport.
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 120) userScrolledDown = true;
    },
    { passive: true }
  );

  if (baStage && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (
            !autoPlayedOnce &&
            userScrolledDown &&
            currentMode === "video" &&
            entry.isIntersecting &&
            entry.intersectionRatio >= 0.62
          ) {
            autoPlayedOnce = true;
            baVideo.play().catch(() => {});
          }
        });
      },
      { threshold: [0, 0.35, 0.62, 0.85] }
    );
    observer.observe(baStage);
  }

  // =========================================================================
  // 3. Expandable Case P&L Ledgers
  // =========================================================================
  document.querySelectorAll(".case-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ledger = btn.nextElementSibling;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      btn.querySelector("span").textContent = expanded
        ? "Показать полную таблицу расчётов"
        : "Скрыть таблицу расчётов";
      if (ledger) ledger.hidden = expanded;
    });
  });

  // =========================================================================
  // 4. Comparative ROI Calculator (Matches flipping.moscow exact model)
  // =========================================================================
  const amountRange = document.getElementById("amountRange");
  const monthsRange = document.getElementById("monthsRange");
  const amountVal = document.getElementById("amountVal");
  const monthsVal = document.getElementById("monthsVal");
  const cyclesCount = document.getElementById("cyclesCount");
  const flipTotalEl = document.getElementById("flipTotal");
  const flipProfitEl = document.getElementById("flipProfit");

  const barFlip = document.getElementById("barFlip");
  const barFlipVal = document.getElementById("barFlipVal");
  const barNewbuild = document.getElementById("barNewbuild");
  const barNewbuildVal = document.getElementById("barNewbuildVal");
  const barDeposit = document.getElementById("barDeposit");
  const barDepositVal = document.getElementById("barDepositVal");
  const barRent = document.getElementById("barRent");
  const barRentVal = document.getElementById("barRentVal");

  const fmtRub = (n) => `${Math.round(n).toLocaleString("ru-RU")} ₽`;

  const pluralProjects = (n) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} проект`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} проекта`;
    return `${n} проектов`;
  };

  const updateCalc = () => {
    if (!amountRange || !monthsRange) return;
    const principal = Number(amountRange.value);
    const months = Number(monthsRange.value);
    const years = months / 12;

    const flipProfit = principal * 0.2 * years;
    const flipTotal = principal + flipProfit;
    const newbuildTotal = principal * (1 + 0.1 * years);
    const depositTotal = principal * (1 + 0.08 * years);
    const rentTotal = principal * (1 + 0.05 * years);

    amountVal.textContent = fmtRub(principal);
    monthsVal.textContent = `${months} мес.`;
    cyclesCount.textContent = pluralProjects(Math.max(1, Math.round(months / 4)));

    flipTotalEl.textContent = fmtRub(flipTotal);
    flipProfitEl.textContent = `Чистая прибыль инвестора: +${fmtRub(flipProfit)}`;

    barFlipVal.textContent = fmtRub(flipTotal);
    barNewbuildVal.textContent = fmtRub(newbuildTotal);
    barDepositVal.textContent = fmtRub(depositTotal);
    barRentVal.textContent = fmtRub(rentTotal);

    const maxVal = flipTotal;
    barFlip.style.width = "100%";
    barNewbuild.style.width = `${Math.max(18, Math.round((newbuildTotal / maxVal) * 100))}%`;
    barDeposit.style.width = `${Math.max(16, Math.round((depositTotal / maxVal) * 100))}%`;
    barRent.style.width = `${Math.max(14, Math.round((rentTotal / maxVal) * 100))}%`;
  };

  if (amountRange && monthsRange) {
    amountRange.addEventListener("input", updateCalc);
    monthsRange.addEventListener("input", updateCalc);
    updateCalc();
  }

  // =========================================================================
  // 5. FAQ Accordion
  // =========================================================================
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const answer = item.querySelector(".faq-a");
      const isOpen = item.classList.contains("is-open");

      document.querySelectorAll(".faq-item").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-a").hidden = true;
      });

      if (!isOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        answer.hidden = false;
      }
    });
  });

  // =========================================================================
  // 6. Lead Form Demo Handling
  // =========================================================================
  const leadForm = document.getElementById("leadForm");
  const formStatus = document.getElementById("formStatus");
  if (leadForm && formStatus) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formStatus.hidden = false;
      leadForm.reset();
    });
  }
})();
