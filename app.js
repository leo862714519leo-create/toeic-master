/* ==========================================================================
   TOEIC Master Pro — Core Relational Engine, Gemini AI Studio, TTS & SRS
   ========================================================================== */

(function () {
  const STORAGE_KEY = "toeic_master_pro_v2";
  const API_KEY_STORAGE = "toeic_master_gemini_key";

  // Safe HTML escaping
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  const PART_LABELS = {
    part2: "Part 2 聽力應答",
    part3: "Part 3 簡短對話",
    part5: "Part 5 單句填空",
    part6: "Part 6 段落填空",
    part7: "Part 7 閱讀測驗"
  };

  const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
  const RETIRED_MODELS = new Set([
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-3.5-flash"
  ]);

  function normalizeModelId(m) {
    const clean = String(m || "").replace(/^models\//, "").trim();
    if (!clean || RETIRED_MODELS.has(clean)) return DEFAULT_GEMINI_MODEL;
    return clean;
  }

  // Initial state loader
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const mergedSettings = Object.assign(
          { accent: "en-US", rate: 1.0, model: DEFAULT_GEMINI_MODEL },
          parsed.settings || {}
        );
        mergedSettings.model = normalizeModelId(mergedSettings.model);
        return {
          customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
          customVocab: Array.isArray(parsed.customVocab) ? parsed.customVocab : [],
          attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
          questionStats: parsed.questionStats || {},
          srsState: parsed.srsState || {},
          settings: mergedSettings
        };
      }
    } catch (e) {
      console.warn("Failed to parse saved state:", e);
    }
    return {
      customQuestions: [],
      customVocab: [],
      attempts: [],
      questionStats: {},
      srsState: {},
      settings: { accent: "en-US", rate: 1.0, model: DEFAULT_GEMINI_MODEL }
    };
  }

  const state = loadState();

  // Ephemeral UI state
  const ui = {
    currentView: "practice",
    partFilter: "all",
    conceptFilter: "all",
    currentQuestionId: null,
    sessionAnswers: {}, // { [qId]: chosenIdx } for current viewing session
    revealTranscript: {}, // { [qId]: boolean }
    aiMode: "adaptive",
    reviewSubtab: "wrong",
    vocabTheme: "all",
    vocabIndex: 0,
    vocabRevealed: false,
    isSpeaking: false,
    // Mock exam state
    mock: {
      status: "idle", // idle | running | finished
      questions: [],
      answers: {},
      currentIndex: 0,
      remainingSec: 0,
      timerId: null
    }
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Failed to save state:", e);
    }
  }

  function getApiKey() {
    return (localStorage.getItem(API_KEY_STORAGE) || "").trim();
  }

  function showToast(msg) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => el.classList.remove("show"), 3200);
  }

  // ==================== DATA ACCESSORS & RELATIONAL QUERIES ====================

  function getAllQuestions() {
    return [...window.TOEIC_DATA.questions, ...state.customQuestions];
  }

  function getQuestionById(qId) {
    return getAllQuestions().find((q) => q.id === qId) || null;
  }

  function getAllVocab() {
    const map = new Map();
    [...window.TOEIC_DATA.vocab, ...state.customVocab].forEach((v) => {
      if (v && v.word) map.set(v.word.toLowerCase(), v);
    });
    return Array.from(map.values());
  }

  function getFilteredQuestions() {
    const all = getAllQuestions();
    return all.filter((q) => {
      if (ui.partFilter === "ai") {
        if (q.source !== "ai") return false;
      } else if (ui.partFilter === "wrong") {
        const st = state.questionStats[q.id];
        if (!st || !st.needsReview) return false;
      } else if (ui.partFilter !== "all") {
        if (q.part !== ui.partFilter) return false;
      }

      if (ui.conceptFilter !== "all") {
        if (!Array.isArray(q.conceptIds) || !q.conceptIds.includes(ui.conceptFilter)) {
          return false;
        }
      }
      return true;
    });
  }

  // Compute accuracy and attempt stats per concept
  function getConceptMasteryMap() {
    const concepts = window.TOEIC_DATA.concepts;
    const result = {};
    Object.keys(concepts).forEach((cid) => {
      result[cid] = {
        concept: concepts[cid],
        totalQuestionsInBank: 0,
        attempts: 0,
        correct: 0,
        wrongQuestionIds: []
      };
    });

    const allQ = getAllQuestions();
    allQ.forEach((q) => {
      (q.conceptIds || []).forEach((cid) => {
        if (!result[cid]) return;
        result[cid].totalQuestionsInBank++;
        const st = state.questionStats[q.id];
        if (st) {
          result[cid].attempts += st.attempts || 0;
          result[cid].correct += st.correctCount || 0;
          if (st.needsReview) {
            result[cid].wrongQuestionIds.push(q.id);
          }
        }
      });
    });

    Object.values(result).forEach((item) => {
      item.accuracy = item.attempts > 0 ? Math.round((item.correct / item.attempts) * 100) : null;
    });

    return result;
  }

  // Get top weak concepts & recent wrong questions for Adaptive AI
  function getWeaknessProfile() {
    const mastery = getConceptMasteryMap();
    const wrongQuestions = getAllQuestions().filter((q) => state.questionStats[q.id]?.needsReview);

    const rankedConcepts = Object.values(mastery)
      .filter((m) => m.attempts > 0)
      .sort((a, b) => {
        if (b.wrongQuestionIds.length !== a.wrongQuestionIds.length) {
          return b.wrongQuestionIds.length - a.wrongQuestionIds.length;
        }
        return (a.accuracy ?? 100) - (b.accuracy ?? 100);
      });

    const weakVocab = getAllVocab().filter((v) => {
      const s = state.srsState[v.word.toLowerCase()];
      return s && s.level === 1; // marked "不熟"
    });

    return {
      wrongQuestions,
      weakConcepts: rankedConcepts.slice(0, 3),
      weakVocab: weakVocab.slice(0, 6)
    };
  }

  // Find related questions sharing a conceptId (sorted: wrong first -> right -> unanswered)
  function getRelatedQuestionsByConcept(conceptId, excludeQId) {
    return getAllQuestions()
      .filter((q) => q.id !== excludeQId && (q.conceptIds || []).includes(conceptId))
      .sort((a, b) => {
        const sa = state.questionStats[a.id];
        const sb = state.questionStats[b.id];
        const score = (st) => (st?.needsReview ? 0 : st?.attempts > 0 ? 1 : 2);
        return score(sa) - score(sb);
      });
  }

  // Reverse-lookup: find all questions where a vocabulary word appears!
  function getQuestionsContainingWord(word) {
    const wLower = word.toLowerCase();
    const root = wLower.length > 5 ? wLower.slice(0, -1) : wLower;
    const regex = new RegExp("\\b" + escapeRegExp(root) + "\\w*\\b", "i");

    return getAllQuestions().filter((q) => {
      if ((q.vocabRefs || []).some((r) => r.toLowerCase() === wLower)) return true;
      if (regex.test(q.stem || "")) return true;
      if (regex.test(q.passageText || "")) return true;
      if ((q.options || []).some((opt) => regex.test(opt))) return true;
      if ((q.audioScript || []).some((line) => regex.test(line.text))) return true;
      return false;
    });
  }

  // Record an answer attempt (used by both Practice & Mock Exam)
  function recordAttempt(qId, chosenIdx, mode) {
    const q = getQuestionById(qId);
    if (!q) return null;
    const isRight = chosenIdx === q.answer;

    if (!state.questionStats[qId]) {
      state.questionStats[qId] = {
        attempts: 0,
        correctCount: 0,
        wrongCount: 0,
        consecutiveRight: 0,
        lastChosen: null,
        needsReview: false,
        mastered: false
      };
    }

    const st = state.questionStats[qId];
    const wasNeedingReview = st.needsReview;

    st.attempts++;
    st.lastChosen = chosenIdx;

    let graduatedJustNow = false;
    if (isRight) {
      st.correctCount++;
      st.consecutiveRight++;
      if (st.needsReview && st.consecutiveRight >= 2) {
        st.needsReview = false;
        st.mastered = true;
        graduatedJustNow = true;
      }
    } else {
      st.wrongCount++;
      st.consecutiveRight = 0;
      st.needsReview = true;
    }

    state.attempts.unshift({
      qId,
      chosen: chosenIdx,
      correct: q.answer,
      isRight,
      timestamp: Date.now(),
      mode: mode || "practice"
    });

    // Keep history bounded to 500 entries
    if (state.attempts.length > 500) state.attempts.length = 500;

    saveState();
    updateGlobalCounters();
    return { isRight, st, wasNeedingReview, graduatedJustNow };
  }

  // ==================== HEADER & NAVIGATION UPDATES ====================

  function updateGlobalCounters() {
    const allQ = getAllQuestions();
    const totalAttempts = state.attempts.length;
    const rightAttempts = state.attempts.filter((a) => a.isRight).length;
    const acc = totalAttempts > 0 ? Math.round((rightAttempts / totalAttempts) * 100) : 0;

    const wrongCount = allQ.filter((q) => state.questionStats[q.id]?.needsReview).length;
    const allVocab = getAllVocab();

    document.getElementById("hdr-accuracy").textContent = `${acc}%`;
    document.getElementById("hdr-wrong-count").textContent = String(wrongCount);
    document.getElementById("hdr-bank-count").textContent = String(allQ.length);

    document.getElementById("nav-count-practice").textContent = String(allQ.length);
    document.getElementById("nav-count-ai").textContent = String(state.customQuestions.length);
    document.getElementById("nav-count-review").textContent = String(wrongCount);
    document.getElementById("nav-count-vocab").textContent = String(allVocab.length);

    const hasKey = Boolean(getApiKey());
    const dot = document.getElementById("hdr-api-dot");
    const lbl = document.getElementById("hdr-api-label");
    dot.classList.toggle("connected", hasKey);
    lbl.textContent = hasKey ? "AI 已連線 • 備份" : "設定 AI 金鑰 • 備份";
  }

  function populateConceptDropdowns() {
    const concepts = Object.values(window.TOEIC_DATA.concepts);
    const filterSel = document.getElementById("select-concept-filter");
    const aiSel = document.getElementById("ai-select-concept");

    const curVal = filterSel.value || "all";
    filterSel.innerHTML = `<option value="all">所有考點標籤（共 ${concepts.length} 項）</option>`;
    aiSel.innerHTML = "";

    concepts.forEach((c) => {
      const opt1 = document.createElement("option");
      opt1.value = c.id;
      opt1.textContent = `[${c.category}] ${c.title}`;
      filterSel.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = c.id;
      opt2.textContent = `[${c.category}] ${c.title}`;
      aiSel.appendChild(opt2);
    });

    filterSel.value = curVal;
  }

  function switchView(viewName) {
    stopSpeech();
    ui.currentView = viewName;
    ["practice", "ai", "review", "vocab", "mock"].forEach((v) => {
      document.getElementById(`view-${v}`).classList.toggle("active", v === viewName);
      document.getElementById(`tab-btn-${v}`).classList.toggle("active", v === viewName);
    });

    if (viewName === "practice") renderPracticeView();
    if (viewName === "ai") renderAiView();
    if (viewName === "review") renderReviewView();
    if (viewName === "vocab") renderVocabView();
    if (viewName === "mock") renderMockView();
  }

  // ==================== WEB SPEECH API (TTS LISTENING) ====================

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    ui.isSpeaking = false;
  }

  function speakTextSequence(lines) {
    stopSpeech();
    if (!("speechSynthesis" in window)) {
      showToast("目前瀏覽器不支援語音合成，已為您展開逐字稿。");
      return;
    }

    const voices = window.speechSynthesis.getVoices() || [];
    const targetLang = state.settings.accent || "en-US";
    const matchingVoices = voices.filter((v) => v.lang && v.lang.startsWith(targetLang));
    const fallbackVoices = voices.filter((v) => v.lang && v.lang.startsWith("en"));
    const pool = matchingVoices.length > 0 ? matchingVoices : fallbackVoices;

    ui.isSpeaking = true;
    let idx = 0;

    function playNext() {
      if (!ui.isSpeaking || idx >= lines.length) {
        ui.isSpeaking = false;
        const btn = document.getElementById("btn-tts-play");
        if (btn) btn.textContent = "▶ 播放聽力語音";
        return;
      }
      const line = lines[idx++];
      const utter = new SpeechSynthesisUtterance(line.text);
      utter.lang = targetLang;
      utter.rate = Number(state.settings.rate) || 1.0;

      if (pool.length > 0) {
        if (line.speaker === "Man" && pool.length > 1) {
          utter.voice = pool[1];
          utter.pitch = 0.9;
        } else {
          utter.voice = pool[0];
          utter.pitch = line.speaker === "Woman" ? 1.12 : 1.0;
        }
      }

      utter.onend = () => setTimeout(playNext, 320);
      utter.onerror = () => {
        ui.isSpeaking = false;
      };
      window.speechSynthesis.speak(utter);
    }

    const btn = document.getElementById("btn-tts-play");
    if (btn) btn.textContent = "⏹ 停止語音播放";
    playNext();
  }

  function toggleQuestionAudio(qId) {
    if (ui.isSpeaking) {
      stopSpeech();
      const btn = document.getElementById("btn-tts-play");
      if (btn) btn.textContent = "▶ 播放聽力語音";
      return;
    }
    const q = getQuestionById(qId);
    if (!q) return;
    if (Array.isArray(q.audioScript) && q.audioScript.length > 0) {
      speakTextSequence(q.audioScript);
    } else {
      speakTextSequence([{ speaker: "Narrator", text: q.stem }]);
    }
  }

  function speakSingleWord(word, example) {
    const seq = [{ speaker: "Narrator", text: word }];
    if (example) seq.push({ speaker: "Narrator", text: example });
    speakTextSequence(seq);
  }

  // ==================== VIEW 1: PRACTICE CENTER ====================

  function setPartFilter(part) {
    stopSpeech();
    ui.partFilter = part;
    document.querySelectorAll("#part-filter-pills .filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.part === part);
    });
    const list = getFilteredQuestions();
    ui.currentQuestionId = list.length > 0 ? list[0].id : null;
    renderPracticeView();
  }

  function setConceptFilter(conceptId) {
    stopSpeech();
    ui.conceptFilter = conceptId;
    const list = getFilteredQuestions();
    ui.currentQuestionId = list.length > 0 ? list[0].id : null;
    renderPracticeView();
  }

  function jumpToQuestion(qId) {
    stopSpeech();
    const q = getQuestionById(qId);
    if (!q) return;

    // Ensure filters don't hide the target question
    const visible = getFilteredQuestions().some((item) => item.id === qId);
    if (!visible) {
      ui.partFilter = "all";
      ui.conceptFilter = "all";
      document.querySelectorAll("#part-filter-pills .filter-pill").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.part === "all");
      });
      document.getElementById("select-concept-filter").value = "all";
    }

    ui.currentQuestionId = qId;
    if (ui.currentView !== "practice") {
      switchView("practice");
    } else {
      renderPracticeView();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderPracticeSidebar(filteredList) {
    // 1. Weakness radar
    const profile = getWeaknessProfile();
    const wBox = document.getElementById("sidebar-weakness-box");
    if (profile.weakConcepts.length === 0) {
      wBox.innerHTML = `<div style="font-size:0.82rem; color:var(--ink-muted); background:var(--bg-subtle); padding:10px 12px; border-radius:8px;">
        先作答幾題後，這裡會自動定位你最常出錯的文法與商務考點！
      </div>`;
    } else {
      wBox.innerHTML = profile.weakConcepts
        .slice(0, 2)
        .map((m) => {
          const badgeColor = m.wrongQuestionIds.length > 0 ? "var(--danger)" : "var(--brand-ink)";
          return `<div style="padding:9px 11px; border:1px solid var(--border-subtle); border-radius:8px; margin-bottom:7px; font-size:0.8rem;">
            <div style="font-weight:700; color:var(--ink-primary); margin-bottom:3px;">${esc(m.concept.title)}</div>
            <div style="display:flex; justify-content:space-between; color:var(--ink-muted);">
              <span>正確率 <strong style="color:${badgeColor};">${m.accuracy}%</strong></span>
              <span>待訂正 ${m.wrongQuestionIds.length} 題</span>
            </div>
          </div>`;
        })
        .join("");
    }

    // 2. Question navigator grid
    const grid = document.getElementById("question-nav-grid");
    const curIdx = filteredList.findIndex((q) => q.id === ui.currentQuestionId);
    document.getElementById("nav-grid-summary").textContent =
      filteredList.length > 0 ? `${curIdx + 1} / ${filteredList.length}` : "0 / 0";

    grid.innerHTML = filteredList
      .map((q, i) => {
        const st = state.questionStats[q.id];
        const isCur = q.id === ui.currentQuestionId;
        let bg = "var(--bg-subtle)";
        let fg = "var(--ink-secondary)";
        let border = isCur ? "2px solid var(--brand)" : "1px solid var(--border-subtle)";

        if (st?.needsReview) {
          bg = "var(--danger-soft)";
          fg = "var(--danger)";
        } else if (st?.attempts > 0) {
          bg = "var(--success-soft)";
          fg = "var(--success)";
        }

        const star = q.source === "ai" ? "★" : "";
        return `<button type="button" onclick="App.jumpToQuestion('${esc(q.id)}')"
          title="${esc(q.id)}"
          style="padding:6px 4px; border-radius:7px; border:${border}; background:${bg}; color:${fg}; font-family:var(--font-mono); font-size:0.75rem; font-weight:700; cursor:pointer;">
          ${i + 1}${star}
        </button>`;
      })
      .join("");
  }

  function renderPracticeView() {
    const list = getFilteredQuestions();
    const stage = document.getElementById("practice-stage");

    if (list.length === 0) {
      ui.currentQuestionId = null;
      renderPracticeSidebar([]);
      stage.innerHTML = `
        <div style="text-align:center; padding:42px 16px;">
          <h3 style="font-size:1.1rem; margin-bottom:8px;">目前篩選條件下沒有題目</h3>
          <p style="font-size:0.88rem; color:var(--ink-muted); margin-bottom:18px;">
            ${ui.partFilter === "wrong" ? "太棒了！你的錯題本目前是空的，沒有待攻克錯題。" : "你可以切換篩選條件，或直接請 AI 為此考點無限生成新題！"}
          </p>
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" onclick="App.setPartFilter('all'); App.setConceptFilter('all');">顯示全部題目</button>
            <button type="button" class="btn btn-primary" onclick="App.switchView('ai')">✨ 前往 AI 無限出題</button>
          </div>
        </div>`;
      return;
    }

    if (!ui.currentQuestionId || !list.some((q) => q.id === ui.currentQuestionId)) {
      ui.currentQuestionId = list[0].id;
    }

    const curIndex = list.findIndex((q) => q.id === ui.currentQuestionId);
    const q = list[curIndex];
    renderPracticeSidebar(list);

    const chosen = ui.sessionAnswers[q.id];
    const isAnswered = chosen !== undefined;
    const st = state.questionStats[q.id];
    const progressPct = Math.round(((curIndex + 1) / list.length) * 100);

    // Status tag
    let statusTagHtml = `<span class="tag" style="background:var(--bg-subtle); color:var(--ink-muted);">未作答</span>`;
    if (st?.needsReview) {
      statusTagHtml = `<span class="tag tag-status-wrong">📕 待攻克錯題 (連對 ${st.consecutiveRight}/2)</span>`;
    } else if (st?.mastered) {
      statusTagHtml = `<span class="tag tag-status-right">🏆 錯題已攻克畢業</span>`;
    } else if (st?.attempts > 0) {
      statusTagHtml = `<span class="tag tag-status-right">✓ 曾答對</span>`;
    }

    // Concept tags
    const conceptTagsHtml = (q.conceptIds || [])
      .map((cid) => {
        const c = window.TOEIC_DATA.concepts[cid];
        return c
          ? `<button type="button" class="tag tag-concept" onclick="App.setConceptFilter('${esc(cid)}')" title="點擊篩選此考點所有題目"># ${esc(c.title)}</button>`
          : "";
      })
      .join("");

    // Origin relation banner (if AI question was generated from a specific past mistake!)
    let originBannerHtml = "";
    if (q.originQuestionId) {
      const originQ = getQuestionById(q.originQuestionId);
      originBannerHtml = `
        <div class="origin-relation-banner">
          <div>
            <strong>🔗 跨題弱點追擊關聯：</strong>
            ${esc(q.aiRelationNote || `此題針對你先前在題目 ${q.originQuestionId} 遇到的考點設計延伸變體。`)}
          </div>
          ${
            originQ
              ? `<button type="button" class="btn btn-secondary btn-sm" onclick="App.jumpToQuestion('${esc(originQ.id)}')">對照原題 (${esc(originQ.id)})</button>`
              : ""
          }
        </div>`;
    }

    // Audio player for Listening parts (Part 2 / Part 3)
    const isListening = q.part === "part2" || q.part === "part3";
    const transcriptShown = Boolean(ui.revealTranscript[q.id]) || isAnswered;
    let audioBoxHtml = "";

    if (isListening) {
      audioBoxHtml = `
        <div class="audio-player-box">
          <div class="audio-controls-left">
            <button type="button" id="btn-tts-play" class="btn btn-primary btn-sm" onclick="App.toggleQuestionAudio('${esc(q.id)}')">
              ▶ 播放聽力語音
            </button>
            <select aria-label="聽力口音選擇" class="select-input" style="padding:5px 9px; font-size:0.78rem;" onchange="App.updateTtsSetting('accent', this.value)">
              <option value="en-US" ${state.settings.accent === "en-US" ? "selected" : ""}>🇺🇸 美式口音 (US)</option>
              <option value="en-GB" ${state.settings.accent === "en-GB" ? "selected" : ""}>🇬🇧 英式口音 (UK)</option>
              <option value="en-AU" ${state.settings.accent === "en-AU" ? "selected" : ""}>🇦🇺 澳式口音 (AU)</option>
            </select>
            <select aria-label="語速選擇" class="select-input" style="padding:5px 9px; font-size:0.78rem;" onchange="App.updateTtsSetting('rate', this.value)">
              <option value="0.85" ${ Number(state.settings.rate) === 0.85 ? "selected" : "" }>0.85x 慢速清晰</option>
              <option value="1" ${ Number(state.settings.rate) === 1 ? "selected" : "" }>1.0x 正式考速</option>
              <option value="1.15" ${ Number(state.settings.rate) === 1.15 ? "selected" : "" }>1.15x 高分挑戰</option>
            </select>
          </div>
          ${
            !isAnswered
              ? `<button type="button" class="btn btn-subtle btn-sm" onclick="App.toggleTranscript('${esc(q.id)}')">
                  ${transcriptShown ? "🙈 隱藏文字（盲聽訓練）" : "👁 顯示聽力原文"}
                </button>`
              : `<span style="font-size:0.78rem; color:var(--ink-muted);">作答完畢已展開完整原文</span>`
          }
        </div>`;
    }

    // Passage or Part 3 Dialogue Script
    let passageHtml = "";
    if (q.passageText) {
      passageHtml = `
        <div class="reading-passage">
          <div class="reading-passage-header">${esc(q.passageTitle || "Reading Passage")}</div>
          ${esc(q.passageText)}
        </div>`;
    } else if (q.part === "part3" && transcriptShown && Array.isArray(q.audioScript)) {
      const scriptBody = q.audioScript
        .map((line) => `[${line.speaker}]: ${line.text}`)
        .join("\n");
      passageHtml = `
        <div class="reading-passage">
          <div class="reading-passage-header">${esc(q.passageTitle || "Listening Transcript")}</div>
          ${esc(scriptBody)}
        </div>`;
    }

    // Question stem (blind in Part 2 until transcriptShown or answered)
    const hidePart2Text = q.part === "part2" && !transcriptShown;
    const stemDisplay = hidePart2Text
      ? "🎧 請點擊上方「播放聽力語音」，聽完問句與 (A)(B)(C) 三個選項後選出最合適的應答："
      : q.stem;

    // Answer choices
    const letters = ["A", "B", "C", "D"];
    const choicesHtml = q.options
      .map((optText, idx) => {
        let cls = "choice-btn";
        if (isAnswered) {
          if (idx === q.answer) cls += " is-correct";
          else if (idx === chosen && chosen !== q.answer) cls += " is-wrong";
        }
        const label = hidePart2Text ? `聽音選擇選項 (${letters[idx]})` : optText;
        return `
          <button type="button" class="${cls}" ${isAnswered ? "disabled" : ""} onclick="App.answerPracticeQuestion('${esc(q.id)}', ${idx})">
            <span class="choice-letter">${letters[idx]}</span>
            <span>${esc(label)}</span>
          </button>`;
      })
      .join("");

    // Deep explanation + cross-question relational footer
    let analysisHtml = "";
    if (isAnswered) {
      const isRight = chosen === q.answer;
      const optExpHtml = (q.optionExplanations || [])
        .map((expStr, idx) => {
          const isAns = idx === q.answer;
          return `<div class="opt-exp-item ${isAns ? "correct-opt" : ""}">
            <span class="opt-exp-key" style="color:${isAns ? "var(--success)" : "var(--ink-muted)"};">${isAns ? "✓ 正解" : "✕ 解析"}</span>
            <span>${esc(expStr)}</span>
          </div>`;
        })
        .join("");

      // Build relational cards for each concept attached to this question!
      const masteryMap = getConceptMasteryMap();
      const relationalCardsHtml = (q.conceptIds || [])
        .map((cid) => {
          const cObj = window.TOEIC_DATA.concepts[cid];
          if (!cObj) return "";
          const mInfo = masteryMap[cid];
          const relatedQs = getRelatedQuestionsByConcept(cid, q.id);

          const relatedListHtml =
            relatedQs.length === 0
              ? `<div style="font-size:0.81rem; color:var(--ink-muted);">目前題庫尚無其他同考點題目，可點右上方按鈕請 AI 立即生成同考點變體題！</div>`
              : relatedQs
                  .slice(0, 4)
                  .map((rq) => {
                    const rst = state.questionStats[rq.id];
                    let badge = `<span class="tag" style="background:var(--bg-subtle); color:var(--ink-muted);">未做</span>`;
                    if (rst?.needsReview) {
                      badge = `<span class="tag tag-status-wrong">❌ 曾答錯</span>`;
                    } else if (rst?.attempts > 0) {
                      badge = `<span class="tag tag-status-right">✓ 已答對</span>`;
                    }
                    const aiBadge = rq.source === "ai" ? `<span class="tag tag-ai">AI</span>` : "";
                    return `
                      <div class="related-q-item" onclick="App.jumpToQuestion('${esc(rq.id)}')">
                        <div style="display:flex; align-items:center; gap:7px; min-width:0;">
                          ${badge}
                          ${aiBadge}
                          <span style="font-family:var(--font-mono); font-size:0.76rem; color:var(--ink-muted); flex-shrink:0;">${esc(rq.id)}</span>
                          <span class="related-q-snippet">${esc(rq.stem)}</span>
                        </div>
                        <span style="font-size:0.78rem; color:var(--brand); font-weight:600; flex-shrink:0;">跳轉對照 →</span>
                      </div>`;
                  })
                  .join("");

          return `
            <div class="relation-network-box">
              <div class="relation-header">
                <div>
                  <span style="font-size:0.76rem; font-weight:700; color:var(--brand-ink); text-transform:uppercase;">🔗 跨題考點關聯網路</span>
                  <h4 style="font-size:0.95rem; font-weight:700; color:var(--ink-primary);">${esc(cObj.title)}</h4>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span style="font-size:0.78rem; color:var(--ink-secondary); font-weight:600;">
                    此考點掌握度：<strong>${mInfo?.accuracy !== null ? `${mInfo.accuracy}% (${mInfo.correct}/${mInfo.attempts})` : "首次作答"}</strong>
                  </span>
                  <button type="button" class="btn btn-amber btn-sm" onclick="App.chaseSpecificConcept('${esc(cid)}', '${esc(q.id)}')">
                    ✨ 針對此考點 AI 出變體題
                  </button>
                </div>
              </div>
              <div class="relation-rule"><strong>📘 核心考點規則：</strong>${esc(cObj.rule)}</div>
              <div style="font-size:0.8rem; font-weight:700; color:var(--ink-secondary); margin-bottom:7px;">
                同考點歷史／關聯題目對照（共 ${relatedQs.length} 題）：
              </div>
              <div class="related-q-list">${relatedListHtml}</div>
            </div>`;
        })
        .join("");

      // Linked vocabulary chips
      const vocabChips = (q.vocabRefs || [])
        .map((w) => {
          return `<button type="button" class="vocab-chip-btn" onclick="App.openVocabModal('${esc(w)}')">
            🗂️ <strong>${esc(w)}</strong> <span style="color:var(--ink-muted); font-size:0.74rem;">查看字義與出現題目</span>
          </button>`;
        })
        .join("");

      analysisHtml = `
        <div class="analysis-drawer">
          <div class="verdict-header">
            <div class="verdict-title ${isRight ? "pass" : "fail"}">
              ${isRight ? "✅ 答對了！觀念非常紮實" : `❌ 答錯了（正確答案為 ${letters[q.answer]}）— 已自動加入錯題本追蹤`}
            </div>
            ${
              isAnswered && st?.needsReview
                ? `<span class="tag tag-status-wrong">錯題畢業進度：需連續答對 ${st.consecutiveRight} / 2 次</span>`
                : ""
            }
          </div>

          <div class="translation-block">
            <strong>📖 題目與語境完整中譯</strong>
            ${esc(q.translation)}
          </div>

          <div class="option-breakdown">
            ${optExpHtml}
          </div>

          ${relationalCardsHtml}

          ${
            vocabChips
              ? `<div style="margin-top:10px;">
                  <div style="font-size:0.79rem; font-weight:700; color:var(--ink-secondary);">🏷️ 本題核心單字跨題反查：</div>
                  <div class="linked-vocab-strip">${vocabChips}</div>
                </div>`
              : ""
          }
        </div>`;
    }

    const prevId = list[(curIndex - 1 + list.length) % list.length].id;
    const nextId = list[(curIndex + 1) % list.length].id;

    stage.innerHTML = `
      <div class="q-meta-bar">
        <div class="tag-row">
          <span class="tag tag-part">${esc(PART_LABELS[q.part] || q.part)}</span>
          <span class="tag" style="background:var(--bg-subtle); color:var(--ink-secondary); font-family:var(--font-mono);">${esc(q.id)} • ${esc(q.level || "780")}+</span>
          ${q.source === "ai" ? `<span class="tag tag-ai">✨ AI 永久題庫</span>` : ""}
          ${statusTagHtml}
          ${conceptTagsHtml}
        </div>
        <span class="q-counter">第 ${curIndex + 1} / ${list.length} 題</span>
      </div>

      <div class="progress-track">
        <div class="progress-bar" style="width:${progressPct}%;"></div>
      </div>

      ${originBannerHtml}
      ${audioBoxHtml}
      ${passageHtml}

      <div class="question-stem">${esc(stemDisplay)}</div>

      <div class="choices-list ${q.part === "part2" || q.part === "part7" ? "single-col" : ""}">
        ${choicesHtml}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" onclick="App.jumpToQuestion('${esc(prevId)}')">← 上一題</button>
        <div style="display:flex; gap:8px;">
          ${
            isAnswered
              ? `<button type="button" class="btn btn-subtle" onclick="App.retryCurrentQuestion('${esc(q.id)}')">🔄 重新作答本題</button>`
              : ""
          }
          <button type="button" class="btn btn-primary" onclick="App.jumpToQuestion('${esc(nextId)}')">下一題 →</button>
        </div>
      </div>

      ${analysisHtml}
    `;
  }

  function answerPracticeQuestion(qId, chosenIdx) {
    if (ui.sessionAnswers[qId] !== undefined) return;
    ui.sessionAnswers[qId] = chosenIdx;
    const res = recordAttempt(qId, chosenIdx, "practice");
    if (res?.graduatedJustNow) {
      showToast("🎉 連續答對 2 次！此題已從錯題本正式攻克畢業！");
    }
    renderPracticeView();
  }

  function retryCurrentQuestion(qId) {
    delete ui.sessionAnswers[qId];
    renderPracticeView();
  }

  function toggleTranscript(qId) {
    ui.revealTranscript[qId] = !ui.revealTranscript[qId];
    renderPracticeView();
  }

  function updateTtsSetting(key, val) {
    state.settings[key] = key === "rate" ? Number(val) : val;
    saveState();
  }

  // ==================== VIEW 2: AI INFINITE RELATIONAL GENERATOR ====================

  function selectAiMode(mode) {
    ui.aiMode = mode;
    document.getElementById("ai-card-adaptive").classList.toggle("selected", mode === "adaptive");
    document.getElementById("ai-card-custom").classList.toggle("selected", mode === "custom");
    document.getElementById("ai-adaptive-context-box").style.display = mode === "adaptive" ? "block" : "none";
    document.getElementById("ai-custom-fields").style.display = mode === "custom" ? "block" : "none";
  }

  function renderAiView() {
    selectAiMode(ui.aiMode);
    const profile = getWeaknessProfile();
    const ctxBox = document.getElementById("ai-adaptive-context-box");

    const wrongSample = profile.wrongQuestions.slice(0, 3);
    const weakConceptTitles = profile.weakConcepts.map((w) => `${w.concept.title} (${w.accuracy}%)`);
    const weakWords = profile.weakVocab.map((v) => v.word);

    ctxBox.innerHTML = `
      <div style="font-size:0.84rem; font-weight:700; color:var(--brand-ink); margin-bottom:6px;">
        🧠 AI 出題前將自動載入你的歷史學習脈絡：
      </div>
      <ul style="font-size:0.82rem; color:var(--ink-secondary); padding-left:18px; display:grid; gap:4px;">
        <li><strong>待訂正歷史錯題：</strong>${
          wrongSample.length > 0
            ? wrongSample.map((q) => `${esc(q.id)} (${esc(q.stem.slice(0, 42))}...)`).join("；")
            : "目前尚無錯題（AI 將挑選高頻易錯陷阱題為你建立基準測試）"
        }</li>
        <li><strong>優先強化弱點考點：</strong>${
          weakConceptTitles.length > 0 ? esc(weakConceptTitles.join("、")) : "自動涵蓋多益核心高頻文法與商務字彙"
        }</li>
        <li><strong>優先融入待複習單字：</strong>${
          weakWords.length > 0 ? esc(weakWords.join(", ")) : "自動融入多益 780–900 核心字彙並同步擴充單字庫"
        }</li>
      </ul>`;

    // Render saved AI questions list
    const listEl = document.getElementById("ai-saved-list");
    if (state.customQuestions.length === 0) {
      listEl.innerHTML = `<div style="font-size:0.83rem; color:var(--ink-muted); padding:12px; background:var(--bg-subtle); border-radius:8px;">
        尚未生成 AI 題目。點擊左側按鈕即可生成並永久保存在此！
      </div>`;
    } else {
      listEl.innerHTML = [...state.customQuestions]
        .reverse()
        .map((q) => {
          const st = state.questionStats[q.id];
          const statusIcon = st?.needsReview ? "🟥" : st?.attempts > 0 ? "🟩" : "⬜";
          return `
            <div class="related-q-item" onclick="App.jumpToQuestion('${esc(q.id)}')">
              <div style="min-width:0; flex:1; overflow:hidden;">
                <div style="font-size:0.75rem; font-family:var(--font-mono); color:var(--ink-muted);">
                  ${statusIcon} ${esc(q.id)} • ${esc(PART_LABELS[q.part] || q.part)}
                  ${q.originQuestionId ? ` • 關聯 ${esc(q.originQuestionId)}` : ""}
                </div>
                <div class="related-q-snippet">${esc(q.stem)}</div>
              </div>
              <span style="color:var(--brand); font-size:0.78rem; font-weight:700; flex-shrink:0;">練習 →</span>
            </div>`;
        })
        .join("");
    }
  }

  // Trigger AI follow-up directly from any question's concept card or sidebar!
  function chaseSpecificConcept(conceptId, originQId) {
    switchView("ai");
    selectAiMode("custom");
    document.getElementById("ai-select-concept").value = conceptId;
    ui._pendingOriginQId = originQId || null;
    if (getApiKey()) {
      generateAiQuestions(false);
    } else {
      generateAiQuestions(true);
    }
  }

  function quickChaseWeakness() {
    switchView("ai");
    selectAiMode("adaptive");
    if (getApiKey()) {
      generateAiQuestions(false);
    } else {
      generateAiQuestions(true);
    }
  }

  async function generateAiQuestions(useOfflineDemo) {
    const statusEl = document.getElementById("ai-generation-status");
    const btnReal = document.getElementById("btn-generate-ai");
    const btnDemo = document.getElementById("btn-generate-demo");

    const targetPart = document.getElementById("ai-select-part").value;
    const targetLevel = document.getElementById("ai-select-level").value;
    const targetCount = Number(document.getElementById("ai-select-count").value) || 3;
    const customConcept = document.getElementById("ai-select-concept").value;
    const customScenario = document.getElementById("ai-input-scenario").value.trim();

    const profile = getWeaknessProfile();
    const originWrongQ =
      (ui._pendingOriginQId && getQuestionById(ui._pendingOriginQId)) ||
      profile.wrongQuestions[0] ||
      null;
    ui._pendingOriginQId = null;

    // Offline intelligent demo generator (when user wants instant experience before entering Gemini API Key)
    if (useOfflineDemo) {
      const targetCid =
        ui.aiMode === "custom"
          ? customConcept
          : originWrongQ?.conceptIds?.[0] ||
            profile.weakConcepts[0]?.concept?.id ||
            "prep-by-until";

      const templates = window.TOEIC_DATA.offlineAdaptiveTemplates;
      const tpl = templates[targetCid] || templates.default;
      const nextNum = state.customQuestions.length + 1;
      const newId = `AI-${String(nextNum).padStart(3, "0")}`;
      const conceptObj = window.TOEIC_DATA.concepts[tpl.conceptIds[0]];

      const relationNote = originWrongQ
        ? `此題根據你在 ${originWrongQ.id} 的作答紀錄生成，專門追擊「${conceptObj?.title || targetCid}」的變體考法。`
        : `此題針對「${conceptObj?.title || targetCid}」生成延伸實戰變體，並已串聯至同考點題庫。`;

      const created = {
        id: newId,
        part: tpl.part,
        level: targetLevel,
        source: "ai",
        createdAt: Date.now(),
        originQuestionId: originWrongQ ? originWrongQ.id : "Q-P5-01",
        aiRelationNote: relationNote,
        conceptIds: [...tpl.conceptIds],
        vocabRefs: [...(tpl.vocabRefs || [])],
        stem: tpl.stem,
        options: [...tpl.options],
        answer: tpl.answer,
        translation: tpl.translation,
        optionExplanations: [...tpl.optionExplanations]
      };

      state.customQuestions.push(created);
      saveState();
      updateGlobalCounters();
      renderAiView();

      statusEl.innerHTML = `<span style="color:var(--success); font-weight:700;">
        ✅ 已成功根據你的學習紀錄生成關聯追擊題 <strong>${esc(newId)}</strong> 並寫入永久題庫！
      </span>
      <button type="button" class="btn btn-primary btn-sm" style="margin-left:8px;" onclick="App.jumpToQuestion('${esc(newId)}')">立即前往作答 →</button>`;
      showToast(`已生成追擊題 ${newId} 並綁定歷史考點！`);
      return;
    }

    // Live Gemini API generation
    const apiKey = getApiKey();
    if (!apiKey) {
      openSettingsModal();
      statusEl.innerHTML = `<span style="color:var(--amber); font-weight:600;">
        💡 請先在彈出視窗貼上免費的 Gemini API Key 以啟用無限即時出題，或先點選黃色「⚡ 免金鑰體驗」按鈕測試跨題關聯流程。
      </span>`;
      return;
    }

    btnReal.disabled = true;
    btnDemo.disabled = true;
    statusEl.innerHTML = `⏳ 正在分析你的歷史錯題與考點圖譜，並由 Gemini (${esc(state.settings.model)}) 即時撰寫 ${targetCount} 道關聯題與逐項詳解...`;

    try {
      const validConceptLines = Object.values(window.TOEIC_DATA.concepts)
        .map((c) => `- "${c.id}": ${c.title}`)
        .join("\n");

      const existingStems = getAllQuestions()
        .slice(-15)
        .map((q) => q.stem)
        .join(" | ");

      let contextInstruction = "";
      if (ui.aiMode === "adaptive") {
        const missedDesc = profile.wrongQuestions
          .slice(0, 4)
          .map((q) => {
            const lastChosen = state.questionStats[q.id]?.lastChosen;
            return `Question ID "${q.id}" (concepts: ${q.conceptIds.join(",")}, stem: "${q.stem}", user wrongly picked option index ${lastChosen}, correct was ${q.answer})`;
          })
          .join("\n");

        const weakWordsStr = profile.weakVocab.map((v) => v.word).join(", ");

        contextInstruction = `
MODE: Adaptive Weakness Targeting.
User's recent missed questions:
${missedDesc || "No missed questions yet — pick high-frequency TOEIC trap concepts from the valid concept list."}
User's unfamiliar SRS vocabulary to weave in naturally if appropriate: ${weakWordsStr || "complimentary, reimburse, postpone, eligible, expedite"}.
For each generated question, if it follows up on one of the user's missed questions above, set "originQuestionId" to that exact Question ID (e.g. "${originWrongQ?.id || ""}") and write "aiRelationNote" in Traditional Chinese (繁體中文) explaining how this new question tests the same grammar/vocabulary concept from a fresh angle.`;
      } else {
        const chosenConceptObj = window.TOEIC_DATA.concepts[customConcept];
        contextInstruction = `
MODE: Custom Concept & Scenario Generation.
Target Concept ID: "${customConcept}" (${chosenConceptObj ? chosenConceptObj.title : ""}).
Business Scenario Keyword: "${customScenario || "Authentic international business communication"}".
Set "originQuestionId" to "${originWrongQ?.id || ""}" if relevant or "" otherwise, and write "aiRelationNote" in Traditional Chinese explaining what core trap this question tests.`;
      }

      const partFormatRule =
        targetPart === "part2"
          ? `Generate TOEIC Listening Part 2 Question-Response items.
- "part" MUST be "part2".
- "options" MUST have EXACTLY 3 strings (choices A, B, C; do NOT prefix with (A)/(B)/(C) inside options).
- "answer" is 0, 1, or 2.
- Include "audioScript": array of 4 objects: [{"speaker":"Q","text":"..."},{"speaker":"A","text":"(A) ..."},{"speaker":"B","text":"(B) ..."},{"speaker":"C","text":"(C) ..."}].
- "optionExplanations" MUST have 3 strings in Traditional Chinese explaining why each option (A)(B)(C) is right or wrong.`
          : targetPart === "part7"
          ? `Generate TOEIC Reading Part 7 single-passage comprehension questions sharing a realistic business email/notice/memo.
- "part" MUST be "part7".
- Include "passageTitle" and full realistic multi-paragraph "passageText" (120-180 words) on EVERY question object.
- "options" MUST have EXACTLY 4 strings (A, B, C, D without letter prefixes).
- "answer" is 0, 1, 2, or 3.
- "optionExplanations" MUST have 4 strings in Traditional Chinese explaining why each option (A)(B)(C)(D) is right or wrong.`
          : `Generate TOEIC Reading Part 5 Incomplete Sentences items.
- "part" MUST be "part5".
- "stem" contains "_______" for the blank.
- "options" MUST have EXACTLY 4 strings (A, B, C, D without letter prefixes).
- "answer" is 0, 1, 2, or 3.
- "optionExplanations" MUST have 4 strings in Traditional Chinese explaining why each option (A)(B)(C)(D) is right or wrong.`;

      const prompt = `You are an expert TOEIC 990 test writer and bilingual educator for Taiwan learners.
Generate EXACTLY ${targetCount} brand-new, authentic TOEIC questions at target score level ${targetLevel}+.
Avoid repeating these existing stems: ${existingStems}

${contextInstruction}

${partFormatRule}

VALID CONCEPT IDs (choose 1 or 2 most accurate IDs per question for "conceptIds"):
${validConceptLines}

Return ONLY a valid JSON object matching this exact structure (all explanations and translations MUST be in Traditional Chinese 繁體中文):
{
  "questions": [
    {
      "part": "${targetPart}",
      "level": "${targetLevel}",
      "originQuestionId": "string or empty",
      "aiRelationNote": "繁體中文說明此題與過去錯題或核心考點的關聯",
      "conceptIds": ["valid-concept-id"],
      "vocabRefs": ["englishWord1", "englishWord2"],
      "passageTitle": "optional string for part7",
      "passageText": "optional string for part7",
      "audioScript": [{"speaker": "Q", "text": "..."}],
      "stem": "English question stem",
      "options": ["optA", "optB", "optC", "optD"],
      "answer": 0,
      "translation": "完整繁體中文翻譯",
      "optionExplanations": ["(A) 解析...", "(B) 解析...", "(C) 解析...", "(D) 解析..."]
    }
  ],
  "newVocab": [
    {
      "word": "englishWord1",
      "phonetic": "/.../",
      "pos": "v./n./adj./adv.",
      "theme": "財務與會計 | 人事與行政 | 行銷與業務 | 差旅與飯店 | 採購與製造",
      "meaning": "繁體中文核心字義",
      "collocations": "common TOEIC collocation",
      "example": "English business example sentence.",
      "exampleZh": "繁體中文例句翻譯"
    }
  ]
}`;

      const modelName = normalizeModelId(state.settings.model);
      const { data, usedModel, switchedFrom } = await callGeminiWithFallback(apiKey, modelName, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.75,
          responseMimeType: "application/json"
        }
      });
      if (switchedFrom) {
        showToast(`已自動切換至最新可用模型：${usedModel}`);
      }
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = JSON.parse(rawText);

      if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error("AI 回傳格式不包含有效題目陣列");
      }

      const knownConcepts = window.TOEIC_DATA.concepts;
      const createdIds = [];

      parsed.questions.forEach((item) => {
        if (!item.stem || !Array.isArray(item.options) || typeof item.answer !== "number") return;
        const nextNum = state.customQuestions.length + 1;
        const newId = `AI-${String(nextNum).padStart(3, "0")}`;

        const validCids = (item.conceptIds || []).filter((cid) => Boolean(knownConcepts[cid]));
        if (validCids.length === 0) validCids.push("pos-word-family");

        const originId =
          item.originQuestionId && getQuestionById(item.originQuestionId)
            ? item.originQuestionId
            : originWrongQ
            ? originWrongQ.id
            : "";

        state.customQuestions.push({
          id: newId,
          part: item.part || targetPart,
          level: String(item.level || targetLevel),
          source: "ai",
          createdAt: Date.now(),
          originQuestionId: originId,
          aiRelationNote: item.aiRelationNote || "AI 針對指定考點生成的關聯強化題",
          conceptIds: validCids,
          vocabRefs: Array.isArray(item.vocabRefs) ? item.vocabRefs.slice(0, 4) : [],
          passageTitle: item.passageTitle || "",
          passageText: item.passageText || "",
          audioScript: Array.isArray(item.audioScript) ? item.audioScript : [],
          stem: item.stem,
          options: item.options,
          answer: Math.min(Math.max(0, item.answer), item.options.length - 1),
          translation: item.translation || "",
          optionExplanations: Array.isArray(item.optionExplanations) ? item.optionExplanations : []
        });
        createdIds.push(newId);
      });

      // Merge any new vocabulary into customVocab automatically!
      if (Array.isArray(parsed.newVocab)) {
        const existingWords = new Set(getAllVocab().map((v) => v.word.toLowerCase()));
        parsed.newVocab.forEach((v) => {
          if (v && v.word && !existingWords.has(v.word.toLowerCase()) && v.meaning) {
            state.customVocab.push({
              word: v.word.trim(),
              phonetic: v.phonetic || "",
              pos: v.pos || "n./v.",
              theme: v.theme || "AI 擴充商務字彙",
              meaning: v.meaning,
              collocations: v.collocations || "",
              example: v.example || "",
              exampleZh: v.exampleZh || ""
            });
            existingWords.add(v.word.toLowerCase());
          }
        });
      }

      saveState();
      updateGlobalCounters();
      renderAiView();

      if (createdIds.length > 0) {
        statusEl.innerHTML = `<span style="color:var(--success); font-weight:700;">
          🎉 成功生成 ${createdIds.length} 道全新關聯題（${esc(createdIds.join(", "))}），並已同步綁定考點知識圖譜與單字卡！
        </span>
        <button type="button" class="btn btn-primary btn-sm" style="margin-left:8px;" onclick="App.jumpToQuestion('${esc(createdIds[0])}')">立即作答新題 →</button>`;
        showToast(`已新增 ${createdIds.length} 道 AI 關聯題至永久題庫！`);
      }
    } catch (err) {
      statusEl.innerHTML = `<span style="color:var(--danger); font-weight:600;">
        ❌ 生成失敗：${esc(err.message)}。請檢查 API Key 是否正確，或先使用「⚡ 免金鑰體驗」按鈕。
      </span>`;
    } finally {
      btnReal.disabled = false;
      btnDemo.disabled = false;
    }
  }

  // ==================== VIEW 3: WRONG NOTEBOOK, CONCEPT GRAPH & HISTORY ====================

  function switchReviewSubtab(sub) {
    ui.reviewSubtab = sub;
    document.querySelectorAll("#review-subtabs .filter-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.sub === sub);
    });
    renderReviewView();
  }

  function startWrongOnlySession() {
    const wrongList = getAllQuestions().filter((q) => state.questionStats[q.id]?.needsReview);
    if (wrongList.length === 0) {
      showToast("目前沒有待攻克的錯題！");
      return;
    }
    wrongList.forEach((q) => delete ui.sessionAnswers[q.id]);
    ui.conceptFilter = "all";
    document.getElementById("select-concept-filter").value = "all";
    switchView("practice");
    setPartFilter("wrong");
  }

  function renderReviewView() {
    const allQ = getAllQuestions();
    const totalAttempts = state.attempts.length;
    const rightAttempts = state.attempts.filter((a) => a.isRight).length;
    const acc = totalAttempts > 0 ? Math.round((rightAttempts / totalAttempts) * 100) : 0;
    const wrongQs = allQ.filter((q) => state.questionStats[q.id]?.needsReview);
    const masteredQs = allQ.filter((q) => state.questionStats[q.id]?.mastered);

    document.getElementById("rev-stat-attempts").textContent = String(totalAttempts);
    document.getElementById("rev-stat-acc").textContent = `${acc}%`;
    document.getElementById("rev-stat-wrong").textContent = String(wrongQs.length);
    document.getElementById("rev-stat-mastered").textContent = String(masteredQs.length);

    const area = document.getElementById("review-content-area");
    const letters = ["A", "B", "C", "D"];

    if (ui.reviewSubtab === "wrong") {
      if (wrongQs.length === 0) {
        area.innerHTML = `<div style="text-align:center; padding:36px 16px; color:var(--ink-muted);">
          <h3 style="color:var(--ink-primary); margin-bottom:6px;">🎉 目前沒有待訂正的錯題！</h3>
          <p style="font-size:0.86rem;">只要在刷題或模擬考中答錯，系統就會自動把題目收錄於此，直到你連續答對 2 次才算真正攻克。</p>
        </div>`;
        return;
      }

      area.innerHTML = wrongQs
        .map((q) => {
          const st = state.questionStats[q.id];
          const cid = q.conceptIds?.[0];
          const cTitle = cid && window.TOEIC_DATA.concepts[cid]?.title;
          return `
            <div class="concept-row" style="align-items:flex-start; flex-direction:column;">
              <div style="display:flex; justify-content:space-between; width:100%; gap:10px; flex-wrap:wrap;">
                <div class="tag-row">
                  <span class="tag tag-part">${esc(PART_LABELS[q.part] || q.part)}</span>
                  <span style="font-family:var(--font-mono); font-size:0.8rem; font-weight:700;">${esc(q.id)}</span>
                  ${cTitle ? `<span class="tag tag-concept"># ${esc(cTitle)}</span>` : ""}
                  <span class="tag tag-status-wrong">累計答錯 ${st.wrongCount} 次 • 畢業進度 ${st.consecutiveRight}/2</span>
                </div>
                <div style="display:flex; gap:6px;">
                  ${
                    cid
                      ? `<button type="button" class="btn btn-amber btn-sm" onclick="App.chaseSpecificConcept('${esc(cid)}', '${esc(q.id)}')">✨ AI 出追擊題</button>`
                      : ""
                  }
                  <button type="button" class="btn btn-primary btn-sm" onclick="App.retryCurrentQuestion('${esc(q.id)}'); App.jumpToQuestion('${esc(q.id)}');">立即重測訂正 →</button>
                </div>
              </div>
              <div style="font-size:0.93rem; font-weight:600; color:var(--ink-primary); margin-top:4px;">${esc(q.stem)}</div>
              <div style="font-size:0.81rem; color:var(--ink-muted);">
                上次誤選：<strong>${st.lastChosen !== null ? `(${letters[st.lastChosen]}) ${esc(q.options[st.lastChosen] || "")}` : "—"}</strong>
              </div>
            </div>`;
        })
        .join("");
    } else if (ui.reviewSubtab === "concepts") {
      const mastery = Object.values(getConceptMasteryMap()).sort((a, b) => {
        if (a.accuracy === null && b.accuracy === null) return 0;
        if (a.accuracy === null) return 1;
        if (b.accuracy === null) return -1;
        return a.accuracy - b.accuracy;
      });

      area.innerHTML = mastery
        .map((m) => {
          const pct = m.accuracy ?? 0;
          const barColor =
            m.accuracy === null
              ? "var(--ink-faint)"
              : pct < 65
              ? "var(--danger)"
              : pct < 85
              ? "var(--amber)"
              : "var(--success)";

          return `
            <div class="concept-row">
              <div style="flex:1; min-width:240px;">
                <div style="font-size:0.75rem; color:var(--brand-ink); font-weight:700;">${esc(m.concept.category)} • 題庫共 ${m.totalQuestionsInBank} 題</div>
                <div style="font-size:0.94rem; font-weight:700; color:var(--ink-primary); margin:2px 0 4px;">${esc(m.concept.title)}</div>
                <div style="font-size:0.8rem; color:var(--ink-muted);">${esc(m.concept.rule)}</div>
              </div>
              <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
                <div style="text-align:right;">
                  <div style="font-family:var(--font-mono); font-size:0.84rem; font-weight:700;">
                    ${m.accuracy !== null ? `${m.accuracy}% (${m.correct}/${m.attempts})` : "尚未作答"}
                  </div>
                  <div class="mastery-bar-wrap" style="margin-top:4px;">
                    <div class="mastery-bar-fill" style="width:${pct}%; background:${barColor};"></div>
                  </div>
                </div>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-secondary btn-sm" onclick="App.switchView('practice'); App.setPartFilter('all'); document.getElementById('select-concept-filter').value='${esc(m.concept.id)}'; App.setConceptFilter('${esc(m.concept.id)}');">
                    篩選題目
                  </button>
                  <button type="button" class="btn btn-amber btn-sm" onclick="App.chaseSpecificConcept('${esc(m.concept.id)}', '')">
                    ✨ AI 加出
                  </button>
                </div>
              </div>
            </div>`;
        })
        .join("");
    } else {
      // Chronological attempt log
      if (state.attempts.length === 0) {
        area.innerHTML = `<div style="text-align:center; padding:32px; color:var(--ink-muted);">尚無任何作答紀錄。</div>`;
        return;
      }
      area.innerHTML = state.attempts
        .slice(0, 60)
        .map((att) => {
          const q = getQuestionById(att.qId);
          const timeStr = new Date(att.timestamp).toLocaleString("zh-TW", {
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
          });
          return `
            <div class="related-q-item" style="margin-bottom:7px;" onclick="App.jumpToQuestion('${esc(att.qId)}')">
              <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                <span class="tag ${att.isRight ? "tag-status-right" : "tag-status-wrong"}">${att.isRight ? "✓ 答對" : "✕ 答錯"}</span>
                <span style="font-family:var(--font-mono); font-size:0.76rem; color:var(--ink-muted); flex-shrink:0;">${esc(timeStr)} • ${esc(att.qId)}</span>
                <span class="related-q-snippet">${esc(q ? q.stem : att.qId)}</span>
              </div>
              <span style="font-size:0.78rem; color:var(--ink-secondary); flex-shrink:0;">
                選 (${letters[att.chosen] || "?"}) / 正解 (${letters[att.correct] || "?"}) →
              </span>
            </div>`;
        })
        .join("");
    }
  }

  // ==================== VIEW 4: SRS RELATIONAL VOCABULARY ====================

  function getFilteredVocab() {
    const all = getAllVocab();
    const now = Date.now();
    if (ui.vocabTheme === "due") {
      return all.filter((v) => {
        const s = state.srsState[v.word.toLowerCase()];
        return !s || s.level <= 1 || (s.nextDue && s.nextDue <= now);
      });
    }
    if (ui.vocabTheme === "all") return all;
    return all.filter((v) => v.theme === ui.vocabTheme);
  }

  function setVocabTheme(theme) {
    ui.vocabTheme = theme;
    ui.vocabIndex = 0;
    ui.vocabRevealed = false;
    renderVocabView();
  }

  function renderVocabView() {
    const all = getAllVocab();
    const themes = Array.from(new Set(all.map((v) => v.theme)));
    const now = Date.now();
    const dueCount = all.filter((v) => {
      const s = state.srsState[v.word.toLowerCase()];
      return !s || s.level <= 1 || (s.nextDue && s.nextDue <= now);
    }).length;

    const pillsEl = document.getElementById("vocab-theme-pills");
    pillsEl.innerHTML = [
      { key: "all", label: `全部單字 (${all.length})` },
      { key: "due", label: `🔥 今日待複習 (${dueCount})` },
      ...themes.map((t) => ({ key: t, label: t }))
    ]
      .map(
        (item) =>
          `<button type="button" class="filter-pill ${ui.vocabTheme === item.key ? "active" : ""}" onclick="App.setVocabTheme('${esc(item.key)}')">${esc(item.label)}</button>`
      )
      .join("");

    // SRS Summary sidebar
    let hard = 0,
      good = 0,
      easy = 0,
      unseen = 0;
    all.forEach((v) => {
      const lv = state.srsState[v.word.toLowerCase()]?.level || 0;
      if (lv === 0) unseen++;
      else if (lv === 1) hard++;
      else if (lv === 2) good++;
      else easy++;
    });

    document.getElementById("vocab-srs-summary").innerHTML = `
      <div style="display:flex; justify-content:space-between; padding:8px 10px; background:var(--danger-soft); border-radius:8px; color:var(--danger); font-weight:600;">
        <span>😓 不熟 / 需立即重現</span><strong>${hard} 字</strong>
      </div>
      <div style="display:flex; justify-content:space-between; padding:8px 10px; background:var(--amber-soft); border-radius:8px; color:var(--amber); font-weight:600;">
        <span>🙂 普通（3天後複習）</span><strong>${good} 字</strong>
      </div>
      <div style="display:flex; justify-content:space-between; padding:8px 10px; background:var(--success-soft); border-radius:8px; color:var(--success); font-weight:600;">
        <span>🤩 熟練（7天後複習）</span><strong>${easy} 字</strong>
      </div>
      <div style="display:flex; justify-content:space-between; padding:8px 10px; background:var(--bg-subtle); border-radius:8px; color:var(--ink-muted); font-weight:600;">
        <span>⚪ 尚未評級新字</span><strong>${unseen} 字</strong>
      </div>`;

    const list = getFilteredVocab();
    const stage = document.getElementById("vocab-card-stage");

    if (list.length === 0) {
      document.getElementById("vocab-counter-label").textContent = "0 / 0";
      stage.innerHTML = `<div style="text-align:center; padding:36px;">
        <h3>🎉 今日待複習單字已全部完成！</h3>
        <button type="button" class="btn btn-secondary" style="margin-top:12px;" onclick="App.setVocabTheme('all')">瀏覽全部單字庫</button>
      </div>`;
      return;
    }

    if (ui.vocabIndex >= list.length) ui.vocabIndex = 0;
    const item = list[ui.vocabIndex];
    document.getElementById("vocab-counter-label").textContent = `${ui.vocabIndex + 1} / ${list.length}`;

    const linkedQs = getQuestionsContainingWord(item.word);
    const srsInfo = state.srsState[item.word.toLowerCase()];
    const levelLabel =
      !srsInfo || srsInfo.level === 0
        ? "新單字"
        : srsInfo.level === 1
        ? "😓 標記不熟"
        : srsInfo.level === 2
        ? "🙂 記憶穩定"
        : "🤩 已熟練掌握";

    stage.innerHTML = `
      <div class="srs-stage">
        <div style="display:flex; justify-content:center; gap:8px; margin-bottom:10px;">
          <span class="tag tag-concept">${esc(item.theme)}</span>
          <span class="tag" style="background:var(--bg-subtle); color:var(--ink-secondary);">${esc(item.pos)}</span>
          <span class="tag" style="background:var(--bg-subtle); color:var(--ink-muted);">${esc(levelLabel)}</span>
        </div>

        <div class="srs-word">${esc(item.word)}</div>
        <div class="srs-phonetic">${esc(item.phonetic || "")}</div>

        <div style="display:flex; justify-content:center; gap:8px; margin-top:8px;">
          <button type="button" class="btn btn-subtle btn-sm" onclick="App.speakSingleWord('${esc(item.word)}', '${esc(item.example)}')">
            🔊 朗讀單字與例句
          </button>
          ${
            !ui.vocabRevealed
              ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.revealVocabCard()">👁 翻開查看字義與關聯考題</button>`
              : ""
          }
        </div>

        ${
          ui.vocabRevealed
            ? `
            <div class="srs-reveal-area">
              <div class="srs-meaning">${esc(item.meaning)}</div>
              ${
                item.collocations
                  ? `<div style="font-size:0.84rem; color:var(--brand-ink); background:var(--brand-soft); padding:8px 12px; border-radius:8px; margin-bottom:10px;">
                      <strong>📌 多益必背搭配：</strong>${esc(item.collocations)}
                    </div>`
                  : ""
              }
              <div style="font-size:0.88rem; color:var(--ink-primary); margin-bottom:4px;"><strong>例句：</strong>${esc(item.example)}</div>
              <div style="font-size:0.83rem; color:var(--ink-muted); margin-bottom:14px;">${esc(item.exampleZh || "")}</div>

              <div style="border-top:1px solid var(--border-subtle); padding-top:12px;">
                <div style="font-size:0.81rem; font-weight:700; color:var(--ink-secondary); margin-bottom:8px;">
                  🔗 跨題語境反查：此單字共出現在 ${linkedQs.length} 道題庫原題中
                </div>
                <div class="related-q-list" style="gap:6px;">
                  ${
                    linkedQs.length === 0
                      ? `<span style="font-size:0.8rem; color:var(--ink-muted);">尚無綁定題目，可在 AI 出題時自動納入此單字！</span>`
                      : linkedQs
                          .slice(0, 4)
                          .map((lq) => {
                            const lst = state.questionStats[lq.id];
                            const icon = lst?.needsReview ? "❌" : lst?.attempts > 0 ? "✅" : "⚪";
                            return `<div class="related-q-item" onclick="App.jumpToQuestion('${esc(lq.id)}')">
                              <span class="related-q-snippet">${icon} <strong>${esc(lq.id)}</strong>：${esc(lq.stem)}</span>
                              <span style="color:var(--brand); font-size:0.76rem; font-weight:700; flex-shrink:0;">前往做題 →</span>
                            </div>`;
                          })
                          .join("")
                  }
                </div>
              </div>

              <div class="srs-rating-row">
                <button type="button" class="btn btn-secondary" style="border-color:var(--danger-border); color:var(--danger);" onclick="App.rateVocab('${esc(item.word)}', 1)">
                  😓 不熟（加強複習 & 納入 AI 出題）
                </button>
                <button type="button" class="btn btn-secondary" onclick="App.rateVocab('${esc(item.word)}', 2)">
                  🙂 普通（3 天後複習）
                </button>
                <button type="button" class="btn btn-primary" onclick="App.rateVocab('${esc(item.word)}', 3)">
                  🤩 熟練（7 天後複習）
                </button>
              </div>
            </div>`
            : ""
        }
      </div>

      <div style="display:flex; justify-content:space-between;">
        <button type="button" class="btn btn-secondary" onclick="App.stepVocab(-1)">← 上一張</button>
        <button type="button" class="btn btn-secondary" onclick="App.stepVocab(1)">下一張 →</button>
      </div>
    `;
  }

  function revealVocabCard() {
    ui.vocabRevealed = true;
    renderVocabView();
  }

  function stepVocab(delta) {
    const list = getFilteredVocab();
    if (list.length === 0) return;
    ui.vocabIndex = (ui.vocabIndex + delta + list.length) % list.length;
    ui.vocabRevealed = false;
    renderVocabView();
  }

  function rateVocab(word, level) {
    const days = level === 1 ? 0 : level === 2 ? 3 : 7;
    const key = word.toLowerCase();
    const prev = state.srsState[key]?.reviews || 0;
    state.srsState[key] = {
      level,
      reviews: prev + 1,
      nextDue: Date.now() + days * 86400 * 1000
    };
    saveState();
    ui.vocabRevealed = false;
    const list = getFilteredVocab();
    if (list.length > 0) {
      ui.vocabIndex = (ui.vocabIndex + 1) % list.length;
    }
    renderVocabView();
  }

  // Quick Vocab Modal from inside Question Analysis
  function openVocabModal(word) {
    const all = getAllVocab();
    const v =
      all.find((item) => item.word.toLowerCase() === word.toLowerCase()) || {
        word,
        phonetic: "",
        pos: "多益核心字彙",
        theme: "商務情境",
        meaning: "點擊下方朗讀聽取發音，並檢視所有出現過此單字的關聯考題",
        collocations: "",
        example: "",
        exampleZh: ""
      };

    const linkedQs = getQuestionsContainingWord(v.word);
    const body = document.getElementById("vocab-modal-body");
    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
        <div>
          <span class="tag tag-concept">${esc(v.theme)}</span>
          <h3 id="modal-vocab-word" style="font-size:1.5rem; font-weight:800; margin-top:6px;">
            ${esc(v.word)} <span style="font-size:0.9rem; font-weight:500; color:var(--ink-muted); font-family:var(--font-mono);">${esc(v.phonetic)} ${esc(v.pos)}</span>
          </h3>
        </div>
        <button type="button" class="btn btn-subtle btn-sm" onclick="App.closeVocabModal()">✕</button>
      </div>
      <div style="font-size:1.08rem; font-weight:700; color:var(--brand-ink); margin-bottom:10px;">${esc(v.meaning)}</div>
      ${
        v.collocations
          ? `<div style="font-size:0.84rem; background:var(--bg-subtle); padding:8px 11px; border-radius:8px; margin-bottom:10px;"><strong>常見搭配：</strong>${esc(v.collocations)}</div>`
          : ""
      }
      ${
        v.example
          ? `<div style="font-size:0.86rem; margin-bottom:4px;">${esc(v.example)}</div>
             <div style="font-size:0.81rem; color:var(--ink-muted); margin-bottom:14px;">${esc(v.exampleZh)}</div>`
          : ""
      }
      <div style="display:flex; gap:8px; margin-bottom:16px;">
        <button type="button" class="btn btn-secondary btn-sm" onclick="App.speakSingleWord('${esc(v.word)}', '${esc(v.example)}')">🔊 發音朗讀</button>
        <button type="button" class="btn btn-amber btn-sm" onclick="App.markWordHardFromModal('${esc(v.word)}')">😓 標記不熟（納入 SRS 與 AI 出題）</button>
      </div>
      <div style="border-top:1px solid var(--border-subtle); padding-top:12px;">
        <div style="font-size:0.8rem; font-weight:700; color:var(--ink-secondary); margin-bottom:8px;">
          🔗 出現過「${esc(v.word)}」的所有關聯題目（共 ${linkedQs.length} 題）：
        </div>
        <div class="related-q-list" style="gap:6px; max-height:180px; overflow-y:auto;">
          ${linkedQs
            .map(
              (lq) => `<div class="related-q-item" onclick="App.closeVocabModal(); App.jumpToQuestion('${esc(lq.id)}');">
                <span class="related-q-snippet"><strong>${esc(lq.id)}</strong>：${esc(lq.stem)}</span>
                <span style="color:var(--brand); font-size:0.76rem; font-weight:700;">跳轉 →</span>
              </div>`
            )
            .join("")}
        </div>
      </div>
    `;
    document.getElementById("vocab-modal").classList.add("open");
  }

  function markWordHardFromModal(word) {
    state.srsState[word.toLowerCase()] = {
      level: 1,
      reviews: (state.srsState[word.toLowerCase()]?.reviews || 0) + 1,
      nextDue: Date.now()
    };
    saveState();
    showToast(`已將 ${word} 標記為重點複習單字！`);
  }

  function closeVocabModal() {
    document.getElementById("vocab-modal").classList.remove("open");
  }

  // ==================== VIEW 5: TIMED MOCK EXAM & 10-990 SCORE ESTIMATOR ====================

  function startMockExam(count) {
    stopSpeech();
    clearInterval(ui.mock.timerId);
    const all = getAllQuestions();
    // Prioritize wrong -> unanswered -> others
    const prioritized = [...all].sort((a, b) => {
      const sa = state.questionStats[a.id];
      const sb = state.questionStats[b.id];
      const rank = (s) => (s?.needsReview ? 0 : !s || s.attempts === 0 ? 1 : 2);
      return rank(sa) - rank(sb) || Math.random() - 0.5;
    });

    const picked = prioritized.slice(0, Math.min(count, prioritized.length));
    ui.mock = {
      status: "running",
      questions: picked,
      answers: {},
      currentIndex: 0,
      remainingSec: picked.length * 45, // 45s per question realistic pacing
      timerId: null
    };

    ui.mock.timerId = setInterval(() => {
      ui.mock.remainingSec--;
      const timerEl = document.getElementById("mock-timer-readout");
      if (timerEl) {
        const m = String(Math.floor(Math.max(0, ui.mock.remainingSec) / 60)).padStart(2, "0");
        const s = String(Math.max(0, ui.mock.remainingSec) % 60).padStart(2, "0");
        timerEl.textContent = `${m}:${s}`;
      }
      if (ui.mock.remainingSec <= 0) {
        submitMockExam();
      }
    }, 1000);

    renderMockView();
  }

  function selectMockChoice(idx) {
    const q = ui.mock.questions[ui.mock.currentIndex];
    if (!q) return;
    ui.mock.answers[q.id] = idx;
    renderMockView();
  }

  function stepMock(newIdx) {
    stopSpeech();
    if (newIdx >= 0 && newIdx < ui.mock.questions.length) {
      ui.mock.currentIndex = newIdx;
      renderMockView();
    }
  }

  function submitMockExam() {
    stopSpeech();
    clearInterval(ui.mock.timerId);
    ui.mock.status = "finished";

    // Record every answered/unanswered item into permanent learning stats!
    ui.mock.results = ui.mock.questions.map((q) => {
      const chosen = ui.mock.answers[q.id] !== undefined ? ui.mock.answers[q.id] : -1;
      const res = recordAttempt(q.id, chosen, "mock");
      // Also populate practice session answer so clicking to review shows full explanation immediately!
      if (chosen >= 0) ui.sessionAnswers[q.id] = chosen;
      return { q, chosen, isRight: res?.isRight || false };
    });

    renderMockView();
  }

  function renderMockView() {
    const box = document.getElementById("mock-container");
    const letters = ["A", "B", "C", "D"];

    if (ui.mock.status === "idle") {
      const totalAvailable = getAllQuestions().length;
      box.innerHTML = `
        <div style="max-width:640px; margin:0 auto; text-align:center; padding:20px 8px;">
          <h2 class="section-heading" style="font-size:1.35rem;">⏱️ 多益限時綜合模擬考 & 分數預估</h2>
          <p class="section-desc" style="font-size:0.92rem;">
            系統會從總題庫（目前共 ${totalAvailable} 題，含你用 AI 生成的擴充題）中優先抽取<strong>待攻克錯題與未作答題目</strong>混合聽力與閱讀。考試途中不公佈答案，交卷後立即換算 <strong>10–990 預估多益分數</strong>，且錯題會自動寫入錯題本！
          </p>
          <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap; margin-top:20px;">
            <button type="button" id="btn-start-mock-10" class="btn btn-primary" onclick="App.startMockExam(10)">
              🚀 開始 10 題快速模考（7 分 30 秒）
            </button>
            <button type="button" id="btn-start-mock-20" class="btn btn-secondary" onclick="App.startMockExam(20)">
              🏆 開始 20 題完整模考（15 分鐘）
            </button>
          </div>
        </div>`;
      return;
    }

    if (ui.mock.status === "running") {
      const q = ui.mock.questions[ui.mock.currentIndex];
      const chosen = ui.mock.answers[q.id];
      const answeredCount = Object.keys(ui.mock.answers).length;
      const m = String(Math.floor(Math.max(0, ui.mock.remainingSec) / 60)).padStart(2, "0");
      const s = String(Math.max(0, ui.mock.remainingSec) % 60).padStart(2, "0");

      const isListening = q.part === "part2" || q.part === "part3";
      const hidePart2 = q.part === "part2";

      box.innerHTML = `
        <div class="toolbar-row">
          <div class="tag-row">
            <span class="tag tag-part">${esc(PART_LABELS[q.part] || q.part)}</span>
            <span class="q-counter">模擬考第 ${ui.mock.currentIndex + 1} / ${ui.mock.questions.length} 題（已作答 ${answeredCount} 題）</span>
          </div>
          <div style="display:flex; align-items:center; gap:12px;">
            <span style="font-family:var(--font-mono); font-weight:700; font-size:1rem; color:var(--danger);">
              ⏱️ <span id="mock-timer-readout">${m}:${s}</span>
            </span>
            <button type="button" class="btn btn-primary btn-sm" onclick="App.submitMockExam()">提前交卷計分</button>
          </div>
        </div>

        ${
          isListening
            ? `<div class="audio-player-box">
                <button type="button" id="btn-tts-play" class="btn btn-primary btn-sm" onclick="App.toggleQuestionAudio('${esc(q.id)}')">▶ 播放考題語音</button>
                <span style="font-size:0.8rem; color:var(--ink-muted);">正式模擬考模式中隱藏聽力逐字稿</span>
              </div>`
            : ""
        }

        ${
          q.passageText
            ? `<div class="reading-passage"><div class="reading-passage-header">${esc(q.passageTitle)}</div>${esc(q.passageText)}</div>`
            : ""
        }

        <div class="question-stem">
          ${hidePart2 ? "🎧 請播放上方語音後選出最佳應答 (A)(B)(C)：" : esc(q.stem)}
        </div>

        <div class="choices-list ${hidePart2 || q.part === "part7" ? "single-col" : ""}">
          ${q.options
            .map(
              (opt, idx) => `
              <button type="button" class="choice-btn ${chosen === idx ? "selected-mock" : ""}" onclick="App.selectMockChoice(${idx})">
                <span class="choice-letter">${letters[idx]}</span>
                <span>${hidePart2 ? `選項 (${letters[idx]})` : esc(opt)}</span>
              </button>`
            )
            .join("")}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <button type="button" class="btn btn-secondary" ${ui.mock.currentIndex === 0 ? "disabled" : ""} onclick="App.stepMock(${ui.mock.currentIndex - 1})">← 上一題</button>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            ${ui.mock.questions
              .map(
                (mq, i) => `<button type="button" onclick="App.stepMock(${i})" style="width:30px; height:30px; border-radius:6px; border:${
                  i === ui.mock.currentIndex ? "2px solid var(--brand)" : "1px solid var(--border-strong)"
                }; background:${ui.mock.answers[mq.id] !== undefined ? "var(--brand-soft)" : "var(--surface)"}; font-size:0.75rem; font-weight:700; cursor:pointer;">${i + 1}</button>`
              )
              .join("")}
          </div>
          ${
            ui.mock.currentIndex < ui.mock.questions.length - 1
              ? `<button type="button" class="btn btn-primary" onclick="App.stepMock(${ui.mock.currentIndex + 1})">下一題 →</button>`
              : `<button type="button" class="btn btn-primary" onclick="App.submitMockExam()">✅ 完成並交卷看成績</button>`
          }
        </div>
      `;
      return;
    }

    // Finished state: calculate 10-990 TOEIC score estimate & diagnostic report
    const results = ui.mock.results || [];
    const rightCount = results.filter((r) => r.isRight).length;
    const ratio = results.length > 0 ? rightCount / results.length : 0;
    // Realistic nonlinear scaled score 10-990 (rounded to nearest 5)
    const rawEst = Math.round((180 + Math.pow(ratio, 0.88) * 810) / 5) * 5;
    const estScore = results.length === 0 ? 0 : Math.min(990, Math.max(10, rawEst));
    const certColor =
      estScore >= 860 ? "金色證書區間 (860–990)" : estScore >= 730 ? "藍色證書區間 (730–855)" : estScore >= 470 ? "綠色證書區間 (470–725)" : "基礎累積區間";

    const missedItems = results.filter((r) => !r.isRight);

    box.innerHTML = `
      <div style="text-align:center; padding-bottom:20px; border-bottom:1px solid var(--border-subtle); margin-bottom:20px;">
        <div style="font-size:0.82rem; font-weight:700; color:var(--brand-ink); text-transform:uppercase;">模擬測驗成績診斷報告</div>
        <div style="font-family:var(--font-mono); font-size:3rem; font-weight:800; color:var(--ink-primary); line-height:1.15; margin:6px 0;">
          ${estScore} <span style="font-size:1.1rem; color:var(--ink-muted);">/ 990 分</span>
        </div>
        <div style="font-size:0.92rem; font-weight:700; color:var(--brand); margin-bottom:6px;">${esc(certColor)}</div>
        <div style="font-size:0.86rem; color:var(--ink-muted);">
          答對 ${rightCount} / ${results.length} 題（正確率 ${Math.round(ratio * 100)}%）• 本次答錯的 ${missedItems.length} 題已自動同步至錯題本
        </div>
        <div style="display:flex; justify-content:center; gap:10px; margin-top:16px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" onclick="App.quickChaseWeakness()">✨ 針對本次模考錯題 AI 追擊出題</button>
          <button type="button" class="btn btn-secondary" onclick="App.resetMockIdle()">再測一次模擬考</button>
        </div>
      </div>

      <h3 class="section-heading">逐題檢討（點擊任一題可直接查看完整四選項詳解與跨題關聯）</h3>
      <div class="related-q-list" style="margin-top:12px;">
        ${results
          .map(
            (r, idx) => `
            <div class="related-q-item" onclick="App.jumpToQuestion('${esc(r.q.id)}')">
              <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                <span class="tag ${r.isRight ? "tag-status-right" : "tag-status-wrong"}">#${idx + 1} ${r.isRight ? "✓ 正確" : "✕ 錯誤"}</span>
                <span class="related-q-snippet">${esc(r.q.stem)}</span>
              </div>
              <span style="font-size:0.8rem; color:var(--brand); font-weight:600; flex-shrink:0;">
                你的答案 (${r.chosen >= 0 ? letters[r.chosen] : "未答"}) / 正解 (${letters[r.q.answer]}) • 看詳解 →
              </span>
            </div>`
          )
          .join("")}
      </div>
    `;
  }

  function resetMockIdle() {
    ui.mock.status = "idle";
    renderMockView();
  }

  // ==================== SETTINGS MODAL & JSON BACKUP EXPORT / IMPORT ====================

  function ensureModelOption(modelId, labelText) {
    const sel = document.getElementById("select-gemini-model");
    if (!sel || !modelId) return;
    const exists = Array.from(sel.options).some((opt) => opt.value === modelId);
    if (!exists) {
      const opt = document.createElement("option");
      opt.value = modelId;
      opt.textContent = labelText || modelId;
      sel.insertBefore(opt, sel.firstChild);
    }
  }

  async function callGeminiWithFallback(apiKey, requestedModel, bodyObj) {
    const primary = normalizeModelId(requestedModel);
    const sendReq = async (m) => {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyObj)
        }
      );
      const payload = await resp.json().catch(() => ({}));
      return { ok: resp.ok, status: resp.status, payload };
    };

    const first = await sendReq(primary);
    if (first.ok) {
      return { data: first.payload, usedModel: primary, switchedFrom: null };
    }

    const errMsg = first.payload?.error?.message || `HTTP ${first.status}`;
    // Detect if Google explicitly suggests a replacement model (e.g., "use models/gemini-3.5-flash-lite")
    const suggestedMatch = errMsg.match(/use\s+models\/([a-zA-Z0-9._-]+)/i);
    let fallback = suggestedMatch ? suggestedMatch[1] : null;
    if (!fallback && /no longer available|not found|deprecated|not supported/i.test(errMsg)) {
      if (primary !== DEFAULT_GEMINI_MODEL) fallback = DEFAULT_GEMINI_MODEL;
    }

    if (fallback && fallback !== primary) {
      const second = await sendReq(fallback);
      if (second.ok) {
        state.settings.model = fallback;
        saveState();
        ensureModelOption(fallback, `${fallback}（官方自動切換推薦模型）`);
        const sel = document.getElementById("select-gemini-model");
        if (sel) sel.value = fallback;
        return { data: second.payload, usedModel: fallback, switchedFrom: primary };
      }
    }

    throw new Error(errMsg);
  }

  async function fetchAvailableModels() {
    const key = (document.getElementById("input-gemini-key").value || getApiKey()).trim();
    const fb = document.getElementById("api-test-feedback");
    if (!key) {
      fb.innerHTML = `<span style="color:var(--danger);">請先在上方貼上 Gemini API Key 再載入可用模型清單。</span>`;
      return;
    }
    fb.innerHTML = `⏳ 正在向 Google 伺服器查詢此帳號支援的最新模型清單...`;
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
      );
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data?.error?.message || `HTTP ${resp.status}`);
      }
      const excludePattern = /(-tts|-image|-live|-transcribe|embedding|aqa|imagen|veo|banana|genie|robotics|audio)/i;
      const models = (data.models || [])
        .filter((m) => {
          const name = String(m.name || "");
          const methods = m.supportedGenerationMethods || [];
          const shortId = name.replace(/^models\//, "");
          return (
            name.startsWith("models/gemini-") &&
            methods.includes("generateContent") &&
            !RETIRED_MODELS.has(shortId) &&
            !excludePattern.test(shortId)
          );
        })
        .map((m) => ({
          id: m.name.replace(/^models\//, ""),
          displayName: m.displayName || m.name.replace(/^models\//, "")
        }));

      if (models.length === 0) {
        throw new Error("未查找到支援文字生成的模型");
      }

      // Sort so gemini-3.5-flash-lite appears first for free tier reliability
      models.sort((a, b) => {
        if (a.id === DEFAULT_GEMINI_MODEL) return -1;
        if (b.id === DEFAULT_GEMINI_MODEL) return 1;
        return b.id.localeCompare(a.id);
      });

      const sel = document.getElementById("select-gemini-model");
      const current = normalizeModelId(sel.value || state.settings.model);
      sel.innerHTML = "";
      models.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent =
          m.id === DEFAULT_GEMINI_MODEL
            ? `${m.id}（${m.displayName} • 免費版首選推薦）`
            : `${m.id}（${m.displayName}）`;
        sel.appendChild(opt);
      });

      const pick = models.some((m) => m.id === current) ? current : models[0].id;
      sel.value = pick;
      state.settings.model = pick;
      saveState();

      fb.innerHTML = `<span style="color:var(--success); font-weight:700;">✅ 已載入 ${models.length} 個可用模型，並選取 ${esc(pick)}！現在可點「🔌 測試連線」。</span>`;
    } catch (e) {
      fb.innerHTML = `<span style="color:var(--danger);">❌ 載入模型失敗：${esc(e.message)}</span>`;
    }
  }

  function openSettingsModal() {
    document.getElementById("input-gemini-key").value = getApiKey();
    const activeModel = normalizeModelId(state.settings.model);
    state.settings.model = activeModel;
    ensureModelOption(activeModel);
    document.getElementById("select-gemini-model").value = activeModel;
    document.getElementById("api-test-feedback").textContent = "";
    document.getElementById("settings-modal").classList.add("open");
  }

  function closeSettingsModal() {
    document.getElementById("settings-modal").classList.remove("open");
  }

  function saveApiSettings() {
    const key = document.getElementById("input-gemini-key").value.trim();
    const model = normalizeModelId(document.getElementById("select-gemini-model").value);
    if (key) {
      localStorage.setItem(API_KEY_STORAGE, key);
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
    state.settings.model = model;
    saveState();
    updateGlobalCounters();
    showToast(key ? "✅ Gemini API Key 與模型設定已儲存於本機！" : "已更新設定");
    closeSettingsModal();
  }

  function clearApiKey() {
    localStorage.removeItem(API_KEY_STORAGE);
    document.getElementById("input-gemini-key").value = "";
    updateGlobalCounters();
    showToast("已清除本機儲存的 API Key");
  }

  async function testApiConnection() {
    const key = document.getElementById("input-gemini-key").value.trim();
    const model = normalizeModelId(document.getElementById("select-gemini-model").value);
    const fb = document.getElementById("api-test-feedback");
    if (!key) {
      fb.innerHTML = `<span style="color:var(--danger);">請先輸入 Gemini API Key 再測試連線。</span>`;
      return;
    }
    fb.innerHTML = `⏳ 正在測試連線至 ${esc(model)}...`;
    try {
      const { usedModel, switchedFrom } = await callGeminiWithFallback(key, model, {
        contents: [{ parts: [{ text: "Reply OK" }] }]
      });
      localStorage.setItem(API_KEY_STORAGE, key);
      state.settings.model = usedModel;
      saveState();
      updateGlobalCounters();
      const switchNote = switchedFrom ? `（已自動升級為最新可用模型 ${esc(usedModel)}）` : `（模型：${esc(usedModel)}）`;
      fb.innerHTML = `<span style="color:var(--success); font-weight:700;">✅ 連線成功！${switchNote} 金鑰已自動儲存，現在可以無限生成關聯題庫了！</span>`;
    } catch (e) {
      fb.innerHTML = `<span style="color:var(--danger);">❌ 連線失敗：${esc(e.message)}</span>`;
    }
  }

  function exportBackupJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "TOEIC Master Pro",
      version: 2,
      data: state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `toeic-master-backup-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("⬇️ 已匯出完整學習紀錄與 AI 題庫（不含私密金鑰，安全無虞）！");
  }

  function importBackupJson(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed.data || parsed;
        if (!incoming || typeof incoming !== "object") throw new Error("格式不正確");

        if (Array.isArray(incoming.customQuestions)) state.customQuestions = incoming.customQuestions;
        if (Array.isArray(incoming.customVocab)) state.customVocab = incoming.customVocab;
        if (Array.isArray(incoming.attempts)) state.attempts = incoming.attempts;
        if (incoming.questionStats) state.questionStats = incoming.questionStats;
        if (incoming.srsState) state.srsState = incoming.srsState;
        if (incoming.settings) {
          Object.assign(state.settings, incoming.settings);
          state.settings.model = normalizeModelId(state.settings.model);
        }

        saveState();
        updateGlobalCounters();
        renderPracticeView();
        closeSettingsModal();
        showToast("✅ 成功匯入學習備份與 AI 擴充題庫！");
      } catch (err) {
        showToast(`❌ 匯入失敗：${err.message}`);
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  }

  // Keyboard shortcuts for smooth desktop study (1-4 to pick A-D, ArrowRight for next)
  document.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (ui.currentView !== "practice" || !ui.currentQuestionId) return;
    const q = getQuestionById(ui.currentQuestionId);
    if (!q) return;

    const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    const lower = e.key.toLowerCase();
    if (keyMap[lower] !== undefined && keyMap[lower] < q.options.length) {
      if (ui.sessionAnswers[q.id] === undefined) {
        answerPracticeQuestion(q.id, keyMap[lower]);
      }
    }
  });

  // ==================== PWA INSTALLABILITY & SERVICE WORKER ====================

  let deferredInstallPrompt = null;

  function isStandaloneApp() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  function syncInstallButtonVisibility() {
    const btn = document.getElementById("btn-install-pwa");
    if (!btn) return;
    btn.style.display = isStandaloneApp() ? "none" : "inline-flex";
  }

  function initPwaSupport() {
    syncInstallButtonVisibility();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("Service worker registration skipped:", err);
      });
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      syncInstallButtonVisibility();
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      syncInstallButtonVisibility();
      closeInstallModal();
      showToast("🎉 已成功將「多益 990」安裝為獨立應用程式！");
    });
  }

  async function triggerPwaInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice.catch(() => null);
      if (choice && choice.outcome === "accepted") {
        deferredInstallPrompt = null;
      }
      return;
    }

    // Device-aware step-by-step guide (for iOS Safari, LINE/FB WebView, or browsers after prompt dismissal)
    const ua = navigator.userAgent || "";
    const isLineOrInApp = /Line\/|FBAN|FBAV|Instagram/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);

    let guideHtml = "";
    if (isLineOrInApp) {
      guideHtml = `
        <div style="background:var(--amber-soft); border:1px solid var(--amber-border); padding:12px 14px; border-radius:10px; margin-bottom:14px; font-size:0.86rem; color:hsl(30, 80%, 24%);">
          <strong>⚠️ 你目前在 LINE／社群軟體的內建視窗中</strong>，內建視窗會封鎖手機安裝 App 的功能！
        </div>
        <ol style="padding-left:20px; font-size:0.9rem; display:grid; gap:10px; color:var(--ink-primary);">
          <li>請先點擊畫面右下角（或右上角）的選單圖示，選擇 <strong>「以預設瀏覽器開啟」</strong>（iPhone 會打開 Safari、Android 會打開 Chrome）。</li>
          <li>切換到外部瀏覽器後，再點一次右上角的 <strong>「📲 安裝 App」</strong>（iPhone 請點下方「分享 ⍐ → 加入主畫面」），就能安裝成全螢幕獨立 App 了！</li>
        </ol>`;
    } else if (isIOS) {
      guideHtml = `
        <p style="font-size:0.88rem; color:var(--ink-secondary); margin-bottom:12px;">
          Apple 規定 iPhone / iPad 需透過 Safari 的選單安裝 Web App（安裝後打開就是<strong>全螢幕獨立 App，沒有網址列，且支援離線刷題</strong>）：
        </p>
        <ol style="padding-left:20px; font-size:0.9rem; display:grid; gap:10px; color:var(--ink-primary);">
          <li>點擊 Safari 底部（或頂部）工具列的 <strong>「分享」圖示（方框向上箭頭 ⍐）</strong>。</li>
          <li>在選單往下滑，點選 <strong>「加入主畫面（Add to Home Screen）」</strong>，再點右上角「新增」即完成安裝！</li>
        </ol>`;
    } else if (isAndroid) {
      guideHtml = `
        <p style="font-size:0.88rem; color:var(--ink-secondary); margin-bottom:12px;">
          本網站已支援 Android 原生 <strong>PWA 獨立應用程式安裝</strong>（非一般書籤捷徑）：
        </p>
        <ol style="padding-left:20px; font-size:0.9rem; display:grid; gap:10px; color:var(--ink-primary);">
          <li>請點擊 Chrome / Edge 瀏覽器右上角的 <strong>「⋮」選單</strong>。</li>
          <li>點選 <strong>「安裝應用程式（Install app）」</strong>（或「加到主畫面 → 安裝」），系統就會把 <strong>多益 990</strong> 正式安裝進你的手機應用程式清單中！</li>
        </ol>`;
    } else {
      guideHtml = `
        <p style="font-size:0.88rem; color:var(--ink-secondary); margin-bottom:12px;">
          本網站已支援 <strong>PWA 獨立桌面應用程式安裝</strong>：
        </p>
        <ol style="padding-left:20px; font-size:0.9rem; display:grid; gap:10px; color:var(--ink-primary);">
          <li>請看 Chrome / Edge <strong>網址列最右邊</strong>，點擊 <strong>「安裝（螢幕帶下載箭頭）」圖示</strong>；或點右上角「⋮」選單 →「儲存並分享 / 應用程式」→ <strong>「安裝 TOEIC Master Pro」</strong>。</li>
          <li>手機若要安裝：Android 用 Chrome 打開點右上角「📲 安裝 App」即可一鍵安裝；iPhone 用 Safari 打開點「分享 → 加入主畫面」即為全螢幕獨立 App！</li>
        </ol>`;
    }

    const body = document.getElementById("install-modal-body");
    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="./icons/icon-192.png" alt="多益 990 App 圖示" style="width:42px; height:42px; border-radius:10px;" />
          <div>
            <h2 id="modal-install-title" class="section-heading" style="margin-bottom:0;">📲 安裝「多益 990」獨立 App</h2>
            <span style="font-size:0.77rem; color:var(--ink-muted);">全螢幕無網址列 • 自動存檔 • 支援離線刷題</span>
          </div>
        </div>
        <button type="button" class="btn btn-subtle btn-sm" onclick="App.closeInstallModal()">✕ 關閉</button>
      </div>
      ${guideHtml}
    `;
    document.getElementById("install-modal").classList.add("open");
  }

  function closeInstallModal() {
    const el = document.getElementById("install-modal");
    if (el) el.classList.remove("open");
  }

  // Expose public controller methods
  window.App = {
    switchView,
    setPartFilter,
    setConceptFilter,
    jumpToQuestion,
    answerPracticeQuestion,
    retryCurrentQuestion,
    toggleTranscript,
    toggleQuestionAudio,
    speakSingleWord,
    updateTtsSetting,
    selectAiMode,
    generateAiQuestions,
    chaseSpecificConcept,
    quickChaseWeakness,
    switchReviewSubtab,
    startWrongOnlySession,
    setVocabTheme,
    revealVocabCard,
    stepVocab,
    rateVocab,
    openVocabModal,
    markWordHardFromModal,
    closeVocabModal,
    startMockExam,
    selectMockChoice,
    stepMock,
    submitMockExam,
    resetMockIdle,
    openSettingsModal,
    closeSettingsModal,
    saveApiSettings,
    clearApiKey,
    testApiConnection,
    fetchAvailableModels,
    exportBackupJson,
    importBackupJson,
    triggerPwaInstall,
    closeInstallModal
  };

  // Boot application
  document.addEventListener("DOMContentLoaded", () => {
    populateConceptDropdowns();
    updateGlobalCounters();
    renderPracticeView();
    initPwaSupport();
  });
})();
