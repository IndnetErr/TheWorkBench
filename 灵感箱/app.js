(() => {
  "use strict";

  if (window.AndroidBridge) {
    document.documentElement.classList.add("android-app");
  }

  const STORAGE_KEY = "lingganxiang.ideas.v1";
  const THEME_KEY = "lingganxiang.theme.v1";
  const MAX_TAGS = 8;

  const elements = {
    captureForm: document.querySelector("#captureForm"),
    ideaInput: document.querySelector("#ideaInput"),
    tagInput: document.querySelector("#tagInput"),
    composerTags: document.querySelector("#composerTags"),
    charCount: document.querySelector("#charCount"),
    saveIdeaButton: document.querySelector("#saveIdeaButton"),
    tagSuggestions: document.querySelector("#tagSuggestions"),
    totalCount: document.querySelector("#totalCount"),
    organizedCount: document.querySelector("#organizedCount"),
    sproutingCount: document.querySelector("#sproutingCount"),
    todayLabel: document.querySelector("#todayLabel"),
    searchInput: document.querySelector("#searchInput"),
    sortSelect: document.querySelector("#sortSelect"),
    randomButton: document.querySelector("#randomButton"),
    filterTabs: [...document.querySelectorAll(".filter-tab")],
    resultCount: document.querySelector("#resultCount"),
    tagFilterBar: document.querySelector("#tagFilterBar"),
    tagFilters: document.querySelector("#tagFilters"),
    ideaGrid: document.querySelector("#ideaGrid"),
    emptyState: document.querySelector("#emptyState"),
    emptyTitle: document.querySelector("#emptyTitle"),
    emptyText: document.querySelector("#emptyText"),
    emptyAction: document.querySelector("#emptyAction"),
    exportButton: document.querySelector("#exportButton"),
    importButton: document.querySelector("#importButton"),
    importFile: document.querySelector("#importFile"),
    themeToggle: document.querySelector("#themeToggle"),
    themeColor: document.querySelector('meta[name="theme-color"]'),
    footerDate: document.querySelector("#footerDate"),
    editDialog: document.querySelector("#editDialog"),
    editForm: document.querySelector("#editForm"),
    editContent: document.querySelector("#editContent"),
    editTagInput: document.querySelector("#editTagInput"),
    editTags: document.querySelector("#editTags"),
    editCharCount: document.querySelector("#editCharCount"),
    editDate: document.querySelector("#editDate"),
    editOrganized: document.querySelector("#editOrganized"),
    closeEditButton: document.querySelector("#closeEditButton"),
    cancelEditButton: document.querySelector("#cancelEditButton"),
    randomDialog: document.querySelector("#randomDialog"),
    randomContent: document.querySelector("#randomContent"),
    randomTags: document.querySelector("#randomTags"),
    randomDate: document.querySelector("#randomDate"),
    closeRandomButton: document.querySelector("#closeRandomButton"),
    anotherRandomButton: document.querySelector("#anotherRandomButton"),
    organizeRandomButton: document.querySelector("#organizeRandomButton"),
    randomSproutButton: document.querySelector("#randomSproutButton"),
    sproutDialog: document.querySelector("#sproutDialog"),
    sproutForm: document.querySelector("#sproutForm"),
    sproutDialogTitle: document.querySelector("#sproutDialogTitle"),
    sproutContext: document.querySelector("#sproutContext"),
    sproutAction: document.querySelector("#sproutAction"),
    sproutNote: document.querySelector("#sproutNote"),
    sproutCharCount: document.querySelector("#sproutCharCount"),
    closeSproutButton: document.querySelector("#closeSproutButton"),
    cancelSproutButton: document.querySelector("#cancelSproutButton"),
    completeDialog: document.querySelector("#completeDialog"),
    completeForm: document.querySelector("#completeForm"),
    completeCurrentStep: document.querySelector("#completeCurrentStep"),
    nextSproutAction: document.querySelector("#nextSproutAction"),
    closeCompleteButton: document.querySelector("#closeCompleteButton"),
    finishSproutButton: document.querySelector("#finishSproutButton"),
    toast: document.querySelector("#toast"),
    toastMessage: document.querySelector("#toastMessage"),
    toastAction: document.querySelector("#toastAction"),
    toastClose: document.querySelector("#toastClose"),
  };

  const ui = {
    filter: "all",
    search: "",
    tag: null,
    sort: "newest",
  };

  let ideas = [];
  let composerTags = [];
  let editTags = [];
  let editingId = null;
  let sproutTargetId = null;
  let completionTargetId = null;
  let randomId = null;
  let loadWarning = "";
  let toastTimer = null;
  let toastActionHandler = null;

  function makeId() {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }
    return `idea-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function cleanTag(value) {
    return String(value ?? "")
      .trim()
      .replace(/^#+/, "")
      .replace(/\s+/g, " ")
      .slice(0, 18);
  }

  function uniqueTags(tags) {
    const seen = new Set();
    return (Array.isArray(tags) ? tags : [])
      .map(cleanTag)
      .filter((tag) => {
        const key = tag.toLocaleLowerCase("zh-CN");
        if (!tag || seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      })
      .slice(0, MAX_TAGS);
  }

  function safeDate(value, fallback = new Date().toISOString()) {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toISOString() : fallback;
  }

  function normalizeDateOnly(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return null;
    }
    const date = new Date(`${value}T00:00:00`);
    return Number.isFinite(date.getTime()) ? value : null;
  }

  function normalizeSprout(raw) {
    if (!raw || typeof raw !== "object") {
      return null;
    }

    const status = ["active", "paused", "done"].includes(raw.status)
      ? raw.status
      : "active";
    const nextAction =
      typeof raw.nextAction === "string"
        ? raw.nextAction.trim().slice(0, 100)
        : "";

    if (!nextAction && status !== "done") {
      return null;
    }

    const startedAt = safeDate(raw.startedAt);
    const steps = (Array.isArray(raw.steps) ? raw.steps : [])
      .map((step) => {
        const text =
          typeof step?.text === "string" ? step.text.trim().slice(0, 100) : "";
        if (!text) {
          return null;
        }
        return {
          id:
            typeof step.id === "string" && step.id.trim()
              ? step.id.trim()
              : makeId(),
          text,
          dueAt: normalizeDateOnly(step.dueAt),
          completedAt: safeDate(step.completedAt),
        };
      })
      .filter(Boolean)
      .slice(-100);

    return {
      status,
      nextAction,
      dueAt: normalizeDateOnly(raw.dueAt),
      note:
        typeof raw.note === "string" ? raw.note.trim().slice(0, 160) : "",
      startedAt,
      completedAt:
        status === "done"
          ? safeDate(raw.completedAt, new Date().toISOString())
          : null,
      steps,
    };
  }

  function normalizeIdea(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.content !== "string") {
      return null;
    }

    const content = raw.content.trim().slice(0, 2000);
    if (!content) {
      return null;
    }

    const createdAt = safeDate(raw.createdAt);
    const sprout = normalizeSprout(raw.sprout);
    return {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : makeId(),
      content,
      tags: uniqueTags(raw.tags),
      pinned: Boolean(raw.pinned),
      organized: Boolean(raw.organized) || Boolean(sprout),
      sprout,
      createdAt,
      updatedAt: safeDate(raw.updatedAt, createdAt),
    };
  }

  function normalizeIdeaList(list) {
    const seenIds = new Set();
    return (Array.isArray(list) ? list : [])
      .map(normalizeIdea)
      .filter(Boolean)
      .map((idea) => {
        if (seenIds.has(idea.id)) {
          idea.id = makeId();
        }
        seenIds.add(idea.id);
        return idea;
      });
  }

  function loadIdeas() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return [];
      }
      const parsed = JSON.parse(saved);
      const rawList = Array.isArray(parsed) ? parsed : parsed?.ideas;
      const normalized = normalizeIdeaList(rawList);
      if (Array.isArray(rawList) && normalized.length !== rawList.length) {
        loadWarning = "部分损坏的灵感未能读取";
      }
      return normalized;
    } catch (error) {
      console.error("读取灵感数据失败：", error);
      loadWarning = "灵感数据读取失败，已打开一个空箱子";
      return [];
    }
  }

  function persistIdeas() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          app: "灵感箱",
          version: 2,
          ideas,
        }),
      );
      return true;
    } catch (error) {
      console.error("保存灵感数据失败：", error);
      showToast("浏览器存储空间不足，刚才的更改可能无法保留");
      return false;
    }
  }

  function saveIdeas() {
    persistIdeas();
  }

  function stateHasWorkspace() {
    try {
      const parsed = JSON.parse(
        localStorage.getItem("lingganxiang.workbench.v1") || "null",
      );
      return Boolean(
        (Array.isArray(parsed?.projects) && parsed.projects.length > 0) ||
          (Array.isArray(parsed?.tasks) && parsed.tasks.length > 0),
      );
    } catch {
      return false;
    }
  }

  function getTagCounts() {
    const counts = new Map();
    ideas.forEach((idea) => {
      idea.tags.forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      });
    });
    return [...counts.entries()].sort((a, b) => {
      if (b[1] !== a[1]) {
        return b[1] - a[1];
      }
      return a[0].localeCompare(b[0], "zh-CN");
    });
  }

  function getVisibleIdeas() {
    const query = ui.search.trim().toLocaleLowerCase("zh-CN");
    const selectedTag = ui.tag?.toLocaleLowerCase("zh-CN");

    return ideas
      .filter((idea) => {
        if (ui.filter === "pinned" && !idea.pinned) {
          return false;
        }
        if (ui.filter === "inbox" && idea.organized) {
          return false;
        }
        if (ui.filter === "organized" && !idea.organized) {
          return false;
        }
        if (
          ui.filter === "sprouting" &&
          !["active", "paused"].includes(idea.sprout?.status)
        ) {
          return false;
        }
        if (ui.filter === "sprouted" && idea.sprout?.status !== "done") {
          return false;
        }
        if (
          selectedTag &&
          !idea.tags.some((tag) => tag.toLocaleLowerCase("zh-CN") === selectedTag)
        ) {
          return false;
        }
        if (!query) {
          return true;
        }
        const searchText = `${idea.content} ${idea.tags.join(" ")} ${
          idea.sprout?.nextAction || ""
        } ${idea.sprout?.note || ""}`.toLocaleLowerCase("zh-CN");
        return searchText.includes(query);
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) {
          return a.pinned ? -1 : 1;
        }
        if (ui.sort === "updated") {
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        }
        if (ui.sort === "oldest") {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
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

  function createIconButton(className, action, label, iconMarkup) {
    const button = createElement("button", className);
    button.type = "button";
    button.dataset.action = action;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML = iconMarkup;
    return button;
  }

  function relativeTime(isoDate) {
    const timestamp = new Date(isoDate).getTime();
    const delta = Date.now() - timestamp;
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (!Number.isFinite(timestamp)) {
      return "时间未知";
    }
    if (delta < minute) {
      return "刚刚";
    }
    if (delta < hour) {
      return `${Math.floor(delta / minute)} 分钟前`;
    }
    if (delta < day) {
      return `${Math.floor(delta / hour)} 小时前`;
    }
    if (delta < 7 * day) {
      return `${Math.floor(delta / day)} 天前`;
    }
    return new Intl.DateTimeFormat("zh-CN", {
      month: "short",
      day: "numeric",
    }).format(new Date(timestamp));
  }

  function fullDate(isoDate) {
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoDate));
  }

  function cardTilt(id) {
    let hash = 0;
    for (const character of id) {
      hash = (hash * 31 + character.charCodeAt(0)) % 1000;
    }
    return ((hash % 9) - 4) * 0.08;
  }

  function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function resolveDueDate(preset) {
    if (preset === "none") {
      return null;
    }
    const date = new Date();
    if (preset === "week") {
      date.setDate(date.getDate() + ((7 - date.getDay()) % 7));
    }
    return localDateString(date);
  }

  function getDueLabel(dueAt) {
    if (!dueAt) {
      return { text: "暂不设期限", isOverdue: false };
    }

    const today = localDateString();
    const dayMilliseconds = 24 * 60 * 60 * 1000;
    const difference = Math.round(
      (new Date(`${dueAt}T00:00:00`) - new Date(`${today}T00:00:00`)) /
        dayMilliseconds,
    );

    if (difference === 0) {
      return { text: "今天完成", isOverdue: false };
    }
    if (difference === 1) {
      return { text: "明天", isOverdue: false };
    }
    if (difference > 1) {
      return { text: `还有 ${difference} 天`, isOverdue: false };
    }
    return { text: `逾期 ${Math.abs(difference)} 天`, isOverdue: true };
  }

  function createSproutIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-8.5M12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5M12 15.5C12 11.5 9 9 5 9c0 4 3 6.5 7 6.5"></path></svg>';
  }

  function buildSproutPanel(idea) {
    const sprout = idea.sprout;
    const isPaused = sprout.status === "paused";
    const isDone = sprout.status === "done";
    const panel = createElement(
      "section",
      `sprout-panel${isPaused ? " is-paused" : ""}${isDone ? " is-done" : ""}`,
    );
    panel.setAttribute("aria-label", isDone ? "已完成发芽" : "灵感发芽进度");

    const header = createElement("div", "sprout-panel-header");
    const heading = createElement("span");
    heading.innerHTML = `${createSproutIcon()}<span>${
      isDone ? "已经发芽" : isPaused ? "暂时停一停" : "正在发芽"
    }</span>`;
    const count = createElement(
      "span",
      "",
      sprout.steps.length > 0 ? `${sprout.steps.length} 步完成` : "第一步",
    );
    header.append(heading, count);
    panel.append(header);

    if (isDone) {
      const completedText = createElement(
        "p",
        "sprout-completed-count",
        sprout.steps.length > 0
          ? `这条灵感已经走完了 ${sprout.steps.length} 个小步骤。`
          : "这条灵感已经发芽完成。",
      );
      const restartRow = createElement("div", "sprout-panel-footer");
      restartRow.append(completedText);
      const restartButton = createElement(
        "button",
        "sprout-mini-button",
        "重新发芽",
      );
      restartButton.type = "button";
      restartButton.dataset.action = "start-sprout";
      restartRow.append(restartButton);
      panel.append(restartRow);
      return panel;
    }

    const next = createElement("p", "sprout-next", sprout.nextAction);
    panel.append(next);
    if (sprout.note) {
      panel.append(createElement("p", "sprout-note", sprout.note));
    }

    const footer = createElement("div", "sprout-panel-footer");
    const due = getDueLabel(sprout.dueAt);
    const dueLabel = createElement(
      "span",
      `sprout-due${due.isOverdue ? " is-overdue" : ""}`,
      due.text,
    );

    const actions = createElement("div", "sprout-actions");
    const adjustButton = createElement(
      "button",
      "sprout-mini-button",
      "调整",
    );
    adjustButton.type = "button";
    adjustButton.dataset.action = "start-sprout";

    const completeButton = createElement(
      "button",
      "sprout-mini-button is-primary",
      "完成这一步",
    );
    completeButton.type = "button";
    completeButton.dataset.action = "complete-sprout";

    const pauseButton = createElement(
      "button",
      "sprout-mini-button",
      isPaused ? "继续" : "暂停",
    );
    pauseButton.type = "button";
    pauseButton.dataset.action = "toggle-sprout-pause";
    actions.append(adjustButton, completeButton, pauseButton);
    footer.append(dueLabel, actions);
    panel.append(footer);
    return panel;
  }

  function buildIdeaCard(idea, index) {
    const article = createElement("article", "idea-card");
    article.dataset.id = idea.id;
    article.style.setProperty("--card-tilt", `${cardTilt(idea.id)}deg`);
    article.style.setProperty("--card-delay", `${Math.min(index * 35, 175)}ms`);

    if (idea.pinned) {
      article.classList.add("is-pinned");
    }

    const topLine = createElement("div", "card-topline");
    let statusElement;
    if (idea.sprout) {
      const statusClass =
        idea.sprout.status === "active"
          ? " is-sprouting"
          : idea.sprout.status === "paused"
            ? " is-paused"
            : " is-sprouted";
      const statusText =
        idea.sprout.status === "active"
          ? "发芽中"
          : idea.sprout.status === "paused"
            ? "暂停中"
            : "已发芽";
      statusElement = createElement(
        "span",
        `status-pill is-static${statusClass}`,
        statusText,
      );
    } else {
      statusElement = createElement(
        "button",
        `status-pill${idea.organized ? " is-organized" : ""}`,
        idea.organized ? "已整理" : "收件箱",
      );
      statusElement.type = "button";
      statusElement.dataset.action = "organize";
      statusElement.setAttribute(
        "aria-label",
        idea.organized ? "移回收件箱" : "标记为已整理",
      );
    }

    const pinButton = createIconButton(
      `pin-button${idea.pinned ? " is-pinned" : ""}`,
      "pin",
      idea.pinned ? "取消置顶" : "置顶这条灵感",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3.5h7l-1 5.8 3.1 3.1v1.1H13l-1 7-1-7H6.4v-1.1l3.1-3.1-1-5.8z"></path></svg>',
    );
    pinButton.setAttribute("aria-pressed", String(idea.pinned));

    topLine.append(statusElement, pinButton);

    const content = createElement("p", "card-content", idea.content);

    const cardTags = createElement("div", "card-tags");
    idea.tags.forEach((tag) => {
      const tagButton = createElement("button", "card-tag", `#${tag}`);
      tagButton.type = "button";
      tagButton.dataset.cardTag = tag;
      tagButton.title = `筛选标签：${tag}`;
      cardTags.append(tagButton);
    });

    const footer = createElement("footer", "card-footer");
    const time = createElement("time", "card-time", relativeTime(idea.createdAt));
    time.dateTime = idea.createdAt;
    time.title = fullDate(idea.createdAt);

    const actions = createElement("div", "card-actions");
    const editButton = createIconButton(
      "card-action",
      "edit",
      "编辑这条灵感",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5 4 4M4 20l4.3-1 11.2-11.2a1.8 1.8 0 0 0 0-2.5l-.8-.8a1.8 1.8 0 0 0-2.5 0L5 15.7 4 20z"></path></svg>',
    );
    const makeTaskButton = createIconButton(
      "card-action",
      "make-task",
      "安排为项目任务",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h7v12H4zM11 9h9v9h-9zM7.5 9v6M14 12h3M14 15h2"></path></svg>',
    );
    makeTaskButton.dataset.workbenchAction = "make-task";
    const deleteButton = createIconButton(
      "card-action",
      "delete",
      "删除这条灵感",
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9 7V4.5h6V7m-8.5 0 .8 13h9.4l.8-13M10 11v5M14 11v5"></path></svg>',
    );
    actions.append(editButton, makeTaskButton, deleteButton);
    footer.append(time, actions);

    article.append(topLine, content);
    if (idea.sprout) {
      article.append(buildSproutPanel(idea));
    }
    article.append(cardTags);
    if (!idea.sprout) {
      const startRow = createElement("div", "sprout-start-row");
      const startButton = createElement("button", "sprout-start");
      startButton.type = "button";
      startButton.dataset.action = "start-sprout";
      startButton.innerHTML = `${createSproutIcon()}<span>让它发芽</span>`;
      startRow.append(startButton);
      article.append(startRow);
    }
    article.append(footer);
    return article;
  }

  function renderIdeaGrid() {
    const visibleIdeas = getVisibleIdeas();
    const fragment = document.createDocumentFragment();
    visibleIdeas.forEach((idea, index) => {
      fragment.append(buildIdeaCard(idea, index));
    });
    elements.ideaGrid.replaceChildren(fragment);

    const hasFilter = ui.search.trim() || ui.tag || ui.filter !== "all";
    elements.resultCount.textContent = hasFilter
      ? `${visibleIdeas.length} / ${ideas.length} 条灵感`
      : `${ideas.length} 条灵感`;

    const hasCards = visibleIdeas.length > 0;
    elements.ideaGrid.hidden = !hasCards;
    elements.emptyState.hidden = hasCards;

    if (!hasCards) {
      if (ideas.length === 0) {
        elements.emptyTitle.textContent = "箱子还是空的";
        elements.emptyText.textContent =
          "把第一条半成品想法丢进来吧，这里不要求完整。";
        elements.emptyAction.textContent = "写第一条灵感";
        elements.emptyAction.dataset.mode = "capture";
      } else {
        elements.emptyTitle.textContent = "没有找到这类灵感";
        elements.emptyText.textContent =
          "试试换个关键词、切换到其他状态，或者清掉当前筛选。";
        elements.emptyAction.textContent = "清除筛选";
        elements.emptyAction.dataset.mode = "clear";
      }
    }

    elements.randomButton.disabled = ideas.length === 0;
  }

  function renderTagFilters() {
    const tagCounts = getTagCounts();
    elements.tagFilterBar.hidden = tagCounts.length === 0;
    elements.tagFilters.replaceChildren();

    tagCounts.forEach(([tag, count]) => {
      const button = createElement(
        "button",
        `tag-filter${ui.tag === tag ? " is-active" : ""}`,
        `#${tag} ${count}`,
      );
      button.type = "button";
      button.dataset.tag = tag;
      button.setAttribute("aria-pressed", String(ui.tag === tag));
      elements.tagFilters.append(button);
    });
  }

  function renderTagSuggestions() {
    elements.tagSuggestions.replaceChildren();
    getTagCounts().forEach(([tag]) => {
      const option = document.createElement("option");
      option.value = tag;
      elements.tagSuggestions.append(option);
    });
  }

  function renderStats() {
    elements.totalCount.textContent = String(ideas.length);
    elements.organizedCount.textContent = String(
      ideas.filter((idea) => idea.organized).length,
    );
    elements.sproutingCount.textContent = String(
      ideas.filter((idea) => idea.sprout?.status === "active").length,
    );
  }

  function renderFilterTabs() {
    elements.filterTabs.forEach((button) => {
      const isActive = button.dataset.filter === ui.filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function render() {
    renderStats();
    renderFilterTabs();
    renderTagFilters();
    renderTagSuggestions();
    renderIdeaGrid();
  }

  function renderComposerTags() {
    elements.composerTags.replaceChildren();
    composerTags.forEach((tag) => {
      const chip = createElement("span", "tag-chip", tag);
      const removeButton = createElement("button");
      removeButton.type = "button";
      removeButton.dataset.removeTag = tag;
      removeButton.setAttribute("aria-label", `移除标签 ${tag}`);
      removeButton.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"></path></svg>';
      chip.append(removeButton);
      elements.composerTags.append(chip);
    });
  }

  function renderEditTags() {
    elements.editTags.replaceChildren();
    editTags.forEach((tag) => {
      const chip = createElement("span", "tag-chip", tag);
      const removeButton = createElement("button");
      removeButton.type = "button";
      removeButton.dataset.removeEditTag = tag;
      removeButton.setAttribute("aria-label", `移除标签 ${tag}`);
      removeButton.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"></path></svg>';
      chip.append(removeButton);
      elements.editTags.append(chip);
    });
  }

  function updateComposerState() {
    const length = elements.ideaInput.value.length;
    elements.charCount.textContent = `${length} / 2000`;
    elements.saveIdeaButton.disabled = !elements.ideaInput.value.trim();

    elements.ideaInput.style.height = "auto";
    const nextHeight = Math.max(136, Math.min(elements.ideaInput.scrollHeight, 290));
    elements.ideaInput.style.height = `${nextHeight}px`;
  }

  function addComposerTag(rawValue) {
    const tag = cleanTag(rawValue);
    if (!tag) {
      return;
    }
    if (composerTags.length >= MAX_TAGS) {
      showToast(`每条灵感最多添加 ${MAX_TAGS} 个标签`);
      return;
    }
    const duplicate = composerTags.some(
      (item) => item.toLocaleLowerCase("zh-CN") === tag.toLocaleLowerCase("zh-CN"),
    );
    if (!duplicate) {
      composerTags.push(tag);
      renderComposerTags();
    }
    elements.tagInput.value = "";
  }

  function addEditTag(rawValue) {
    const tag = cleanTag(rawValue);
    if (!tag) {
      return;
    }
    if (editTags.length >= MAX_TAGS) {
      showToast(`每条灵感最多添加 ${MAX_TAGS} 个标签`);
      return;
    }
    const duplicate = editTags.some(
      (item) => item.toLocaleLowerCase("zh-CN") === tag.toLocaleLowerCase("zh-CN"),
    );
    if (!duplicate) {
      editTags.push(tag);
      renderEditTags();
    }
    elements.editTagInput.value = "";
  }

  function resetComposer() {
    elements.ideaInput.value = "";
    elements.tagInput.value = "";
    composerTags = [];
    renderComposerTags();
    updateComposerState();
  }

  function handleCapture(event) {
    event.preventDefault();
    const content = elements.ideaInput.value.trim();
    if (!content) {
      showToast("先写下一点内容，再收进箱子");
      elements.ideaInput.focus();
      return;
    }

    const now = new Date().toISOString();
    ideas.unshift({
      id: makeId(),
      content,
      tags: uniqueTags(composerTags),
      pinned: false,
      organized: false,
      sprout: null,
      createdAt: now,
      updatedAt: now,
    });

    saveIdeas();
    resetComposer();
    render();
    showToast("已经收进箱子，晚点再回来整理");
    elements.ideaInput.focus();
  }

  function findIdea(id) {
    return ideas.find((idea) => idea.id === id);
  }

  function togglePin(id) {
    const idea = findIdea(id);
    if (!idea) {
      return;
    }
    idea.pinned = !idea.pinned;
    saveIdeas();
    render();
    showToast(idea.pinned ? "已置顶" : "已取消置顶");
  }

  function toggleOrganized(id) {
    const idea = findIdea(id);
    if (!idea) {
      return;
    }
    idea.organized = !idea.organized;
    idea.updatedAt = new Date().toISOString();
    saveIdeas();
    render();
    showToast(idea.organized ? "已移入整理区" : "已放回收件箱");
  }

  function deleteIdea(id) {
    const index = ideas.findIndex((idea) => idea.id === id);
    if (index === -1) {
      return;
    }

    const [removedIdea] = ideas.splice(index, 1);
    saveIdeas();
    render();
    showToast("删掉了一条灵感", {
      actionLabel: "撤销",
      duration: 6000,
      onAction: () => {
        ideas.splice(Math.min(index, ideas.length), 0, removedIdea);
        saveIdeas();
        render();
        hideToast();
        showToast("已经恢复");
      },
    });
  }

  function openEditDialog(id) {
    const idea = findIdea(id);
    if (!idea) {
      return;
    }

    editingId = id;
    editTags = [...idea.tags];
    elements.editContent.value = idea.content;
    elements.editTagInput.value = "";
    elements.editOrganized.checked = Boolean(idea.sprout) || idea.organized;
    elements.editOrganized.disabled = Boolean(idea.sprout);
    elements.editDate.textContent = `收集于 ${fullDate(idea.createdAt)}`;
    elements.editCharCount.textContent = `${idea.content.length} / 2000`;
    renderEditTags();
    elements.editDialog.showModal();
    updateModalBodyState();
    window.setTimeout(() => elements.editContent.focus(), 50);
  }

  function closeEditDialog() {
    elements.editDialog.close();
  }

  function handleEditSubmit(event) {
    event.preventDefault();
    const idea = findIdea(editingId);
    if (!idea) {
      closeEditDialog();
      return;
    }

    const content = elements.editContent.value.trim();
    if (!content) {
      showToast("灵感内容不能为空");
      elements.editContent.focus();
      return;
    }

    idea.content = content;
    idea.tags = uniqueTags(editTags);
    idea.organized = idea.sprout ? true : elements.editOrganized.checked;
    idea.updatedAt = new Date().toISOString();
    saveIdeas();
    closeEditDialog();
    render();
    showToast("修改已经保存");
  }

  function setDuePreset(inputName, preset) {
    const input = document.querySelector(
      `input[name="${inputName}"][value="${preset}"]`,
    );
    if (input) {
      input.checked = true;
    }
  }

  function getDuePreset(inputName) {
    return (
      document.querySelector(`input[name="${inputName}"]:checked`)?.value ||
      "none"
    );
  }

  function duePresetFor(dueAt) {
    if (!dueAt) {
      return "none";
    }
    if (dueAt === resolveDueDate("today")) {
      return "today";
    }
    if (dueAt === resolveDueDate("week")) {
      return "week";
    }
    return "none";
  }

  function openSproutDialog(id) {
    const idea = findIdea(id);
    if (!idea) {
      return;
    }

    if (elements.randomDialog.open) {
      elements.randomDialog.close();
    }

    sproutTargetId = id;
    const existing = idea.sprout?.status === "done" ? null : idea.sprout;
    elements.sproutDialogTitle.textContent = existing
      ? "调整当前这一步"
      : "让这条灵感发芽";
    elements.sproutContext.textContent = idea.content;
    elements.sproutAction.value = existing?.nextAction || "";
    elements.sproutNote.value = existing?.note || "";
    elements.sproutCharCount.textContent = `${elements.sproutAction.value.length} / 100`;
    setDuePreset("sproutDue", duePresetFor(existing?.dueAt));
    elements.sproutDialog.querySelector('button[type="submit"]').textContent = existing
      ? "保存并继续"
      : "开始发芽";
    elements.sproutDialog.showModal();
    updateModalBodyState();
    window.setTimeout(() => elements.sproutAction.focus(), 50);
  }

  function handleSproutSubmit(event) {
    event.preventDefault();
    const idea = findIdea(sproutTargetId);
    if (!idea) {
      elements.sproutDialog.close();
      return;
    }

    const nextAction = elements.sproutAction.value.trim();
    if (!nextAction) {
      showToast("先写下最小的下一步");
      elements.sproutAction.focus();
      return;
    }

    const now = new Date().toISOString();
    const previous = idea.sprout?.status !== "done" ? idea.sprout : null;
    idea.sprout = {
      status: "active",
      nextAction,
      dueAt: resolveDueDate(getDuePreset("sproutDue")),
      note: elements.sproutNote.value.trim().slice(0, 160),
      startedAt: previous?.startedAt || now,
      completedAt: null,
      steps: previous?.steps || [],
    };
    idea.organized = true;
    idea.updatedAt = now;
    saveIdeas();
    elements.sproutDialog.close();
    render();
    showToast(previous ? "下一步已经调整好" : "种子开始发芽了");
  }

  function toggleSproutPause(id) {
    const idea = findIdea(id);
    if (!idea?.sprout || idea.sprout.status === "done") {
      return;
    }
    idea.sprout.status =
      idea.sprout.status === "active" ? "paused" : "active";
    idea.updatedAt = new Date().toISOString();
    saveIdeas();
    render();
    showToast(
      idea.sprout.status === "paused" ? "已经暂停，随时可以继续" : "继续发芽",
    );
  }

  function openCompleteDialog(id) {
    const idea = findIdea(id);
    if (!idea?.sprout || idea.sprout.status === "done") {
      return;
    }

    if (elements.randomDialog.open) {
      elements.randomDialog.close();
    }

    completionTargetId = id;
    elements.completeCurrentStep.textContent = idea.sprout.nextAction;
    elements.nextSproutAction.value = "";
    setDuePreset("nextSproutDue", "today");
    elements.completeDialog.showModal();
    updateModalBodyState();
    window.setTimeout(() => elements.nextSproutAction.focus(), 50);
  }

  function recordCurrentStep(idea) {
    const now = new Date().toISOString();
    if (idea.sprout.nextAction) {
      idea.sprout.steps.push({
        id: makeId(),
        text: idea.sprout.nextAction,
        dueAt: idea.sprout.dueAt,
        completedAt: now,
      });
    }
    return now;
  }

  function finishSprout(id, continueGrowing = false) {
    const idea = findIdea(id);
    if (!idea?.sprout || idea.sprout.status === "done") {
      return;
    }

    const nextAction = elements.nextSproutAction.value.trim();
    if (continueGrowing && !nextAction) {
      showToast("写下新的下一步，或者选择先收好");
      elements.nextSproutAction.focus();
      return;
    }

    const completedAt = recordCurrentStep(idea);
    if (continueGrowing) {
      idea.sprout.status = "active";
      idea.sprout.nextAction = nextAction;
      idea.sprout.dueAt = resolveDueDate(getDuePreset("nextSproutDue"));
      idea.sprout.completedAt = null;
    } else {
      idea.sprout.status = "done";
      idea.sprout.nextAction = "";
      idea.sprout.dueAt = null;
      idea.sprout.completedAt = completedAt;
    }
    idea.organized = true;
    idea.updatedAt = completedAt;
    saveIdeas();
    elements.completeDialog.close();
    render();
    showToast(continueGrowing ? "这一步完成，新的种子接上了" : "这颗种子已经发芽完成");
  }

  function pickRandomIdea() {
    if (ideas.length === 0) {
      randomId = null;
      showToast("箱子里还没有灵感可以抽");
      return;
    }

    const alternatives = ideas.filter((idea) => idea.id !== randomId);
    const pool = alternatives.length > 0 ? alternatives : ideas;
    randomId = pool[Math.floor(Math.random() * pool.length)].id;
    populateRandomCard();
  }

  function populateRandomCard() {
    const idea = findIdea(randomId);
    if (!idea) {
      return;
    }

    elements.randomContent.textContent = idea.content;
    elements.randomTags.replaceChildren();
    idea.tags.forEach((tag) => {
      const tagElement = createElement("span", "random-tag", `#${tag}`);
      elements.randomTags.append(tagElement);
    });
    elements.randomDate.textContent = `收集于 ${fullDate(idea.createdAt)} · ${
      idea.sprout
        ? idea.sprout.status === "done"
          ? "已经发芽"
          : idea.sprout.status === "paused"
            ? "暂时停一停"
            : "正在发芽"
        : idea.organized
          ? "已整理"
          : "还在收件箱"
    }`;
    elements.organizeRandomButton.disabled = idea.organized;
    elements.organizeRandomButton.textContent = idea.organized ? "已经收好" : "收好这条";
    if (!idea.sprout) {
      elements.randomSproutButton.textContent = "让它发芽";
      elements.randomSproutButton.dataset.mode = "start";
    } else if (idea.sprout.status === "active") {
      elements.randomSproutButton.textContent = "完成这一步";
      elements.randomSproutButton.dataset.mode = "complete";
    } else if (idea.sprout.status === "paused") {
      elements.randomSproutButton.textContent = "继续发芽";
      elements.randomSproutButton.dataset.mode = "resume";
    } else {
      elements.randomSproutButton.textContent = "重新发芽";
      elements.randomSproutButton.dataset.mode = "restart";
    }
  }

  function openRandomDialog() {
    pickRandomIdea();
    if (!randomId) {
      return;
    }
    elements.randomDialog.showModal();
    updateModalBodyState();
  }

  function updateModalBodyState() {
    document.body.classList.toggle(
      "modal-open",
      elements.editDialog.open ||
        elements.randomDialog.open ||
        elements.sproutDialog.open ||
        elements.completeDialog.open,
    );
  }

  function setFilter(filter) {
    ui.filter = filter;
    render();
  }

  function setTagFilter(tag) {
    ui.tag = ui.tag === tag ? null : tag;
    render();
  }

  function clearFilters() {
    ui.filter = "all";
    ui.search = "";
    ui.tag = null;
    elements.searchInput.value = "";
    render();
  }

  function getTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    } catch (error) {
      console.warn("主题设置读取失败：", error);
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme, shouldSave = false) {
    document.documentElement.dataset.theme = theme;
    const isDark = theme === "dark";
    if (elements.themeToggle) {
      elements.themeToggle.setAttribute("aria-pressed", String(isDark));
      elements.themeToggle.setAttribute(
        "aria-label",
        isDark ? "切换浅色模式" : "切换深色模式",
      );
    }
    elements.themeColor.content = isDark ? "#1b1917" : "#f2ecdf";

    if (shouldSave) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        console.warn("主题设置保存失败：", error);
      }
    }
  }

  function toggleTheme() {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme, true);
  }

  async function exportIdeas() {
    const payload = {
      app: "灵感工作台",
      version: 3,
      exportedAt: new Date().toISOString(),
      ideas,
    };
    try {
      const workspace = localStorage.getItem("lingganxiang.workbench.v1");
      if (workspace) {
        payload.workspace = JSON.parse(workspace);
      }
    } catch (error) {
      console.warn("工作台数据导出失败：", error);
    }
    try {
      const appearance = localStorage.getItem("lingganxiang.appearance.v1");
      if (appearance) {
        payload.appearance = JSON.parse(appearance);
      }
      if (window.workbenchSettings?.exportAssets) {
        payload.wallpapers = await window.workbenchSettings.exportAssets();
      }
    } catch (error) {
      console.warn("壁纸数据导出失败：", error);
    }
    const jsonText = JSON.stringify(payload, null, 2);
    const date = new Date();
    const datePart = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    const fileName = `灵感工作台-${datePart}.json`;

    if (window.AndroidBridge?.saveFile) {
      window.AndroidBridge.saveFile(
        fileName,
        "application/json",
        jsonText,
      );
      showToast(`已导出工作台数据与 ${payload.wallpapers?.length || 0} 张壁纸`);
      return;
    }

    const blob = new Blob([jsonText], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = fileName;
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    URL.revokeObjectURL(url);
    showToast(`已导出工作台数据与 ${payload.wallpapers?.length || 0} 张壁纸`);
  }

  async function importIdeas(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const rawList = Array.isArray(parsed) ? parsed : parsed?.ideas;
      const imported = normalizeIdeaList(rawList);

      if (!Array.isArray(rawList) || imported.length === 0) {
        throw new Error("文件里没有可读取的灵感");
      }

      const hasWorkspace = Boolean(parsed?.workspace);
      const hasAppearance = Boolean(parsed?.appearance);
      const wallpaperCount = Array.isArray(parsed?.wallpapers)
        ? parsed.wallpapers.length
        : 0;
      if (
        (ideas.length > 0 || stateHasWorkspace()) &&
        !window.confirm(
          `导入会替换当前的灵感和工作台数据${
            hasWorkspace ? "（包括项目、任务和进度）" : ""
          }${hasAppearance ? "以及外观设置" : ""}${
            wallpaperCount > 0 ? `，并恢复 ${wallpaperCount} 张自定义壁纸` : ""
          }。确定继续吗？`,
        )
      ) {
        return;
      }

      ideas = imported;
      saveIdeas();
      if (hasWorkspace && parsed.workspace && typeof parsed.workspace === "object") {
        localStorage.setItem(
          "lingganxiang.workbench.v1",
          JSON.stringify(parsed.workspace),
        );
        window.dispatchEvent(new CustomEvent("workbench:refresh"));
      }
      if (hasAppearance && parsed.appearance && typeof parsed.appearance === "object") {
        localStorage.setItem(
          "lingganxiang.appearance.v1",
          JSON.stringify(parsed.appearance),
        );
      }
      if (wallpaperCount > 0 && window.workbenchSettings?.importAssets) {
        try {
          await window.workbenchSettings.importAssets(parsed.wallpapers);
        } catch (error) {
          console.error("恢复壁纸失败：", error);
          showToast("工作台数据已恢复，但部分壁纸恢复失败");
        }
      }
      window.dispatchEvent(new CustomEvent("settings:refresh"));
      clearFilters();
      showToast(`已导入 ${ideas.length} 条灵感`);
    } catch (error) {
      console.error("导入失败：", error);
      showToast(`导入失败：${error.message || "文件格式不正确"}`);
    } finally {
      elements.importFile.value = "";
    }
  }

  function showToast(
    message,
    { actionLabel = "", onAction = null, duration = 3400 } = {},
  ) {
    window.clearTimeout(toastTimer);
    toastActionHandler = onAction;
    elements.toastMessage.textContent = message;
    elements.toastAction.hidden = !actionLabel;
    elements.toastAction.textContent = actionLabel;
    elements.toastAction.onclick = () => {
      if (typeof toastActionHandler === "function") {
        toastActionHandler();
      }
    };
    elements.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(hideToast, duration);
  }

  function hideToast() {
    window.clearTimeout(toastTimer);
    elements.toast.classList.remove("is-visible");
    elements.toastAction.onclick = null;
    toastActionHandler = null;
  }

  function focusComposer() {
    elements.ideaInput.focus({ preventScroll: true });
    elements.captureForm.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function isTypingTarget(target) {
    return Boolean(
      target?.closest?.(
        'input, textarea, select, button, [contenteditable="true"]',
      ),
    );
  }

  function initializeDates() {
    const now = new Date();
    const dateText = new Intl.DateTimeFormat("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "long",
    }).format(now);
    elements.todayLabel.textContent = `${dateText} · 灵感正在路上。`;
    elements.footerDate.textContent = new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .format(now)
      .replaceAll("/", ".");
  }

  function bindEvents() {
    elements.captureForm.addEventListener("submit", handleCapture);
    elements.ideaInput.addEventListener("input", updateComposerState);
    elements.ideaInput.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        elements.captureForm.requestSubmit();
      }
    });

    elements.tagInput.addEventListener("keydown", (event) => {
      if (event.isComposing) {
        return;
      }
      if (
        event.key === "Enter" ||
        event.key === "," ||
        event.key === "，"
      ) {
        event.preventDefault();
        addComposerTag(elements.tagInput.value);
      } else if (
        event.key === "Backspace" &&
        !elements.tagInput.value &&
        composerTags.length > 0
      ) {
        composerTags.pop();
        renderComposerTags();
      }
    });
    elements.tagInput.addEventListener("change", () => {
      if (elements.tagInput.value.trim()) {
        addComposerTag(elements.tagInput.value);
      }
    });

    elements.composerTags.addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-tag]");
      if (!button) {
        return;
      }
      composerTags = composerTags.filter((tag) => tag !== button.dataset.removeTag);
      renderComposerTags();
      elements.tagInput.focus();
    });

    elements.ideaGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".idea-card");
      if (!card) {
        return;
      }

      const tagButton = event.target.closest("[data-card-tag]");
      if (tagButton) {
        setTagFilter(tagButton.dataset.cardTag);
        document.querySelector(".library").scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        return;
      }

      const actionButton = event.target.closest("[data-action]");
      if (!actionButton) {
        return;
      }

      const id = card.dataset.id;
      const action = actionButton.dataset.action;
      if (action === "pin") {
        togglePin(id);
      } else if (action === "organize") {
        toggleOrganized(id);
      } else if (action === "start-sprout") {
        openSproutDialog(id);
      } else if (action === "complete-sprout") {
        openCompleteDialog(id);
      } else if (action === "toggle-sprout-pause") {
        toggleSproutPause(id);
      } else if (action === "edit") {
        openEditDialog(id);
      } else if (action === "delete") {
        deleteIdea(id);
      }
    });

    elements.searchInput.addEventListener("input", () => {
      ui.search = elements.searchInput.value;
      renderIdeaGrid();
    });
    elements.sortSelect.addEventListener("change", () => {
      ui.sort = elements.sortSelect.value;
      renderIdeaGrid();
    });
    elements.filterTabs.forEach((button) => {
      button.addEventListener("click", () => setFilter(button.dataset.filter));
    });
    elements.tagFilters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-tag]");
      if (button) {
        setTagFilter(button.dataset.tag);
      }
    });
    elements.emptyAction.addEventListener("click", () => {
      if (elements.emptyAction.dataset.mode === "clear") {
        clearFilters();
      } else {
        focusComposer();
      }
    });

    elements.editContent.addEventListener("input", () => {
      elements.editCharCount.textContent = `${elements.editContent.value.length} / 2000`;
    });
    elements.editTagInput.addEventListener("keydown", (event) => {
      if (event.isComposing) {
        return;
      }
      if (
        event.key === "Enter" ||
        event.key === "," ||
        event.key === "，"
      ) {
        event.preventDefault();
        addEditTag(elements.editTagInput.value);
      } else if (
        event.key === "Backspace" &&
        !elements.editTagInput.value &&
        editTags.length > 0
      ) {
        editTags.pop();
        renderEditTags();
      }
    });
    elements.editTags.addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-edit-tag]");
      if (!button) {
        return;
      }
      editTags = editTags.filter((tag) => tag !== button.dataset.removeEditTag);
      renderEditTags();
      elements.editTagInput.focus();
    });
    elements.editForm.addEventListener("submit", handleEditSubmit);
    elements.editDialog.addEventListener("close", updateModalBodyState);
    elements.closeEditButton.addEventListener("click", closeEditDialog);
    elements.cancelEditButton.addEventListener("click", closeEditDialog);

    elements.sproutAction.addEventListener("input", () => {
      elements.sproutCharCount.textContent = `${elements.sproutAction.value.length} / 100`;
    });
    elements.sproutForm.addEventListener("submit", handleSproutSubmit);
    elements.sproutDialog.addEventListener("close", updateModalBodyState);
    elements.closeSproutButton.addEventListener("click", () => {
      elements.sproutDialog.close();
    });
    elements.cancelSproutButton.addEventListener("click", () => {
      elements.sproutDialog.close();
    });

    elements.completeForm.addEventListener("submit", (event) => {
      event.preventDefault();
      finishSprout(completionTargetId, true);
    });
    elements.finishSproutButton.addEventListener("click", () => {
      finishSprout(completionTargetId, false);
    });
    elements.completeDialog.addEventListener("close", updateModalBodyState);
    elements.closeCompleteButton.addEventListener("click", () => {
      elements.completeDialog.close();
    });

    elements.randomButton.addEventListener("click", openRandomDialog);
    elements.randomDialog.addEventListener("close", updateModalBodyState);
    elements.closeRandomButton.addEventListener("click", () => {
      elements.randomDialog.close();
    });
    elements.anotherRandomButton.addEventListener("click", pickRandomIdea);
    elements.randomSproutButton.addEventListener("click", () => {
      const idea = findIdea(randomId);
      if (!idea) {
        return;
      }
      const mode = elements.randomSproutButton.dataset.mode;
      if (mode === "complete") {
        openCompleteDialog(idea.id);
      } else if (mode === "resume") {
        toggleSproutPause(idea.id);
        populateRandomCard();
      } else {
        openSproutDialog(idea.id);
      }
    });
    elements.organizeRandomButton.addEventListener("click", () => {
      const idea = findIdea(randomId);
      if (!idea || idea.organized) {
        return;
      }
      idea.organized = true;
      idea.updatedAt = new Date().toISOString();
      saveIdeas();
      render();
      populateRandomCard();
      showToast("这条旧灵感已经收好");
    });

    if (elements.themeToggle) {
      elements.themeToggle.addEventListener("click", toggleTheme);
    }
    elements.exportButton.addEventListener("click", exportIdeas);
    elements.importButton.addEventListener("click", () => elements.importFile.click());
    elements.importFile.addEventListener("change", () => {
      const [file] = elements.importFile.files;
      if (file) {
        importIdeas(file);
      }
    });
    elements.toastClose.addEventListener("click", hideToast);

    document.addEventListener("keydown", (event) => {
      const isShortcutModifier = event.ctrlKey || event.metaKey;
      if (
        isShortcutModifier &&
        event.key === "Enter" &&
        elements.editDialog.open &&
        elements.editForm.contains(document.activeElement)
      ) {
        event.preventDefault();
        elements.editForm.requestSubmit();
        return;
      }

      if (
        isShortcutModifier &&
        event.key === "Enter" &&
        elements.sproutDialog.open &&
        elements.sproutForm.contains(document.activeElement)
      ) {
        event.preventDefault();
        elements.sproutForm.requestSubmit();
        return;
      }

      if (
        isShortcutModifier &&
        event.key === "Enter" &&
        elements.completeDialog.open &&
        elements.completeForm.contains(document.activeElement)
      ) {
        event.preventDefault();
        elements.completeForm.requestSubmit();
        return;
      }

      if (
        elements.editDialog.open ||
        elements.randomDialog.open ||
        elements.sproutDialog.open ||
        elements.completeDialog.open ||
        isShortcutModifier ||
        event.altKey ||
        isTypingTarget(event.target)
      ) {
        return;
      }

      if (event.key === "/") {
        event.preventDefault();
        elements.searchInput.focus();
      } else if (event.key.toLocaleLowerCase("en-US") === "n") {
        event.preventDefault();
        focusComposer();
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          ideas = normalizeIdeaList(parsed?.ideas);
          render();
        } catch (error) {
          console.warn("跨窗口同步失败：", error);
        }
      }
    });
    window.addEventListener("ideas:refresh", () => {
      ideas = loadIdeas();
      render();
    });
    window.addEventListener("ideas:focus", (event) => {
      const id = event.detail?.id;
      if (!id) {
        return;
      }
      const card = [...elements.ideaGrid.querySelectorAll(".idea-card")].find(
        (item) => item.dataset.id === id,
      );
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("is-spotlight");
        window.setTimeout(() => card.classList.remove("is-spotlight"), 2200);
      }
    });
  }

  function initialize() {
    ideas = loadIdeas();
    initializeDates();
    boundInitial();
    render();
    bindEvents();
    updateComposerState();

    if (loadWarning) {
      window.setTimeout(() => showToast(loadWarning), 350);
    }
  }

  function boundInitial() {
    applyTheme(getTheme());
    elements.sortSelect.value = ui.sort;
    elements.ideaInput.style.height = "136px";
  }

  initialize();
})();
