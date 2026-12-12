/* PaperRank UI. All analysis happens in this tab. */
(function () {
  'use strict';

  const core = window.PaperRank;
  const $ = function (id) { return document.getElementById(id); };

  const state = {
    mode: 'demo',
    demo: null,
    mine: null,
    weights: { freq: 45, marks: 35, recency: 20 },
    openTopic: null,
    plan: null,
    repeats: null
  };

  /* ---------------- helpers ---------------- */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pct(n) { return Math.round(n * 100) + '%'; }

  function fmtDate(d) {
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function isoDate(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function normWeights() {
    const w = state.weights;
    const sum = w.freq + w.marks + w.recency;
    if (!sum) return { freq: 0.45, marks: 0.35, recency: 0.2 };
    return { freq: w.freq / sum, marks: w.marks / sum, recency: w.recency / sum };
  }

  function activeSet() {
    return state.mode === 'mine' && state.mine ? state.mine : state.demo;
  }

  /* ---------------- boot ---------------- */

  const inlineData = document.getElementById('demo-data');
  const demoSource = inlineData
    ? Promise.resolve(JSON.parse(inlineData.textContent))
    : fetch('demo.json').then(function (r) {
        if (!r.ok) throw new Error('demo.json ' + r.status);
        return r.json();
      });

  demoSource
    .then(function (data) {
      const tagged = data.questions.map(function (q) {
        const t = core.tagQuestion(q);
        const out = Object.assign({}, q);
        out.topicId = t.topicId;
        out.confidence = t.confidence;
        out.tag = t;
        return out;
      });
      state.demo = {
        questions: tagged,
        papers: data.papers,
        generatedAt: data.generatedAt,
        label: 'Demo papers'
      };
      boot();
    })
    .catch(function (err) {
      $('demo-note').textContent = 'Could not load the demo dataset: ' + err.message;
      console.error(err);
    });

  function boot() {
    const d = state.demo;
    const sessions = {};
    d.questions.forEach(function (q) { sessions[q.sessionKey] = q.sessionLabel; });
    $('demo-note').innerHTML = 'Demo loaded: <b>' + d.papers.length + ' real VTU papers</b> (' +
      esc(d.papers[0].sessionLabel) + ' → ' + esc(d.papers[d.papers.length - 1].sessionLabel) + '), ' +
      d.questions.length + ' questions, ' + core.TAXONOMY.topics.length + ' syllabus topics. Upload your own below.';
    $('topic-count').textContent = core.TAXONOMY.topics.length + ' topics in this subject map.';
    $('footer-stats').textContent = d.questions.length + ' questions · ' + d.papers.length +
      ' papers · ' + core.TAXONOMY.topics.length + ' topics · demo built ' +
      new Date(d.generatedAt).toISOString().slice(0, 10);

    // default exam date: two weeks out
    const exam = new Date();
    exam.setDate(exam.getDate() + 14);
    $('exam-date').value = isoDate(exam);

    renderSources();
    bindWeights();
    renderAll();
    buildPlan();
  }

  function renderAll() {
    const set = activeSet();
    const weights = normWeights();
    const ranked = core.rankTopics(set.questions, weights);
    const repeats = core.findRepeats(set.questions, 0.5);
    state.ranked = ranked;
    state.repeats = repeats;

    renderRanking(ranked, set);
    renderRepeats(repeats, set);
    $('dataset-switch').hidden = !state.mine;
    document.querySelectorAll('#dataset-switch .chip').forEach(function (c) {
      c.classList.toggle('is-on', c.dataset.mode === state.mode);
    });
    $('w-freq-label').textContent = pct(weights.freq);
    $('w-marks-label').textContent = pct(weights.marks);
    $('w-recency-label').textContent = pct(weights.recency);
    $('formula-text').textContent = 'score = ' + weights.freq.toFixed(2) + ' × frequency + ' +
      weights.marks.toFixed(2) + ' × marks + ' + weights.recency.toFixed(2) + ' × recency';
    if (state.plan) buildPlan();
  }

  /* ---------------- ranking ---------------- */

  function renderRanking(ranked, set) {
    const t = ranked.totals;
    $('ranking-sub').textContent = t.papers + ' papers · ' + t.questions + ' questions counted · ' +
      ranked.rows.length + ' topics ranked' +
      (ranked.needsReview.length ? ' · ' + ranked.needsReview.length + ' held back for review below' : '');

    const body = $('rank-body');
    body.innerHTML = ranked.rows.map(function (r) {
      const sessionsTxt = r.sessions.length > 3
        ? r.sessions.slice(0, 3).join(', ') + ' <em>+' + (r.sessions.length - 3) + '</em>'
        : r.sessions.join(', ');
      return '<tr class="row" data-topic="' + esc(r.topicId) + '">' +
        '<td class="rank-no">' + r.rank + '</td>' +
        '<td><span class="topic-name">' + esc(r.topic.name) + '</span>' +
        '<span class="topic-mod" title="Module the question sat in on that paper">' + esc(r.moduleLabel || ('M' + r.topic.module)) + '</span></td>' +
        '<td class="col-bar"><div class="bar"><span style="width:' + Math.max(2, Math.round(r.score * 100)) + '%"></span></div>' +
        '<div class="bar-score">' + r.score.toFixed(3) + '</div></td>' +
        '<td class="num">' + r.count + '</td>' +
        '<td class="num">' + r.marks + '</td>' +
        '<td class="sessions">' + sessionsTxt + '</td>' +
        '<td class="num">' + esc(r.lastSeen) + '</td>' +
        '</tr>';
    }).join('');

    body.querySelectorAll('tr.row').forEach(function (tr) {
      tr.addEventListener('click', function () {
        const id = tr.dataset.topic;
        state.openTopic = state.openTopic === id ? null : id;
        body.querySelectorAll('tr.row').forEach(function (x) {
          x.classList.toggle('is-open', x.dataset.topic === state.openTopic);
        });
        renderEvidence(ranked);
      });
    });
    if (state.openTopic) renderEvidence(ranked);
    else $('evidence-panel').hidden = true;
    renderReview(ranked);
  }

  function renderReview(ranked) {
    const list = ranked.needsReview || [];
    $('review-sub').textContent = list.length
      ? list.length + ' question' + (list.length === 1 ? '' : 's') + ' matched a topic below ' +
        ranked.reviewThreshold + '%. They are left out of the ranking until someone picks a topic — ' +
        'a phrase matcher is not allowed to guess quietly.'
      : 'Nothing held back: every question matched a topic at ' + ranked.reviewThreshold + '% or better.';

    $('review-body').innerHTML = list.map(function (q) {
      const opts = '<option value="">— pick a topic —</option>' + core.TAXONOMY.topics.map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (t.id === q.topicId ? ' selected' : '') + '>' + esc(t.name) + '</option>';
      }).join('');
      const guess = q.topicId ? core.TOPIC_BY_ID[q.topicId] : null;
      return '<div class="review-item" data-q="' + esc(q.id) + '">' +
        '<div><div class="review-text">' + esc(q.text) + '</div>' +
        '<div class="review-meta"><b>' + esc(q.sessionLabel) + '</b>' +
        '<span>' + (q.marks != null ? q.marks + ' marks' : 'marks not printed') + '</span>' +
        '<span class="conf conf-lo">' + q.confidence + '% match</span>' +
        '<span>best guess: ' + esc(guess ? guess.name : 'none') + '</span></div></div>' +
        '<div><select class="tag-select" aria-label="Pick a topic">' + opts + '</select></div></div>';
    }).join('');

    $('review-body').querySelectorAll('.tag-select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        if (!sel.value) return;
        const id = sel.closest('.review-item').dataset.q;
        const set = activeSet();
        const q = set.questions.filter(function (x) { return x.id === id; })[0];
        if (!q) return;
        q.topicId = sel.value;
        q.confidence = 100;
        q.tag = q.tag || {};
        q.tag.matched = ['set by you'];
        q.tag.confidence = 100;
        renderAll();
      });
    });
  }

  function renderEvidence(ranked) {
    const panel = $('evidence-panel');
    const row = ranked.rows.filter(function (r) { return r.topicId === state.openTopic; })[0];
    if (!row) { panel.hidden = true; return; }
    panel.hidden = false;

    const items = row.questions.slice().sort(function (a, b) {
      return b.sessionKey - a.sessionKey;
    }).map(function (q) {
      const conf = q.tag ? q.tag.confidence : 0;
      const cls = conf >= 70 ? 'conf-hi' : conf >= 45 ? 'conf-mid' : 'conf-lo';
      const matched = q.tag && q.tag.matched.length ? q.tag.matched.slice(0, 6).join(' · ') : 'no phrase matched';
      const opts = core.TAXONOMY.topics.map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (t.id === q.topicId ? ' selected' : '') + '>' + esc(t.name) + '</option>';
      }).join('');
      return '<div class="evidence-item" data-q="' + esc(q.id) + '">' +
        '<div><div class="evidence-text">' + esc(q.text) + '</div>' +
        '<div class="evidence-meta"><b>' + esc(q.sessionLabel) + '</b>' +
        '<span>' + (q.marks != null ? q.marks + ' marks' : 'marks not printed') + '</span>' +
        '<span>' + (q.module ? 'Module ' + q.module : 'module not printed') + '</span>' +
        '<span class="conf ' + cls + '">' + conf + '% match</span></div>' +
        '<div class="matched">' + esc(matched) + '</div></div>' +
        '<div><select class="tag-select" aria-label="Change topic">' + opts + '</select></div>' +
        '</div>';
    }).join('');

    panel.innerHTML = '<div class="evidence-head"><h3>' + esc(row.topic.name) + ' — ' + row.count +
      ' question' + (row.count === 1 ? '' : 's') + ', ' + row.marks + ' marks</h3>' +
      '<span class="tiny">Every row below counts toward this rank. Wrong tag? Change it and the ranking recomputes.</span></div>' +
      items;

    panel.querySelectorAll('.tag-select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const id = sel.closest('.evidence-item').dataset.q;
        const set = activeSet();
        const q = set.questions.filter(function (x) { return x.id === id; })[0];
        if (!q) return;
        q.topicId = sel.value;
        if (!q.tag) q.tag = {};
        q.tag.matched = ['set by you'];
        q.tag.confidence = 100;
        renderAll();
      });
    });
  }

  /* ---------------- repeats ---------------- */

  function renderRepeats(repeats, set) {
    const list = repeats.clusters;
    $('repeats-sub').textContent = list.length
      ? list.length + ' group' + (list.length === 1 ? '' : 's') + ' of near-duplicate questions across different years ' +
        '(word-pair overlap ≥ 50%, no embeddings).'
      : 'No near-duplicate questions found in this set.';

    $('repeats-body').innerHTML = list.length ? list.map(function (c) {
      const topic = c.topicId ? core.TOPIC_BY_ID[c.topicId] : null;
      return '<div class="repeat-card">' +
        '<div class="repeat-head"><span class="repeat-title">' + esc(topic ? topic.name : 'Uncategorised') + '</span>' +
        '<span class="badge">asked ' + c.sessionCount + '× · ' + c.marks + ' marks</span></div>' +
        c.members.map(function (m) {
          return '<div class="repeat-member"><span class="repeat-year">' + esc(m.sessionLabel) +
            (m.marks != null ? ' · ' + m.marks + 'm' : '') + '</span>' +
            '<span>' + esc(m.text) + '</span></div>';
        }).join('') +
        '</div>';
    }).join('') : '<p class="empty">Nothing flagged. Either the papers really are distinct, or the repeats are reworded past the 50% threshold.</p>';
  }

  /* ---------------- plan ---------------- */

  function buildPlan() {
    const set = activeSet();
    const ranked = state.ranked || core.rankTopics(set.questions, normWeights());
    const examDate = $('exam-date').value;
    const hours = parseFloat($('hours-day').value) || 4;
    const plan = core.buildPlan(ranked, { examDate: examDate, hoursPerDay: hours });
    const body = $('plan-body');

    if (!plan.ok) {
      const msg = {
        'no-exam-date': 'Pick an exam date.',
        'no-days': 'That date is not in the future.',
        'no-topics': 'No topics to plan yet.'
      }[plan.reason] || 'Could not build a plan.';
      body.innerHTML = '<p class="empty">' + esc(msg) + '</p>';
      return;
    }
    state.plan = plan;

    body.innerHTML = plan.days.map(function (d, i) {
      return '<div class="plan-day">' +
        '<div class="plan-day-head"><b>Day ' + (i + 1) + ' · ' + fmtDate(d.date) + '</b>' +
        '<span class="tiny">' + d.hours + ' h</span></div>' +
        d.items.map(function (it) {
          return '<div class="plan-item' + (it.isMock ? ' is-mock' : '') + '">' +
            '<span>' + (it.rank ? '<b>#' + it.rank + '</b> ' : '') + esc(it.name) + '</span>' +
            '<span class="hrs">' + it.hours + ' h</span></div>';
        }).join('') +
        '</div>';
    }).join('') +
      '<p class="tiny">' + plan.daysAvailable + ' days · ' + plan.totalHours +
      ' hours of ranked topics plus a full mock on the last day.' +
      (plan.dropped ? ' ' + plan.dropped + ' lower-ranked topics did not fit in this many days; the ranking above still lists them.' : '') +
      '</p>';
  }

  /* ---------------- sources ---------------- */

  function renderSources() {
    const d = state.demo;
    $('source-list').innerHTML = d.papers.map(function (p) {
      return '<li><b>' + esc(p.sessionLabel) + '</b> — ' + esc(p.code) + ' · ' +
        '<a href="' + esc(p.source) + '" target="_blank" rel="noopener">' + esc(p.source) + '</a></li>';
    }).join('');
  }

  /* ---------------- weights ---------------- */

  function bindWeights() {
    ['freq', 'marks', 'recency'].forEach(function (k) {
      const el = $('w-' + k);
      el.addEventListener('input', function () {
        state.weights[k] = parseInt(el.value, 10);
        renderAll();
      });
    });
    $('weights-reset').addEventListener('click', function () {
      state.weights = { freq: 45, marks: 35, recency: 20 };
      $('w-freq').value = 45; $('w-marks').value = 35; $('w-recency').value = 20;
      renderAll();
    });
    $('plan-build').addEventListener('click', buildPlan);
    $('exam-date').addEventListener('change', buildPlan);
    $('hours-day').addEventListener('change', buildPlan);
    document.querySelectorAll('#dataset-switch .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.dataset.mode === 'mine' && !state.mine) return;
        state.mode = c.dataset.mode;
        state.openTopic = null;
        state.plan = null;
        renderAll();
        buildPlan();
      });
    });
  }

  /* ---------------- upload ---------------- */

  const files = [];

  function bindUpload() {
    const dz = $('dropzone');
    const input = $('file-input');

    dz.addEventListener('click', function () { input.click(); });
    dz.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('is-over'); });
    });
    dz.addEventListener('drop', function (e) {
      addFiles(e.dataTransfer.files);
    });
    input.addEventListener('change', function () {
      addFiles(input.files);
      input.value = '';
    });
    $('run-upload').addEventListener('click', runUpload);
  }

  function addFiles(fileList) {
    Array.prototype.forEach.call(fileList, function (f) {
      const isPdf = /\.pdf$/i.test(f.name) || f.type === 'application/pdf';
      const isImg = /^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name);
      if (!isPdf && !isImg) return;
      files.push({ file: f, kind: isPdf ? 'pdf' : 'image', status: 'queued', questions: null });
    });
    renderFiles();
  }

  function renderFiles() {
    $('file-list').innerHTML = files.map(function (f, i) {
      const cls = f.status === 'done' ? 'ok' : f.status === 'error' ? 'warn' : '';
      return '<div class="file-row">' +
        '<span class="file-name">' + esc(f.file.name) + '</span>' +
        '<span class="file-state ' + cls + '">' + esc(f.status === 'done' ? (f.questions != null ? f.questions + ' questions' : 'read') : f.status) + '</span>' +
        '<button class="file-remove" data-i="' + i + '" aria-label="Remove">×</button>' +
        '</div>';
    }).join('');
    $('file-list').querySelectorAll('.file-remove').forEach(function (b) {
      b.addEventListener('click', function () {
        files.splice(parseInt(b.dataset.i, 10), 1);
        renderFiles();
      });
    });
    $('run-upload').disabled = !files.length;
  }

  function setStatus(msg) { $('upload-status').textContent = msg; }

  async function runUpload() {
    const btn = $('run-upload');
    btn.disabled = true;
    setStatus('Reading files…');

    const papers = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        const pages = f.kind === 'pdf' ? await readPdf(f) : [await readImage(f)];
        const detected = core.detectSession(pages.join('\n'));
        papers.push({
          id: 'u' + i,
          label: f.file.name.replace(/\.[a-z0-9]+$/i, ''),
          name: f.file.name,
          pages: pages,
          session: detected
        });
        f.status = 'done';
      } catch (err) {
        console.error(err);
        f.status = 'error';
      }
      renderFiles();
      setStatus('Read ' + (i + 1) + ' of ' + files.length + ' files…');
    }

    // Give every paper a session key that sorts oldest → newest.
    const known = papers.map(function (p) { return p.session ? p.session.key : null; })
      .filter(function (k) { return k != null; });
    let nextKey = known.length ? Math.max.apply(null, known) + 1 : 1;
    papers.forEach(function (p) {
      if (!p.session) p.session = { label: p.label, key: nextKey++ };
    });

    const all = [];
    papers.forEach(function (p) {
      const res = core.parsePaper({ id: p.id, label: p.label, pages: p.pages, session: p.session });
      p.session = res.session;
      p.code = res.code;
      res.questions.forEach(function (q) {
        q.paperId = p.id;
        q.paperLabel = p.label;
        q.sessionKey = p.session.key;
        q.sessionLabel = p.session.label;
        all.push(q);
      });
    });

    const fileByPaper = {};
    papers.forEach(function (p, i) { fileByPaper[p.id] = i; });
    files.forEach(function (f, i) {
      const p = papers[i];
      if (p) f.questions = all.filter(function (q) { return q.paperId === p.id; }).length;
    });

    if (!all.length) {
      setStatus('No questions found. Check that the pages have readable text.');
      btn.disabled = false;
      renderFiles();
      return;
    }

    const tagged = core.tagAll(all);
    state.mine = {
      questions: tagged,
      papers: papers.map(function (p) {
        return { id: p.id, label: p.label, code: p.code || '', sessionLabel: p.session.label, sessionKey: p.session.key, source: p.name };
      }),
      label: 'My papers'
    };
    state.mode = 'mine';
    state.openTopic = null;
    state.plan = null;

    renderExtracted(tagged);
    renderAll();
    buildPlan();
    setStatus(all.length + ' questions from ' + papers.length + ' papers.');
    btn.disabled = false;
    renderFiles();
    document.getElementById('ranking').scrollIntoView({ behavior: 'smooth' });
  }

  function renderExtracted(questions) {
    $('extracted-body').innerHTML = '<table><thead><tr><th>Paper</th><th>Module</th><th>Marks</th><th>Question</th><th>Topic</th></tr></thead><tbody>' +
      questions.map(function (q) {
        const t = q.topicId ? core.TOPIC_BY_ID[q.topicId] : null;
        return '<tr><td>' + esc(q.sessionLabel) + '</td><td>' + (q.module || '') + '</td><td>' +
          (q.marks != null ? q.marks : '—') + '</td><td>' + esc(q.text) + '</td><td>' +
          esc(t ? t.name : '—') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  /* ---------------- file readers ---------------- */

  async function readPdf(f) {
    const pdfjs = window.pdfjsLib;
    if (!pdfjs) throw new Error('pdf.js did not load');
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const buf = await f.file.arrayBuffer();
    const doc = await pdfjs.getDocument({ data: buf }).promise;
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      setStatus('Reading ' + f.file.name + ' page ' + n + '/' + doc.numPages + '…');
      const page = await doc.getPage(n);
      const text = await pageText(page);
      if (text.replace(/\s/g, '').length < 60) {
        setStatus('Scanned page ' + n + ' — running OCR…');
        const canvas = await renderPage(page);
        pages.push(await ocr(canvas));
      } else {
        pages.push(text);
      }
    }
    return pages;
  }

  async function pageText(page) {
    const content = await page.getTextContent();
    const rows = {};
    content.items.forEach(function (it) {
      if (!it.str || !it.str.trim()) return;
      const y = Math.round(it.transform[5] / 3) * 3;
      (rows[y] = rows[y] || []).push({ x: it.transform[4], s: it.str });
    });
    return Object.keys(rows).map(Number).sort(function (a, b) { return b - a; }).map(function (y) {
      return rows[y].sort(function (a, b) { return a.x - b.x; }).map(function (o) { return o.s; }).join(' ').replace(/\s+/g, ' ').trim();
    }).join('\n');
  }

  async function renderPage(page) {
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
    return canvas;
  }

  async function readImage(f) {
    const bitmap = await createImageBitmap(f.file);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    setStatus('OCR on ' + f.file.name + '…');
    return ocr(canvas);
  }

  async function ocr(canvas) {
    if (!window.Tesseract) throw new Error('OCR library did not load');
    const res = await window.Tesseract.recognize(canvas, 'eng', {
      logger: function (m) {
        if (m.status === 'recognizing text') setStatus('OCR ' + Math.round(m.progress * 100) + '%…');
      }
    });
    return res.data.text || '';
  }

  /* ---------------- go ---------------- */

  bindUpload();
})();
