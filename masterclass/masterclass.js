(() => {
  const config = window.MASTERCLASS_CONFIG || {};
  const utmEntries = [...new URLSearchParams(window.location.search)]
    .filter(([name]) => /^utm_/i.test(name));

  const safeHttpUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === "http:" || url.protocol === "https:" ? url : null;
    } catch {
      return null;
    }
  };

  const loadMetaPixel = () => {
    const id = String(config.metaPixelId || "").trim();
    if (!/^\d+$/.test(id)) return false;

    ((f, b, e, v, n, t, s) => {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", id);
    window.fbq("track", "PageView");
    return true;
  };

  const loadGoogleAnalytics = () => {
    const id = String(config.ga4MeasurementId || "").trim();
    if (!/^G-[A-Z0-9]+$/i.test(id)) return false;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id);

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    return true;
  };

  const metaEnabled = loadMetaPixel();
  const analyticsEnabled = loadGoogleAnalytics();

  const emitLead = () => {
    if (metaEnabled && window.fbq) window.fbq("track", "Lead");
    if (analyticsEnabled && window.gtag) window.gtag("event", "generate_lead");
  };

  const emitWhatsAppClick = () => {
    if (metaEnabled && window.fbq) window.fbq("trackCustom", "clique_grupo_whatsapp");
    if (analyticsEnabled && window.gtag) window.gtag("event", "clique_grupo_whatsapp");
  };

  const addUtmFields = (root) => {
    if (!root || !utmEntries.length) return;

    root.querySelectorAll("form").forEach((form) => {
      utmEntries.forEach(([name, value]) => {
        let field = [...form.elements].find((element) => element.name === name);
        if (!field) {
          field = document.createElement("input");
          field.type = "hidden";
          field.name = name;
          form.appendChild(field);
        }
        field.value = value;
      });
    });

    root.querySelectorAll("iframe[src]").forEach((frame) => {
      try {
        const url = new URL(frame.getAttribute("src"), window.location.href);
        utmEntries.forEach(([name, value]) => url.searchParams.set(name, value));
        if (config.formRedirectParam && config.formSuccessRedirectUrl) {
          url.searchParams.set(config.formRedirectParam, config.formSuccessRedirectUrl);
        }
        frame.src = url.href;
      } catch {
        // Alguns provedores criam iframes com URLs próprias; o embed continua funcionando.
      }
    });
  };

  const executeEmbedScripts = (root) => {
    root.querySelectorAll("script").forEach((oldScript) => {
      const script = document.createElement("script");
      [...oldScript.attributes].forEach((attribute) => script.setAttribute(attribute.name, attribute.value));
      script.textContent = oldScript.textContent;
      oldScript.replaceWith(script);
    });
  };

  const mountExternalForm = () => {
    const mount = document.querySelector("[data-form-embed]");
    const fallback = document.querySelector("[data-form-fallback]");
    if (!mount) return;

    const embedHtml = String(config.formEmbedHtml || "").trim();
    const embedUrl = safeHttpUrl(config.formEmbedUrl);

    if (embedHtml) {
      const template = document.createElement("template");
      template.innerHTML = embedHtml;
      mount.replaceChildren(template.content);
      mount.hidden = false;
      executeEmbedScripts(mount);
      addUtmFields(mount);
      const observer = new MutationObserver(() => addUtmFields(mount));
      observer.observe(mount, { childList: true, subtree: true });
      if (fallback) fallback.hidden = true;
      return;
    }

    if (embedUrl) {
      utmEntries.forEach(([name, value]) => embedUrl.searchParams.set(name, value));
      if (config.formRedirectParam && config.formSuccessRedirectUrl) {
        embedUrl.searchParams.set(config.formRedirectParam, config.formSuccessRedirectUrl);
      }

      const frame = document.createElement("iframe");
      frame.src = embedUrl.href;
      frame.title = config.formIframeTitle || "Formulário de inscrição da Masterclass";
      frame.width = "100%";
      frame.height = String(Number(config.formIframeHeight) || 740);
      frame.loading = "eager";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      mount.replaceChildren(frame);
      mount.hidden = false;
      if (fallback) fallback.hidden = true;
    }
  };

  const configureWhatsAppLink = () => {
    const link = document.querySelector("[data-whatsapp-link]");
    if (!link) return;

    const status = document.querySelector("[data-wa-status]");
    const destination = safeHttpUrl(config.whatsappGroupUrl);
    if (!destination) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.setAttribute("tabindex", "0");
      link.addEventListener("click", (event) => {
        event.preventDefault();
        if (status) {
          status.textContent = "O link do grupo ainda precisa ser configurado.";
          status.hidden = false;
        }
      });
      link.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          link.click();
        }
      });
      return;
    }

    link.href = destination.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.addEventListener("click", emitWhatsAppClick);
  };

  const configureWireframeAnimations = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const format = (value, decimals) => value.toLocaleString("pt-BR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    const runCount = (element) => {
      if (element.dataset.done) return;
      element.dataset.done = "1";
      const target = Number(element.dataset.to);
      const decimals = Number(element.dataset.dec || 0);
      const prefix = element.dataset.pre || "";
      const suffix = element.dataset.suf || "";
      const start = performance.now();
      const duration = 1800;
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = prefix + format(target * eased, decimals) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!reduceMotion && "IntersectionObserver" in window) {
      document.documentElement.classList.add("js");
      const revealItems = [...document.querySelectorAll(".reveal")];
      revealItems.forEach((element) => {
        if (element.getBoundingClientRect().top > window.innerHeight) element.classList.add("pre");
      });

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target;
          if (element.classList.contains("reveal")) {
            const siblingIndex = [...element.parentElement.children].indexOf(element);
            element.style.transitionDelay = `${siblingIndex * 0.12}s`;
            element.classList.remove("pre");
          }
          if (element.classList.contains("stat")) element.classList.add("on");
          element.querySelectorAll(".count").forEach(runCount);
          if (element.classList.contains("count")) runCount(element);
          observer.unobserve(element);
        });
      }, { threshold: 0.35 });

      revealItems.forEach((element) => observer.observe(element));
      document.querySelectorAll(".stat").forEach((element) => observer.observe(element));
    } else {
      document.querySelectorAll(".stat").forEach((element) => element.classList.add("on"));
    }
  };

  mountExternalForm();
  configureWhatsAppLink();
  configureWireframeAnimations();

  if (document.querySelector("[data-thankyou-page]")) emitLead();
})();
