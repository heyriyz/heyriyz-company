window.HeyriyzStudio = (function () {
  const WIDTH = 540;
  const HEIGHT = 960;
  const FPS = 30;

  const SAMPLE_SCENE = {
    title: "3 Tanda Kamu Overthinking Tiap Malam",
    aspect: "9:16",
    background: "cyber",
    shots: [
      {
        speaker: "Raka",
        role: "Showrunner",
        text: "Pernah nggak, niat tidur jam 10 tapi malah mikir sampai jam 2?",
        duration: 3.6,
        camera: "closeup",
        action: "wave"
      },
      {
        speaker: "Lira",
        role: "Trend Researcher",
        text: "Ini tanda pertamanya: otak kamu memutar ulang obrolan lama yang bahkan sudah dilupakan orang lain.",
        duration: 4.5,
        camera: "left",
        action: "talk"
      },
      {
        speaker: "Nadia",
        role: "Scriptwriter",
        text: "Kedua: kamu selalu bikin skenario terburuk di kepala sebelum kejadian itu benar-benar ada.",
        duration: 4.2,
        camera: "right",
        action: "talk"
      },
      {
        speaker: "Raka",
        role: "Showrunner",
        text: "Trik cepatnya: tulis 1 hal yang bisa kamu kontrol besok, sisanya lepasin. Follow untuk tips singkat lainnya!",
        duration: 4.6,
        camera: "wide",
        action: "wave"
      }
    ]
  };

  let initialized = false;
  let glCanvas, compCanvas, compCtx;
  let renderer, scene, camera;
  let actors = {};
  let stageBgMat, rimMat, spotLights = [];
  let currentSceneData = JSON.parse(JSON.stringify(SAMPLE_SCENE));

  let isPlaying = false;
  let isRecording = false;
  let rafId = null;
  let playStartTime = 0;
  let totalDuration = 0;
  let mediaRecorder = null;
  let recordedChunks = [];
  let lastBlobUrl = null;

  function getCastList() {
    try {
      if (typeof companyData !== "undefined" && companyData && Array.isArray(companyData.employees) && companyData.employees.length) {
        return companyData.employees;
      }
    } catch (_) {}
    return [
      { id: "ceo", name: "Raka", role: "Showrunner", shirtColor: "#3b82f6", hairColor: "#1e293b", skinColor: "#e0ac69", hairStyle: "spiky" },
      { id: "riset", name: "Lira", role: "Trend Researcher", shirtColor: "#10b981", hairColor: "#451a03", skinColor: "#f1c27d", hairStyle: "bob" },
      { id: "script", name: "Nadia", role: "Scriptwriter", shirtColor: "#f43f5e", hairColor: "#3b0764", skinColor: "#ffdbac", hairStyle: "bun" },
      { id: "director", name: "Bima", role: "Voxel Director", shirtColor: "#f59e0b", hairColor: "#0f172a", skinColor: "#c68642", hairStyle: "cap" }
    ];
  }

  function addBox(parent, w, h, d, color, x, y, z, opts = {}) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.72,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.08,
      emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return { mesh: m, mat };
  }

  function buildStageActor(emp) {
    const skin = emp.skinColor || "#f1c27d";
    const hair = emp.hairColor || "#1e293b";
    const shirt = emp.shirtColor || "#3b82f6";

    const root = new THREE.Group();
    const body = new THREE.Group();
    root.add(body);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(0.14, 0.56, 0);
    addBox(leftLeg, 0.22, 0.44, 0.24, 0x1f2937, 0, -0.22, 0);
    addBox(leftLeg, 0.23, 0.12, 0.3, 0x0f172a, 0, -0.49, 0.03);
    body.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(-0.14, 0.56, 0);
    addBox(rightLeg, 0.22, 0.44, 0.24, 0x1f2937, 0, -0.22, 0);
    addBox(rightLeg, 0.23, 0.12, 0.3, 0x0f172a, 0, -0.49, 0.03);
    body.add(rightLeg);

    addBox(body, 0.56, 0.56, 0.32, shirt, 0, 0.84, 0);
    const leftArm = new THREE.Group();
    leftArm.position.set(0.38, 1.06, 0);
    addBox(leftArm, 0.18, 0.34, 0.18, shirt, 0, -0.17, 0);
    addBox(leftArm, 0.16, 0.14, 0.16, skin, 0, -0.39, 0);
    body.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(-0.38, 1.06, 0);
    addBox(rightArm, 0.18, 0.34, 0.18, shirt, 0, -0.17, 0);
    addBox(rightArm, 0.16, 0.14, 0.16, skin, 0, -0.39, 0);
    body.add(rightArm);

    const head = new THREE.Group();
    head.position.set(0, 1.14, 0);
    addBox(head, 0.6, 0.56, 0.54, skin, 0, 0.28, 0);
    addBox(head, 0.09, 0.11, 0.04, 0x0f172a, 0.13, 0.28, 0.27);
    addBox(head, 0.09, 0.11, 0.04, 0x0f172a, -0.13, 0.28, 0.27);
    addBox(head, 0.14, 0.04, 0.04, 0x7c2d12, 0, 0.15, 0.27);

    addBox(head, 0.64, 0.18, 0.58, emp.hairStyle === "cap" ? shirt : hair, 0, 0.52, 0);
    if (emp.hairStyle === "cap") {
      addBox(head, 0.56, 0.07, 0.26, shirt, 0, 0.44, 0.35);
    } else if (emp.hairStyle === "bob") {
      addBox(head, 0.11, 0.46, 0.5, hair, 0.31, 0.24, -0.02);
      addBox(head, 0.11, 0.46, 0.5, hair, -0.31, 0.24, -0.02);
    } else if (emp.hairStyle === "bun") {
      addBox(head, 0.28, 0.26, 0.24, hair, 0, 0.56, -0.36);
    } else if (emp.hairStyle === "spiky") {
      addBox(head, 0.18, 0.18, 0.18, hair, -0.12, 0.66, 0.05);
      addBox(head, 0.18, 0.22, 0.18, hair, 0.1, 0.68, -0.02);
    }
    body.add(head);

    scene.add(root);
    return { emp, root, body, head, leftArm, rightArm, leftLeg, rightLeg };
  }

  function applyStageTheme(bgMode) {
    if (!scene) return;
    if (bgMode === "cozy") {
      scene.background = new THREE.Color(0x2d1f18);
      if (stageBgMat) stageBgMat.color.setHex(0x523a2c);
      if (rimMat) { rimMat.color.setHex(0xf59e0b); rimMat.emissive.setHex(0xf59e0b); }
    } else if (bgMode === "clean") {
      scene.background = new THREE.Color(0xe2e8f0);
      if (stageBgMat) stageBgMat.color.setHex(0xf8fafc);
      if (rimMat) { rimMat.color.setHex(0x3b82f6); rimMat.emissive.setHex(0x3b82f6); }
    } else {
      scene.background = new THREE.Color(0x0b1120);
      if (stageBgMat) stageBgMat.color.setHex(0x1e293b);
      if (rimMat) { rimMat.color.setHex(0x38bdf8); rimMat.emissive.setHex(0x38bdf8); }
    }
  }

  function initStage() {
    if (initialized) return;
    compCanvas = document.getElementById("studio-preview-canvas");
    if (!compCanvas) return;
    compCanvas.width = WIDTH;
    compCanvas.height = HEIGHT;
    compCtx = compCanvas.getContext("2d");

    glCanvas = document.createElement("canvas");
    glCanvas.width = WIDTH;
    glCanvas.height = HEIGHT;

    renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.outputEncoding = THREE.sRGBEncoding;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);

    camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 80);
    camera.position.set(0, 2.2, 6.2);
    camera.lookAt(0, 1.15, 0);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 0.95);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.25);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);
    const backRim = new THREE.PointLight(0x38bdf8, 1.6, 12);
    backRim.position.set(-2.5, 3.2, -2.2);
    scene.add(backRim);
    spotLights.push(backRim);

    // Panggung studio voxel
    const floorObj = addBox(scene, 6.8, 0.3, 4.4, 0x1e293b, 0, -0.15, 0, { roughness: 0.55 });
    stageBgMat = floorObj.mat;
    const rimObj = addBox(scene, 6.9, 0.08, 0.12, 0x38bdf8, 0, 0.0, 2.22, { emissive: 0x38bdf8, emissiveIntensity: 1.2 });
    rimMat = rimObj.mat;
    addBox(scene, 6.8, 4.6, 0.2, 0x0f172a, 0, 2.1, -2.3, { roughness: 0.8 });
    addBox(scene, 0.12, 4.2, 0.12, 0x38bdf8, -3.2, 2.1, -2.18, { emissive: 0x38bdf8, emissiveIntensity: 1.1 });
    addBox(scene, 0.12, 4.2, 0.12, 0x38bdf8, 3.2, 2.1, -2.18, { emissive: 0x38bdf8, emissiveIntensity: 1.1 });

    // Bangun aktor dari daftar tim kantor (maksimal 4 posisi di panggung)
    rebuildActors();
    initialized = true;
    renderFrameAt(0);
  }

  function rebuildActors() {
    Object.values(actors).forEach((a) => scene.remove(a.root));
    actors = {};
    const cast = getCastList().slice(0, 4);
    const positions = [-1.65, -0.55, 0.55, 1.65];
    cast.forEach((emp, i) => {
      const a = buildStageActor(emp);
      const px = cast.length === 1 ? 0 : (cast.length === 2 ? (i === 0 ? -0.9 : 0.9) : positions[i]);
      a.root.position.set(px, 0, 0);
      a.baseX = px;
      actors[emp.name.toLowerCase()] = a;
    });
  }

  function getActorForShot(speakerName) {
    const key = String(speakerName || "").trim().toLowerCase();
    if (actors[key]) return actors[key];
    const keys = Object.keys(actors);
    return keys.length ? actors[keys[0]] : null;
  }

  function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width <= maxWidth) cur = test;
      else {
        if (cur) lines.push(cur);
        cur = w;
        if (lines.length >= maxLines - 1) break;
      }
    }
    if (cur && lines.length < maxLines) lines.push(cur);
    lines.forEach((ln, idx) => {
      const yy = y + idx * lineHeight;
      ctx.strokeText(ln, x, yy);
      ctx.fillText(ln, x, yy);
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderFrameAt(elapsedSec) {
    const shots = Array.isArray(currentSceneData.shots) && currentSceneData.shots.length
      ? currentSceneData.shots
      : SAMPLE_SCENE.shots;

    totalDuration = shots.reduce((acc, s) => acc + Math.max(1.5, Number(s.duration) || 3.5), 0);
    let cursor = 0;
    let activeShot = shots[shots.length - 1];
    let shotLocal = 0;

    for (const s of shots) {
      const dur = Math.max(1.5, Number(s.duration) || 3.5);
      if (elapsedSec < cursor + dur) {
        activeShot = s;
        shotLocal = elapsedSec - cursor;
        break;
      }
      cursor += dur;
    }

    const activeActor = getActorForShot(activeShot.speaker);
    const t = elapsedSec;

    // Posisi kamera sesuai shot
    const camMode = activeShot.camera || "wide";
    let tx = 0, ty = 1.15, cx = 0, cy = 2.0, cz = 5.8;
    if (activeActor) {
      if (camMode === "closeup") {
        tx = activeActor.baseX;
        ty = 1.32;
        cx = activeActor.baseX + Math.sin(t * 0.7) * 0.25;
        cy = 1.7;
        cz = 3.15;
      } else if (camMode === "left") {
        tx = activeActor.baseX;
        cx = activeActor.baseX - 1.7;
        cy = 1.9;
        cz = 3.9;
      } else if (camMode === "right") {
        tx = activeActor.baseX;
        cx = activeActor.baseX + 1.7;
        cy = 1.9;
        cz = 3.9;
      } else {
        cx = Math.sin(t * 0.5) * 0.9;
        cy = 2.15;
        cz = 5.6;
      }
    }
    camera.position.lerp(new THREE.Vector3(cx, cy, cz), 0.12);
    camera.lookAt(tx, ty, 0);

    // Animasi aktor
    Object.values(actors).forEach((a, idx) => {
      const isSpk = activeActor === a;
      if (isSpk) {
        a.body.position.y = Math.abs(Math.sin(t * 6.5)) * 0.06;
        a.head.rotation.y = Math.sin(t * 3.0) * 0.16;
        if (activeShot.action === "wave") {
          a.rightArm.rotation.z = -2.4 + Math.sin(t * 11) * 0.35;
          a.rightArm.rotation.x = -0.2;
          a.leftArm.rotation.x = Math.sin(t * 4) * 0.2;
        } else {
          a.rightArm.rotation.z = 0;
          a.leftArm.rotation.x = -0.85 + Math.sin(t * 7.5) * 0.32;
          a.rightArm.rotation.x = -0.85 - Math.sin(t * 7.0) * 0.32;
        }
        a.root.position.z = THREE.MathUtils.lerp(a.root.position.z, 0.55, 0.1);
      } else {
        a.body.position.y = Math.sin(t * 2.2 + idx) * 0.02;
        a.head.rotation.y = activeActor ? Math.atan2(activeActor.baseX - a.baseX, 0.55) * 0.45 : 0;
        a.leftArm.rotation.x = 0.08;
        a.rightArm.rotation.x = 0.08;
        a.rightArm.rotation.z = 0;
        a.root.position.z = THREE.MathUtils.lerp(a.root.position.z, -0.2, 0.1);
      }
    });

    renderer.render(scene, camera);

    // Gabung ke canvas komposit 9:16 + HUD Hook + Subtitle + Progress
    compCtx.drawImage(glCanvas, 0, 0, WIDTH, HEIGHT);

    // Vignette atas & bawah agar teks tajam terbaca
    const topGrad = compCtx.createLinearGradient(0, 0, 0, 210);
    topGrad.addColorStop(0, "rgba(2, 6, 23, 0.86)");
    topGrad.addColorStop(1, "rgba(2, 6, 23, 0)");
    compCtx.fillStyle = topGrad;
    compCtx.fillRect(0, 0, WIDTH, 210);

    const botGrad = compCtx.createLinearGradient(0, HEIGHT - 320, 0, HEIGHT);
    botGrad.addColorStop(0, "rgba(2, 6, 23, 0)");
    botGrad.addColorStop(1, "rgba(2, 6, 23, 0.92)");
    compCtx.fillStyle = botGrad;
    compCtx.fillRect(0, HEIGHT - 320, WIDTH, 320);

    // Judul / Hook atas
    compCtx.save();
    roundRect(compCtx, 30, 38, WIDTH - 60, 86, 18);
    compCtx.fillStyle = "rgba(15, 23, 42, 0.78)";
    compCtx.fill();
    compCtx.lineWidth = 3;
    compCtx.strokeStyle = "#38bdf8";
    compCtx.stroke();
    compCtx.font = "800 24px 'Segoe UI', sans-serif";
    compCtx.textAlign = "center";
    compCtx.textBaseline = "middle";
    compCtx.fillStyle = "#f8fafc";
    compCtx.lineWidth = 4;
    compCtx.strokeStyle = "rgba(0,0,0,0.45)";
    const title = String(currentSceneData.title || "Heyriyz's Studio").slice(0, 44);
    compCtx.strokeText(title, WIDTH / 2, 81);
    compCtx.fillText(title, WIDTH / 2, 81);
    compCtx.restore();

    // Badge pembicara
    compCtx.save();
    const badgeColor = activeActor ? (activeActor.emp.shirtColor || "#38bdf8") : "#38bdf8";
    roundRect(compCtx, WIDTH / 2 - 120, HEIGHT - 282, 240, 42, 21);
    compCtx.fillStyle = badgeColor;
    compCtx.fill();
    compCtx.font = "bold 19px monospace";
    compCtx.textAlign = "center";
    compCtx.textBaseline = "middle";
    compCtx.fillStyle = "#ffffff";
    compCtx.fillText(String(activeShot.speaker || "Aktor").toUpperCase(), WIDTH / 2, HEIGHT - 260);
    compCtx.restore();

    // Subtitle utama
    compCtx.save();
    compCtx.font = "800 29px 'Segoe UI', sans-serif";
    compCtx.textAlign = "center";
    compCtx.textBaseline = "top";
    compCtx.lineWidth = 6;
    compCtx.strokeStyle = "rgba(2, 6, 23, 0.95)";
    compCtx.fillStyle = "#ffffff";
    drawWrappedText(compCtx, activeShot.text || "", WIDTH / 2, HEIGHT - 220, WIDTH - 70, 38, 4);
    compCtx.restore();

    // Watermark kecil + Progress bar
    compCtx.fillStyle = "rgba(226, 232, 240, 0.72)";
    compCtx.font = "600 14px monospace";
    compCtx.textAlign = "center";
    compCtx.fillText("HEYRIYZ'S COMPANY • 3D VOXEL STUDIO", WIDTH / 2, HEIGHT - 34);

    const pct = totalDuration > 0 ? Math.min(1, elapsedSec / totalDuration) : 0;
    compCtx.fillStyle = "rgba(255,255,255,0.2)";
    compCtx.fillRect(30, HEIGHT - 18, WIDTH - 60, 6);
    compCtx.fillStyle = "#38bdf8";
    compCtx.fillRect(30, HEIGHT - 18, (WIDTH - 60) * pct, 6);

    const statusEl = document.getElementById("studio-status");
    if (statusEl && (isPlaying || isRecording)) {
      statusEl.textContent = (isRecording ? "MEREKAM • " : "PREVIEW • ") +
        elapsedSec.toFixed(1) + "s / " + totalDuration.toFixed(1) + "s";
    }
  }

  function stopPlayback() {
    isPlaying = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    if (isRecording && mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
  }

  function parseEditorScene() {
    const raw = document.getElementById("studio-json").value;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.shots) || parsed.shots.length === 0) {
      throw new Error("JSON harus punya array 'shots' minimal 1 adegan.");
    }
    currentSceneData = parsed;
    applyStageTheme(parsed.background || "cyber");
    return parsed;
  }

  function startLoop(recordMode = false) {
    try {
      parseEditorScene();
    } catch (err) {
      setStatus("Error JSON: " + err.message, true);
      return;
    }

    stopPlayback();
    initStage();
    rebuildActors();
    applyStageTheme(currentSceneData.background || "cyber");

    totalDuration = currentSceneData.shots.reduce((acc, s) => acc + Math.max(1.5, Number(s.duration) || 3.5), 0);
    isPlaying = true;
    playStartTime = performance.now();

    if (recordMode) {
      if (typeof MediaRecorder === "undefined") {
        setStatus("Browser ini belum mendukung MediaRecorder.", true);
        return;
      }
      recordedChunks = [];
      const stream = compCanvas.captureStream(FPS);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      mediaRecorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2500000 });
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) recordedChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        isRecording = false;
        const blob = new Blob(recordedChunks, { type: "video/webm" });
        if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
        lastBlobUrl = URL.createObjectURL(blob);
        const dlBtn = document.getElementById("studio-download-video");
        dlBtn.classList.remove("hidden");
        dlBtn.href = lastBlobUrl;
        dlBtn.download = "heyriyz-voxel-9x16.webm";
        setStatus("Rekaman selesai! Klik Unduh Video (.webm).");
        if (typeof playSound === "function") playSound("done");
      };
      mediaRecorder.start(250);
      isRecording = true;
    }

    function tick(now) {
      if (!isPlaying) return;
      const elapsed = (now - playStartTime) / 1000;
      if (elapsed >= totalDuration) {
        renderFrameAt(totalDuration);
        isPlaying = false;
        if (isRecording && mediaRecorder && mediaRecorder.state !== "inactive") {
          mediaRecorder.stop();
        } else {
          setStatus("Preview selesai (" + totalDuration.toFixed(1) + " detik).");
        }
        return;
      }
      renderFrameAt(elapsed);
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function setStatus(msg, isErr = false) {
    const el = document.getElementById("studio-status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = isErr ? "var(--danger)" : "var(--accent)";
  }

  async function generateSceneWithAI() {
    const topic = document.getElementById("studio-topic").value.trim();
    if (!topic) {
      setStatus("Ketik topik video dulu.", true);
      return;
    }
    const settings = window.HeyriyzAI.loadSettings();
    const castNames = getCastList().slice(0, 4).map((e) => e.name).join(", ");
    setStatus("AI menyusun scene.json...");

    if (settings.provider === "mock") {
      const mockOut = {
        title: topic.slice(0, 42),
        aspect: "9:16",
        background: "cyber",
        shots: [
          { speaker: getCastList()[0]?.name || "Raka", text: "Stop scroll! Ini fakta penting soal " + topic + ".", duration: 3.5, camera: "closeup", action: "wave" },
          { speaker: getCastList()[1]?.name || "Lira", text: "Kebanyakan orang lupa langkah pertamanya karena terlalu buru-buru.", duration: 4.0, camera: "left", action: "talk" },
          { speaker: getCastList()[2]?.name || "Nadia", text: "Mulai dari langkah kecil yang konsisten tiap hari, hasilnya bakal jauh lebih terasa.", duration: 4.2, camera: "right", action: "talk" },
          { speaker: getCastList()[0]?.name || "Raka", text: "Save video ini biar nggak lupa, dan follow untuk part berikutnya!", duration: 3.8, camera: "wide", action: "wave" }
        ]
      };
      document.getElementById("studio-json").value = JSON.stringify(mockOut, null, 2);
      currentSceneData = mockOut;
      applyStageTheme(mockOut.background);
      renderFrameAt(0);
      setStatus("Template simulasi siap! (Aktifkan Gemini di AI Set untuk naskah asli.)");
      return;
    }

    try {
      const sysPrompt = "Kamu adalah Voxel Director. Kembalikan HANYA JSON valid tanpa markdown/backticks dengan struktur: {\"title\":\"...\",\"aspect\":\"9:16\",\"background\":\"cyber|cozy|clean\",\"shots\":[{\"speaker\":\"NAMA\",\"text\":\"dialog singkat max 20 kata\",\"duration\":3.5,\"camera\":\"closeup|left|right|wide\",\"action\":\"talk|wave\"}]}. Gunakan HANYA nama speaker dari daftar: " + castNames + ". Buat 4-5 shot padat untuk video pendek vertikal.";
      const res = await window.HeyriyzAI.runPipeline({
        employees: [{ id: "dir", name: "Bima", role: "Voxel Director", department: "Writers' Room", shirtColor: "#f59e0b", systemPrompt: sysPrompt }],
        mission: "Buatkan scene.json video pendek 9:16 bertema: " + topic,
        mode: "single",
        targetEmployeeId: "dir",
        depth: "detail",
        includeFinalSummary: false,
        settings
      });
      const rawText = res[0]?.content || "";
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("AI tidak mengembalikan format JSON yang valid.");
      const parsed = JSON.parse(jsonMatch[0]);
      if (!Array.isArray(parsed.shots) || !parsed.shots.length) throw new Error("JSON tidak memiliki array shots.");
      document.getElementById("studio-json").value = JSON.stringify(parsed, null, 2);
      currentSceneData = parsed;
      applyStageTheme(parsed.background || "cyber");
      renderFrameAt(0);
      setStatus("scene.json berhasil dibuat AI! Siap Preview atau Rekam.");
      if (typeof playSound === "function") playSound("step");
    } catch (err) {
      setStatus("Gagal generate AI: " + (err?.message || "Cek koneksi/API key."), true);
    }
  }

  function bindModal() {
    const modal = document.getElementById("studio-modal");
    const openBtn = document.getElementById("btn-studio");
    if (!modal || !openBtn) return;

    document.getElementById("studio-json").value = JSON.stringify(SAMPLE_SCENE, null, 2);

    openBtn.addEventListener("click", () => {
      modal.classList.remove("hidden");
      initStage();
      renderFrameAt(0);
    });
    document.getElementById("studio-close").addEventListener("click", () => {
      stopPlayback();
      modal.classList.add("hidden");
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        stopPlayback();
        modal.classList.add("hidden");
      }
    });
    document.getElementById("studio-btn-ai").addEventListener("click", generateSceneWithAI);
    document.getElementById("studio-btn-preview").addEventListener("click", () => startLoop(false));
    document.getElementById("studio-btn-record").addEventListener("click", () => startLoop(true));
    document.getElementById("studio-btn-stop").addEventListener("click", () => {
      stopPlayback();
      setStatus("Dihentikan.");
    });
    document.getElementById("studio-btn-json-dl").addEventListener("click", () => {
      try {
        parseEditorScene();
        const blob = new Blob([JSON.stringify(currentSceneData, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "scene.json";
        a.click();
        URL.revokeObjectURL(url);
        setStatus("scene.json diunduh.");
      } catch (err) {
        setStatus("JSON tidak valid: " + err.message, true);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", bindModal);
  return { open: () => document.getElementById("btn-studio")?.click() };
})();
