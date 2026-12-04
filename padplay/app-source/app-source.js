// Request form for the PadPlay app source. Sends JSON to the form's action (the Cloudflare Worker) and shows the answer.
// Without JavaScript the form posts normally and the Worker answers with a short HTML page.
// No cookies, no storage, no analytics.
(function () {
  "use strict";
  var form = document.getElementById("request");
  if (!form || !window.fetch) return;
  var status = document.getElementById("status");
  var button = form.querySelector("button[type=submit]");
  var lang = (form.elements.lang && form.elements.lang.value) || "en";
  var T = {
    en: {
      sending: "Sending…",
      network: "Could not reach the server. Please check your connection and try again.",
      invoice: "Please enter the invoice number.",
      github: "Please enter your GitHub username.",
      agree: "Please read the license terms and tick the box to agree."
    },
    ja: {
      sending: "送っています…",
      network: "サーバーにつながりませんでした。ネットへの接続を確かめて、もう一度送ってください。",
      invoice: "請求書番号を入れてください。",
      github: "GitHub のユーザー名を入れてください。",
      agree: "利用条件を読んで、同意のチェックを入れてください。"
    }
  }[lang === "ja" ? "ja" : "en"];

  function show(text, kind) {
    status.textContent = text;
    status.className = "status" + (kind ? " " + kind : "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var invoice = form.elements.invoice.value.trim();
    var github = form.elements.github.value.trim();
    if (!invoice) { show(T.invoice, "error"); form.elements.invoice.focus(); return; }
    if (!github) { show(T.github, "error"); form.elements.github.focus(); return; }
    if (!form.elements.agree.checked) { show(T.agree, "error"); form.elements.agree.focus(); return; }
    button.disabled = true;
    show(T.sending, "");
    fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ invoice: invoice, github: github, agree: true, lang: lang, website: form.elements.website.value }),
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer"
    }).then(function (res) {
      return res.json().catch(function () { return { ok: false, message: T.network }; });
    }).then(function (data) {
      show(data.message || T.network, data.ok ? "ok" : "error");
    }).catch(function () {
      show(T.network, "error");
    }).then(function () {
      button.disabled = false;
    });
  });
})();
