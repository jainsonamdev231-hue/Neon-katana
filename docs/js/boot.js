// STRICT LAYERED BOOT LOADER
// Guarantees Layer 1 -> Layer 7 load sequentially without overlap or out-of-order execution.

const $ = (id) => document.getElementById(id);

function logBoot(msg, isError = false) {
  const ul = $("bootLog");
  if (!ul) return;
  const li = document.createElement("li");
  li.textContent = msg;
  if (isError) li.className = "err";
  ul.appendChild(li);
  ul.scrollTop = ul.scrollHeight;
}

async function bootGame() {
  const statusEl = $("bootStatus");
  const barEl = $("bootProgress");

  try {
    statusEl.textContent = "Fetching boot-manifest.json...";
    const res = await fetch("./boot-manifest.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`boot-manifest.json HTTP ${res.status}`);
    const manifest = await res.json();

    // Sort explicitly by layer number so numbering can never drift
    const sortedLayers = [...manifest.layers].sort((a, b) => a.layer - b.layer);
    const loaded = {};
    const total = sortedLayers.length;

    logBoot(`Manifest v${manifest.version} (${total} strict layers verified)`);

    for (let i = 0; i < total; i++) {
      const entry = sortedLayers[i];

      // Verify all declared dependencies are already loaded
      for (const dep of entry.dependsOn || []) {
        if (!loaded[dep]) {
          throw new Error(`Layer ${entry.layer} (${entry.id}) missing dependency: ${dep}`);
        }
      }

      statusEl.textContent = `Loading Layer ${entry.layer}/${total}: ${entry.id.toUpperCase()}...`;
      const modUrl = new URL(entry.file, window.location.href).href;
      const mod = await import(modUrl);
      loaded[entry.id] = mod;

      const pct = Math.round(((i + 1) / total) * 100);
      barEl.style.width = `${pct}%`;
      logBoot(`[OK] Layer ${entry.layer} · ${entry.id} — ${entry.description}`);
    }

    statusEl.textContent = "Launching Shadow Eclipse 3D Engine...";
    if (typeof loaded.main?.initGame !== "function") {
      throw new Error("Layer 7 (main.js) must export initGame(layers).");
    }

    await loaded.main.initGame(loaded);

    // Reveal Main Menu once all 7 layers pass
    setTimeout(() => {
      $("bootScreen").classList.remove("active");
      $("menu").classList.add("active");
    }, 280);
  } catch (err) {
    console.error("BOOT FAILURE:", err);
    statusEl.textContent = `BOOT ERROR: ${err.message}`;
    logBoot(`[FAIL] ${err.message}`, true);
    logBoot("Make sure Batch 1, Batch 2, and Batch 3 files are all uploaded to docs/.", true);
  }
}

bootGame();
