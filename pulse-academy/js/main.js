(function () {
  const config = window.PULSE_ACADEMY || {};
  const pricing = config.pricing || {};
  const contact = config.contact || {};

  function formatIqd(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "—";
    return amount.toLocaleString("en-US");
  }

  document.querySelectorAll("[data-price='section']").forEach(function (node) {
    node.textContent = formatIqd(pricing.sectionPrice);
  });
  document.querySelectorAll("[data-price='full']").forEach(function (node) {
    node.textContent = formatIqd(pricing.fullCoursePrice);
  });
  document.querySelectorAll("[data-currency]").forEach(function (node) {
    node.textContent = pricing.currencyNameAr || "دينار عراقي";
  });
  document.querySelectorAll("[data-price-status]").forEach(function (node) {
    if (pricing.priceStatusAr) node.textContent = pricing.priceStatusAr;
  });

  const email = String(contact.email || "").trim();
  const contactRoot = document.querySelector("[data-contact]");
  if (contactRoot) {
    const title = contactRoot.querySelector("[data-contact-title]");
    const body = contactRoot.querySelector("[data-contact-body]");
    const value = contactRoot.querySelector("[data-contact-value]");
    const action = contactRoot.querySelector("[data-contact-action]");

    if (email) {
      contactRoot.classList.remove("is-placeholder");
      contactRoot.classList.add("is-ready");
      if (title) title.textContent = "البريد الإلكتروني للتواصل";
      if (body) body.textContent = "راسل Pulse Academy على هذا العنوان لشراء حق الوصول.";
      if (value) {
        value.textContent = email;
        value.setAttribute("dir", "ltr");
        if (value.tagName === "A") value.setAttribute("href", "mailto:" + email);
      }
      if (action) {
        action.hidden = false;
        action.setAttribute("href", "mailto:" + email);
        action.textContent = "مراسلة Pulse Academy";
      }
    }
  }

  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
