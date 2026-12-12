/* PaperRank core — parsing, topic tagging, ranking, repeat detection, study plan.
 * Deterministic and dependency-free. Works in the browser (window.PaperRank)
 * and in Node (module.exports) so the demo dataset is produced by the same code
 * that runs on an upload.
 */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Syllabus taxonomy                                                   */
  /* ------------------------------------------------------------------ */

  const TAXONOMY = {
    subject: 'Data Structures and Applications',
    codes: ['18CS32', '21CS32', 'BCS304'],
    university: 'Visvesvaraya Technological University (VTU), Karnataka',
    topics: [
      {
        id: 'ds-basics', name: 'Data structures: types & classification', module: 1,
        keywords: ['data structure', 'data structures', 'linear and non', 'non linear', 'non-linear',
          'classification of data', 'primitive operation', 'types of data structure', 'static memory allocation',
          'drawback of static']
      },
      {
        id: 'arrays', name: 'Arrays, address calculation & searching an array', module: 1,
        keywords: ['array', 'arrays', '2 d array', '2-d array', 'two dimensional', 'row major', 'column major',
          'multidimensional', 'address calculation', 'binary search', 'search for key element in an array',
          'operations that can be carried on arrays']
      },
      {
        id: 'struct-union', name: 'Structures, unions & self-referential structures', module: 1,
        keywords: ['structure', 'structures', 'union', 'unions', 'self referential', 'self-referential',
          'nested structure', 'typedef', 'difference between structure and union']
      },
      {
        id: 'pointers-dma', name: 'Pointers & dynamic memory allocation', module: 1,
        keywords: ['pointer', 'pointers', 'malloc', 'calloc', 'realloc', 'dynamic memory', 'memory allocation',
          'memory allocating', 'free function']
      },
      {
        id: 'strings', name: 'Strings & pattern matching (KMP)', module: 1,
        keywords: ['string', 'strings', 'pattern matching', 'knuth', 'kmp', 'knuth morris pratt', 'substring',
          'occurrence of pattern', 'match all occurrence', 'compare and concatenate strings']
      },
      {
        id: 'sparse-poly', name: 'Sparse matrices & polynomial representation', module: 1,
        keywords: ['sparse matrix', 'sparse matrices', 'triplet', 'transpose', 'polynomial', 'polynomials',
          'represent the polynomial']
      },
      {
        id: 'stack-adts', name: 'Stack ADT & array implementation', module: 2,
        keywords: ['stack', 'stacks', 'push', 'pop', 'display operations for stacks', 'lifo', 'multiple stacks',
          'stack using array', 'stack using linked']
      },
      {
        id: 'stack-expressions', name: 'Infix, postfix & expression evaluation', module: 2,
        keywords: ['infix', 'postfix', 'prefix', 'post fix', 'convert', 'evaluate the postfix',
          'evaluate a postfix', 'expression using stack', 'parenthesized infix']
      },
      {
        id: 'recursion', name: 'Recursion & recursive algorithms', module: 2,
        keywords: ['recursion', 'recursive', 'tower of hanoi', 'ackermann', 'gcd', 'factorial', 'fibonacci',
          'recursion and iteration', 'odd natural numbers', 'even natural numbers', 'recursively defined']
      },
      {
        id: 'queue', name: 'Queue ADT, circular queue & deques', module: 2,
        keywords: ['queue', 'queues', 'circular queue', 'dequeue', 'deque', 'double ended queue', 'front',
          'rear', 'fifo', 'ordinary queue']
      },
      {
        id: 'priority-queue', name: 'Priority queues & heaps', module: 2,
        keywords: ['priority queue', 'priority queues', 'heap', 'max heap', 'min heap', 'heapify']
      },
      {
        id: 'sll', name: 'Singly linked list operations', module: 3,
        keywords: ['singly linked', 'singly linked list', 'sll', 'linked list', 'linked lists', 'node',
          'count the number of nodes', 'insert a node', 'delete a node', 'search for key element in a list',
          'insertion at the beginning', 'deletion at the end']
      },
      {
        id: 'dll-cll', name: 'Doubly & circular linked lists', module: 3,
        keywords: ['doubly linked list', 'doubly linked', 'doubly', 'dll', 'circular linked list', 'circular linked',
          'circular doubly', 'cll', 'header node', 'circular list', 'circular', 'single linked list']
      },
      {
        id: 'll-apps', name: 'Linked list applications (polynomials, stacks/queues on lists)', module: 3,
        keywords: ['add two polynomials', 'addition of two polynomials', 'polynomial using linked',
          'queue using singly linked', 'queue using linked', 'stack using singly linked',
          'linked representation', 'inverting singly', 'concatenation of two doubly']
      },
      {
        id: 'tree-basics', name: 'Tree terminology & binary tree representation', module: 4,
        keywords: ['tree', 'trees', 'binary tree', 'terminolog', 'complete binary', 'strictly binary', 'skewed',
          'degree of the tree', 'sibling', 'ancestor', 'level of the binary', 'height of the tree',
          'depth of the tree', 'array and linked representation', 'left child right sibling']
      },
      {
        id: 'traversals', name: 'Tree traversals (inorder, preorder, postorder, level order)', module: 4,
        keywords: ['inorder', 'in order', 'preorder', 'pre order', 'postorder', 'post order', 'level order',
          'traversal', 'traversals', 'traverse']
      },
      {
        id: 'threaded', name: 'Threaded binary trees', module: 4,
        keywords: ['threaded binary tree', 'threaded binary', 'threaded', 'threading', 'one way threading',
          'two way threading', 'in threaded']
      },
      {
        id: 'bst', name: 'Binary search tree operations', module: 4,
        keywords: ['binary search tree', 'bst', 'search tree', 'insert an element in a binary search tree',
          'search function to search a key']
      },
      {
        id: 'expr-tree', name: 'Expression trees & building a tree from traversals', module: 4,
        keywords: ['expression tree', 'construct a tree', 'construct binary tree', 'construct the binary tree',
          'given the following traversal', 'in order sequence', 'inorder sequence', 'pre order sequence',
          'post order sequence', 'draw a binary tree for the following expression']
      },
      {
        id: 'forests', name: 'Forests, tree conversion & selection trees', module: 4,
        keywords: ['forest', 'selection tree', 'transform the forest', 'general tree', 'm way']
      },
      {
        id: 'balanced', name: 'AVL, red-black & B-trees', module: 4,
        keywords: ['avl', 'avl tree', 'red black', 'red-black', 'b tree', 'b-tree', 'balanced tree', 'rotation']
      },
      {
        id: 'graphs-rep', name: 'Graph representations & terminology', module: 5,
        keywords: ['graph', 'graphs', 'adjacency', 'adjacency matrix', 'adjacency list', 'incidence matrix',
          'digraph', 'weighted graph', 'self loop', 'parallel edges', 'connected graph', 'elementary graph operation']
      },
      {
        id: 'graph-traversal', name: 'BFS & DFS graph traversal', module: 5,
        keywords: ['bfs', 'dfs', 'bsf', 'breadth first', 'depth first', 'reachable nodes', 'graph traversal',
          'traversing a graph', 'traversal methods']
      },
      {
        id: 'hashing', name: 'Hashing & collision resolution', module: 5,
        keywords: ['hash', 'hashing', 'hash function', 'hash table', 'collision', 'linear probing', 'chaining',
          'static and dynamic hashing', 'rehashing', 'overflow']
      },
      {
        id: 'sorting', name: 'Sorting algorithms', module: 5,
        keywords: ['sort', 'sorting', 'insertion sort', 'selection sort', 'quick sort', 'merge sort', 'radix',
          'heap sort', 'address calculation sort', 'bubble sort', 'ascending order']
      },
      {
        id: 'files', name: 'File organisation & file operations', module: 5,
        keywords: ['file', 'files', 'file organization', 'file organisation', 'sequential file',
          'indexed sequential', 'file operations']
      }
    ]
  };

  // Terms that pull a question away from a topic it would otherwise over-claim.
  // "linked list" alone is not enough to be a singly linked list question.
  const EXCLUDES = {
    'sll': ['doubly', 'circular', 'sparse matrix', 'polynomial', 'queue', 'stack using', 'header node'],
    'll-apps': ['sparse matrix'],
    'stack-adts': ['postfix', 'infix', 'prefix', 'evaluate'],
    'stack-expressions': ['priority queue'],
    'queue': ['priority queue', 'stack'],
    'tree-basics': ['threaded', 'binary search tree', 'bst', 'traversal', 'inorder', 'preorder',
      'postorder', 'avl', 'red black', 'expression tree', 'forest', 'selection tree', 'construct a tree'],
    'traversals': ['threaded', 'binary search tree', 'bst', 'avl', 'red black', 'expression tree'],
    'bst': ['avl', 'red black', 'threaded', 'heap', 'skewed'],
    'expr-tree': ['avl', 'red black'],
    'forests': ['avl', 'red black'],
    'graphs-rep': ['bfs', 'dfs', 'traversal', 'spanning'],
    'graph-traversal': ['adjacency matrix', 'incidence matrix', 'binary tree', 'inorder', 'preorder', 'postorder'],
    'hashing': ['sort', 'file'],
    'sorting': ['hash', 'file'],
    'files': ['hash', 'sorting'],
    'ds-basics': ['stack', 'queue', 'tree', 'graph', 'hash']
  };

  const TOPIC_BY_ID = {};
  TAXONOMY.topics.forEach(function (t) { TOPIC_BY_ID[t.id] = t; });

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // Pre-compile keyword matchers.
  const GENERIC = new Set(['tree', 'trees', 'graph', 'graphs', 'file', 'files', 'node', 'stack', 'stacks',
    'queue', 'queues', 'array', 'arrays', 'string', 'strings', 'pointer', 'pointers', 'sort', 'hashing',
    'hash', 'recursion', 'structure', 'structures', 'union', 'unions', 'collision', 'threading', 'traverse']);

  TAXONOMY.topics.forEach(function (t) {
    const seen = new Set();
    t._kw = [];
    t.keywords.forEach(function (k) {
      const term = k.trim().toLowerCase();
      if (seen.has(term)) return;
      seen.add(term);
      const words = term.split(/\s+/).length;
      let w = words >= 3 ? 2.4 : words === 2 ? 1.6 : 1;
      if (words === 1 && GENERIC.has(term)) w = 0.7;
      const body = esc(term).replace(/\s+/g, '\\s+').replace(/([a-z])$/, '$1(?:s|es|ing|ed)?');
      t._kw.push({ term: k, w: w, re: new RegExp('\\b' + body + '\\b', 'i') });
    });
  });

  TAXONOMY.topics.forEach(function (t) {
    t._ex = (EXCLUDES[t.id] || []).map(function (k) {
      const body = esc(k).replace(/\s+/g, '\\s+').replace(/([a-z])$/, '$1(?:s|es|ing|ed)?');
      return { term: k, re: new RegExp('\\b' + body + '\\b', 'i') };
    });
  });

  /* ------------------------------------------------------------------ */
  /* Text helpers                                                        */
  /* ------------------------------------------------------------------ */

  function norm(s) {
    return (s || '')
      .toLowerCase()
      .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/-/g, ' ')
      .replace(/[^a-z0-9%+\-*/^().<>= ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function letterRatio(line) {
    const letters = (line.match(/[A-Za-z]/g) || []).length;
    return line.length ? letters / line.length : 0;
  }

  const NOISE_LINE = [
    /^\s*$/,
    /^[\s\W_]{0,4}$/,
    /^\d{1,2}\s*of\s*\d{1,2}$/i,
    /^(usn|time\s*:|max\.?\s*marks|note\s*:|important note|answer any|on completing your answers)/i,
    /^(third semester|b\.?e\.?\s*\/?\s*b\.?tech|degree examination|visvesvaraya|data structures and applications\s*$)/i,
    /^(\s*(bl|usn)\s*[-:–]?\s*)+$/i,
    /^(\s*[\d]{1,2}\s*[-:–]?\s*){2,}$/,
    /^fig\.?\s*q?\s*\d*/i,
    /^module\s*[-–—]?\s*\d/i,
    /^or$/i,
    /^[*#=~_.\-–—\s]+$/,
    /^q\.?\s*\d+\s*\(?[a-c]?\)?\s*$/i
  ];

  function isNoise(line) {
    for (let i = 0; i < NOISE_LINE.length; i++) {
      if (NOISE_LINE[i].test(line)) return true;
    }
    if (letterRatio(line) < 0.42 && !/\(?\d{1,2}\s*marks?\)?/i.test(line)) return true;
    return false;
  }

  /* ------------------------------------------------------------------ */
  /* Question extraction                                                 */
  /* ------------------------------------------------------------------ */

  const MARKS_RE = [
    /\(?\s*(\d{1,2})\s*[-–]?\s*(?:marks?|n?larks?|marla|mar)\s*\)?/i,
    /(\d{1,2})\s*\|\s*l\s*[1-6]\s*\|/i,
    /(\d{1,2})\s+l\s*[1-6]\s*c\s*o?\s*\d?/i,
    /(\d{1,2})\s*l\s*[1-6]\s*co\s*\d/i
  ];

  function extractMarks(line) {
    for (let i = 0; i < MARKS_RE.length; i++) {
      const m = line.match(MARKS_RE[i]);
      if (m) {
        const v = parseInt(m[1], 10);
        if (v > 0 && v <= 40) return v;
      }
    }
    return null;
  }

  function stripMarks(line) {
    return line
      .replace(/\(?\s*\d{1,2}\s*[-–]?\s*(?:marks?|n?larks?|marla|mar)\s*\)?/gi, '')
      .replace(/\s*\|\s*\d{1,2}\s*\|\s*l\s*[1-6]\s*\|\s*c\s*o?\s*\d?\s*\|?/gi, '')
      .replace(/\s*\b\d{1,2}\s+l\s*[1-6]\s*c\s*o?\s*\d?\b/gi, '')
      .replace(/\s*\b\d{1,2}\s*l\s*[1-6]\s*co\s*\d\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  /* OCR leaves watermark fragments at the start of lines ("% -b.", "g s 3 a.", "aS OR").
   * A prefix counts as junk when it holds no word of three or more letters. */
  function junkPrefix(s) {
    return !/[A-Za-z]{3,}/.test(s);
  }

  const JUNK_TOK = /^(?:[^\w]*|[A-Za-z]{1,2})$/;

  function cleanText(s) {
    const toks = s.split(/\s+/).filter(Boolean);
    let i = 0;
    while (i < toks.length - 1 && JUNK_TOK.test(toks[i])) i += 1;
    return toks.slice(i).join(' ').trim();
  }

  // Page watermarks ("BL - BL - BL", "L2 CO1", "pm") survive text extraction as stray tokens.
  const WATERMARK = /^(?:-?B|B\d|L\d?|CO\d|VT|pm|USN|BL)$/i;
  function trimTail(s) {
    let toks = s.split(/\s+/).filter(Boolean);
    const tailJunk = /^(?:[^\w]*|[A-Za-z]{1,2}|\W*\d{1,2}\W*|BCS\d+|\d{2}CS|Kk|Cae|Op)$/;
    while (toks.length > 3 && tailJunk.test(toks[toks.length - 1])) toks.pop();
    return toks.join(' ').trim();
  }

  function dewater(s) {
    return s.split(/\s+/).filter(function (t) { return t && !WATERMARK.test(t.replace(/[|,;:]+$/, '')); }).join(' ').replace(/\s{2,}/g, ' ').trim();
  }

  // Find "1 a. text" / "Q.1 text" / "1. text" anywhere after junk.
  const SEP = /[\s"'`%&|:;.,\-–—]/;
  function findQuestionMarker(line) {
    const re = /(?:q\.?\s*)?(\d{1,2})\s*([.)])?\s*(?:([a-d])\s*[.)]\s*)?/gi;
    let m;
    while ((m = re.exec(line)) !== null) {
      const num = parseInt(m[1], 10);
      if (!(num >= 1 && num <= 12)) continue;
      if (!m[2] && !m[3]) continue;                    // needs "1." or "1 a." — not a bare number
      if (m.index > 0 && !SEP.test(line[m.index - 1])) continue;
      const prefix = line.slice(0, m.index);
      if (!junkPrefix(prefix)) continue;
      const rest = line.slice(m.index + m[0].length).trim();
      if (rest.length < 12) continue;
      if (/^of\s+\d/i.test(rest)) continue;
      if (!/^[A-Z(‘"']/.test(rest)) continue;          // question text starts with a capital
      if (letterRatio(rest) < 0.5) continue;
      return { num: num, part: (m[3] || '').toLowerCase() || null, rest: rest };
    }
    return null;
  }

  function findPartMarker(line) {
    const re = /(?:^|[\s"'`%&|:;.,\-–—])([a-d])\s*[.)]\s+/gi;
    let m;
    while ((m = re.exec(line)) !== null) {
      const prefix = line.slice(0, m.index);
      if (!junkPrefix(prefix)) continue;
      const rest = line.slice(m.index + m[0].length).trim();
      if (rest.length < 10) continue;
      if (letterRatio(rest) < 0.5) continue;
      if (!/^[A-Z(0-9"'‘]/.test(rest)) continue;
      return { part: m[1].toLowerCase(), rest: rest };
    }
    return null;
  }

  function detectSession(text) {
    const head = text.slice(0, 4000);
    const pats = [
      /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*[\/–-]\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*,?\s*(20\d{2})/i,
      /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*(20\d{2})/i
    ];
    const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    const MONNAME = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 0; i < pats.length; i++) {
      const m = head.match(pats[i]);
      if (m) {
        const a = MON[m[1].slice(0, 3).toLowerCase()];
        const b = m[2] && MON[m[2].slice(0, 3).toLowerCase()];
        const year = parseInt(m[m.length - 1], 10);
        if (a) {
          const label = (b ? MONNAME[a] + '/' + MONNAME[b] : MONNAME[a]) + ' ' + year;
          return { label: label, key: year * 12 + a, year: year };
        }
      }
    }
    return null;
  }

  function detectCode(text) {
    const m = text.match(/\b(18CS32|21CS32|BCS304|17CS33|15CS33)\b/i);
    return m ? m[1].toUpperCase() : null;
  }

  /**
   * Parse one paper's page texts into question units.
   * @param {{name?:string, pages:string[], session?:object}} paper
   * @returns {{questions:Array, session:object|null, code:string|null, warnings:string[]}}
   */
  function parsePaper(paper) {
    const pages = paper.pages || [];
    const raw = pages.join('\n');
    const warnings = [];
    const session = paper.session || detectSession(raw);
    const code = paper.code || detectCode(raw);

    const lines = [];
    let module = null;
    raw.split(/\r?\n/).forEach(function (line) {
      let l = line.replace(/\s+/g, ' ').trim();
      if (!l) return;
      const mm = l.match(/module\s*[-–—]?\s*(\d)/i);
      if (mm && junkPrefix(l.slice(0, mm.index))) {
        module = parseInt(mm[1], 10);
        l = l.slice(mm.index + mm[0].length).replace(/^[\s.:;|\-–—]+/, '').trim();
        if (!l) return;
      }
      const stripped = cleanText(l);
      if (/^or$/i.test(stripped) || /^[\W_]{0,6}or[\W_]{0,3}$/i.test(l)) { lines.push({ text: 'OR', isOr: true, module: module }); return; }
      if (isNoise(l)) return;
      lines.push({ text: l, module: module });
    });

    const groups = [];
    let cur = null;
    let lastNum = 0;
    lines.forEach(function (ln) {
      if (ln.isOr) {
        if (cur) cur.orSeen = true;
        return;
      }
      const qs = findQuestionMarker(ln.text);
      if (qs && (lastNum === 0 || qs.num === lastNum + 1 || qs.num === lastNum + 2)) {
        cur = {
          num: qs.num,
          module: ln.module,
          lines: [{ part: qs.part, text: qs.rest }],
          marks: extractMarks(ln.text)
        };
        groups.push(cur);
        lastNum = qs.num;
        return;
      }
      if (!cur) return;
      const ps = findPartMarker(ln.text);
      if (ps) {
        const seen = cur.lines.some(function (l) { return l.part === ps.part; });
        if (seen) {
          // A repeated part letter means a new question whose number OCR missed.
          cur = { num: cur.num, module: ln.module, lines: [{ part: ps.part, text: ps.rest }], marks: extractMarks(ln.text), alt: true };
          groups.push(cur);
          return;
        }
        cur.lines.push({ part: ps.part, text: ps.rest });
        const mk = extractMarks(ln.text);
        if (mk && !cur.marks) cur.marks = mk;
        return;
      }
      const last = cur.lines[cur.lines.length - 1];
      const cleaned = cleanText(ln.text);
      if (!cleaned) return;
      if (last) last.text = (last.text + ' ' + cleaned).trim();
      else cur.lines.push({ part: null, text: cleaned });
      const mk2 = extractMarks(ln.text);
      if (mk2 && !cur.marks) cur.marks = mk2;
    });

    const questions = [];
    let seq = 0;
    groups.forEach(function (g) {
      const parts = g.lines.filter(function (l) { return l.part; });
      const useParts = parts.length >= 2;
      const items = useParts ? parts : [{ part: null, text: g.lines.map(function (l) { return l.text; }).join(' ') }];
      items.forEach(function (it) {
        let text = it.text;
        const marks = extractMarks(text) || (useParts ? null : g.marks);
        text = trimTail(dewater(stripMarks(text)).replace(/\s+/g, ' ').trim());
        text = text.replace(/^[-–—:;,.]+/, '').trim();
        if (text.length < 12) return;
        seq += 1;
        questions.push({
          id: (paper.id || 'p') + '-q' + seq,
          paperId: paper.id || 'p',
          paperLabel: paper.label || paper.name || 'Paper',
          sessionKey: session ? session.key : 0,
          sessionLabel: session ? session.label : 'Unknown',
          code: code,
          module: g.module,
          qno: g.num,
          part: it.part,
          text: text,
          marks: marks == null ? null : marks
        });
      });
    });

    const noMarks = questions.filter(function (q) { return q.marks == null; }).length;
    if (noMarks) warnings.push(noMarks + ' question(s) had no printed marks');

    return { questions: questions, session: session, code: code, warnings: warnings };
  }

  /* ------------------------------------------------------------------ */
  /* Topic tagging                                                       */
  /* ------------------------------------------------------------------ */

  function tagQuestion(q, opts) {
    opts = opts || {};
    const text = ' ' + norm(q.text) + ' ';
    const MODULE_BONUS = 1.25;

    const scored = TAXONOMY.topics.map(function (t) {
      const hits = [];
      t._kw.forEach(function (k) {
        if (k.re.test(text)) hits.push({ term: k.term, w: k.w });
      });
      // "singly linked" inside "singly linked list" must not count twice.
      const kept = hits.filter(function (h) {
        return !hits.some(function (o) {
          return o !== h && o.term.length > h.term.length &&
            o.term.toLowerCase().indexOf(h.term.toLowerCase()) >= 0;
        });
      });
      const raw = kept.reduce(function (a, h) { return a + h.w; }, 0);
      const matched = kept.map(function (h) { return h.term; });
      const excluded = [];
      t._ex.forEach(function (k) {
        if (k.re.test(text)) excluded.push(k.term);
      });
      // A topic that names its own exclusion does not get to claim the question.
      const score = excluded.length ? 0 : raw;
      const bonus = (q.module && t.module === q.module) ? MODULE_BONUS : 1;
      return { topic: t, score: score * bonus, raw: raw * bonus, matched: matched, vetoed: excluded.length > 0 };
    }).filter(function (s) { return s.score > 0 || s.raw > 0; });

    // Every topic vetoed the question: keep a discounted best guess so a human still has a lead.
    if (!scored.some(function (s) { return s.score > 0; })) {
      scored.forEach(function (s) { s.score = s.raw * 0.6; });
    }

    const best = scored.slice().sort(byScore);
    const top = best[0] || { topic: null, score: 0, matched: [] };
    const second = best[1] || { topic: null, score: 0, matched: [] };
    const total = top.score + second.score;
    const confidence = top.score === 0 ? 0 : Math.round(100 * top.score / (total || top.score));

    return {
      topicId: top.topic ? top.topic.id : null,
      score: top.score,
      matched: top.matched,
      confidence: confidence,
      runnerUp: second.topic ? { topicId: second.topic.id, score: second.score, matched: second.matched } : null,
      candidates: best.slice(0, 4).map(function (s) { return { topicId: s.topic.id, score: Math.round(s.score * 100) / 100 }; })
    };
  }

  function byScore(a, b) {
    if (b.score !== a.score) return b.score - a.score;
    return (a.topic ? a.topic.id : '').localeCompare(b.topic ? b.topic.id : '');
  }

  function tagAll(questions) {
    return questions.map(function (q) {
      const t = tagQuestion(q);
      const out = Object.assign({}, q);
      out.topicId = t.topicId;
      out.tag = t;
      out.confidence = t.confidence;
      out.autoTopicId = t.topicId;
      return out;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Repeat detection                                                    */
  /* ------------------------------------------------------------------ */

  const STOP = new Set(('a an the of in to for and or with by on at from is are be it its this that as ' +
    'what which how write explain define give discuss draw list state describe illustrate differentiate ' +
    'between following given using use any one two all suitable example examples detail brief briefly ' +
    'algorithm program function functions c').split(' '));

  function shingles(text, n) {
    const words = norm(text)
      .replace(/\d+/g, '#')
      .replace(/[^a-z# ]+/g, ' ')
      .split(/\s+/)
      .filter(function (w) { return w && w.length > 1 && !STOP.has(w); });
    const set = new Set();
    if (words.length < n) {
      if (words.length) set.add(words.join(' '));
      return set;
    }
    for (let i = 0; i + n <= words.length; i++) set.add(words.slice(i, i + n).join(' '));
    return set;
  }

  function jaccard(a, b) {
    if (!a.size || !b.size) return 0;
    let inter = 0;
    a.forEach(function (x) { if (b.has(x)) inter += 1; });
    return inter / (a.size + b.size - inter);
  }

  /**
   * Flag near-duplicate questions across different papers.
   * Word-bigram shingles + Jaccard. No embeddings, no training.
   * @returns {{pairs:Array, clusters:Array, byQuestion:Object, threshold:number}}
   */
  function findRepeats(questions, threshold) {
    const T = threshold == null ? 0.5 : threshold;
    const MIN_SHINGLES = 2;
    const sh = questions.map(function (q) { return shingles(q.text, 2); });
    const pairs = [];
    const parent = questions.map(function (_, i) { return i; });
    function find(i) { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; }
    function union(i, j) { const a = find(i), b = find(j); if (a !== b) parent[b] = a; }

    for (let i = 0; i < questions.length; i++) {
      if (sh[i].size < MIN_SHINGLES) continue;
      for (let j = i + 1; j < questions.length; j++) {
        if (questions[i].paperId === questions[j].paperId) continue;
        if (sh[j].size < MIN_SHINGLES) continue;
        const sim = jaccard(sh[i], sh[j]);
        if (sim >= T) {
          pairs.push({
            a: questions[i].id, b: questions[j].id, similarity: Math.round(sim * 100),
            aText: questions[i].text, bText: questions[j].text,
            aPaper: questions[i].sessionLabel, bPaper: questions[j].sessionLabel
          });
          union(i, j);
        }
      }
    }
    pairs.sort(function (x, y) { return y.similarity - x.similarity; });

    const groups = {};
    questions.forEach(function (q, i) {
      const root = find(i);
      if (!groups[root]) groups[root] = [];
      groups[root].push({ index: i, q: q });
    });

    const clusters = Object.keys(groups)
      .map(function (k) { return groups[k]; })
      .filter(function (g) { return g.length > 1; })
      .map(function (g) {
        const members = g.map(function (x) {
          return { id: x.q.id, text: x.q.text, sessionLabel: x.q.sessionLabel, paperId: x.q.paperId, marks: x.q.marks, topicId: x.q.topicId };
        });
        members.sort(function (a, b) { return a.sessionLabel.localeCompare(b.sessionLabel); });
        const sessions = [];
        members.forEach(function (m) { if (sessions.indexOf(m.sessionLabel) < 0) sessions.push(m.sessionLabel); });
        return {
          id: 'rep-' + g[0].q.id,
          size: members.length,
          sessions: sessions,
          sessionCount: sessions.length,
          marks: members.reduce(function (s, m) { return s + (m.marks || 0); }, 0),
          topicId: g[0].q.topicId,
          members: members
        };
      })
      .sort(function (a, b) { return b.sessionCount - a.sessionCount || b.size - a.size; });

    const byQuestion = {};
    pairs.forEach(function (p) {
      (byQuestion[p.a] = byQuestion[p.a] || []).push(p.b);
      (byQuestion[p.b] = byQuestion[p.b] || []).push(p.a);
    });

    return { pairs: pairs, clusters: clusters, byQuestion: byQuestion, threshold: T };
  }

  /* ------------------------------------------------------------------ */
  /* Ranking                                                             */
  /* ------------------------------------------------------------------ */

  const DEFAULT_WEIGHTS = { freq: 0.45, marks: 0.35, recency: 0.20 };
  const RECENCY_DECAY = 0.8;

  /**
   * @param {Array} questions tagged questions
   * @param {Object} weights {freq, marks, recency} summing to 1
   */
  const REVIEW_THRESHOLD = 60;

  function rankTopics(allQuestions, weights) {
    const w = Object.assign({}, DEFAULT_WEIGHTS, weights || {});
    const conf = function (q) { return q.confidence == null ? 100 : q.confidence; };
    const questions = allQuestions.filter(function (q) { return conf(q) >= REVIEW_THRESHOLD; });
    const needsReview = allQuestions.filter(function (q) { return conf(q) < REVIEW_THRESHOLD; })
      .sort(function (a, b) { return conf(a) - conf(b); });
    const sessions = {};
    questions.forEach(function (q) {
      if (!sessions[q.sessionKey]) sessions[q.sessionKey] = { key: q.sessionKey, label: q.sessionLabel };
    });
    const order = Object.keys(sessions).map(Number).sort(function (a, b) { return a - b; });
    const n = order.length || 1;
    const recencyOf = {};
    order.forEach(function (k, i) { recencyOf[k] = Math.pow(RECENCY_DECAY, (n - 1) - i); });

    const byTopic = {};
    questions.forEach(function (q) {
      if (!q.topicId) return;
      const t = byTopic[q.topicId] || (byTopic[q.topicId] = {
        topicId: q.topicId,
        topic: TOPIC_BY_ID[q.topicId],
        questions: [],
        marks: 0,
        recency: 0,
        sessionKeys: {}
      });
      t.questions.push(q);
      t.marks += (q.marks || 0);
      if (!t.sessionKeys[q.sessionKey]) {
        t.sessionKeys[q.sessionKey] = true;
        t.recency += recencyOf[q.sessionKey] || 0;
      }
    });

    const rows = Object.keys(byTopic).map(function (id) { return byTopic[id]; });
    const maxCount = Math.max.apply(null, rows.map(function (r) { return r.questions.length; }).concat([1]));
    const maxMarks = Math.max.apply(null, rows.map(function (r) { return r.marks; }).concat([1]));
    const maxRecency = Math.max.apply(null, rows.map(function (r) { return r.recency; }).concat([1]));

    rows.forEach(function (r) {
      r.count = r.questions.length;
      r.freqNorm = r.count / maxCount;
      r.marksNorm = r.marks / maxMarks;
      r.recencyNorm = r.recency / maxRecency;
      r.score = w.freq * r.freqNorm + w.marks * r.marksNorm + w.recency * r.recencyNorm;
      r.modules = {};
      r.questions.forEach(function (q) { if (q.module) r.modules[q.module] = (r.modules[q.module] || 0) + 1; });
      r.moduleList = Object.keys(r.modules).map(Number).sort(function (a, b) { return a - b; });
      r.moduleLabel = r.moduleList.length ? r.moduleList.map(function (m) { return 'M' + m; }).join('/') : '';
      r.sessions = Object.keys(r.sessionKeys).map(Number).sort(function (a, b) { return a - b; })
        .map(function (k) { return sessions[k].label; });
      r.lastSessionKey = Math.max.apply(null, Object.keys(r.sessionKeys).map(Number));
      r.lastSeen = sessions[r.lastSessionKey] ? sessions[r.lastSessionKey].label : '';
      r.questionShare = r.count / (questions.length || 1);
    });

    rows.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (b.marks !== a.marks) return b.marks - a.marks;
      return a.topicId.localeCompare(b.topicId);
    });
    rows.forEach(function (r, i) { r.rank = i + 1; });

    return {
      rows: rows,
      needsReview: needsReview,
      reviewThreshold: REVIEW_THRESHOLD,
      weights: w,
      sessions: order.map(function (k) { return sessions[k]; }),
      totals: {
        questions: questions.length,
        papers: order.length,
        marks: questions.reduce(function (s, q) { return s + (q.marks || 0); }, 0),
        untagged: questions.filter(function (q) { return !q.topicId; }).length,
        review: needsReview.length,
        considered: allQuestions.length,
        noMarks: questions.filter(function (q) { return q.marks == null; }).length
      }
    };
  }

  /* ------------------------------------------------------------------ */
  /* Study plan                                                          */
  /* ------------------------------------------------------------------ */

  function dayDiff(a, b) {
    const MS = 24 * 60 * 60 * 1000;
    return Math.round((b.setHours(0, 0, 0, 0) - a.setHours(0, 0, 0, 0)) / MS);
  }

  function buildPlan(ranked, opts) {
    opts = opts || {};
    const start = opts.startDate ? new Date(opts.startDate) : new Date();
    const exam = opts.examDate ? new Date(opts.examDate) : null;
    const hpd = Math.max(0.5, opts.hoursPerDay || 4);
    if (!exam) return { ok: false, reason: 'no-exam-date' };

    const days = Math.max(0, dayDiff(new Date(start.getTime()), new Date(exam.getTime())));
    if (days <= 0) return { ok: false, reason: 'no-days' };

    const allRows = ranked.rows.filter(function (r) { return r.score > 0; });
    if (!allRows.length) return { ok: false, reason: 'no-topics' };

    // The last day is the mock paper, not new topics.
    const studyDays = days >= 3 ? days - 1 : days;
    const capacity = studyDays * hpd;

    // Not every topic can get half an hour when time is short: cover the top ones.
    const maxTopics = Math.max(1, Math.floor(capacity / 0.5));
    const rows = allRows.length > maxTopics ? allRows.slice(0, maxTopics) : allRows;

    const totalWeight = rows.reduce(function (s, r) { return s + r.score; }, 0);
    // Round each topic to the nearest half hour, keep a 30 minute floor for anything ranked.
    const alloc = rows.map(function (r) {
      const raw = (r.score / totalWeight) * capacity;
      return { row: r, hours: Math.max(0.5, Math.round(raw * 2) / 2) };
    });

    // Keep the rounded allocations inside the available capacity.
    let allocated = alloc.reduce(function (s2, a) { return s2 + a.hours; }, 0);
    while (allocated > capacity + 0.001) {
      let smallest = null;
      alloc.forEach(function (a) { if (a.hours > 0.5 && (!smallest || a.hours < smallest.hours)) smallest = a; });
      if (!smallest) break;
      smallest.hours -= 0.5;
      allocated -= 0.5;
    }

    // Split each topic into chunks of at most two hours, then pack the chunks into days.
    const chunks = [];
    alloc.forEach(function (a) {
      let left = a.hours;
      while (left > 0.001) {
        const take = Math.min(2, left);
        chunks.push({ topicId: a.row.topicId, name: a.row.topic.name, rank: a.row.rank, hours: Math.round(take * 2) / 2 });
        left -= take;
      }
    });

    const plan = [];
    let dayIdx = 0;
    let current = { date: null, items: [], hours: 0 };
    function pushDay() {
      if (!current.items.length) return;
      const d = new Date(start.getTime());
      d.setDate(d.getDate() + dayIdx);
      current.date = d;
      current.hours = Math.round(current.hours * 2) / 2;
      const merged = [];
      current.items.forEach(function (it) {
        const ex = merged.filter(function (m) { return m.topicId === it.topicId && !m.isMock; })[0];
        if (ex) ex.hours = Math.round((ex.hours + it.hours) * 2) / 2;
        else merged.push({ topicId: it.topicId, name: it.name, rank: it.rank, hours: it.hours, isMock: it.isMock });
      });
      current.items = merged;
      plan.push(current);
      dayIdx += 1;
      current = { date: null, items: [], hours: 0 };
    }
    chunks.forEach(function (c) {
      let left = c.hours;
      while (left > 0.001) {
        const room = hpd - current.hours;
        if (room <= 0.001) { pushDay(); continue; }
        const take = Math.min(left, room);
        current.items.push({ topicId: c.topicId, name: c.name, rank: c.rank, hours: Math.round(take * 2) / 2 });
        current.hours += take;
        left -= take;
      }
    });
    pushDay();

    // Final day: sit one full paper under exam conditions.
    if (plan.length) {
      const mock = { topicId: null, name: 'Mock: solve the most recent paper end to end, closed book', rank: 0, hours: 3, isMock: true };
      const last = plan[plan.length - 1];
      if (last.hours + 3 > hpd + 0.001) {
        const d = new Date(start.getTime());
        d.setDate(d.getDate() + dayIdx);
        plan.push({ date: d, items: [mock], hours: 3 });
      } else {
        last.items.push(mock);
        last.hours = Math.round((last.hours + 3) * 2) / 2;
      }
    }

    return {
      ok: true,
      dropped: allRows.length - rows.length,
      days: plan,
      daysAvailable: days,
      hoursPerDay: hpd,
      totalHours: alloc.reduce(function (s, a) { return s + a.hours; }, 0),
      allocation: alloc.map(function (a) {
        return { topicId: a.row.topicId, name: a.row.topic.name, rank: a.row.rank, hours: a.hours, share: a.row.score / totalWeight };
      })
    };
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  const API = {
    TAXONOMY: TAXONOMY,
    TOPIC_BY_ID: TOPIC_BY_ID,
    parsePaper: parsePaper,
    detectSession: detectSession,
    detectCode: detectCode,
    tagQuestion: tagQuestion,
    tagAll: tagAll,
    findRepeats: findRepeats,
    rankTopics: rankTopics,
    buildPlan: buildPlan,
    DEFAULT_WEIGHTS: DEFAULT_WEIGHTS,
    RECENCY_DECAY: RECENCY_DECAY,
    _internals: { norm: norm, shingles: shingles, jaccard: jaccard, extractMarks: extractMarks, findQuestionMarker: findQuestionMarker, findPartMarker: findPartMarker, isNoise: isNoise, cleanText: cleanText }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  global.PaperRank = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
