(function () {
  var KEY = "wk-sheet-email";
  var REMEMBERED = "1";
  var SAVE = "/api/next-sheet";
  var NEED = "Need a grown-up email.";
  var PRINT_LABELS = { "Print the open sign": true, "Print this Saturday": true };
  var bypass = false;
  var pending = null;
  var lastFocus = null;

  var dialog = document.getElementById("sheet-for-email");
  var form = document.getElementById("sheet-for-email-form");
  var input = document.getElementById("sheet-for-email-input");
  var error = document.getElementById("sheet-for-email-error");
  var skip = document.getElementById("sheet-for-email-skip");
  var cancel = document.getElementById("sheet-for-email-cancel");
  if (!dialog || !form || !input || !error || !skip || !cancel) return;

  function remembered() {
    try {
      return window.localStorage.getItem(KEY) === REMEMBERED;
    } catch {
      return false;
    }
  }

  function remember() {
    try {
      window.localStorage.setItem(KEY, REMEMBERED);
    } catch {}
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  function printControl(node) {
    if (!node || !node.closest) return null;
    var control = node.closest("a, button");
    if (!control) return null;
    if (control.tagName === "A") {
      var href = control.getAttribute("href") || "";
      if (href.indexOf("/print/") === 0 && href.slice(-4) === ".pdf") return control;
      return null;
    }
    var label = (control.textContent || "").trim();
    if (PRINT_LABELS[label] || label.indexOf("Print the ") === 0) return control;
    return null;
  }

  function showError(message) {
    error.hidden = false;
    error.textContent = message;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "sheet-for-email-error");
    input.classList.remove("ring-border");
    input.classList.add("ring-ink");
    input.focus();
  }

  function clearError() {
    error.hidden = true;
    error.textContent = "";
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    input.classList.remove("ring-ink");
    input.classList.add("ring-border");
  }

  function closePrompt() {
    if (dialog.open) dialog.close();
    clearError();
    input.value = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openPdf(href, tab) {
    if (tab && !tab.closed) {
      tab.location = href;
      return;
    }
    var opened = window.open(href, "_blank", "noopener");
    if (!opened) window.location.assign(href);
  }

  function openSheet(target, tab) {
    if (!target) return;
    if (target.tagName === "A") {
      openPdf(target.getAttribute("href"), tab);
      return;
    }
    if (tab && !tab.closed) tab.close();
    bypass = true;
    target.click();
    bypass = false;
  }

  function finishAndOpen(tab) {
    var target = pending;
    pending = null;
    remember();
    closePrompt();
    openSheet(target, tab);
  }

  function openPrompt(target) {
    pending = target;
    lastFocus = target;
    clearError();
    input.value = "";
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    input.focus();
  }

  document.addEventListener(
    "click",
    function (event) {
      if (bypass) return;
      var control = printControl(event.target);
      if (!control) return;
      if (remembered()) return;
      event.preventDefault();
      event.stopPropagation();
      openPrompt(control);
    },
    true,
  );

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = input.value;
    if (!isEmail(email)) {
      showError(NEED);
      return;
    }
    var tab = null;
    if (pending && pending.tagName === "A") {
      tab = window.open("about:blank", "_blank");
    }
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    fetch(SAVE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email }),
    })
      .then(function (response) {
        if (submit) submit.disabled = false;
        if (response.status === 400) {
          if (tab && !tab.closed) tab.close();
          showError(NEED);
          return;
        }
        finishAndOpen(tab);
      })
      .catch(function () {
        if (submit) submit.disabled = false;
        finishAndOpen(tab);
      });
  });

  skip.addEventListener("click", function () {
    var tab = null;
    if (pending && pending.tagName === "A") {
      tab = window.open("about:blank", "_blank");
    }
    finishAndOpen(tab);
  });

  cancel.addEventListener("click", function () {
    pending = null;
    closePrompt();
  });

  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    pending = null;
    closePrompt();
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      pending = null;
      closePrompt();
    }
  });
})();
