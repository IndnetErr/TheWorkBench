(() => {
  "use strict";

  const APPEARANCE_KEY = "lingganxiang.appearance.v1";
  const THEME_KEY = "lingganxiang.theme.v1";
  const IDEAS_KEY = "lingganxiang.ideas.v1";
  const WORKSPACE_KEY = "lingganxiang.workbench.v1";
  const DB_NAME = "lingganxiang-assets";
  const DB_VERSION = 1;
  const WALLPAPER_STORE = "wallpapers";
  const MAX_WALLPAPERS = 8;
  const MAX_SOURCE_SIZE = 30 * 1024 * 1024;

  const defaultAppearance = {
    themeMode: "system",
    palette: "sage",
    wallpaperType: "theme",
    wallpaperId: null,
    wallpaperBlur: 0,
    glass: "standard",
    custom: {
      accent: "#4f7e70",
      background: "#eef1eb",
      card: "#fafbf6",
      blur: 18,
      panelOpacity: 72,
      cardOpacity: 78,
      highlight: 46,
      radius: 18,
      density: "standard",
      overlay: 30,
      motion: 100,
    },
  };
  const CUSTOM_THEMES_KEY = "lingganxiang.custom-themes.v1";

  const elements = {
    settingsToggle: document.querySelector("#settingsToggle"),
    fullscreenToggle: document.querySelector("#fullscreenToggle"),
    settingsPanel: document.querySelector("#settingsPanel"),
    closeSettingsButton: document.querySelector("#closeSettingsButton"),
    themeChoices: document.querySelector("#themeChoices"),
    paletteChoices: document.querySelector("#paletteChoices"),
    themeLabToggle: document.querySelector("#themeLabToggle"),
    themeLab: document.querySelector("#themeLab"),
    customAccent: document.querySelector("#customAccent"),
    customBackground: document.querySelector("#customBackground"),
    customCard: document.querySelector("#customCard"),
    customBlur: document.querySelector("#customBlur"),
    customBlurValue: document.querySelector("#customBlurValue"),
    customPanelOpacity: document.querySelector("#customPanelOpacity"),
    customPanelOpacityValue: document.querySelector("#customPanelOpacityValue"),
    customCardOpacity: document.querySelector("#customCardOpacity"),
    customCardOpacityValue: document.querySelector("#customCardOpacityValue"),
    customHighlight: document.querySelector("#customHighlight"),
    customHighlightValue: document.querySelector("#customHighlightValue"),
    customRadius: document.querySelector("#customRadius"),
    customRadiusValue: document.querySelector("#customRadiusValue"),
    customOverlay: document.querySelector("#customOverlay"),
    customOverlayValue: document.querySelector("#customOverlayValue"),
    customMotion: document.querySelector("#customMotion"),
    customMotionValue: document.querySelector("#customMotionValue"),
    densityChoices: document.querySelector("#densityChoices"),
    resetThemeButton: document.querySelector("#resetThemeButton"),
    saveThemeButton: document.querySelector("#saveThemeButton"),
    exportThemeButton: document.querySelector("#exportThemeButton"),
    importThemeButton: document.querySelector("#importThemeButton"),
    themeImportFile: document.querySelector("#themeImportFile"),
    savedThemes: document.querySelector("#savedThemes"),
    wallpaperGrid: document.querySelector("#wallpaperGrid"),
    wallpaperFile: document.querySelector("#wallpaperFile"),
    wallpaperBlurChoices: document.querySelector("#wallpaperBlurChoices"),
    wallpaperBlurRangeWrap: document.querySelector("#wallpaperBlurRangeWrap"),
    wallpaperBlurRange: document.querySelector("#wallpaperBlurRange"),
    wallpaperBlurValue: document.querySelector("#wallpaperBlurValue"),
    wallpaperStatus: document.querySelector("#wallpaperStatus"),
    wallpaperLayer: document.querySelector("#wallpaperLayer"),
    glassChoices: document.querySelector("#glassChoices"),
    settingsProjectCount: document.querySelector("#settingsProjectCount"),
    settingsTaskCount: document.querySelector("#settingsTaskCount"),
    settingsIdeaCount: document.querySelector("#settingsIdeaCount"),
    themeColor: document.querySelector('meta[name="theme-color"]'),
  };

  const systemThemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  let appearance = { ...defaultAppearance };
  let wallpaperRecords = [];
  let thumbnailUrls = [];
  let activeWallpaperUrl = null;
  let settingsCloseTimer = null;
  let appearanceSaveTimer = null;

  function makeId() {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }
    return `wallpaper-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function parseStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function loadAppearance() {
    const saved = parseStorage(APPEARANCE_KEY);
    const savedTheme = localStorage.getItem(THEME_KEY);
    appearance = {
      ...defaultAppearance,
      ...(saved && typeof saved === "object" ? saved : {}),
      custom: {
        ...defaultAppearance.custom,
        ...(saved?.custom && typeof saved.custom === "object"
          ? saved.custom
          : {}),
      },
    };
    if (!["system", "light", "dark"].includes(appearance.themeMode)) {
      appearance.themeMode =
        savedTheme === "light" || savedTheme === "dark"
          ? savedTheme
          : "system";
    }
    if (!["theme", "custom"].includes(appearance.wallpaperType)) {
      appearance.wallpaperType = "theme";
    }
    if (!["sage", "ocean", "indigo", "warm", "custom"].includes(appearance.palette)) {
      appearance.palette = "sage";
    }
    if (!["clear", "standard", "dense"].includes(appearance.glass)) {
      appearance.glass = "standard";
    }
    appearance.wallpaperBlur = Math.max(
      0,
      Math.min(24, Number(appearance.wallpaperBlur) || 0),
    );
    const custom = appearance.custom;
    ["accent", "background", "card"].forEach((key) => {
      if (!/^#[0-9a-f]{6}$/i.test(custom[key])) {
        custom[key] = defaultAppearance.custom[key];
      }
    });
    custom.blur = Math.max(6, Math.min(30, Number(custom.blur) || 18));
    custom.panelOpacity = Math.max(
      45,
      Math.min(95, Number(custom.panelOpacity) || 72),
    );
    custom.cardOpacity = Math.max(
      45,
      Math.min(95, Number(custom.cardOpacity) || 78),
    );
    custom.highlight = Math.max(
      5,
      Math.min(80, Number(custom.highlight) || 46),
    );
    custom.radius = Math.max(4, Math.min(32, Number(custom.radius) || 18));
    custom.density = ["compact", "standard", "relaxed"].includes(custom.density)
      ? custom.density
      : "standard";
    custom.overlay = Math.max(0, Math.min(80, Number(custom.overlay) || 30));
    custom.motion = Math.max(40, Math.min(140, Number(custom.motion) || 100));
  }

  function saveAppearance() {
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance));
    localStorage.setItem(THEME_KEY, appearance.themeMode);
  }

  function resolvedTheme() {
    if (appearance.themeMode === "system") {
      return systemThemeQuery.matches ? "dark" : "light";
    }
    return appearance.themeMode;
  }

  function syncThemeColor() {
    const pageColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--page")
      .trim();
    elements.themeColor.content =
      pageColor || (resolvedTheme() === "dark" ? "#1b1917" : "#f2ecdf");
  }

  function adjustHex(hex, target, amount) {
    const parse = (value) => [
      parseInt(value.slice(1, 3), 16),
      parseInt(value.slice(3, 5), 16),
      parseInt(value.slice(5, 7), 16),
    ];
    const source = parse(hex);
    const destination = parse(target);
    return `#${source
      .map((channel, index) =>
        Math.round(channel + (destination[index] - channel) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  }

  const customVariableNames = [
    "--accent",
    "--accent-deep",
    "--accent-soft",
    "--nav-active-bg",
    "--page",
    "--page-deep",
    "--paper",
    "--paper-soft",
    "--paper-strong",
    "--ink",
    "--ink-soft",
    "--muted",
    "--muted-light",
    "--line",
    "--line-strong",
    "--sage",
    "--sage-soft",
    "--panel",
    "--panel-soft",
    "--panel-ink",
    "--panel-muted",
    "--glass-blur",
    "--glass-panel-bg",
    "--glass-panel-strong",
    "--glass-card-bg",
    "--glass-control-bg",
    "--glass-highlight",
    "--custom-card-radius",
    "--wallpaper-overlay-alpha",
    "--motion-scale",
  ];

  function clearCustomAppearance() {
    document.documentElement.classList.remove("has-custom-theme");
    document.documentElement.removeAttribute("data-density");
    customVariableNames.forEach((name) => {
      document.documentElement.style.removeProperty(name);
    });
  }

  function applyCustomAppearance({ persist = true } = {}) {
    if (appearance.palette !== "custom") {
      clearCustomAppearance();
      if (persist) {
        saveAppearance();
      }
      return;
    }
    const custom = appearance.custom;
    const root = document.documentElement;
    const accentDeep = adjustHex(custom.accent, "#000000", 0.22);
    const pageDeep = adjustHex(custom.background, "#000000", 0.055);
    const paperSoft = adjustHex(custom.card, "#d7cdbf", 0.1);
    const paperStrong = adjustHex(custom.card, "#9c8e7d", 0.13);
    root.classList.add("has-custom-theme");
    root.dataset.density = custom.density;
    root.dataset.palette = "custom";
    root.style.setProperty("--accent", custom.accent);
    root.style.setProperty("--accent-deep", accentDeep);
    root.style.setProperty(
      "--accent-soft",
      adjustHex(custom.accent, "#ffffff", 0.76),
    );
    root.style.setProperty("--nav-active-bg", accentDeep);
    root.style.setProperty("--page", custom.background);
    root.style.setProperty("--page-deep", pageDeep);
    root.style.setProperty("--paper", custom.card);
    root.style.setProperty("--paper-soft", paperSoft);
    root.style.setProperty("--paper-strong", paperStrong);
    const isDark = resolvedTheme() === "dark";
    root.style.setProperty("--ink", isDark ? "#f1f5f2" : "#1e2925");
    root.style.setProperty("--ink-soft", isDark ? "#d1dad3" : "#44534c");
    root.style.setProperty("--muted", isDark ? "#a5b0a8" : "#69776f");
    root.style.setProperty("--muted-light", isDark ? "#7b877f" : "#93a098");
    root.style.setProperty(
      "--line",
      isDark ? "rgba(239, 247, 241, 0.13)" : "rgba(37, 55, 46, 0.13)",
    );
    root.style.setProperty(
      "--line-strong",
      isDark ? "rgba(239, 247, 241, 0.23)" : "rgba(37, 55, 46, 0.23)",
    );
    root.style.setProperty("--sage", custom.accent);
    root.style.setProperty(
      "--sage-soft",
      adjustHex(custom.accent, "#ffffff", 0.76),
    );
    root.style.setProperty(
      "--panel",
      isDark ? "#101512" : adjustHex(custom.background, "#1f2824", 0.82),
    );
    root.style.setProperty("--panel-soft", isDark ? "#1d2521" : "#2d3731");
    root.style.setProperty("--panel-ink", "#f8fbf7");
    root.style.setProperty("--panel-muted", "#b3c0b8");
    root.style.setProperty("--glass-blur", `${custom.blur}px`);
    root.style.setProperty(
      "--glass-panel-bg",
      `color-mix(in srgb, var(--paper) ${custom.panelOpacity}%, transparent)`,
    );
    root.style.setProperty(
      "--glass-panel-strong",
      `color-mix(in srgb, var(--paper) ${Math.min(
        95,
        custom.panelOpacity + 12,
      )}%, transparent)`,
    );
    root.style.setProperty(
      "--glass-card-bg",
      `color-mix(in srgb, var(--paper) ${custom.cardOpacity}%, transparent)`,
    );
    root.style.setProperty(
      "--glass-control-bg",
      `color-mix(in srgb, var(--paper) ${Math.max(
        45,
        custom.cardOpacity - 10,
      )}%, transparent)`,
    );
    root.style.setProperty(
      "--glass-highlight",
      `rgba(255, 255, 255, ${custom.highlight / 100})`,
    );
    root.style.setProperty("--custom-card-radius", `${custom.radius}px`);
    root.style.setProperty(
      "--wallpaper-overlay-alpha",
      `${custom.overlay}%`,
    );
    root.style.setProperty("--motion-scale", String(custom.motion / 100));
    syncThemeColor();
    syncCustomControls();
    if (persist) {
      saveAppearance();
    }
  }

  function syncCustomControls() {
    const custom = appearance.custom;
    elements.customAccent.value = custom.accent;
    elements.customBackground.value = custom.background;
    elements.customCard.value = custom.card;
    elements.customBlur.value = String(custom.blur);
    elements.customPanelOpacity.value = String(custom.panelOpacity);
    elements.customCardOpacity.value = String(custom.cardOpacity);
    elements.customHighlight.value = String(custom.highlight);
    elements.customRadius.value = String(custom.radius);
    elements.customOverlay.value = String(custom.overlay);
    elements.customMotion.value = String(custom.motion);
    elements.customBlurValue.textContent = `${custom.blur}px`;
    elements.customPanelOpacityValue.textContent = `${custom.panelOpacity}%`;
    elements.customCardOpacityValue.textContent = `${custom.cardOpacity}%`;
    elements.customHighlightValue.textContent = `${custom.highlight}%`;
    elements.customRadiusValue.textContent = `${custom.radius}px`;
    elements.customOverlayValue.textContent = `${custom.overlay}%`;
    elements.customMotionValue.textContent = `${custom.motion}%`;
    elements.densityChoices
      .querySelectorAll("[data-density]")
      .forEach((button) => {
        button.classList.toggle(
          "is-active",
          button.dataset.density === custom.density,
        );
      });
  }

  function scheduleAppearanceSave() {
    window.clearTimeout(appearanceSaveTimer);
    appearanceSaveTimer = window.setTimeout(() => {
      saveAppearance();
    }, 180);
  }

  function applyPalette(palette, { persist = true } = {}) {
    appearance.palette = ["sage", "ocean", "indigo", "warm", "custom"].includes(palette)
      ? palette
      : "sage";
    if (appearance.palette === "custom") {
      applyCustomAppearance({ persist: false });
    } else {
      clearCustomAppearance();
      document.documentElement.dataset.palette = appearance.palette;
    }
    elements.paletteChoices
      .querySelectorAll("[data-palette-option]")
      .forEach((button) => {
        const active = button.dataset.paletteOption === appearance.palette;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    syncThemeColor();
    if (persist) {
      saveAppearance();
    }
  }

  function applyThemeMode(mode, { persist = true } = {}) {
    appearance.themeMode = ["system", "light", "dark"].includes(mode)
      ? mode
      : "system";
    const actualTheme = resolvedTheme();
    document.documentElement.dataset.theme = actualTheme;
    syncThemeColor();
    elements.themeChoices.querySelectorAll("[data-theme-mode]").forEach((button) => {
      const active = button.dataset.themeMode === appearance.themeMode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (appearance.palette === "custom") {
      applyCustomAppearance({ persist: false });
    }
    if (persist) {
      saveAppearance();
    }
    renderWallpaperGrid();
  }

  function applyGlassLevel(level, { persist = true } = {}) {
    appearance.glass = ["clear", "standard", "dense"].includes(level)
      ? level
      : "standard";
    document.documentElement.dataset.glass = appearance.glass;
    elements.glassChoices.querySelectorAll("[data-glass-level]").forEach((button) => {
      const active = button.dataset.glassLevel === appearance.glass;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (appearance.palette === "custom" && persist) {
      appearance.custom.blur =
        appearance.glass === "clear"
          ? 12
          : appearance.glass === "dense"
            ? 26
            : 18;
      applyCustomAppearance({ persist: false });
    }
    if (persist) {
      saveAppearance();
    }
  }

  function openWallpaperDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(WALLPAPER_STORE)) {
          database.createObjectStore(WALLPAPER_STORE, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function readAllWallpapers() {
    const database = await openWallpaperDb();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(WALLPAPER_STORE, "readonly");
      const request = transaction.objectStore(WALLPAPER_STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => database.close();
    });
  }

  async function putWallpaper(record) {
    const database = await openWallpaperDb();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(WALLPAPER_STORE, "readwrite");
      transaction.objectStore(WALLPAPER_STORE).put(record);
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async function deleteWallpaperRecord(id) {
    const database = await openWallpaperDb();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(WALLPAPER_STORE, "readwrite");
      transaction.objectStore(WALLPAPER_STORE).delete(id);
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async function clearWallpaperRecords() {
    const database = await openWallpaperDb();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(WALLPAPER_STORE, "readwrite");
      transaction.objectStore(WALLPAPER_STORE).clear();
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => reject(transaction.error);
    });
  }

  function revokeThumbnailUrls() {
    thumbnailUrls.forEach((url) => URL.revokeObjectURL(url));
    thumbnailUrls = [];
  }

  function selectedWallpaperRecord() {
    if (appearance.wallpaperType !== "custom") {
      return null;
    }
    return (
      wallpaperRecords.find((record) => record.id === appearance.wallpaperId) ||
      null
    );
  }

  function applyActiveWallpaper() {
    if (activeWallpaperUrl) {
      URL.revokeObjectURL(activeWallpaperUrl);
      activeWallpaperUrl = null;
    }
    const record = selectedWallpaperRecord();
    if (!record?.blob) {
      const wasCustom = appearance.wallpaperType === "custom";
      appearance.wallpaperType = "theme";
      appearance.wallpaperId = null;
      document.body.classList.remove(
        "has-custom-wallpaper",
        "wallpaper-is-blurred",
      );
      elements.wallpaperLayer.style.removeProperty("--wallpaper-image");
      elements.wallpaperLayer.style.setProperty("--wallpaper-blur", "0px");
      updateWallpaperControls();
      if (wasCustom) {
        saveAppearance();
        renderWallpaperGrid();
      }
      return;
    }

    activeWallpaperUrl = URL.createObjectURL(record.blob);
    document.body.classList.add("has-custom-wallpaper");
    document.body.classList.toggle(
      "wallpaper-is-blurred",
      appearance.wallpaperBlur > 0,
    );
    elements.wallpaperLayer.style.setProperty(
      "--wallpaper-image",
      `url("${activeWallpaperUrl}")`,
    );
    elements.wallpaperLayer.style.setProperty(
      "--wallpaper-blur",
      `${appearance.wallpaperBlur}px`,
    );
    updateWallpaperControls();
  }

  function updateWallpaperControls() {
    const isCustom = appearance.wallpaperType === "custom";
    const isBlurred = appearance.wallpaperBlur > 0;
    elements.wallpaperBlurChoices
      .querySelectorAll("[data-wallpaper-blur]")
      .forEach((button) => {
        const buttonBlur = Number(button.dataset.wallpaperBlur);
        const active = isCustom
          ? buttonBlur === 0
            ? !isBlurred
            : isBlurred
          : false;
        button.classList.toggle("is-active", active);
        button.disabled = !isCustom;
        button.setAttribute("aria-pressed", String(active));
      });
    elements.wallpaperBlurRangeWrap.hidden = !isCustom || !isBlurred;
    elements.wallpaperBlurRange.value = String(
      appearance.wallpaperBlur > 0 ? appearance.wallpaperBlur : 10,
    );
    elements.wallpaperBlurValue.textContent = `${
      appearance.wallpaperBlur > 0 ? appearance.wallpaperBlur : 10
    }px`;

    const record = selectedWallpaperRecord();
    elements.wallpaperStatus.textContent = record
      ? `当前使用：${record.name}`
      : `当前使用：${resolvedTheme() === "dark" ? "炭纸" : "暖纸"}默认背景`;
  }

  function buildBuiltInWallpaper(kind) {
    const selected =
      appearance.wallpaperType === "theme" &&
      resolvedTheme() === (kind === "charcoal" ? "dark" : "light");
    const option = createElement(
      "div",
      `wallpaper-option${selected ? " is-selected" : ""}`,
    );
    option.dataset.wallpaperKind = kind;
    const button = createElement("button", "wallpaper-select");
    button.type = "button";
    button.dataset.wallpaperSelect = kind;
    button.dataset.label = kind === "charcoal" ? "炭纸" : "暖纸";
    button.setAttribute("aria-label", `使用${button.dataset.label}背景`);
    option.append(button);
    return option;
  }

  function buildCustomWallpaper(record) {
    const option = createElement(
      "div",
      `wallpaper-option${
        appearance.wallpaperType === "custom" &&
        appearance.wallpaperId === record.id
          ? " is-selected"
          : ""
      }`,
    );
    option.dataset.wallpaperKind = "custom";
    option.dataset.wallpaperId = record.id;

    const thumbnailUrl = URL.createObjectURL(record.thumbnail || record.blob);
    thumbnailUrls.push(thumbnailUrl);
    const button = createElement("button", "wallpaper-select");
    button.type = "button";
    button.dataset.wallpaperSelect = record.id;
    button.dataset.label = record.name;
    button.style.backgroundImage = `url("${thumbnailUrl}")`;
    button.setAttribute("aria-label", `使用壁纸 ${record.name}`);

    const remove = createElement("button", "wallpaper-delete");
    remove.type = "button";
    remove.dataset.wallpaperDelete = record.id;
    remove.setAttribute("aria-label", `删除壁纸 ${record.name}`);
    remove.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"></path></svg>';
    option.append(button, remove);
    return option;
  }

  function renderWallpaperGrid() {
    revokeThumbnailUrls();
    elements.wallpaperGrid.replaceChildren(
      buildBuiltInWallpaper("warm"),
      buildBuiltInWallpaper("charcoal"),
    );
    wallpaperRecords
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .forEach((record) => {
        elements.wallpaperGrid.append(buildCustomWallpaper(record));
      });
    const add = createElement("div", "wallpaper-option wallpaper-add");
    const addButton = createElement("button", "wallpaper-select");
    addButton.type = "button";
    addButton.dataset.wallpaperAdd = "true";
    addButton.innerHTML = '<span aria-hidden="true">＋</span>';
    addButton.setAttribute("aria-label", "添加自定义壁纸");
    add.append(addButton);
    elements.wallpaperGrid.append(add);
    updateWallpaperControls();
  }

  async function reloadWallpapers() {
    try {
      wallpaperRecords = await readAllWallpapers();
    } catch (error) {
      console.error("读取壁纸失败：", error);
      wallpaperRecords = [];
      elements.wallpaperStatus.textContent =
        "自定义壁纸存储暂不可用，默认背景仍可正常使用。";
    }
    renderWallpaperGrid();
    applyActiveWallpaper();
  }

  async function fileToProcessedRecord(file) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("请选择 JPG、PNG 或 WebP 图片");
    }
    if (file.size > MAX_SOURCE_SIZE) {
      throw new Error("图片不能超过 30MB");
    }

    const bitmap = await createImageBitmap(file);
    const maxDimension = 2560;
    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.84),
    );

    const thumbScale = Math.min(1, 420 / Math.max(width, height));
    const thumbCanvas = document.createElement("canvas");
    thumbCanvas.width = Math.max(1, Math.round(width * thumbScale));
    thumbCanvas.height = Math.max(1, Math.round(height * thumbScale));
    thumbCanvas
      .getContext("2d")
      .drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
    const thumbnail = await new Promise((resolve) =>
      thumbCanvas.toBlob(resolve, "image/webp", 0.78),
    );
    bitmap.close();

    if (!blob || !thumbnail) {
      throw new Error("图片处理失败，请换一张图片重试");
    }

    return {
      id: makeId(),
      name:
        file.name.replace(/\.[^.]+$/, "").slice(0, 40) || "自定义壁纸",
      createdAt: new Date().toISOString(),
      width,
      height,
      type: "image/webp",
      blob,
      thumbnail,
    };
  }

  async function addWallpaper(file) {
    if (!file) {
      return;
    }
    if (wallpaperRecords.length >= MAX_WALLPAPERS) {
      elements.wallpaperStatus.textContent = `最多保存 ${MAX_WALLPAPERS} 张自定义壁纸。`;
      return;
    }
    elements.wallpaperStatus.textContent = "正在压缩并保存壁纸…";
    try {
      const record = await fileToProcessedRecord(file);
      await putWallpaper(record);
      wallpaperRecords = await readAllWallpapers();
      appearance.wallpaperType = "custom";
      appearance.wallpaperId = record.id;
      saveAppearance();
      renderWallpaperGrid();
      applyActiveWallpaper();
      elements.wallpaperStatus.textContent = `已添加并应用：${record.name}`;
    } catch (error) {
      console.error("添加壁纸失败：", error);
      elements.wallpaperStatus.textContent = `添加失败：${
        error.message || "无法读取图片"
      }`;
    } finally {
      elements.wallpaperFile.value = "";
    }
  }

  async function removeWallpaper(id) {
    const record = wallpaperRecords.find((item) => item.id === id);
    if (!record) {
      return;
    }
    if (!window.confirm(`删除壁纸“${record.name}”吗？`)) {
      return;
    }
    await deleteWallpaperRecord(id);
    if (appearance.wallpaperId === id) {
      appearance.wallpaperType = "theme";
      appearance.wallpaperId = null;
      saveAppearance();
    }
    wallpaperRecords = await readAllWallpapers();
    renderWallpaperGrid();
    applyActiveWallpaper();
  }

  function selectWallpaper(id) {
    if (id === "warm" || id === "charcoal") {
      appearance.wallpaperType = "theme";
      appearance.wallpaperId = null;
      applyThemeMode(id === "charcoal" ? "dark" : "light");
      applyActiveWallpaper();
      renderWallpaperGrid();
      return;
    }
    if (!wallpaperRecords.some((record) => record.id === id)) {
      return;
    }
    appearance.wallpaperType = "custom";
    appearance.wallpaperId = id;
    saveAppearance();
    renderWallpaperGrid();
    applyActiveWallpaper();
  }

  function setWallpaperBlur(value, { persist = true } = {}) {
    const blur = Math.max(0, Math.min(24, Number(value) || 0));
    appearance.wallpaperBlur = blur;
    if (persist) {
      saveAppearance();
    }
    applyActiveWallpaper();
    updateWallpaperControls();
  }

  function updateSettingsCounts() {
    const ideas = parseStorage(IDEAS_KEY);
    const workspace = parseStorage(WORKSPACE_KEY);
    const projectCount = Array.isArray(workspace?.projects)
      ? workspace.projects.length
      : 0;
    const taskCount = Array.isArray(workspace?.tasks)
      ? workspace.tasks.length
      : 0;
    const ideaCount = Array.isArray(ideas?.ideas) ? ideas.ideas.length : 0;
    elements.settingsProjectCount.textContent = String(projectCount);
    elements.settingsTaskCount.textContent = String(taskCount);
    elements.settingsIdeaCount.textContent = String(ideaCount);
  }

  function openSettings() {
    window.clearTimeout(settingsCloseTimer);
    elements.settingsPanel.hidden = false;
    elements.settingsPanel.classList.remove("is-closing");
    elements.settingsToggle.setAttribute("aria-expanded", "true");
    updateSettingsCounts();
    renderWallpaperGrid();
    requestAnimationFrame(() => {
      elements.settingsPanel.classList.add("is-open");
    });
    window.setTimeout(() => elements.closeSettingsButton.focus(), 80);
  }

  function closeSettings({ restoreFocus = true } = {}) {
    if (elements.settingsPanel.hidden) {
      return;
    }
    elements.settingsToggle.setAttribute("aria-expanded", "false");
    elements.settingsPanel.classList.remove("is-open");
    elements.settingsPanel.classList.add("is-closing");
    window.clearTimeout(settingsCloseTimer);
    settingsCloseTimer = window.setTimeout(() => {
      elements.settingsPanel.hidden = true;
      elements.settingsPanel.classList.remove("is-closing");
      if (restoreFocus) {
        elements.settingsToggle.focus();
      }
    }, 200);
  }

  function toggleSettings() {
    if (elements.settingsPanel.hidden) {
      openSettings();
    } else {
      closeSettings();
    }
  }

  function syncFullscreenState() {
    const isFullscreen = Boolean(document.fullscreenElement);
    document.documentElement.classList.toggle("is-app-fullscreen", isFullscreen);
    elements.fullscreenToggle.setAttribute(
      "aria-pressed",
      String(isFullscreen),
    );
    elements.fullscreenToggle.setAttribute(
      "aria-label",
      isFullscreen ? "退出全屏" : "进入全屏",
    );
    elements.fullscreenToggle.title = isFullscreen ? "退出全屏" : "进入全屏";
    const label = elements.fullscreenToggle.querySelector("span");
    if (label) {
      label.textContent = isFullscreen ? "退出全屏" : "全屏";
    }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.warn("全屏切换失败：", error);
    }
    syncFullscreenState();
  }

  async function exportAssets() {
    const records = await readAllWallpapers();
    return Promise.all(
      records.map(async (record) => ({
        id: record.id,
        name: record.name,
        createdAt: record.createdAt,
        width: record.width,
        height: record.height,
        type: record.type,
        dataUrl: await blobToDataUrl(record.blob),
        thumbnailDataUrl: await blobToDataUrl(record.thumbnail),
      })),
    );
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function dataUrlToBlob(dataUrl) {
    const response = await fetch(dataUrl);
    return response.blob();
  }

  function loadCustomThemes() {
    const saved = parseStorage(CUSTOM_THEMES_KEY);
    return Array.isArray(saved) ? saved : [];
  }

  function saveCustomThemes(themes) {
    localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(themes));
  }

  function cleanThemeName(value) {
    return String(value ?? "").trim().slice(0, 30);
  }

  function renderSavedThemes() {
    elements.savedThemes.replaceChildren();
    const themes = loadCustomThemes();
    if (themes.length === 0) {
      elements.savedThemes.append(
        createElement("span", "settings-note", "还没有保存的自定义主题。"),
      );
      return;
    }
    themes.forEach((theme, index) => {
      const chip = createElement("button", "saved-theme-chip", theme.name);
      chip.type = "button";
      chip.dataset.themeIndex = String(index);
      chip.title = "点击应用，右键删除";
      elements.savedThemes.append(chip);
    });
  }

  function updateCustomFromControl() {
    appearance.custom = {
      accent: elements.customAccent.value,
      background: elements.customBackground.value,
      card: elements.customCard.value,
      blur: Number(elements.customBlur.value),
      panelOpacity: Number(elements.customPanelOpacity.value),
      cardOpacity: Number(elements.customCardOpacity.value),
      highlight: Number(elements.customHighlight.value),
      radius: Number(elements.customRadius.value),
      density:
        elements.densityChoices.querySelector("[data-density].is-active")
          ?.dataset.density || "standard",
      overlay: Number(elements.customOverlay.value),
      motion: Number(elements.customMotion.value),
    };
    appearance.palette = "custom";
    applyPalette("custom", { persist: false });
    scheduleAppearanceSave();
  }

  function applySavedTheme(theme) {
    if (!theme?.appearance) {
      return;
    }
    const savedAppearance = theme.appearance;
    appearance = {
      ...appearance,
      ...savedAppearance,
      custom: {
        ...defaultAppearance.custom,
        ...(savedAppearance.custom || {}),
      },
    };
    saveAppearance();
    applyPalette(appearance.palette, { persist: false });
    applyThemeMode(appearance.themeMode, { persist: false });
    applyGlassLevel(appearance.glass, { persist: false });
    applyActiveWallpaper();
    renderSavedThemes();
  }

  function exportCurrentTheme() {
    const payload = {
      app: "灵感工作台",
      type: "appearance-theme",
      version: 1,
      appearance: {
        themeMode: appearance.themeMode,
        palette: appearance.palette,
        glass: appearance.glass,
        custom: currentCustomSnapshot(),
        wallpaperType: appearance.wallpaperType,
        wallpaperId: appearance.wallpaperId,
        wallpaperBlur: appearance.wallpaperBlur,
      },
    };
    const jsonText = JSON.stringify(payload, null, 2);
    if (window.AndroidBridge?.saveFile) {
      window.AndroidBridge.saveFile(
        "灵感工作台-主题.json",
        "application/json",
        jsonText,
      );
      return;
    }
    const blob = new Blob([jsonText], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "灵感工作台-主题.json";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function currentCustomSnapshot() {
    return { ...appearance.custom };
  }

  async function importThemeFile(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const imported = parsed?.appearance || parsed;
      if (!imported || typeof imported !== "object") {
        throw new Error("主题文件格式不正确");
      }
      localStorage.setItem(APPEARANCE_KEY, JSON.stringify(imported));
      loadAppearance();
      applyPalette(appearance.palette, { persist: false });
      applyThemeMode(appearance.themeMode, { persist: false });
      applyGlassLevel(appearance.glass, { persist: false });
      renderWallpaperGrid();
      applyActiveWallpaper();
      elements.wallpaperStatus.textContent = "主题已经导入并应用。";
    } catch (error) {
      console.error("主题导入失败：", error);
      elements.wallpaperStatus.textContent = `主题导入失败：${error.message}`;
    } finally {
      elements.themeImportFile.value = "";
    }
  }

  async function importAssets(records) {
    if (!Array.isArray(records)) {
      return;
    }
    await clearWallpaperRecords();
    for (const record of records.slice(0, MAX_WALLPAPERS)) {
      if (!record?.dataUrl) {
        continue;
      }
      const blob = await dataUrlToBlob(record.dataUrl);
      const thumbnail = record.thumbnailDataUrl
        ? await dataUrlToBlob(record.thumbnailDataUrl)
        : blob;
      await putWallpaper({
        id:
          typeof record.id === "string" && record.id ? record.id : makeId(),
        name:
          typeof record.name === "string"
            ? record.name.slice(0, 40)
            : "导入壁纸",
        createdAt: new Date().toISOString(),
        width: Number(record.width) || 0,
        height: Number(record.height) || 0,
        type: blob.type || "image/webp",
        blob,
        thumbnail,
      });
    }
    await reloadWallpapers();
  }

  function bindEvents() {
    elements.settingsToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleSettings();
    });
    elements.fullscreenToggle.addEventListener("click", toggleFullscreen);
    elements.closeSettingsButton.addEventListener("click", () => closeSettings());

    document.addEventListener("pointerdown", (event) => {
      if (
        !elements.settingsPanel.hidden &&
        !elements.settingsPanel.contains(event.target) &&
        !elements.settingsToggle.contains(event.target)
      ) {
        closeSettings({ restoreFocus: false });
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "F11") {
        event.preventDefault();
        toggleFullscreen();
        return;
      }
      if (event.key === "Escape" && !elements.settingsPanel.hidden) {
        event.preventDefault();
        closeSettings();
      }
    });
    document.addEventListener("fullscreenchange", syncFullscreenState);

    document.querySelector(".app-nav").addEventListener("click", () => {
      closeSettings({ restoreFocus: false });
    });

    elements.themeChoices.addEventListener("click", (event) => {
      const button = event.target.closest("[data-theme-mode]");
      if (button) {
        applyThemeMode(button.dataset.themeMode);
      }
    });

    elements.paletteChoices.addEventListener("click", (event) => {
      const button = event.target.closest("[data-palette-option]");
      if (button) {
        applyPalette(button.dataset.paletteOption);
      }
    });

    elements.themeLabToggle.addEventListener("click", () => {
      const open = elements.themeLab.hidden;
      elements.themeLab.hidden = !open;
      elements.themeLabToggle.setAttribute("aria-expanded", String(open));
    });

    [
      elements.customAccent,
      elements.customBackground,
      elements.customCard,
      elements.customBlur,
      elements.customPanelOpacity,
      elements.customCardOpacity,
      elements.customHighlight,
      elements.customRadius,
      elements.customOverlay,
      elements.customMotion,
    ].forEach((control) => {
      control.addEventListener("input", updateCustomFromControl);
    });

    elements.densityChoices.addEventListener("click", (event) => {
      const button = event.target.closest("[data-density]");
      if (!button) {
        return;
      }
      elements.densityChoices
        .querySelectorAll("[data-density]")
        .forEach((item) => item.classList.toggle("is-active", item === button));
      updateCustomFromControl();
    });

    elements.resetThemeButton.addEventListener("click", () => {
      appearance.custom = { ...defaultAppearance.custom };
      appearance.palette = "sage";
      appearance.glass = "standard";
      saveAppearance();
      applyPalette("sage", { persist: false });
      applyGlassLevel("standard", { persist: false });
      syncCustomControls();
    });

    elements.saveThemeButton.addEventListener("click", () => {
      const name = window.prompt("给这套主题起个名字：");
      const cleanName = cleanThemeName(name);
      if (!cleanName) {
        return;
      }
      const themes = loadCustomThemes();
      themes.push({
        name: cleanName,
        appearance: {
          themeMode: appearance.themeMode,
          palette: appearance.palette,
          glass: appearance.glass,
          custom: { ...appearance.custom },
          wallpaperType: appearance.wallpaperType,
          wallpaperId: appearance.wallpaperId,
          wallpaperBlur: appearance.wallpaperBlur,
        },
      });
      saveCustomThemes(themes.slice(-20));
      renderSavedThemes();
    });

    elements.savedThemes.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-theme-index]");
      if (!chip) {
        return;
      }
      const themes = loadCustomThemes();
      applySavedTheme(themes[Number(chip.dataset.themeIndex)]);
    });
    elements.savedThemes.addEventListener("contextmenu", (event) => {
      const chip = event.target.closest("[data-theme-index]");
      if (!chip) {
        return;
      }
      event.preventDefault();
      const themes = loadCustomThemes();
      const index = Number(chip.dataset.themeIndex);
      if (themes[index] && window.confirm(`删除主题“${themes[index].name}”吗？`)) {
        themes.splice(index, 1);
        saveCustomThemes(themes);
        renderSavedThemes();
      }
    });

    elements.exportThemeButton.addEventListener("click", exportCurrentTheme);
    elements.importThemeButton.addEventListener("click", () =>
      elements.themeImportFile.click(),
    );
    elements.themeImportFile.addEventListener("change", () => {
      const file = elements.themeImportFile.files?.[0];
      if (file) {
        importThemeFile(file);
      }
    });

    elements.glassChoices.addEventListener("click", (event) => {
      const button = event.target.closest("[data-glass-level]");
      if (button) {
        applyGlassLevel(button.dataset.glassLevel);
      }
    });

    elements.wallpaperGrid.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-wallpaper-delete]");
      if (remove) {
        removeWallpaper(remove.dataset.wallpaperDelete);
        return;
      }
      if (event.target.closest("[data-wallpaper-add]")) {
        elements.wallpaperFile.click();
        return;
      }
      const select = event.target.closest("[data-wallpaper-select]");
      if (select) {
        selectWallpaper(select.dataset.wallpaperSelect);
      }
    });

    elements.wallpaperFile.addEventListener("change", () => {
      addWallpaper(elements.wallpaperFile.files?.[0]);
    });

    elements.wallpaperBlurChoices.addEventListener("click", (event) => {
      const button = event.target.closest("[data-wallpaper-blur]");
      if (button && !button.disabled) {
        setWallpaperBlur(button.dataset.wallpaperBlur);
      }
    });

    elements.wallpaperBlurRange.addEventListener("input", () => {
      setWallpaperBlur(elements.wallpaperBlurRange.value);
    });

    systemThemeQuery.addEventListener("change", () => {
      if (appearance.themeMode === "system") {
        applyThemeMode("system", { persist: false });
      }
    });

    window.addEventListener("settings:refresh", () => {
      loadAppearance();
      applyPalette(appearance.palette, { persist: false });
      applyThemeMode(appearance.themeMode, { persist: false });
      applyGlassLevel(appearance.glass, { persist: false });
      reloadWallpapers();
      updateSettingsCounts();
      syncCustomControls();
      renderSavedThemes();
    });
    window.addEventListener("storage", (event) => {
      if (event.key === WORKSPACE_KEY || event.key === IDEAS_KEY) {
        updateSettingsCounts();
      }
    });
    window.addEventListener("workbench:refresh", updateSettingsCounts);
    window.addEventListener("ideas:refresh", updateSettingsCounts);
  }

  async function initialize() {
    loadAppearance();
    bindEvents();
    applyPalette(appearance.palette, { persist: false });
    applyThemeMode(appearance.themeMode, { persist: false });
    applyGlassLevel(appearance.glass, { persist: false });
    updateSettingsCounts();
    syncCustomControls();
    renderSavedThemes();
    window.workbenchSettings = {
      exportAssets,
      importAssets,
      refresh: async () => {
        loadAppearance();
        applyPalette(appearance.palette, { persist: false });
        applyThemeMode(appearance.themeMode, { persist: false });
        applyGlassLevel(appearance.glass, { persist: false });
        syncCustomControls();
        renderSavedThemes();
        await reloadWallpapers();
      },
    };
    await reloadWallpapers();
  }

  initialize().catch((error) => {
    console.error("初始化设置失败：", error);
  });
})();
