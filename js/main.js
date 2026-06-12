/* ============================================================
   PawPals — interactions
   Progressive enhancement: page works fully without this file.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Responsive nav (hamburger) ---------- */
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.querySelector("#nav-menu");

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    // close the menu after tapping a link (mobile)
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    // close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- Sticky-nav shadow on scroll ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll-reveal (IntersectionObserver) ---------- */
  var revealItems = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealItems.forEach(function (el) {
      io.observe(el);
    });
  } else {
    // no IO support → just show everything
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Sign-up account-type tabs ---------- */
  var tabs = document.querySelectorAll(".tab");
  if (tabs.length) {
    var activate = function (targetId) {
      document.querySelectorAll(".authform").forEach(function (f) {
        f.classList.toggle("is-hidden", f.id !== targetId);
      });
      tabs.forEach(function (t) {
        t.classList.toggle("tab--active", t.dataset.target === targetId);
      });
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        activate(t.dataset.target);
      });
    });
    // preselect via URL hash (#senior / #owner)
    if (location.hash === "#owner") activate("form-owner");
    else if (location.hash === "#senior") activate("form-senior");
  }

  /* ---------- Dashboard tab panels ---------- */
  var dashTabs = document.querySelectorAll(".dash-tab");
  if (dashTabs.length) {
    var showPanel = function (panelId) {
      document.querySelectorAll(".panel").forEach(function (p) {
        p.classList.toggle("is-hidden", p.id !== panelId);
      });
      dashTabs.forEach(function (t) {
        t.classList.toggle("is-active", t.dataset.panel === panelId);
      });
      window.scrollTo(0, 0);
    };
    dashTabs.forEach(function (t) {
      t.addEventListener("click", function () {
        showPanel(t.dataset.panel);
      });
    });
    // any element that jumps to a panel (e.g. "Messages" button in My Matches)
    document.querySelectorAll("[data-goto]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
        showPanel(el.dataset.goto);
      });
    });
  }

  /* ---------- Request match buttons (mock) ---------- */
  document.querySelectorAll(".request-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.classList.contains("is-sent")) return;
      b.classList.add("is-sent");
      b.disabled = true;
      b.textContent = "Request sent ✓";
    });
  });

  /* ============================================================
     Account persistence (client-side, localStorage) + dashboard
     hydration. Demo links use prerecorded data; register/login use
     the values the user typed.
     ============================================================ */
  var PKEY = "pawpals_profile";
  var byId = function (id) { return document.getElementById(id); };
  var fieldVal = function (id) {
    var e = byId(id);
    return e ? e.value.trim() : "";
  };

  // Sign up — Senior
  var sForm = byId("form-senior");
  if (sForm) {
    sForm.addEventListener("submit", function (e) {
      e.preventDefault();
      localStorage.setItem(PKEY, JSON.stringify({
        type: "senior",
        name: fieldVal("s-name"),
        age_relation: fieldVal("s-rel"),
        location: fieldVal("s-loc"),
        activity: fieldVal("s-activity"),
        contact: fieldVal("s-contact"),
      }));
      location.href = "dashboard-senior.html";
    });
  }

  // Sign up — Dog Owner
  var oForm = byId("form-owner");
  if (oForm) {
    oForm.addEventListener("submit", function (e) {
      e.preventDefault();
      localStorage.setItem(PKEY, JSON.stringify({
        type: "owner",
        name: fieldVal("o-name"),
        dog_name: fieldVal("o-dog"),
        dog_breed: fieldVal("o-breed"),
        dog_temperament: fieldVal("o-temp"),
        support: fieldVal("o-support"),
        contact: fieldVal("o-contact"),
      }));
      location.href = "dashboard-owner.html";
    });
  }

  // Log in — reuse a stored profile if present, else build a minimal one
  var lForm = byId("form-login");
  if (lForm) {
    lForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var raw = localStorage.getItem(PKEY);
      if (raw) {
        var p = JSON.parse(raw);
        location.href = p.type === "owner" ? "dashboard-owner.html" : "dashboard-senior.html";
        return;
      }
      var contact = fieldVal("l-contact");
      var nm = contact.indexOf("@") > -1 ? contact.split("@")[0] : contact;
      localStorage.setItem(PKEY, JSON.stringify({ type: "senior", name: nm, contact: contact }));
      location.href = "dashboard-senior.html";
    });
  }

  // Demo links — reset to the prerecorded profile shown on the dashboard
  document.querySelectorAll("[data-demo]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      localStorage.removeItem(PKEY);
      location.href = a.dataset.demo === "owner" ? "dashboard-owner.html" : "dashboard-senior.html";
    });
  });

  // Dashboard hydration
  var page = document.body.getAttribute("data-dash");
  if (page) {
    var stored = localStorage.getItem(PKEY);
    var prof = stored ? JSON.parse(stored) : null;

    // fill the logged-in user's own profile fields with their values
    if (prof && prof.type === page) {
      document.querySelectorAll("[data-field]").forEach(function (el) {
        var k = el.getAttribute("data-field");
        if (prof[k]) el.textContent = prof[k];
      });
    }

    // available matches should be in the user's city
    var myCity = prof && prof.location ? prof.location : "Amsterdam";
    document.querySelectorAll(".listing-card .listing-meta > div").forEach(function (row) {
      var dt = row.querySelector("dt");
      var dd = row.querySelector("dd");
      if (dt && dd && /location/i.test(dt.textContent)) dd.textContent = myCity;
    });

    // A freshly registered / logged-in user has no history yet — clear the
    // prerecorded messages & matches. Demo users (no stored profile) keep them.
    if (prof) {
      var msgList = document.querySelector(".messages-list");
      if (msgList) {
        msgList.innerHTML =
          '<p class="empty-state">No messages yet - start a conversation once you have a match.</p>';
      }
      var matchPanel = document.getElementById("panel-matches");
      if (matchPanel) {
        matchPanel.querySelectorAll(".panel-block").forEach(function (b) { b.remove(); });
        var jump = matchPanel.querySelector("[data-goto]");
        if (jump) jump.remove();
        var note = document.createElement("p");
        note.className = "empty-state";
        note.textContent =
          "No matches yet. Browse available " +
          (page === "owner" ? "seniors" : "dogs") +
          " and send a request to get started.";
        var sub = matchPanel.querySelector(".panel__sub");
        if (sub) sub.insertAdjacentElement("afterend", note);
        else matchPanel.appendChild(note);
      }
    }
  }
})();
