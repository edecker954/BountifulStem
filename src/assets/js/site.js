// Mobile menu, dropdowns, click-to-load YouTube.
(() => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
    });
  }

  document.querySelectorAll(".sub-toggle").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = btn.getAttribute("aria-expanded") !== "true";
      document.querySelectorAll(".sub-toggle").forEach((b) => b.setAttribute("aria-expanded", "false"));
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".has-children")) {
      document.querySelectorAll(".sub-toggle").forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") document.querySelectorAll(".sub-toggle").forEach((b) => b.setAttribute("aria-expanded", "false"));
  });

  // Lightweight YouTube embed: only loads the player when clicked.
  document.querySelectorAll("[data-youtube]").forEach((el) => {
    el.querySelector("button")?.addEventListener("click", () => {
      const id = el.getAttribute("data-youtube");
      el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${el.getAttribute("data-title") || "Video"}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    });
  });

  // Return to this same page (whatever domain it is served from) after a form submit.
  document.querySelectorAll("input[name=_next]").forEach((el) => {
    el.value = location.origin + location.pathname + "?sent=1#partner-form";
  });

  // Show a thank-you message after the contact form redirects back.
  if (new URLSearchParams(location.search).has("sent")) {
    document.querySelectorAll("[data-form-success]").forEach((el) => (el.hidden = false));
  }
})();
