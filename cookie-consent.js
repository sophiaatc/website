(function () {
  "use strict";

  const english = document.documentElement.lang.toLowerCase().startsWith("en");
  const content = english
    ? {
        title: "Cookies",
        text: "Optional cookies help us measure visits. You can accept or decline.",
        accept: "Accept",
        reject: "Decline",
        settings: "Cookie settings",
        privacy: "Privacy",
        privacyUrl: "/en/privacy.html"
      }
    : {
        title: "Cookies",
        text: "Cookies opcionais ajudam a medir visitas. Você pode aceitar ou recusar.",
        accept: "Aceitar",
        reject: "Recusar",
        settings: "Preferências de cookies",
        privacy: "Privacidade",
        privacyUrl: "/privacidade.html"
      };

  function cookieValue(name) {
    const item = document.cookie.split("; ").find((part) => part.startsWith(name + "="));
    return item ? item.slice(name.length + 1) : "";
  }

  function setCookie(name, value, maxAge) {
    document.cookie =
      name + "=" + encodeURIComponent(value) +
      "; Path=/; SameSite=Lax; Secure" +
      (maxAge ? "; Max-Age=" + maxAge : "");
  }

  function clearAnalyticsCookie() {
    document.cookie = "sophia_analytics_id=; Path=/; SameSite=Lax; Secure; Max-Age=0";
  }

  function startAnalytics() {
    if (!cookieValue("sophia_analytics_id")) {
      const id = window.crypto.randomUUID();
      setCookie("sophia_analytics_id", id);
      fetch("/cookie-consent.js", {
        method: "HEAD",
        credentials: "same-origin",
        cache: "no-store"
      }).catch(() => {});
    }
  }

  const choice = decodeURIComponent(cookieValue("sophia_cookie_choice"));
  if (choice === "accepted") {
    startAnalytics();
  } else {
    clearAnalyticsCookie();
  }

  const banner = document.createElement("section");
  banner.className = "sophia-cookie-banner";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-label", content.title);
  banner.hidden = choice === "accepted" || choice === "rejected";

  const copy = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = content.title;
  const message = document.createElement("p");
  message.textContent = content.text;
  const privacy = document.createElement("a");
  privacy.href = content.privacyUrl;
  privacy.textContent = content.privacy;
  copy.append(title, message, privacy);

  const actions = document.createElement("div");
  actions.className = "sophia-cookie-actions";
  const reject = document.createElement("button");
  reject.type = "button";
  reject.className = "sophia-cookie-reject";
  reject.textContent = content.reject;
  const accept = document.createElement("button");
  accept.type = "button";
  accept.className = "sophia-cookie-accept";
  accept.textContent = content.accept;
  actions.append(reject, accept);
  banner.append(copy, actions);

  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "sophia-cookie-settings";
  settings.textContent = content.settings;
  settings.hidden = !banner.hidden;
  settings.addEventListener("click", () => {
    banner.hidden = false;
    settings.hidden = true;
    reject.focus();
  });

  reject.addEventListener("click", () => {
    setCookie("sophia_cookie_choice", "rejected", 15552000);
    clearAnalyticsCookie();
    banner.hidden = true;
    settings.hidden = false;
  });
  accept.addEventListener("click", () => {
    setCookie("sophia_cookie_choice", "accepted", 15552000);
    startAnalytics();
    banner.hidden = true;
    settings.hidden = false;
  });

  document.body.append(banner, settings);
})();
