(function () {
  "use strict";

  // In-progress answers are shared across languages: the 20 items are paired
  // translations and an answer is a position 1..5. Completed surveys are a
  // separate list. The language switcher stores its own key.
  //   mfi20.lang          "ru" | "en"
  //   mfi20.answers.v1    draft answers + which view was open
  //   mfi20.history.v1    finished surveys (time and five subscale scores)

  var lang = window.MFI_LANG === "en" ? "en" : "ru";
  document.documentElement.lang = lang;
  if (document.body) document.body.dataset.lang = lang;

  var ITEMS = window.MFI_ITEMS;
  if (!Array.isArray(ITEMS) || ITEMS.length !== 20) ITEMS = [];

  // Fatigue-worded items: score = 6 − position. Same list in both languages.
  var REVERSED = [2, 5, 9, 10, 13, 14, 16, 17, 18, 19];
  // Subscale score above this (not equal) is the form's suspicion line.
  var THRESHOLD = 12;

  var SCALE_DEFS = [
    { key: "general", items: [1, 5, 12, 16] },
    { key: "physical", items: [2, 8, 14, 20] },
    { key: "activity", items: [3, 6, 10, 17] },
    { key: "motivation", items: [4, 9, 15, 18] },
    { key: "mental", items: [7, 11, 13, 19] }
  ];

  var COLORS = {
    general: "#1f5f8b",
    physical: "#c2410c",
    activity: "#0f766e",
    motivation: "#7c3aed",
    mental: "#be123c"
  };

  var COPY = {
    ru: {
      surveyTitle: "MFI-20",
      resultsTitle: "MFI-20 — результаты",
      historyTitle: "История",
      chartTitle: "Динамика",
      navSurvey: "Опрос",
      navHistory: "История",
      navChart: "Динамика",
      introHtml: "<b>Субъективная шкала оценки астении (Multidimensional Fatigue Inventory, MFI-20)</b><br>Оцените свое самочувствие в последнее время и обведите кружком цифру, соответствующую степени того или иного утверждения. Слева — <b>«Да, это правда»</b>, справа — <b>«Нет, это неправда»</b>. Пожалуйста, не пропускайте утверждения.",
      powerTitle: "Страницы усилений",
      powerHint: "Каждая ссылка открывает свою страницу.",
      leftEnd: "← Да, это правда",
      rightEnd: "Нет, это неправда →",
      groupLabel: "Ответ на утверждение ",
      optYes: "1 — Да, это правда",
      optNo: "5 — Нет, это неправда",
      progress: function (c) { return "Отвечено " + c + " из 20"; },
      hintLeft: function (n) { return "Осталось ответить: " + n; },
      resultBtn: "Показать результат",
      restartBtn: "Начать заново",
      restartConfirm: "Стереть текущие ответы и начать заново? Сохранённая история останется.",
      shareBtn: "Скопировать / поделиться результатом",
      backBtn: "Вернуться к ответам",
      showAnswers: "Показать ответы по пунктам (с учётом ключа)",
      answerWord: "ответ",
      scoreWord: "балл",
      reversedMark: "(обратный)",
      of20: "из 20",
      thresholdLegend: "граница > 12 баллов",
      flag: "> 12 — можно заподозрить астению",
      rangeNote: "Минимальное значение каждой субшкалы составляет 4 балла, максимальное — 20 баллов. Показатель для каждой из субшкал, при котором можно заподозрить астению, считается > 12 баллов. Оценивать общий суммарный балл по всем субшкалам не рекомендуется.",
      disclaimer: "Это скрининговый опросник, а не диагноз. Результат отражает вашу субъективную оценку самочувствия за последнее время; для интерпретации обратитесь к врачу.",
      savedNote: "Результат записан в историю на этом устройстве.",
      savedToast: "Сохранено в историю",
      saveFailed: "Не удалось сохранить историю",
      copied: "Результат скопирован",
      copyFailed: "Не удалось скопировать",
      shareHeading: "MFI-20 (субъективная шкала оценки астении) — результаты",
      shareFoot: "Диапазон каждой субшкалы — 4–20 баллов. Показатель, при котором можно заподозрить астению: > 12 баллов. Общий суммарный балл не оценивается.",
      shareTitle: "MFI-20 — результаты",
      creditHtml: "Субъективная шкала оценки астении<br>Multidimensional Fatigue Inventory (MFI-20)<br>© E. Smets, B. Garssen, B. Bonke",
      deviceNote: "История хранится только на этом устройстве, в этом браузере.",
      historyEmpty: "Пока нет завершённых опросов. Они появятся здесь после того, как вы откроете результат.",
      chartEmpty0: "Пока нет сохранённых результатов. Заполните опросник и откройте результат — тогда здесь появится динамика.",
      chartEmpty1: "Сохранён один результат. Пройдите опросник ещё раз позже: график строится по двум и более результатам, чтобы было видно, как меняются баллы.",
      chartLead: "Пять субшкал на одном графике, от более раннего результата к более позднему.",
      chartCaption: "Пунктир — граница > 12 баллов.",
      chartAria: "График динамики пяти субшкал MFI-20",
      toSurvey: "К опросу",
      deleteBtn: "Удалить",
      deleteConfirm: "Удалить этот результат из истории?",
      scales: {
        general: "Общая астения",
        physical: "Физическая (мышечная) астения",
        activity: "Пониженная активность",
        motivation: "Снижение мотивации",
        mental: "Психическая (когнитивная) астения"
      },
      scaleShort: {
        general: "общая",
        physical: "физическая",
        activity: "активность",
        motivation: "мотивация",
        mental: "психическая"
      }
    },
    en: {
      surveyTitle: "MFI-20",
      resultsTitle: "MFI-20 — results",
      historyTitle: "History",
      chartTitle: "Dynamics",
      navSurvey: "Survey",
      navHistory: "History",
      navChart: "Dynamics",
      introHtml: "<b>Multidimensional Fatigue Inventory (MFI-20)</b><br>Rate how you have felt lately. For each statement, choose the number that fits. On the left, <b>Yes, that is true</b>; on the right, <b>No, that is not true</b>. Please do not skip a statement.",
      powerTitle: "Power-up pages",
      powerHint: "Each link opens its own page.",
      leftEnd: "← Yes, that is true",
      rightEnd: "No, that is not true →",
      groupLabel: "Answer to statement ",
      optYes: "1 — Yes, that is true",
      optNo: "5 — No, that is not true",
      progress: function (c) { return "Answered " + c + " of 20"; },
      hintLeft: function (n) { return "Still to answer: " + n; },
      resultBtn: "Show result",
      restartBtn: "Start over",
      restartConfirm: "Erase the current answers and start over? Saved history will be kept.",
      shareBtn: "Copy / share result",
      backBtn: "Back to answers",
      showAnswers: "Show item answers (with the scoring key)",
      answerWord: "answer",
      scoreWord: "score",
      reversedMark: "(reversed)",
      of20: "of 20",
      thresholdLegend: "threshold > 12",
      flag: "> 12 — fatigue can be suspected",
      rangeNote: "The minimum score on each subscale is 4 and the maximum is 20. A subscale score above 12 is the level at which fatigue can be suspected. A total summed across subscales is not recommended.",
      disclaimer: "This is a screening questionnaire, not a diagnosis. The result is your subjective rating of how you have felt lately; ask a doctor how to interpret it.",
      savedNote: "This result is saved in the history on this device.",
      savedToast: "Saved to history",
      saveFailed: "Could not save to history",
      copied: "Result copied",
      copyFailed: "Could not copy",
      shareHeading: "MFI-20 (Multidimensional Fatigue Inventory) — results",
      shareFoot: "Each subscale ranges from 4 to 20. A score above 12 is the level at which fatigue can be suspected. A total summed across subscales is not used.",
      shareTitle: "MFI-20 — results",
      creditHtml: "Multidimensional Fatigue Inventory (MFI-20)<br>© E. Smets, B. Garssen, B. Bonke",
      deviceNote: "History is stored only on this device, in this browser.",
      historyEmpty: "No completed surveys yet. They show up here after you open a result.",
      chartEmpty0: "No saved results yet. Finish the questionnaire and open your result, and the chart will start here.",
      chartEmpty1: "One result is saved. Complete the questionnaire again later. The chart needs at least two results so you can see how the scores change.",
      chartLead: "All five subscales on one chart, from the earlier result to the later one.",
      chartCaption: "The dashed line is the > 12 threshold.",
      chartAria: "Chart of the five MFI-20 subscale scores over time",
      toSurvey: "Back to the survey",
      deleteBtn: "Delete",
      deleteConfirm: "Remove this result from history?",
      scales: {
        general: "General fatigue",
        physical: "Physical fatigue",
        activity: "Reduced activity",
        motivation: "Reduced motivation",
        mental: "Mental fatigue"
      },
      scaleShort: {
        general: "general",
        physical: "physical",
        activity: "activity",
        motivation: "motivation",
        mental: "mental"
      }
    }
  };

  var T = COPY[lang];
  var DRAFT_KEY = "mfi20.answers.v1";
  var HISTORY_KEY = "mfi20.history.v1";

  var answers = new Array(20).fill(null);
  var currentView = "survey";
  var draftSavedSig = null;
  var draftSavedId = null;
  var itemEls = [];

  function isReversed(n) { return REVERSED.indexOf(n) !== -1; }

  function itemScore(n, pos) {
    if (pos == null) return null;
    return isReversed(n) ? 6 - pos : pos;
  }

  function computeScores(ans) {
    var out = {};
    SCALE_DEFS.forEach(function (s) {
      var sum = 0, complete = true;
      s.items.forEach(function (n) {
        var sc = itemScore(n, ans[n - 1]);
        if (sc == null) complete = false;
        else sum += sc;
      });
      out[s.key] = complete ? sum : null;
    });
    return out;
  }

  function answeredCount() {
    return answers.filter(function (a) { return a != null; }).length;
  }

  function answersSig(list) {
    return list.map(function (v) { return v == null ? "" : String(v); }).join(",");
  }

  function asPos(v) {
    var num = typeof v === "number" ? v : parseInt(v, 10);
    return (num >= 1 && num <= 5) ? num : null;
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        answers: answers,
        view: currentView,
        savedSig: draftSavedSig,
        savedId: draftSavedId
      }));
    } catch (e) {}
  }

  function loadDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return;
      if (Array.isArray(data.answers) && data.answers.length === 20) {
        answers = data.answers.map(asPos);
      }
      if (typeof data.savedSig === "string") draftSavedSig = data.savedSig;
      if (typeof data.savedId === "string") draftSavedId = data.savedId;
      if (data.view === "results" && answeredCount() === 20) currentView = "results";
      else if (data.view === "history" || data.view === "chart") currentView = data.view;
    } catch (e) {}
  }

  function answersOk(list) {
    if (!Array.isArray(list) || list.length !== 20) return false;
    for (var i = 0; i < 20; i++) {
      if (typeof list[i] !== "number" || list[i] < 1 || list[i] > 5) return false;
    }
    return true;
  }

  function validRecord(r) {
    if (!r || typeof r !== "object") return false;
    if (typeof r.id !== "string" || !r.id) return false;
    if (typeof r.at !== "string" || isNaN(new Date(r.at).getTime())) return false;
    if (!r.scores) return false;
    for (var i = 0; i < SCALE_DEFS.length; i++) {
      var v = r.scores[SCALE_DEFS[i].key];
      if (typeof v !== "number" || v < 4 || v > 20) return false;
    }
    return true;
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      var data = JSON.parse(raw);
      if (!Array.isArray(data)) return [];
      return data.filter(validRecord);
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  function newId() {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  // "new" when a survey was just appended, "exists" when this answer set
  // is already stored, "fail" when storage rejected the write.
  function commitHistory() {
    if (answeredCount() !== 20) return "fail";
    var sig = answersSig(answers);
    if (draftSavedSig === sig) return "exists";
    var scores = computeScores(answers);
    for (var i = 0; i < SCALE_DEFS.length; i++) {
      if (typeof scores[SCALE_DEFS[i].key] !== "number") return "fail";
    }
    var rec = {
      id: newId(),
      at: new Date().toISOString(),
      scores: {
        general: scores.general,
        physical: scores.physical,
        activity: scores.activity,
        motivation: scores.motivation,
        mental: scores.mental
      },
      answers: answers.slice()
    };
    var hist = loadHistory();
    hist.push(rec);
    if (hist.length > 200) hist = hist.slice(hist.length - 200);
    if (!saveHistory(hist)) return "fail";
    draftSavedSig = sig;
    draftSavedId = rec.id;
    return "new";
  }

  function removeHistory(id) {
    var hist = loadHistory().filter(function (r) { return r.id !== id; });
    saveHistory(hist);
    if (draftSavedId === id) {
      draftSavedId = null;
      draftSavedSig = null;
      saveDraft();
    }
  }

  function historyChrono() {
    return loadHistory().slice().sort(function (a, b) {
      var d = new Date(a.at) - new Date(b.at);
      if (d) return d;
      return String(a.id) < String(b.id) ? -1 : 1;
    });
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setHTML(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function applyStaticText() {
    setHTML("intro", T.introHtml);
    setText("powerTitle", T.powerTitle);
    setText("powerHint", T.powerHint);
    setText("navSurvey", T.navSurvey);
    setText("navHistory", T.navHistory);
    setText("navChart", T.navChart);
    setText("resultBtn", T.resultBtn);
    setText("restartBtn", T.restartBtn);
    setText("restartBtn2", T.restartBtn);
    setText("shareBtn", T.shareBtn);
    setText("backBtn", T.backBtn);
    setText("answersSummary", T.showAnswers);
    setText("rangeNote", T.rangeNote);
    setText("disclaimer", T.disclaimer);
    setText("savedNote", T.savedNote);
    setHTML("creditSurvey", T.creditHtml);
    setHTML("creditResults", T.creditHtml);
  }

  var qBox = document.getElementById("questions");

  function renderQuestions() {
    if (!qBox) return;
    qBox.innerHTML = "";
    itemEls = [];
    ITEMS.forEach(function (text, i) {
      var n = i + 1;
      var el = document.createElement("section");
      el.className = "q";
      el.id = "q" + n;

      var t = document.createElement("div");
      t.className = "text";
      t.lang = lang;
      var num = document.createElement("span");
      num.className = "num";
      num.textContent = n + ".";
      t.appendChild(num);
      t.appendChild(document.createTextNode(" " + text));
      el.appendChild(t);

      var ends = document.createElement("div");
      ends.className = "ends";
      var left = document.createElement("span");
      left.className = "l";
      left.textContent = T.leftEnd;
      var right = document.createElement("span");
      right.className = "r";
      right.textContent = T.rightEnd;
      ends.appendChild(left);
      ends.appendChild(right);
      el.appendChild(ends);

      var opts = document.createElement("div");
      opts.className = "opts";
      opts.setAttribute("role", "radiogroup");
      opts.setAttribute("aria-label", T.groupLabel + n);
      for (var p = 1; p <= 5; p++) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "opt";
        b.textContent = String(p);
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", "false");
        b.setAttribute("aria-label", p === 1 ? T.optYes : p === 5 ? T.optNo : String(p));
        b.dataset.item = String(n);
        b.dataset.pos = String(p);
        b.addEventListener("click", onPick);
        opts.appendChild(b);
      }
      el.appendChild(opts);
      qBox.appendChild(el);
      itemEls.push(el);
    });
  }

  function onPick(e) {
    var b = e.currentTarget;
    var n = +b.dataset.item, p = +b.dataset.pos;
    answers[n - 1] = p;
    paintItem(n);
    updateProgress();
    saveDraft();
  }

  function paintItem(n) {
    var el = itemEls[n - 1];
    if (!el) return;
    var pos = answers[n - 1];
    var btns = el.querySelectorAll(".opt");
    for (var k = 0; k < btns.length; k++) {
      btns[k].setAttribute("aria-checked", (k + 1 === pos) ? "true" : "false");
    }
    if (pos != null) el.classList.remove("missing");
  }

  var progressText = document.getElementById("progressText");
  var progressBar = document.getElementById("progressBar");
  var progressWrap = document.getElementById("progressWrap");
  var resultBtn = document.getElementById("resultBtn");
  var hint = document.getElementById("hint");

  function updateProgress() {
    var c = answeredCount();
    if (progressText) progressText.textContent = T.progress(c);
    if (progressBar) progressBar.style.width = (c / 20 * 100) + "%";
    if (resultBtn) resultBtn.setAttribute("aria-disabled", c < 20 ? "true" : "false");
    if (c === 20 && hint) hint.textContent = "";
  }

  var survey = document.getElementById("survey");
  var results = document.getElementById("results");
  var historyEl = document.getElementById("history");
  var chartEl = document.getElementById("chart");
  var footer = document.getElementById("footer");
  var pageTitle = document.getElementById("pageTitle");
  var progressRow = document.getElementById("progressRow");

  function titleFor(v) {
    if (v === "results") return T.resultsTitle;
    if (v === "history") return T.historyTitle;
    if (v === "chart") return T.chartTitle;
    return T.surveyTitle;
  }

  function setNavCurrent(v) {
    var buttons = document.querySelectorAll("#viewNav button");
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].dataset.view === v) buttons[i].setAttribute("aria-current", "page");
      else buttons[i].removeAttribute("aria-current");
    }
  }

  function showView(v) {
    if (v !== "results") hideToast();
    currentView = v;
    if (survey) survey.hidden = v !== "survey";
    if (results) results.hidden = v !== "results";
    if (historyEl) historyEl.hidden = v !== "history";
    if (chartEl) chartEl.hidden = v !== "chart";
    var showFooter = v === "survey";
    if (footer) footer.hidden = !showFooter;
    document.body.classList.toggle("no-footer", !showFooter);
    if (progressRow) progressRow.hidden = v !== "survey";
    if (progressWrap) progressWrap.hidden = v !== "survey";
    if (pageTitle) pageTitle.textContent = titleFor(v);
    setNavCurrent(v);
    if (v === "results") {
      renderResults();
      var status = commitHistory();
      var note = document.getElementById("savedNote");
      if (note) note.hidden = status === "fail";
      if (status === "new") toast(T.savedToast);
      if (status === "fail") toast(T.saveFailed);
    } else if (v === "history") {
      renderHistory();
    } else if (v === "chart") {
      renderChart();
    }
    window.scrollTo(0, 0);
    saveDraft();
  }

  function renderResults() {
    var scores = computeScores(answers);
    var box = document.getElementById("scales");
    if (!box) return;
    box.innerHTML = "";
    var legend = document.createElement("div");
    legend.className = "legend";
    var mark = document.createElement("i");
    var span = document.createElement("span");
    span.textContent = T.thresholdLegend;
    legend.appendChild(mark);
    legend.appendChild(span);
    box.appendChild(legend);

    var thrPct = (THRESHOLD - 4) / 16 * 100;
    SCALE_DEFS.forEach(function (s) {
      var v = scores[s.key];
      var pct = v == null ? 0 : (v - 4) / 16 * 100;
      var over = v != null && v > THRESHOLD;
      var d = document.createElement("div");
      d.className = "scale";
      d.dataset.scale = s.key;

      var head = document.createElement("div");
      head.className = "head";
      var name = document.createElement("div");
      name.className = "name";
      name.textContent = T.scales[s.key];
      var val = document.createElement("div");
      val.className = "val";
      val.appendChild(document.createTextNode(v == null ? "—" : String(v)));
      var small = document.createElement("small");
      small.textContent = " " + T.of20;
      val.appendChild(small);
      head.appendChild(name);
      head.appendChild(val);

      var wrap = document.createElement("div");
      wrap.className = "sbar-wrap";
      var sbar = document.createElement("div");
      sbar.className = "sbar";
      var bar = document.createElement("i");
      bar.style.width = pct + "%";
      sbar.appendChild(bar);
      var thr = document.createElement("span");
      thr.className = "thr-line";
      thr.style.left = thrPct + "%";
      wrap.appendChild(sbar);
      wrap.appendChild(thr);

      var ticks = document.createElement("div");
      ticks.className = "thr-wrap";
      var l = document.createElement("span");
      l.className = "l";
      l.textContent = "4";
      var r = document.createElement("span");
      r.className = "r";
      r.textContent = "20";
      ticks.appendChild(l);
      ticks.appendChild(r);

      d.appendChild(head);
      d.appendChild(wrap);
      d.appendChild(ticks);
      if (over) {
        var flag = document.createElement("div");
        flag.className = "flag";
        flag.textContent = T.flag;
        d.appendChild(flag);
      }
      box.appendChild(d);
    });

    fillAnswers(document.getElementById("answersTable"), answers);
  }

  function fillAnswers(table, ans) {
    if (!table) return;
    table.innerHTML = "";
    ITEMS.forEach(function (text, i) {
      var n = i + 1;
      var pos = ans[i];
      var sc = itemScore(n, pos);
      var tr = document.createElement("tr");
      var td1 = document.createElement("td");
      td1.textContent = n + ". " + text;
      var td2 = document.createElement("td");
      td2.textContent = T.answerWord + " " + (pos == null ? "—" : pos) + " → " + T.scoreWord + " " +
        (sc == null ? "—" : sc) + (isReversed(n) ? " " + T.reversedMark : "");
      tr.appendChild(td1);
      tr.appendChild(td2);
      table.appendChild(tr);
    });
  }

  function resultText() {
    var scores = computeScores(answers);
    var lines = [T.shareHeading + " (" + formatWhen(new Date().toISOString()) + ")"];
    SCALE_DEFS.forEach(function (s) {
      var v = scores[s.key];
      var line = T.scales[s.key] + ": " + v + " " + T.of20;
      if (v != null && v > THRESHOLD) line += " (" + T.flag + ")";
      lines.push(line);
    });
    lines.push("");
    lines.push(T.shareFoot);
    return lines.join("\n");
  }

  function hideToast() {
    var t = document.getElementById("toast");
    if (!t) return;
    t.classList.remove("show");
    clearTimeout(toast._t);
  }

  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); }
      catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  function formatWhen(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      var locale = lang === "ru" ? "ru-RU" : "en-GB";
      return d.toLocaleString(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return String(iso);
    }
  }

  function savedCountText(n) {
    if (lang === "en") return n === 1 ? "1 saved result" : n + " saved results";
    var mod10 = n % 10, mod100 = n % 100, word = "результатов";
    if (mod10 === 1 && mod100 !== 11) word = "результат";
    else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = "результата";
    return "Сохранено: " + n + " " + word;
  }

  function surveyButton() {
    var wrap = document.createElement("div");
    wrap.className = "actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn primary";
    btn.textContent = T.toSurvey;
    btn.addEventListener("click", function () { showView("survey"); });
    wrap.appendChild(btn);
    return wrap;
  }

  function highNames(rec) {
    var names = [];
    SCALE_DEFS.forEach(function (s) {
      if (rec.scores[s.key] > THRESHOLD) names.push(T.scaleShort[s.key]);
    });
    return names;
  }

  function historyCard(rec) {
    var card = document.createElement("article");
    card.className = "res-card";
    var top = document.createElement("div");
    top.className = "hist-top";
    var h = document.createElement("h2");
    var time = document.createElement("time");
    time.dateTime = rec.at;
    time.textContent = formatWhen(rec.at);
    h.appendChild(time);
    var del = document.createElement("button");
    del.type = "button";
    del.className = "btn secondary tiny";
    del.textContent = T.deleteBtn;
    del.addEventListener("click", function () {
      if (!confirm(T.deleteConfirm)) return;
      removeHistory(rec.id);
      if (currentView === "chart") renderChart();
      else renderHistory();
    });
    top.appendChild(h);
    top.appendChild(del);
    card.appendChild(top);

    SCALE_DEFS.forEach(function (s) {
      var row = document.createElement("div");
      row.className = "hist-scale";
      var name = document.createElement("span");
      name.className = "name";
      name.textContent = T.scales[s.key];
      var val = document.createElement("span");
      val.className = "val";
      var v = rec.scores[s.key];
      val.textContent = v + " / 20";
      if (v > THRESHOLD) val.classList.add("over");
      row.appendChild(name);
      row.appendChild(val);
      card.appendChild(row);
    });

    var high = highNames(rec);
    if (high.length) {
      var flag = document.createElement("div");
      flag.className = "flag";
      flag.textContent = T.flag + ": " + high.join(", ");
      card.appendChild(flag);
    }

    if (answersOk(rec.answers)) {
      var details = document.createElement("details");
      details.className = "answers";
      var summary = document.createElement("summary");
      summary.textContent = T.showAnswers;
      var table = document.createElement("table");
      details.appendChild(summary);
      details.appendChild(table);
      fillAnswers(table, rec.answers);
      card.appendChild(details);
    }
    return card;
  }

  function renderHistory() {
    if (!historyEl) return;
    historyEl.innerHTML = "";
    var note = document.createElement("p");
    note.className = "note device-note";
    note.textContent = T.deviceNote;
    historyEl.appendChild(note);

    var hist = loadHistory().slice().sort(function (a, b) {
      return new Date(b.at) - new Date(a.at);
    });
    if (!hist.length) {
      var empty = document.createElement("div");
      empty.className = "res-card note";
      empty.textContent = T.historyEmpty;
      historyEl.appendChild(empty);
      historyEl.appendChild(surveyButton());
      return;
    }
    var count = document.createElement("p");
    count.className = "count-line";
    count.textContent = savedCountText(hist.length);
    historyEl.appendChild(count);
    hist.forEach(function (rec) { historyEl.appendChild(historyCard(rec)); });
  }

  function svgEl(name, attrs) {
    var node = document.createElementNS("http://www.w3.org/2000/svg", name);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
      }
    }
    return node;
  }

  function axisText(iso, mode, withYear) {
    var d = new Date(iso);
    var locale = lang === "ru" ? "ru-RU" : "en-GB";
    try {
      if (mode === "date") {
        var opt = { day: "numeric", month: "short" };
        if (withYear) opt.year = "numeric";
        return d.toLocaleDateString(locale, opt);
      }
      if (mode === "second") {
        return d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      }
      return d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return iso;
    }
  }

  function axisMode(hist) {
    var days = hist.map(function (h) { return new Date(h.at).toDateString(); });
    var sameDay = days.every(function (x) { return x === days[0]; });
    if (!sameDay) return "date";
    var seen = {};
    var dup = false;
    hist.forEach(function (h) {
      var label = axisText(h.at, "minute", false);
      if (seen[label]) dup = true;
      seen[label] = true;
    });
    return dup ? "second" : "minute";
  }

  function showTick(i, n) {
    if (n <= 6) return true;
    var step = Math.ceil(n / 5);
    return i === 0 || i === n - 1 || i % step === 0;
  }

  function buildSvg(hist) {
    var n = hist.length;
    var mode = axisMode(hist);
    var years = hist.map(function (h) { return new Date(h.at).getFullYear(); });
    var multiYear = years.some(function (y) { return y !== years[0]; });
    var W = n > 6 ? Math.max(320, n * 64) : 320;
    var padL = 36, padR = 16, padT = 14, padB = 32;
    var H = 236;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;
    function X(i) { return padL + (n === 1 ? innerW / 2 : innerW * i / (n - 1)); }
    function Y(v) {
      var t = Math.max(4, Math.min(20, v));
      return padT + innerH * (1 - (t - 4) / 16);
    }

    var svg = svgEl("svg", {
      viewBox: "0 0 " + W + " " + H,
      role: "img",
      focusable: "false"
    });
    svg.setAttribute("class", "chart");
    svg.setAttribute("aria-label", T.chartAria);

    [4, 8, 12, 16, 20].forEach(function (tick) {
      var y = Y(tick);
      var isThr = tick === 12;
      var lineAttrs = {
        x1: padL, y1: y, x2: padL + innerW, y2: y,
        stroke: isThr ? "#b45309" : "#e2e8ee",
        "stroke-width": isThr ? "1.5" : "1"
      };
      if (isThr) lineAttrs["stroke-dasharray"] = "4 3";
      svg.appendChild(svgEl("line", lineAttrs));
      var label = svgEl("text", {
        x: padL - 8,
        y: y + 4,
        "text-anchor": "end",
        fill: isThr ? "#b45309" : "#5b6875",
        "font-size": "11"
      });
      label.textContent = String(tick);
      svg.appendChild(label);
    });

    SCALE_DEFS.forEach(function (s) {
      var pts = [];
      hist.forEach(function (rec, i) {
        pts.push(X(i).toFixed(1) + "," + Y(rec.scores[s.key]).toFixed(1));
      });
      svg.appendChild(svgEl("polyline", {
        points: pts.join(" "),
        fill: "none",
        stroke: COLORS[s.key],
        "stroke-width": "2.5",
        "stroke-linejoin": "round",
        "stroke-linecap": "round"
      }));
    });

    SCALE_DEFS.forEach(function (s) {
      hist.forEach(function (rec, i) {
        svg.appendChild(svgEl("circle", {
          cx: X(i).toFixed(1),
          cy: Y(rec.scores[s.key]).toFixed(1),
          r: "3.5",
          fill: COLORS[s.key],
          stroke: "#ffffff",
          "stroke-width": "1.5"
        }));
      });
    });

    hist.forEach(function (rec, i) {
      if (!showTick(i, n)) return;
      var x = X(i);
      var anchor = "middle";
      if (n > 1 && i === 0) anchor = "start";
      if (n > 1 && i === n - 1) anchor = "end";
      var text = svgEl("text", {
        x: x.toFixed(1),
        y: H - 10,
        "text-anchor": anchor,
        fill: "#5b6875",
        "font-size": "11"
      });
      text.textContent = axisText(rec.at, mode, multiYear);
      svg.appendChild(text);
    });

    if (n > 6) svg.style.minWidth = W + "px";
    return svg;
  }

  function dataTable(hist) {
    var wrap = document.createElement("div");
    wrap.className = "sr-only";
    var table = document.createElement("table");
    var cap = document.createElement("caption");
    cap.textContent = T.chartAria;
    table.appendChild(cap);
    var head = document.createElement("tr");
    var th0 = document.createElement("th");
    th0.textContent = lang === "ru" ? "Дата" : "Date";
    head.appendChild(th0);
    SCALE_DEFS.forEach(function (s) {
      var th = document.createElement("th");
      th.textContent = T.scales[s.key];
      head.appendChild(th);
    });
    table.appendChild(head);
    hist.forEach(function (rec) {
      var tr = document.createElement("tr");
      var td0 = document.createElement("td");
      td0.textContent = formatWhen(rec.at);
      tr.appendChild(td0);
      SCALE_DEFS.forEach(function (s) {
        var td = document.createElement("td");
        td.textContent = String(rec.scores[s.key]);
        tr.appendChild(td);
      });
      table.appendChild(tr);
    });
    wrap.appendChild(table);
    return wrap;
  }

  function renderChart() {
    if (!chartEl) return;
    chartEl.innerHTML = "";
    var hist = historyChrono();

    if (hist.length < 2) {
      var empty = document.createElement("div");
      empty.className = "res-card note";
      empty.id = "chartEmpty";
      empty.textContent = hist.length === 0 ? T.chartEmpty0 : T.chartEmpty1;
      chartEl.appendChild(empty);
      if (hist.length === 1) chartEl.appendChild(historyCard(hist[0]));
      chartEl.appendChild(surveyButton());
      return;
    }

    var lead = document.createElement("p");
    lead.className = "note device-note";
    lead.textContent = T.chartLead;
    chartEl.appendChild(lead);

    var card = document.createElement("div");
    card.className = "res-card";
    var fig = document.createElement("figure");
    fig.className = "chart-fig";
    var scroller = document.createElement("div");
    scroller.className = "chart-scroll";
    scroller.appendChild(buildSvg(hist));
    fig.appendChild(scroller);

    var legend = document.createElement("ul");
    legend.className = "line-legend";
    SCALE_DEFS.forEach(function (s) {
      var li = document.createElement("li");
      var sw = document.createElement("span");
      sw.className = "swatch";
      sw.style.background = COLORS[s.key];
      var label = document.createElement("span");
      label.textContent = T.scales[s.key];
      li.appendChild(sw);
      li.appendChild(label);
      legend.appendChild(li);
    });
    fig.appendChild(legend);

    var cap = document.createElement("p");
    cap.className = "note chart-note";
    var dash = document.createElement("span");
    dash.className = "dash-sample";
    dash.setAttribute("aria-hidden", "true");
    cap.appendChild(dash);
    cap.appendChild(document.createTextNode(T.chartCaption));
    fig.appendChild(cap);
    fig.appendChild(dataTable(hist));
    card.appendChild(fig);
    chartEl.appendChild(card);
  }

  function restart() {
    if (!confirm(T.restartConfirm)) return;
    answers = new Array(20).fill(null);
    draftSavedSig = null;
    draftSavedId = null;
    for (var n = 1; n <= itemEls.length; n++) {
      paintItem(n);
      itemEls[n - 1].classList.remove("missing");
    }
    if (hint) hint.textContent = "";
    updateProgress();
    showView("survey");
  }

  if (resultBtn) {
    resultBtn.addEventListener("click", function () {
      var c = answeredCount();
      if (c < 20) {
        if (hint) hint.textContent = T.hintLeft(20 - c);
        var first = answers.indexOf(null);
        if (first !== -1 && itemEls[first]) {
          itemEls[first].classList.add("missing");
          itemEls[first].scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }
      showView("results");
    });
  }

  var backBtn = document.getElementById("backBtn");
  if (backBtn) backBtn.addEventListener("click", function () { showView("survey"); });
  var restartBtn = document.getElementById("restartBtn");
  var restartBtn2 = document.getElementById("restartBtn2");
  if (restartBtn) restartBtn.addEventListener("click", restart);
  if (restartBtn2) restartBtn2.addEventListener("click", restart);

  var shareBtn = document.getElementById("shareBtn");
  if (shareBtn) {
    shareBtn.addEventListener("click", function () {
      var text = resultText();
      if (navigator.share) {
        navigator.share({ title: T.shareTitle, text: text }).catch(function () {
          copyText(text).then(function () { toast(T.copied); }, function () { toast(T.copyFailed); });
        });
      } else {
        copyText(text).then(function () { toast(T.copied); }, function () { toast(T.copyFailed); });
      }
    });
  }

  var viewNav = document.getElementById("viewNav");
  if (viewNav) {
    var navButtons = viewNav.querySelectorAll("button");
    for (var bi = 0; bi < navButtons.length; bi++) {
      navButtons[bi].addEventListener("click", function (e) {
        var view = e.currentTarget.dataset.view;
        if (view) showView(view);
      });
    }
  }

  loadDraft();
  applyStaticText();
  renderQuestions();
  for (var n = 1; n <= itemEls.length; n++) paintItem(n);
  updateProgress();
  showView(currentView);

  window.MFI20 = {
    computeScores: computeScores,
    itemScore: itemScore,
    threshold: THRESHOLD,
    reversed: REVERSED.slice(),
    scales: SCALE_DEFS.map(function (s) { return { key: s.key, items: s.items.slice() }; }),
    setAnswers: function (a) {
      answers = a.slice(0, 20).map(asPos);
      while (answers.length < 20) answers.push(null);
      for (var k = 1; k <= itemEls.length; k++) paintItem(k);
      updateProgress();
      saveDraft();
    },
    getAnswers: function () { return answers.slice(); },
    resultText: resultText,
    showView: showView,
    loadHistory: loadHistory,
    lang: lang
  };
})();
