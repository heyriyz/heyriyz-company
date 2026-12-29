window.HeyriyzAI = (function () {
  const SETTINGS_KEY = "heyriyz_ai_settings_v1";
  const HISTORY_KEY = "heyriyz_ai_history_v1";
  const RETRYABLE_STATUSES = [429, 502, 503, 504];

  const PROVIDERS = {
    mock: {
      label: "Simulasi",
      fullLabel: "Mode Simulasi (Tanpa API Key)",
      needsKey: false,
      needsEndpoint: false,
      defaultEndpoint: "",
      defaultModel: "simulasi-lokal",
      models: [],
      note: "Berjalan offline di browser tanpa kuota. Cocok untuk menguji alur rapat, jalan karakter, dan balon dialog sebelum memasang API key."
    },
    gemini: {
      label: "Gemini",
      fullLabel: "Google Gemini API (Free Tier)",
      needsKey: true,
      needsEndpoint: false,
      defaultEndpoint: "https://generativelanguage.googleapis.com/v1beta/models",
      defaultModel: "gemini-3.5-flash-lite",
      models: ["gemini-3.5-flash-lite"],
      note: "Buat API key gratis di Google AI Studio (aistudio.google.com). Paling mudah untuk GitHub Pages karena langsung berjalan dari browser. Nama model bisa diganti manual jika ada pembaruan."
    },
    github: {
      label: "GitHub AI",
      fullLabel: "GitHub Models",
      needsKey: true,
      needsEndpoint: true,
      defaultEndpoint: "https://models.github.ai/inference/chat/completions",
      defaultModel: "openai/gpt-4.1-mini",
      models: ["openai/gpt-4.1-mini", "openai/gpt-4o-mini", "meta/llama-3.3-70b-instruct"],
      note: "Pakai GitHub Fine-grained Token dengan izin models:read. Jika browser memblokir karena CORS, ganti ke Gemini/Groq atau arahkan Endpoint ke proxy lokal."
    },
    groq: {
      label: "Groq",
      fullLabel: "Groq API (Free Tier)",
      needsKey: true,
      needsEndpoint: false,
      defaultEndpoint: "https://api.groq.com/openai/v1/chat/completions",
      defaultModel: "llama-3.3-70b-versatile",
      models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "gemma2-9b-it"],
      note: "Alternatif API gratis yang cepat dan umumnya ramah browser. Nama model dapat diedit manual jika ada pembaruan."
    },
    custom: {
      label: "Custom",
      fullLabel: "Custom OpenAI-Compatible",
      needsKey: false,
      needsEndpoint: true,
      defaultEndpoint: "http://localhost:11434/v1/chat/completions",
      defaultModel: "llama3.2",
      models: ["llama3.2", "qwen2.5:7b"],
      note: "Cocok untuk OpenRouter, proxy Python lokal, atau Ollama di laptop. Kosongkan API Key jika server lokal tidak membutuhkannya."
    }
  };

  const DEFAULT_SETTINGS = {
    provider: "mock",
    apiKey: "",
    endpoint: "",
    model: "gemini-3.5-flash-lite",
    maxTokens: 900,
    delayMs: 2500
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMarkdownSafe(raw) {
    const escaped = escapeHtml(raw || "");
    const codeBlocks = [];
    let text = escaped.replace(/```([\w-]*)\n([\s\S]*?)```/g, (_, _lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push('<pre class="md-pre"><code>' + code.trimEnd() + "</code></pre>");
      return "__CODEBLOCK_" + idx + "__";
    });

    text = text
      .replace(/`([^`\n]+)`/g, '<code class="md-inline">$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
      .replace(/^###\s+(.+)$/gm, '<div class="md-h">$1</div>')
      .replace(/^##\s+(.+)$/gm, '<div class="md-h">$1</div>')
      .replace(/^\s*[-*]\s+(.+)$/gm, '<div class="md-li">• $1</div>')
      .replace(/^\s*(\d+)\.\s+(.+)$/gm, '<div class="md-li">$1. $2</div>')
      .replace(/\n{2,}/g, '<div class="md-gap"></div>')
      .replace(/\n/g, "<br>");

    codeBlocks.forEach((html, idx) => {
      text = text.replace("__CODEBLOCK_" + idx + "__", html);
    });
    return text;
  }

  function makeBubbleSummary(rawText) {
    const clean = String(rawText || "")
      .replace(/```[\s\S]*?```/g, " [kode] ")
      .replace(/[#*_`>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return "Selesai!";
    const firstSentence = clean.split(/(?<=[.!?])\s+/)[0] || clean;
    if (firstSentence.length <= 42) return firstSentence;
    return firstSentence.slice(0, 41).trim() + "…";
  }

  function clipContext(text, limit = 1600) {
    const s = String(text || "").trim();
    if (s.length <= limit) return s;
    return s.slice(0, limit) + "\n[...dipotong untuk hemat kuota]";
  }

  function sleep(ms, signal) {
    if (ms <= 0) return Promise.resolve();
    return new Promise((resolve, reject) => {
      if (signal && signal.aborted) {
        return reject(new DOMException("Dibatalkan", "AbortError"));
      }
      const timer = setTimeout(() => {
        if (signal) signal.removeEventListener("abort", onAbort);
        resolve();
      }, ms);
      function onAbort() {
        clearTimeout(timer);
        reject(new DOMException("Dibatalkan", "AbortError"));
      }
      if (signal) signal.addEventListener("abort", onAbort, { once: true });
    });
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      const provider = PROVIDERS[parsed.provider] ? parsed.provider : "mock";
      let model = String(parsed.model || "").trim();
      if (provider === "gemini" && (!model || model === "gemini-2.5-flash")) {
        model = PROVIDERS.gemini.defaultModel;
      }
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        provider,
        model: model || PROVIDERS[provider].defaultModel
      };
    } catch (_) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(next) {
    const provider = PROVIDERS[next.provider] ? next.provider : "mock";
    const safe = {
      provider,
      apiKey: String(next.apiKey || "").trim(),
      endpoint: String(next.endpoint || "").trim(),
      model: String(next.model || "").trim() || PROVIDERS[provider].defaultModel,
      maxTokens: Math.min(2048, Math.max(200, Number(next.maxTokens) || 900)),
      delayMs: Math.min(10000, Math.max(0, Number(next.delayMs) || 0))
    };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(safe));
    } catch (_) {}
    return safe;
  }

  function clearApiKey() {
    const cur = loadSettings();
    cur.apiKey = "";
    return saveSettings(cur);
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify((Array.isArray(list) ? list : []).slice(0, 30)));
    } catch (_) {}
  }

  function clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (_) {}
  }

  function exportMarkdown(record) {
    const lines = [
      "# Heyriyz's Company — Laporan Misi AI",
      "",
      "- **Misi:** " + record.mission,
      "- **Mode:** " + record.mode,
      "- **Provider:** " + (PROVIDERS[record.provider]?.fullLabel || record.provider),
      "- **Waktu:** " + record.timestamp,
      ""
    ];
    record.steps.forEach((step, idx) => {
      lines.push("## " + (idx + 1) + ". " + step.name + " (" + step.role + ")");
      lines.push(step.content);
      lines.push("");
    });
    return lines.join("\n");
  }

  function simulateReply({ employee, mission, isFinalSummary, previousCount, depth }) {
    const shortTopic = mission.length > 65 ? mission.slice(0, 62) + "…" : mission;
    const roleLow = (employee.role + " " + employee.department).toLowerCase();

    if (isFinalSummary) {
      return [
        "**Keputusan Final untuk:** " + shortTopic,
        "",
        "Berdasarkan diskusi " + previousCount + " kontribusi tim, langkah siap dijalankan:",
        "- **Prioritas 1:** Mulai dari ruang lingkup paling kecil yang langsung bisa dites.",
        "- **Prioritas 2:** Terapkan masukan riset dan koreksi kualitas sebelum publikasi.",
        "- **Target Hari Ini:** Draf inti selesai, uji ulang alur utama, lalu evaluasi hasil.",
        "",
        "*Catatan: Ini hasil Mode Simulasi. Pasang API key Gemini / Groq di tombol AI Set untuk jawaban AI asli.*"
      ].join("\n");
    }
    if (roleLow.includes("ceo") || roleLow.includes("pimpin")) {
      return [
        "Siap tim! Kita pecah misi **" + shortTopic + "** menjadi 3 tahap:",
        "1. **Riset** kumpulkan poin kunci dan risiko utama.",
        "2. **Eksekutor** susun draf kerja konkret yang langsung bisa dipakai.",
        "3. **Reviewer** audit celah, kejelasan, dan beri revisi tajam."
      ].join("\n");
    }
    if (roleLow.includes("riset") || roleLow.includes("data")) {
      return [
        "Temuan cepat untuk **" + shortTopic + "**:",
        "- Fokus pada masalah utama pengguna, bukan fitur pelengkap.",
        "- Bandingkan minimal 2 opsi pendekatan agar keputusan tidak bias.",
        "- Simpan indikator sukses sederhana supaya hasil mudah dievaluasi."
      ].join("\n");
    }
    if (roleLow.includes("review") || roleLow.includes("qa") || roleLow.includes("kualitas") || roleLow.includes("test")) {
      return [
        "Hasil audit kualitas untuk **" + shortTopic + "**:",
        "- Cek konsistensi alur dari awal sampai akhir.",
        "- Hindari langkah bertele-tele agar eksekusi tetap ringan.",
        "- Tambahkan 1 checklist verifikasi sebelum dinyatakan selesai."
      ].join("\n");
    }
    if (roleLow.includes("program") || roleLow.includes("dev") || roleLow.includes("kode")) {
      return [
        "Rancangan teknis singkat untuk **" + shortTopic + "**:",
        "- Pisahkan logika inti (`engine`) dari tampilan (`UI`) agar mudah dikembangkan.",
        "- Gunakan konfigurasi modular agar komponen baru gampang ditambahkan.",
        "- Uji kasus tepi (`error`, input kosong, dan koneksi gagal)."
      ].join("\n");
    }
    if (roleLow.includes("desain") || roleLow.includes("ui") || roleLow.includes("kreatif")) {
      return [
        "Arah visual untuk **" + shortTopic + "**:",
        "- Pastikan hierarki teks jelas: judul tegas, isi mudah dipindai.",
        "- Pakai maksimal 1 warna aksen utama supaya tampilan tidak ramai.",
        "- Periksa kenyamanan di layar laptop maupun HP."
      ].join("\n");
    }
    const base = [
      "Draf eksekusi **" + employee.role + "** untuk **" + shortTopic + "**:",
      "- **Langkah awal:** Siapkan struktur utama sesuai arahan tim.",
      "- **Inti solusi:** Kerjakan bagian paling berdampak terlebih dahulu.",
      "- **Serah terima:** Draf siap masuk tahap pemeriksaan kualitas."
    ];
    if (depth === "detail") {
      base.push("- **Tips lanjutan:** Dokumentasikan keputusan penting agar mudah diulang di misi berikutnya.");
    }
    return base.join("\n");
  }

  function makeHttpError(status, message, provider) {
    let text;
    if (status === 401 || status === 403) {
      text = "API Key/Token ditolak (" + status + "). Periksa ulang kunci di menu AI Set." +
        (provider === "github" ? " Pastikan token GitHub punya izin models:read." : "");
    } else if (status === 404) {
      text = "Model atau endpoint tidak ditemukan (404). Cek ulang nama model di AI Set. Detail: " + message;
    } else if (status === 429) {
      text = "Batas kuota gratis tercapai sementara (429). Tunggu 30–60 detik atau naikkan Jeda Antar Agen.";
    } else if (status === 503) {
      text = "Server AI sedang sibuk sementara (503). " + message;
    } else {
      text = "Error API (" + status + "): " + message;
    }
    const err = new Error(text);
    err.status = status;
    err.isApiError = true;
    return err;
  }

  function wrapNetworkError(err, provider) {
    if (err && err.name === "AbortError") throw err;
    if (err && err.isApiError) throw err;
    if (err instanceof TypeError) {
      const hint = provider === "github"
        ? " Kemungkinan diblokir CORS oleh browser atau jaringan offline. Solusi cepat: pakai Gemini/Groq, atau arahkan Endpoint ke proxy lokal."
        : " Periksa koneksi internet, URL endpoint, atau kemungkinan blokir CORS.";
      const netErr = new Error("Gagal terhubung ke server AI." + hint);
      netErr.isApiError = true;
      throw netErr;
    }
    throw err;
  }

  async function withRetry(fn, { maxRetries = 2, signal, onRetry } = {}) {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (err) {
        if (err && err.name === "AbortError") throw err;
        const status = err && err.status;
        if (!RETRYABLE_STATUSES.includes(status) || attempt >= maxRetries) {
          throw err;
        }
        const baseWait = status === 429 ? 4000 : 2500;
        const waitMs = baseWait * Math.pow(2, attempt);
        attempt += 1;
        if (onRetry) {
          onRetry({ attempt, maxRetries, status, waitMs });
        }
        await sleep(waitMs, signal);
      }
    }
  }

  async function callGemini({ settings, systemPrompt, userPrompt, maxTokens, signal }) {
    if (!settings.apiKey) {
      const e = new Error("API Key Gemini belum diisi di menu AI Set.");
      e.isApiError = true;
      throw e;
    }
    const model = settings.model || PROVIDERS.gemini.defaultModel;
    const url =
      PROVIDERS.gemini.defaultEndpoint +
      "/" +
      encodeURIComponent(model) +
      ":generateContent?key=" +
      encodeURIComponent(settings.apiKey);

    const payload = {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: Math.max(512, maxTokens)
      }
    };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error?.message || res.statusText || "Permintaan gagal";
        throw makeHttpError(res.status, msg, "gemini");
      }
      const parts = json?.candidates?.[0]?.content?.parts || [];
      const text = parts.map((p) => p.text || "").join("").trim();
      if (!text) {
        const reason = json?.candidates?.[0]?.finishReason || "tanpa teks";
        const e = new Error("Gemini mengembalikan respons kosong (" + reason + ").");
        e.isApiError = true;
        throw e;
      }
      return text;
    } catch (err) {
      wrapNetworkError(err, "gemini");
    }
  }

  async function callOpenAICompat({ settings, systemPrompt, userPrompt, maxTokens, signal }) {
    const pInfo = PROVIDERS[settings.provider] || PROVIDERS.custom;
    if (pInfo.needsKey && !settings.apiKey) {
      const e = new Error("API Key/Token untuk " + pInfo.fullLabel + " belum diisi di menu AI Set.");
      e.isApiError = true;
      throw e;
    }
    const endpoint = settings.endpoint || pInfo.defaultEndpoint;
    if (!endpoint) {
      const e = new Error("URL Endpoint belum diisi di menu AI Set.");
      e.isApiError = true;
      throw e;
    }
    const model = settings.model || pInfo.defaultModel;

    const headers = { "Content-Type": "application/json" };
    if (settings.apiKey) headers.Authorization = "Bearer " + settings.apiKey;

    const payload = {
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: maxTokens
    };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error?.message || json?.message || res.statusText || "Permintaan gagal";
        throw makeHttpError(res.status, msg, settings.provider);
      }
      const content = json?.choices?.[0]?.message?.content;
      const text = typeof content === "string" ? content.trim() : "";
      if (!text) {
        const e = new Error("Server AI mengembalikan respons kosong.");
        e.isApiError = true;
        throw e;
      }
      return text;
    } catch (err) {
      wrapNetworkError(err, settings.provider);
    }
  }

  async function invokeProvider(params) {
    if (params.settings.provider === "gemini") {
      return callGemini(params);
    }
    return callOpenAICompat(params);
  }

  async function testConnection(settings, signal) {
    if (settings.provider === "mock") {
      await sleep(300, signal);
      return "Mode Simulasi aktif dan siap dipakai tanpa API Key.";
    }
    const out = await withRetry(
      () => invokeProvider({
        settings,
        systemPrompt: "Balas sangat singkat hanya untuk uji koneksi.",
        userPrompt: "Balas tepat dengan: Koneksi OK",
        maxTokens: 64,
        signal
      }),
      { maxRetries: 1, signal }
    );
    return "Berhasil terhubung! Balasan: " + out.slice(0, 60);
  }

  function buildSystemPrompt(employee, depth, isFinalSummary) {
    const lengthRule =
      depth === "detail"
        ? "Berikan jawaban lengkap namun terstruktur rapi (poin bernomor atau bullet)."
        : "Jawab singkat, padat, langsung ke inti (maksimal sekitar 120–160 kata).";
    const summaryRule = isFinalSummary
      ? "Saat ini kamu bertugas menutup diskusi: satukan seluruh hasil tim dan koreksi Reviewer menjadi satu keputusan final siap pakai."
      : "Berkontribusilah sesuai peranmu saja tanpa mengulang isi peran lain.";
    return [
      employee.systemPrompt || ("Kamu adalah " + employee.role + " di Heyriyz's Company."),
      "Identitas: " + employee.name + " (" + employee.role + ", Divisi " + employee.department + ").",
      "Gunakan bahasa Indonesia yang natural dan jelas.",
      summaryRule,
      lengthRule
    ].join("\n");
  }

  function buildUserPrompt({ mission, mode, contextEntries, isFinalSummary }) {
    const lines = ["MISI UTAMA:\n" + mission];
    if (contextEntries.length > 0) {
      lines.push("\nDISKUSI TIM SEBELUMNYA:");
      contextEntries.forEach((entry) => {
        lines.push("\n[" + entry.name + " — " + entry.role + "]:\n" + clipContext(entry.content));
      });
    }
    if (isFinalSummary) {
      lines.push("\nTUGAS: Rangkum menjadi rencana/hasil final yang konkret, rapi, dan siap dieksekusi user.");
    } else if (mode === "meeting") {
      lines.push("\nTUGAS: Sampaikan pendapatmu secara langsung dalam rapat tim menanggapi misi dan rekan sebelumnya.");
    } else if (mode === "single") {
      lines.push("\nTUGAS: Kerjakan permintaan ini langsung sesuai keahlianmu.");
    } else {
      lines.push("\nTUGAS: Lanjutkan estafet kerja tim dari pesan sebelumnya sesuai peranmu.");
    }
    return lines.join("\n");
  }

  async function runPipeline({
    employees,
    mission,
    mode,
    targetEmployeeId,
    depth,
    includeFinalSummary,
    settings,
    signal,
    onStepStart,
    onStepDone,
    onRetry
  }) {
    let queue = [];
    if (mode === "single") {
      const target = employees.find((e) => e.id === targetEmployeeId) || employees[0];
      if (!target) throw new Error("Tidak ada karyawan aktif.");
      queue = [{ employee: target, isFinalSummary: false }];
    } else {
      queue = employees.map((emp) => ({ employee: emp, isFinalSummary: false }));
      if (mode === "pipeline" && includeFinalSummary && employees.length >= 2) {
        queue.push({ employee: employees[0], isFinalSummary: true });
      }
    }

    const total = queue.length;
    const completed = [];

    for (let i = 0; i < total; i++) {
      if (signal && signal.aborted) {
        throw new DOMException("Dibatalkan", "AbortError");
      }
      const task = queue[i];
      const emp = task.employee;
      const stepLabel = task.isFinalSummary ? "Keputusan Final" : emp.role;

      if (onStepStart) {
        onStepStart({ index: i, total, employee: emp, isFinalSummary: task.isFinalSummary, stepLabel });
      }

      let content = "";
      if (settings.provider === "mock") {
        await sleep(1100, signal);
        content = simulateReply({
          employee: emp,
          mission,
          isFinalSummary: task.isFinalSummary,
          previousCount: completed.length,
          depth
        });
      } else {
        const systemPrompt = buildSystemPrompt(emp, depth, task.isFinalSummary);
        const userPrompt = buildUserPrompt({
          mission,
          mode,
          contextEntries: completed,
          isFinalSummary: task.isFinalSummary
        });
        content = await withRetry(
          () => invokeProvider({
            settings,
            systemPrompt,
            userPrompt,
            maxTokens: depth === "detail" ? Math.max(settings.maxTokens, 1000) : Math.min(settings.maxTokens, 750),
            signal
          }),
          {
            maxRetries: 2,
            signal,
            onRetry(info) {
              if (onRetry) onRetry({ index: i, total, employee: emp, stepLabel, ...info });
            }
          }
        );
      }

      const stepRecord = {
        employeeId: emp.id,
        name: emp.name,
        role: stepLabel,
        department: emp.department,
        color: emp.shirtColor,
        isFinalSummary: task.isFinalSummary,
        content
      };
      completed.push(stepRecord);

      if (onStepDone) onStepDone({ index: i, total, step: stepRecord });

      if (i < total - 1 && settings.provider !== "mock" && settings.delayMs > 0) {
        await sleep(settings.delayMs, signal);
      }
    }

    return completed;
  }

  return {
    PROVIDERS,
    DEFAULT_SETTINGS,
    escapeHtml,
    formatMarkdownSafe,
    makeBubbleSummary,
    loadSettings,
    saveSettings,
    clearApiKey,
    loadHistory,
    saveHistory,
    clearHistory,
    exportMarkdown,
    testConnection,
    runPipeline
  };
})();
