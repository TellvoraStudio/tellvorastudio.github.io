(function () {
  var money = new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "USD"
  });
  var integer = new Intl.NumberFormat("fr-FR");

  function $(id) {
    return document.getElementById(id);
  }

  function showError(message) {
    var box = $("stats-error");
    if (!box) return;
    box.hidden = false;
    box.textContent = message;
  }

  function creatorShare(amount, feeRate, shareRate) {
    var gross = Number(amount) || 0;
    var fee = typeof feeRate === "number" ? feeRate : 0.08;
    var share = typeof shareRate === "number" ? shareRate : 0.4;
    return gross * (1 - fee) * share;
  }

  function formatMoney(value) {
    return money.format(Number(value) || 0);
  }

  function formatCount(value) {
    return integer.format(Number(value) || 0);
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function cell(text, className) {
    var td = document.createElement("td");
    if (className) td.className = className;
    td.textContent = text;
    return td;
  }

  function renderSummary(data) {
    var guides = Array.isArray(data.guides) ? data.guides : [];
    var sales = 0;
    var revenue = 0;
    var share = 0;
    var feeRate = data.platformFeeRate;
    var shareRate = data.creatorShareRate;

    for (var i = 0; i < guides.length; i++) {
      var guide = guides[i] || {};
      var guideSales = Number(guide.salesTotal) || 0;
      var guideRevenue = Number(guide.revenueTotalUsd);
      if (!isFinite(guideRevenue)) {
        guideRevenue = guideSales * (Number(guide.priceUsd) || 0);
      }
      sales += guideSales;
      revenue += guideRevenue;
      share += creatorShare(guideRevenue, feeRate, shareRate);
    }

    $("card-sales").textContent = formatCount(sales);
    $("card-revenue").textContent = formatMoney(revenue);
    $("card-share").textContent = formatMoney(share);
  }

  function renderGuides(data) {
    var body = $("guides-body");
    var guides = Array.isArray(data.guides) ? data.guides : [];
    clearNode(body);

    if (!guides.length) {
      var empty = document.createElement("tr");
      var emptyCell = cell("Aucun guide à afficher.", "stats-empty");
      emptyCell.colSpan = 6;
      empty.appendChild(emptyCell);
      body.appendChild(empty);
      return;
    }

    for (var i = 0; i < guides.length; i++) {
      var guide = guides[i] || {};
      var salesTotal = Number(guide.salesTotal) || 0;
      var revenue = Number(guide.revenueTotalUsd);
      if (!isFinite(revenue)) {
        revenue = salesTotal * (Number(guide.priceUsd) || 0);
      }
      var row = document.createElement("tr");
      row.appendChild(cell(guide.title || "Guide", "guide-title"));
      row.appendChild(cell(formatMoney(guide.priceUsd), "num"));
      row.appendChild(cell(formatCount(guide.salesLast7Days), "num"));
      row.appendChild(cell(formatCount(salesTotal), "num"));
      row.appendChild(cell(formatMoney(revenue), "num"));
      row.appendChild(cell(formatMoney(creatorShare(revenue, data.platformFeeRate, data.creatorShareRate)), "num"));
      body.appendChild(row);
    }
  }

  function renderWeeks(data) {
    var body = $("weeks-body");
    var weeks = Array.isArray(data.weeks) ? data.weeks : [];
    clearNode(body);

    if (!weeks.length) {
      var empty = document.createElement("tr");
      var emptyCell = cell("Aucun historique hebdomadaire pour le moment.", "stats-empty");
      emptyCell.colSpan = 4;
      empty.appendChild(emptyCell);
      body.appendChild(empty);
      return;
    }

    for (var i = 0; i < weeks.length; i++) {
      var week = weeks[i] || {};
      var revenue = Number(week.revenueUsd) || 0;
      var row = document.createElement("tr");
      row.appendChild(cell(week.label || "Semaine"));
      row.appendChild(cell(formatCount(week.sales), "num"));
      row.appendChild(cell(formatMoney(revenue), "num"));
      row.appendChild(cell(formatMoney(creatorShare(revenue, data.platformFeeRate, data.creatorShareRate)), "num"));
      body.appendChild(row);
    }
  }

  var ALLOWED_GUIDE_URLS = {
    "https://aristide-guides.vela-content.workers.dev/standard/": true,
    "https://aristide-guides.vela-content.workers.dev/complete/": true
  };

  function allowedGuideUrl(url) {
    return typeof url === "string" && ALLOWED_GUIDE_URLS[url] === true;
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function renderShareLinks(data) {
    var root = $("share-links");
    var guides = Array.isArray(data.guides) ? data.guides : [];
    clearNode(root);

    for (var i = 0; i < guides.length; i++) {
      (function (guide) {
        var card = document.createElement("article");
        card.className = "share-card";

        var title = document.createElement("h3");
        title.textContent = guide.title || "Guide";
        card.appendChild(title);

        var row = document.createElement("div");
        row.className = "share-row";

        var urlWrap = document.createElement("p");
        urlWrap.className = "share-url";
        if (allowedGuideUrl(guide.url)) {
          var link = document.createElement("a");
          link.href = guide.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = guide.url;
          urlWrap.appendChild(link);
        } else {
          urlWrap.textContent = "";
        }
        row.appendChild(urlWrap);

        var button = document.createElement("button");
        button.type = "button";
        button.className = "btn";
        button.textContent = "Copier le lien";
        if (!allowedGuideUrl(guide.url)) button.disabled = true;
        row.appendChild(button);
        card.appendChild(row);

        var status = document.createElement("p");
        status.className = "share-status";
        status.setAttribute("aria-live", "polite");
        card.appendChild(status);

        button.addEventListener("click", function () {
          if (!allowedGuideUrl(guide.url)) return;
          copyText(guide.url).then(function () {
            status.textContent = "Lien copié.";
            button.textContent = "Lien copié";
            window.setTimeout(function () {
              button.textContent = "Copier le lien";
            }, 1800);
          }).catch(function () {
            status.textContent = "Impossible de copier automatiquement. Sélectionnez le lien ci-dessus.";
          });
        });

        root.appendChild(card);
      })(guides[i] || {});
    }
  }

  function applyMeta(data) {
    var time = $("last-updated");
    if (time && data.lastUpdatedLabel) {
      time.textContent = data.lastUpdatedLabel;
      if (data.lastUpdated) time.setAttribute("datetime", data.lastUpdated);
    }
  }

  function render(data) {
    applyMeta(data);
    renderSummary(data);
    renderGuides(data);
    renderWeeks(data);
    renderShareLinks(data);
  }

  fetch("data.json", { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("Impossible de charger les chiffres.");
      return response.json();
    })
    .then(render)
    .catch(function () {
      showError("Les chiffres n’ont pas pu être chargés. Réessayez plus tard ou écrivez à tellvorastudio@gmail.com.");
      var guidesBody = $("guides-body");
      var weeksBody = $("weeks-body");
      if (guidesBody) {
        clearNode(guidesBody);
        var gRow = document.createElement("tr");
        var gCell = cell("Chiffres indisponibles.", "stats-empty");
        gCell.colSpan = 6;
        gRow.appendChild(gCell);
        guidesBody.appendChild(gRow);
      }
      if (weeksBody) {
        clearNode(weeksBody);
        var wRow = document.createElement("tr");
        var wCell = cell("Chiffres indisponibles.", "stats-empty");
        wCell.colSpan = 4;
        wRow.appendChild(wCell);
        weeksBody.appendChild(wRow);
      }
    });
})();
