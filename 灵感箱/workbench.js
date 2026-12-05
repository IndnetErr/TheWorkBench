(() => {
  "use strict";

  const WORKSPACE_KEY = "lingganxiang.workbench.v1";
  const IDEAS_KEY = "lingganxiang.ideas.v1";

  const elements = {
    nav: document.querySelector(".app-nav"),
    navIndicator: document.querySelector("#navIndicator"),
    stage: document.querySelector("#mainContent"),
    viewStage: document.querySelector("#viewStage"),
    navItems: [...document.querySelectorAll(".app-nav-item")],
    views: [...document.querySelectorAll("[data-view-panel]")],
    projectsView: document.querySelector("#projectsView"),
    todayView: document.querySelector("#todayView"),
    ideasView: document.querySelector("#ideasView"),
    projectNavCount: document.querySelector("#projectNavCount"),
    todayNavCount: document.querySelector("#todayNavCount"),
    newProjectButton: document.querySelector("#newProjectButton"),
    railNewProjectButton: document.querySelector("#railNewProjectButton"),
    emptyNewProjectButton: document.querySelector("#emptyNewProjectButton"),
    projectSearchInput: document.querySelector("#projectSearchInput"),
    projectFilters: [...document.querySelectorAll(".project-filter")],
    projectListCount: document.querySelector("#projectListCount"),
    projectList: document.querySelector("#projectList"),
    projectListEmpty: document.querySelector("#projectListEmpty"),
    projectListEmptyText: document.querySelector("#projectListEmptyText"),
    projectDetail: document.querySelector("#projectDetail"),
    projectDetailEmpty: document.querySelector("#projectDetailEmpty"),
    projectDetailContent: document.querySelector("#projectDetailContent"),
    projectStatusPill: document.querySelector("#projectStatusPill"),
    projectTitle: document.querySelector("#projectTitle"),
    projectObjective: document.querySelector("#projectObjective"),
    projectDeadlineMeta: document.querySelector("#projectDeadlineMeta"),
    projectUpdatedMeta: document.querySelector("#projectUpdatedMeta"),
    projectProgressText: document.querySelector("#projectProgressText"),
    projectProgressBar: document.querySelector("#projectProgressBar"),
    projectProgressDetail: document.querySelector("#projectProgressDetail"),
    projectCompletionRow: document.querySelector("#projectCompletionRow"),
    completeProjectButton: document.querySelector("#completeProjectButton"),
    projectDoingCount: document.querySelector("#projectDoingCount"),
    projectOverdueCount: document.querySelector("#projectOverdueCount"),
    projectBlockedCount: document.querySelector("#projectBlockedCount"),
    projectDoneCount: document.querySelector("#projectDoneCount"),
    projectMetricStrip: document.querySelector("#projectMetricStrip"),
    editProjectButton: document.querySelector("#editProjectButton"),
    deleteProjectButton: document.querySelector("#deleteProjectButton"),
    backToProjectListButton: document.querySelector("#backToProjectListButton"),
    nextTaskCard: document.querySelector("#nextTaskCard"),
    nextTaskTitle: document.querySelector("#nextTaskTitle"),
    nextTaskMeta: document.querySelector("#nextTaskMeta"),
    openNextTaskButton: document.querySelector("#openNextTaskButton"),
    taskSectionMeta: document.querySelector("#taskSectionMeta"),
    taskStatusFilter: document.querySelector("#taskStatusFilter"),
    quickTaskForm: document.querySelector("#quickTaskForm"),
    quickTaskInput: document.querySelector("#quickTaskInput"),
    taskList: document.querySelector("#taskList"),
    taskEmpty: document.querySelector("#taskEmpty"),
    taskEmptyAction: document.querySelector("#taskEmptyAction"),
    projectActivityList: document.querySelector("#projectActivityList"),
    todayDescription: document.querySelector("#todayDescription"),
    todayNewTaskButton: document.querySelector("#todayNewTaskButton"),
    todayDueCount: document.querySelector("#todayDueCount"),
    todayOverdueCount: document.querySelector("#todayOverdueCount"),
    todayDoingCount: document.querySelector("#todayDoingCount"),
    todayBlockedCount: document.querySelector("#todayBlockedCount"),
    todaySummaryButtons: [
      ...document.querySelectorAll("[data-today-filter]"),
    ],
    todayFocusCard: document.querySelector("#todayFocusCard"),
    todayFocusProject: document.querySelector("#todayFocusProject"),
    todayFocusTitle: document.querySelector("#todayFocusTitle"),
    todayFocusDescription: document.querySelector("#todayFocusDescription"),
    openTodayFocusButton: document.querySelector("#openTodayFocusButton"),
    clearTodayFocusButton: document.querySelector("#clearTodayFocusButton"),
    chooseTodayFocusButton: document.querySelector("#chooseTodayFocusButton"),
    todayTaskMeta: document.querySelector("#todayTaskMeta"),
    todayTaskList: document.querySelector("#todayTaskList"),
    todayTaskEmpty: document.querySelector("#todayTaskEmpty"),
    todayEmptyAction: document.querySelector("#todayEmptyAction"),
    ideaActionsTitle: document.querySelector("#ideaActionsTitle"),
    ideaActionList: document.querySelector("#ideaActionList"),
    ideaActionEmpty: document.querySelector("#ideaActionEmpty"),
    openIdeasButton: document.querySelector("#openIdeasButton"),
    todayProjectPulse: document.querySelector("#todayProjectPulse"),
    projectDialog: document.querySelector("#projectDialog"),
    projectForm: document.querySelector("#projectForm"),
    projectDialogTitle: document.querySelector("#projectDialogTitle"),
    projectIdInput: document.querySelector("#projectId"),
    projectNameInput: document.querySelector("#projectName"),
    projectObjectiveInput: document.querySelector("#projectObjectiveField"),
    projectStatusInput: document.querySelector("#projectStatus"),
    projectDeadlineInput: document.querySelector("#projectDeadline"),
    closeProjectButton: document.querySelector("#closeProjectButton"),
    cancelProjectButton: document.querySelector("#cancelProjectButton"),
    taskDialog: document.querySelector("#taskDialog"),
    taskForm: document.querySelector("#taskForm"),
    taskDialogTitle: document.querySelector("#taskDialogTitle"),
    taskIdInput: document.querySelector("#taskId"),
    taskSourceIdeaId: document.querySelector("#taskSourceIdeaId"),
    taskProjectInput: document.querySelector("#taskProject"),
    taskTitleInput: document.querySelector("#taskTitle"),
    taskStatusInput: document.querySelector("#taskStatus"),
    taskPriorityInput: document.querySelector("#taskPriority"),
    taskDueDateInput: document.querySelector("#taskDueDate"),
    taskDescriptionInput: document.querySelector("#taskDescription"),
    taskChecklist: document.querySelector("#taskChecklist"),
    checklistInput: document.querySelector("#checklistInput"),
    addChecklistButton: document.querySelector("#addChecklistButton"),
    taskFocusInput: document.querySelector("#taskFocus"),
    taskSourceNote: document.querySelector("#taskSourceNote"),
    taskDrawerGrabber: document.querySelector("#taskDrawerGrabber"),
    closeTaskButton: document.querySelector("#closeTaskButton"),
    cancelTaskButton: document.querySelector("#cancelTaskButton"),
    deleteTaskButton: document.querySelector("#deleteTaskButton"),
    ideaGrid: document.querySelector("#ideaGrid"),
    toast: document.querySelector("#toast"),
    toastMessage: document.querySelector("#toastMessage"),
    toastAction: document.querySelector("#toastAction"),
    toastClose: document.querySelector("#toastClose"),
  };

  const state = {
    projects: [],
    tasks: [],
    selectedProjectId: null,
    projectFilter: "all",
    projectSearch: "",
    taskFilter: "all",
    taskOverdueOnly: false,
    todayFilter: null,
    currentView: "projects",
    editingTaskId: null,
    editingChecklist: [],
    pendingIdeaId: null,
    pendingNewTask: false,
    staggerProjects: true,
    staggerProjectId: null,
    staggerToday: false,
    sheetHalf: false,
    sheetDrag: null,
    scrollPositions: {
      projects: 0,
      today: 0,
      ideas: 0,
    },
    viewTransition: null,
    viewTransitionTimer: null,
    pendingView: null,
    navIndicatorReady: false,
    navFinalizeTimer: null,
    projectDrag: null,
    suppressProjectClick: false,
  };

  let toastTimer = null;

  const projectStatusLabels = {
    planning: "规划中",
    active: "进行中",
    paused: "已暂停",
    done: "已完成",
  };

  const taskStatusLabels = {
    todo: "待开始",
    doing: "进行中",
    blocked: "被阻塞",
    done: "已完成",
  };

  const priorityLabels = {
    high: "高优先级",
    medium: "中优先级",
    low: "低优先级",
  };

  function makeId(prefix = "item") {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function normalizeDateTime(value, fallback = new Date().toISOString()) {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? date.toISOString() : fallback;
  }

  function normalizeDateOnly(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value
      : null;
  }

  function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function dateDifference(dueAt) {
    if (!dueAt) {
      return null;
    }
    const today = new Date(`${localDateString()}T00:00:00`);
    const target = new Date(`${dueAt}T00:00:00`);
    return Math.round((target - today) / (24 * 60 * 60 * 1000));
  }

  function dueText(dueAt) {
    const difference = dateDifference(dueAt);
    if (difference === null) {
      return { text: "未设截止日期", isOverdue: false, isToday: false };
    }
    if (difference < 0) {
      return {
        text: `逾期 ${Math.abs(difference)} 天`,
        isOverdue: true,
        isToday: false,
      };
    }
    if (difference === 0) {
      return { text: "今天到期", isOverdue: false, isToday: true };
    }
    if (difference === 1) {
      return { text: "明天到期", isOverdue: false, isToday: false };
    }
    return {
      text: new Intl.DateTimeFormat("zh-CN", {
        month: "short",
        day: "numeric",
      }).format(new Date(`${dueAt}T00:00:00`)),
      isOverdue: false,
      isToday: false,
    };
  }

  function dateOnlyText(dateValue) {
    if (!dateValue) {
      return "未设截止日期";
    }
    return new Intl.DateTimeFormat("zh-CN", {
      month: "short",
      day: "numeric",
    }).format(new Date(`${dateValue}T00:00:00`));
  }

  function relativeUpdate(isoDate) {
    const difference = Date.now() - new Date(isoDate).getTime();
    const minutes = Math.floor(difference / 60000);
    if (minutes < 1) {
      return "刚刚更新";
    }
    if (minutes < 60) {
      return `${minutes} 分钟前更新`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours} 小时前更新`;
    }
    return `${Math.floor(hours / 24)} 天前更新`;
  }

  function normalizeChecklist(raw) {
    return (Array.isArray(raw) ? raw : [])
      .map((item) => {
        const text =
          typeof item?.text === "string" ? item.text.trim().slice(0, 100) : "";
        if (!text) {
          return null;
        }
        return {
          id:
            typeof item.id === "string" && item.id.trim()
              ? item.id.trim()
              : makeId("check"),
          text,
          done: Boolean(item.done),
        };
      })
      .filter(Boolean)
      .slice(0, 50);
  }

  function normalizeProject(raw) {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 60) : "";
    if (!name) {
      return null;
    }
    const status = ["planning", "active", "paused", "done"].includes(raw.status)
      ? raw.status
      : "active";
    const createdAt = normalizeDateTime(raw.createdAt);
    return {
      id:
        typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : makeId("project"),
      name,
      objective:
        typeof raw.objective === "string"
          ? raw.objective.trim().slice(0, 500)
          : "",
      status,
      pinned: Boolean(raw.pinned),
      order: Number.isFinite(Number(raw.order)) ? Number(raw.order) : null,
      deadline: normalizeDateOnly(raw.deadline),
      createdAt,
      updatedAt: normalizeDateTime(raw.updatedAt, createdAt),
    };
  }

  function normalizeTask(raw) {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    const title =
      typeof raw.title === "string" ? raw.title.trim().slice(0, 120) : "";
    const projectId =
      typeof raw.projectId === "string" ? raw.projectId.trim() : "";
    if (!title || !projectId) {
      return null;
    }
    const status = ["todo", "doing", "blocked", "done"].includes(raw.status)
      ? raw.status
      : "todo";
    const priority = ["high", "medium", "low"].includes(raw.priority)
      ? raw.priority
      : "medium";
    const createdAt = normalizeDateTime(raw.createdAt);
    return {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : makeId("task"),
      projectId,
      title,
      description:
        typeof raw.description === "string"
          ? raw.description.trim().slice(0, 800)
          : "",
      status,
      priority,
      dueAt: normalizeDateOnly(raw.dueAt),
      order: Number.isFinite(Number(raw.order)) ? Number(raw.order) : 0,
      focusDate: normalizeDateOnly(raw.focusDate),
      sourceIdeaId:
        typeof raw.sourceIdeaId === "string" && raw.sourceIdeaId.trim()
          ? raw.sourceIdeaId.trim()
          : null,
      checklist: normalizeChecklist(raw.checklist),
      createdAt,
      updatedAt: normalizeDateTime(raw.updatedAt, createdAt),
      completedAt:
        status === "done"
          ? normalizeDateTime(raw.completedAt, new Date().toISOString())
          : null,
    };
  }

  function normalizeList(list, normalizer) {
    const seen = new Set();
    return (Array.isArray(list) ? list : [])
      .map(normalizer)
      .filter(Boolean)
      .map((item) => {
        if (seen.has(item.id)) {
          item.id = makeId();
        }
        seen.add(item.id);
        return item;
      });
  }

  function loadWorkspace() {
    try {
      const saved = localStorage.getItem(WORKSPACE_KEY);
      if (!saved) {
        return;
      }
      const parsed = JSON.parse(saved);
      state.projects = normalizeList(parsed?.projects, normalizeProject);
      state.tasks = normalizeList(parsed?.tasks, normalizeTask);
      const projectIds = new Set(state.projects.map((project) => project.id));
      state.tasks = state.tasks.filter((task) => projectIds.has(task.projectId));
      state.projects.forEach((project, index) => {
        if (project.order === null) {
          project.order = index;
        }
      });
      state.selectedProjectId = projectIds.has(parsed?.selectedProjectId)
        ? parsed.selectedProjectId
        : state.projects[0]?.id || null;
    } catch (error) {
      console.error("读取工作台数据失败：", error);
      showToast("工作台数据读取失败，已打开空项目清单");
    }
  }

  function saveWorkspace() {
    try {
      localStorage.setItem(
        WORKSPACE_KEY,
        JSON.stringify({
          app: "灵感工作台",
          version: 1,
          selectedProjectId: state.selectedProjectId,
          projects: state.projects,
          tasks: state.tasks,
          updatedAt: new Date().toISOString(),
        }),
      );
      return true;
    } catch (error) {
      console.error("保存工作台数据失败：", error);
      showToast("浏览器存储空间不足，刚才的更改可能无法保留");
      return false;
    }
  }

  function readIdeas() {
    try {
      const parsed = JSON.parse(localStorage.getItem(IDEAS_KEY) || "null");
      return Array.isArray(parsed?.ideas) ? parsed.ideas : [];
    } catch (error) {
      console.warn("灵感数据读取失败：", error);
      return [];
    }
  }

  function findProject(id) {
    return state.projects.find((project) => project.id === id);
  }

  function findTask(id) {
    return state.tasks.find((task) => task.id === id);
  }

  function projectTasks(projectId) {
    return state.tasks.filter((task) => task.projectId === projectId);
  }

  function taskProgress(task) {
    if (task.status === "done") {
      return 100;
    }
    if (task.checklist.length === 0) {
      return 0;
    }
    return Math.round(
      (task.checklist.filter((item) => item.done).length / task.checklist.length) *
        100,
    );
  }

  function projectStats(projectId) {
    const tasks = projectTasks(projectId);
    const completed = tasks.filter((task) => task.status === "done").length;
    const progress = tasks.length
      ? Math.round((completed / tasks.length) * 100)
      : 0;
    return {
      tasks,
      completed,
      total: tasks.length,
      progress,
      nextTask: getNextTask(tasks),
    };
  }

  function taskSortValue(task) {
    const priority = { high: 0, medium: 1, low: 2 };
    const due = task.dueAt
      ? new Date(`${task.dueAt}T00:00:00`).getTime()
      : Number.MAX_SAFE_INTEGER;
    return [priority[task.priority], due, task.order, task.createdAt];
  }

  function compareTasks(a, b) {
    const aParts = taskSortValue(a);
    const bParts = taskSortValue(b);
    for (let index = 0; index < aParts.length; index += 1) {
      if (aParts[index] < bParts[index]) {
        return -1;
      }
      if (aParts[index] > bParts[index]) {
        return 1;
      }
    }
    return 0;
  }

  function getNextTask(tasks) {
    return tasks
      .filter((task) => task.status !== "done")
      .sort(compareTasks)[0] || null;
  }

  function isTaskOverdue(task) {
    const difference = dateDifference(task.dueAt);
    return task.status !== "done" && difference !== null && difference < 0;
  }

  function touchProject(projectId) {
    const project = findProject(projectId);
    if (project) {
      project.updatedAt = new Date().toISOString();
    }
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

  function createSvgButton(className, action, label, iconPath) {
    const button = createElement("button", className);
    button.type = "button";
    button.dataset.taskAction = action;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${iconPath}</svg>`;
    return button;
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function motionScale() {
    const value = Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--motion-scale",
      ),
    );
    return Number.isFinite(value) ? Math.max(0.4, Math.min(1.4, value)) : 1;
  }

  function applyStagger(container, shouldAnimate) {
    const items = [...container.querySelectorAll(".project-card, .task-item")];
    items.forEach((item, index) => {
      item.style.setProperty("--stagger-index", String(index));
    });
    container.classList.toggle("is-staggering", shouldAnimate);
    if (shouldAnimate) {
      window.setTimeout(() => {
        container.classList.remove("is-staggering");
      }, 520);
    }
  }

  function animateProgressNumber(element, targetValue) {
    const target = Math.max(0, Math.min(100, Number(targetValue) || 0));
    const previous = Number(element.dataset.progressValue);
    element.dataset.progressValue = String(target);
    element.setAttribute("aria-label", `整体进度 ${target}%`);

    if (!Number.isFinite(previous) || prefersReducedMotion()) {
      element.textContent = `${target}%`;
      return;
    }
    if (previous === target) {
      element.textContent = `${target}%`;
      return;
    }

    if (element._progressFrame) {
      cancelAnimationFrame(element._progressFrame);
    }
    if (element._progressTimer) {
      window.clearTimeout(element._progressTimer);
    }
    const startedAt = performance.now();
    const duration = 430;
    const from = previous;

    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = `${Math.round(from + (target - from) * eased)}%`;
      if (progress < 1) {
        element._progressFrame = requestAnimationFrame(tick);
      } else {
        element.textContent = `${target}%`;
        element._progressFrame = null;
      }
    };

    element._progressFrame = requestAnimationFrame(tick);
    element._progressTimer = window.setTimeout(() => {
      if (element.dataset.progressValue === String(target)) {
        if (element._progressFrame) {
          cancelAnimationFrame(element._progressFrame);
          element._progressFrame = null;
        }
        element.textContent = `${target}%`;
      }
      element._progressTimer = null;
    }, duration + 100);
  }

  function resetProjectTilt(card) {
    if (!card) {
      return;
    }
    card.classList.remove("is-tilting");
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
    card.style.setProperty("--glare-x", "50%");
    card.style.setProperty("--glare-y", "50%");
  }

  function handleProjectTilt(event) {
    if (
      event.pointerType !== "mouse" ||
      prefersReducedMotion() ||
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }
    const card = event.target.closest(".project-card");
    if (!card) {
      return;
    }
    const rect = card.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    const normalizedX = x / rect.width - 0.5;
    const normalizedY = y / rect.height - 0.5;
    card.style.setProperty("--tilt-x", `${(-normalizedY * 4.6).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(normalizedX * 4.6).toFixed(2)}deg`);
    card.style.setProperty("--glare-x", `${(normalizedX * 70 + 50).toFixed(1)}%`);
    card.style.setProperty("--glare-y", `${(normalizedY * 70 + 50).toFixed(1)}%`);
    card.classList.add("is-tilting");
  }

  function projectFilterMatches(project) {
    if (state.projectFilter === "active") {
      return ["planning", "active"].includes(project.status);
    }
    if (state.projectFilter === "paused") {
      return project.status === "paused";
    }
    if (state.projectFilter === "done") {
      return project.status === "done";
    }
    return true;
  }

  function filteredProjects() {
    const query = state.projectSearch.trim().toLocaleLowerCase("zh-CN");
    return state.projects
      .filter((project) => {
        if (!projectFilterMatches(project)) {
          return false;
        }
        if (!query) {
          return true;
        }
        return `${project.name} ${project.objective}`
          .toLocaleLowerCase("zh-CN")
          .includes(query);
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) {
          return a.pinned ? -1 : 1;
        }
        if (a.order !== b.order) {
          return a.order - b.order;
        }
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
  }

  function reassignProjectGroupOrders() {
    const pinned = state.projects
      .filter((project) => project.pinned)
      .sort((a, b) => a.order - b.order);
    const normal = state.projects
      .filter((project) => !project.pinned)
      .sort((a, b) => a.order - b.order);
    pinned.forEach((project, index) => {
      project.order = index;
    });
    normal.forEach((project, index) => {
      project.order = index;
    });
  }

  function toggleProjectPin(projectId) {
    const project = findProject(projectId);
    if (!project) {
      return;
    }
    project.pinned = !project.pinned;
    project.updatedAt = new Date().toISOString();
    const group = state.projects
      .filter(
        (item) => item.id !== project.id && item.pinned === project.pinned,
      )
      .sort((a, b) => a.order - b.order);
    const reordered = project.pinned ? [project, ...group] : [...group, project];
    reordered.forEach((item, index) => {
      item.order = index;
    });
    saveWorkspace();
    renderProjectList();
    showToast(project.pinned ? "项目已置顶" : "已取消项目置顶");
  }

  function moveProjectByKeyboard(projectId, direction) {
    if (state.projectSearch || state.projectFilter !== "all") {
      showToast("清除项目筛选后才能调整顺序");
      return;
    }
    const project = findProject(projectId);
    if (!project) {
      return;
    }
    const group = state.projects
      .filter((item) => item.pinned === project.pinned)
      .sort((a, b) => a.order - b.order);
    const currentIndex = group.findIndex((item) => item.id === projectId);
    const nextIndex = currentIndex + direction;
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= group.length) {
      return;
    }
    const target = group[nextIndex];
    const previousOrder = project.order;
    project.order = target.order;
    target.order = previousOrder;
    saveWorkspace();
    renderProjectList();
    const movedHandle = elements.projectList.querySelector(
      `[data-project-id="${projectId}"] [data-project-drag]`,
    );
    movedHandle?.focus();
    showToast("项目顺序已更新");
  }

  function clearProjectDragListeners() {
    document.removeEventListener("pointermove", moveProjectDrag);
    document.removeEventListener("pointerup", endProjectDrag);
    document.removeEventListener("pointercancel", cancelProjectDrag);
  }

  function startProjectDrag(event) {
    if (
      event.button !== 0 ||
      state.projectSearch ||
      state.projectFilter !== "all"
    ) {
      if (state.projectSearch || state.projectFilter !== "all") {
        showToast("清除项目筛选后才能调整顺序");
      }
      return;
    }
    const handle = event.target.closest("[data-project-drag]");
    if (!handle) {
      return;
    }
    const sourceCard = handle.closest(".project-card");
    if (!sourceCard) {
      return;
    }
    const project = findProject(sourceCard.dataset.projectId);
    if (!project) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    resetProjectTilt(sourceCard);
    const rect = sourceCard.getBoundingClientRect();
    const ghost = sourceCard.cloneNode(true);
    ghost.classList.add("project-drag-ghost");
    ghost.classList.remove("is-drag-placeholder", "is-tilting");
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.transform = "translate3d(0, 0, 0) scale(1)";
    document.body.append(ghost);
    sourceCard.classList.add("is-drag-placeholder");
    document.body.classList.add("is-project-dragging");
    state.projectDrag = {
      sourceCard,
      ghost,
      projectId: project.id,
      pinned: project.pinned,
      startX: event.clientX,
      startY: event.clientY,
      originRect: rect,
      ghostTransform: "translate3d(0, 0, 0) scale(1)",
      moved: false,
    };
    handle.setPointerCapture?.(event.pointerId);
    document.addEventListener("pointermove", moveProjectDrag, {
      passive: false,
    });
    document.addEventListener("pointerup", endProjectDrag);
    document.addEventListener("pointercancel", cancelProjectDrag);
  }

  function moveProjectDrag(event) {
    const drag = state.projectDrag;
    if (!drag) {
      return;
    }
    event.preventDefault();
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (Math.abs(deltaX) + Math.abs(deltaY) > 4) {
      drag.moved = true;
    }
    drag.ghostTransform = `translate3d(${deltaX}px, ${deltaY}px, 0) rotate(0.35deg) scale(1.014)`;
    drag.ghost.style.transform = drag.ghostTransform;

    const listRect = elements.projectList.getBoundingClientRect();
    if (event.clientY < listRect.top + 42) {
      elements.projectList.scrollTop -= 9;
    } else if (event.clientY > listRect.bottom - 42) {
      elements.projectList.scrollTop += 9;
    }

    const groupCards = [...elements.projectList.querySelectorAll(".project-card")].filter(
      (card) =>
        card !== drag.sourceCard &&
        findProject(card.dataset.projectId)?.pinned === drag.pinned,
    );
    let target = null;
    for (const card of groupCards) {
      const rect = card.getBoundingClientRect();
      if (event.clientY < rect.top + rect.height / 2) {
        target = card;
        break;
      }
    }

    const beforePositions = new Map(
      [...elements.projectList.querySelectorAll(".project-card")].map((card) => [
        card,
        card.getBoundingClientRect().top,
      ]),
    );
    let changed = false;
    if (target) {
      if (drag.sourceCard.nextElementSibling !== target) {
        elements.projectList.insertBefore(drag.sourceCard, target);
        changed = true;
      }
    } else {
      const lastGroupCard = groupCards[groupCards.length - 1];
      if (
        lastGroupCard &&
        drag.sourceCard.previousElementSibling !== lastGroupCard
      ) {
        elements.projectList.insertBefore(
          drag.sourceCard,
          lastGroupCard.nextElementSibling,
        );
        changed = true;
      }
    }

    if (changed) {
      [...elements.projectList.querySelectorAll(".project-card")].forEach(
        (card) => {
          if (card === drag.sourceCard) {
            return;
          }
          const before = beforePositions.get(card);
          const after = card.getBoundingClientRect().top;
          const offset = before - after;
          if (before !== undefined && Math.abs(offset) > 0.5) {
            card.animate(
              [
                { transform: `translateY(${offset}px)` },
                { transform: "translateY(0)" },
              ],
              {
                duration: 230,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              },
            );
          }
        },
      );
    }
  }

  function finishProjectDragCleanup() {
    const drag = state.projectDrag;
    if (!drag) {
      return;
    }
    drag.ghost.remove();
    drag.sourceCard.classList.remove("is-drag-placeholder");
    document.body.classList.remove("is-project-dragging");
    clearProjectDragListeners();
    state.projectDrag = null;
    state.suppressProjectClick = true;
    window.setTimeout(() => {
      state.suppressProjectClick = false;
    }, 0);
    renderProjectList();
  }

  function endProjectDrag(event) {
    const drag = state.projectDrag;
    if (!drag) {
      return;
    }
    clearProjectDragListeners();
    if (!drag.moved) {
      finishProjectDragCleanup();
      return;
    }

    const visibleIds = [...elements.projectList.querySelectorAll(".project-card")].map(
      (card) => card.dataset.projectId,
    );
    ["true", "false"].forEach((pinnedValue) => {
      const pinned = pinnedValue === "true";
      const ids = visibleIds.filter(
        (id) => Boolean(findProject(id)?.pinned) === pinned,
      );
      ids.forEach((id, index) => {
        const project = findProject(id);
        if (project) {
          project.order = index;
        }
      });
    });
    saveWorkspace();

    const sourceRect = drag.sourceCard.getBoundingClientRect();
    const targetX = sourceRect.left - drag.originRect.left + drag.originRect.width / 2;
    const targetY = sourceRect.top - drag.originRect.top + drag.originRect.height / 2;
    const targetTransform = `translate3d(${
      targetX - drag.originRect.width / 2
    }px, ${targetY - drag.originRect.height / 2}px, 0) scale(0.96)`;
    const animation = drag.ghost.animate(
      [
        { opacity: 1, transform: drag.ghostTransform },
        { opacity: 0.1, transform: targetTransform },
      ],
      {
        duration: 190,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );
    animation.finished.finally(finishProjectDragCleanup);
    showToast("项目顺序已更新");
  }

  function cancelProjectDrag() {
    if (!state.projectDrag) {
      return;
    }
    finishProjectDragCleanup();
  }

  function renderProjectList() {
    const projects = filteredProjects();
    elements.projectList.replaceChildren();
    elements.projectListEmpty.hidden = projects.length > 0;
    elements.projectListEmptyText.textContent =
      state.projects.length === 0
        ? "还没有项目。先创建一个想完成的结果。"
        : "没有符合当前筛选的项目。";

    const activeCount = state.projects.filter((project) =>
      ["planning", "active"].includes(project.status),
    ).length;
    elements.projectListCount.textContent = `${activeCount} 个进行中`;

    for (const [index, project] of projects.entries()) {
      const stats = projectStats(project.id);
      const deadline = dueText(project.deadline);
      const card = createElement(
        "article",
        `project-card${project.id === state.selectedProjectId ? " is-selected" : ""}${
          project.pinned ? " is-project-pinned" : ""
        }`,
      );
      card.dataset.projectId = project.id;
      card.dataset.projectPinned = String(project.pinned);
      card.style.setProperty("--stagger-index", String(index));

      const main = createElement("button", "project-card-main");
      main.type = "button";
      main.dataset.projectSelect = project.id;
      main.setAttribute("aria-label", `打开项目 ${project.name}`);
      if (project.id === state.selectedProjectId) {
        main.setAttribute("aria-current", "true");
      }

      const top = createElement("div", "project-card-top");
      const status = createElement(
        "span",
        "project-card-status",
        projectStatusLabels[project.status],
      );
      status.dataset.projectStatus = project.status;
      const date = createElement(
        "span",
        `project-card-date${
          deadline.isOverdue && project.status !== "done" ? " is-overdue" : ""
        }`,
        project.status === "done" && project.deadline
          ? `截止 ${dateOnlyText(project.deadline)}`
          : project.deadline
            ? deadline.text
            : "未设截止",
      );
      top.append(status, date);

      const title = createElement("h3", "", project.name);
      const objective = createElement(
        "p",
        "project-card-objective",
        project.objective || "还没有补充项目目标。",
      );
      const miniProgress = createElement("div", "mini-progress");
      const miniProgressBar = createElement("span");
      miniProgressBar.style.width = `${stats.progress}%`;
      miniProgress.append(miniProgressBar);

      const footer = createElement("div", "project-card-footer");
      footer.append(
        createElement(
          "span",
          "",
          stats.total === 0
            ? "等待拆解任务"
            : `完成 ${stats.completed} / ${stats.total}`,
        ),
        createElement("strong", "", `${stats.progress}%`),
      );
      main.append(top, title, objective, miniProgress, footer);
      main.title = stats.nextTask
        ? `下一步：${stats.nextTask.title}`
        : project.objective || project.name;

      const tools = createElement("div", "project-card-tools");
      const pinButton = createElement(
        "button",
        `project-card-tool project-pin-button${
          project.pinned ? " is-pinned" : ""
        }`,
      );
      pinButton.type = "button";
      pinButton.dataset.projectAction = "pin";
      pinButton.setAttribute("aria-pressed", String(project.pinned));
      pinButton.setAttribute(
        "aria-label",
        project.pinned ? "取消置顶项目" : "置顶项目",
      );
      pinButton.title = project.pinned ? "取消置顶" : "置顶";
      pinButton.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3.5h7l-1 5.8 3.1 3.1v1.1H13l-1 7-1-7H6.4v-1.1l3.1-3.1-1-5.8z"></path></svg>';

      const dragHandle = createElement(
        "button",
        "project-card-tool project-drag-handle",
      );
      dragHandle.type = "button";
      dragHandle.dataset.projectDrag = "true";
      dragHandle.setAttribute("aria-label", `拖动排序 ${project.name}`);
      dragHandle.title = "拖动排序，方向键也可调整";
      dragHandle.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7h.01M8 12h.01M8 17h.01M16 7h.01M16 12h.01M16 17h.01"></path></svg>';
      tools.append(pinButton, dragHandle);
      card.append(main, tools);
      elements.projectList.append(card);
    }
    applyStagger(elements.projectList, state.staggerProjects);
    state.staggerProjects = false;
  }

  function renderProjectDetail() {
    const project = findProject(state.selectedProjectId);
    elements.projectDetailEmpty.hidden = Boolean(project);
    elements.projectDetailContent.hidden = !project;
    if (!project) {
      return;
    }

    const stats = projectStats(project.id);
    const deadline = dueText(project.deadline);
    elements.projectStatusPill.textContent = projectStatusLabels[project.status];
    elements.projectStatusPill.dataset.projectStatus = project.status;
    elements.projectTitle.textContent = project.name;
    elements.projectObjective.textContent =
      project.objective || "这个项目还没有补充目标说明。";
    elements.projectDeadlineMeta.textContent = project.deadline
      ? project.status === "done"
        ? `截止：${dateOnlyText(project.deadline)}`
        : `截止：${deadline.text}`
      : "未设截止日期";
    elements.projectDeadlineMeta.className =
      deadline.isOverdue && project.status !== "done" ? "is-overdue" : "";
    elements.projectUpdatedMeta.textContent = relativeUpdate(project.updatedAt);
    animateProgressNumber(elements.projectProgressText, stats.progress);
    elements.projectProgressBar.style.width = `${stats.progress}%`;
    elements.projectProgressDetail.textContent =
      stats.total === 0
        ? "还没有任务，先把目标拆成一个可以完成的动作。"
        : `完成 ${stats.completed} / ${stats.total} 项任务`;
    elements.projectCompletionRow.hidden =
      stats.total === 0 ||
      stats.completed !== stats.total ||
      project.status === "done";

    if (stats.nextTask) {
      const nextDue = dueText(stats.nextTask.dueAt);
      elements.nextTaskCard.hidden = false;
      elements.nextTaskTitle.textContent = stats.nextTask.title;
      elements.nextTaskMeta.textContent = `${
        taskStatusLabels[stats.nextTask.status]
      } · ${nextDue.text}`;
      elements.openNextTaskButton.dataset.taskId = stats.nextTask.id;
    } else {
      elements.nextTaskCard.hidden = true;
      elements.openNextTaskButton.dataset.taskId = "";
    }

    const doingCount = stats.tasks.filter((task) => task.status === "doing").length;
    const overdueCount = stats.tasks.filter(isTaskOverdue).length;
    const blockedCount = stats.tasks.filter((task) => task.status === "blocked").length;
    elements.projectDoingCount.textContent = String(doingCount);
    elements.projectOverdueCount.textContent = String(overdueCount);
    elements.projectBlockedCount.textContent = String(blockedCount);
    elements.projectDoneCount.textContent = String(stats.completed);
    elements.projectMetricStrip
      .querySelectorAll("[data-project-metric]")
      .forEach((button) => {
        const metric = button.dataset.projectMetric;
        const active =
          metric === "overdue"
            ? state.taskOverdueOnly
            : !state.taskOverdueOnly && state.taskFilter === metric;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });

    elements.taskSectionMeta.textContent = state.taskOverdueOnly
      ? `已逾期 ${overdueCount} 项 · 再点一次统计卡可清除筛选`
      : `${stats.total} 项任务 · ${stats.completed} 项完成`;
    elements.taskStatusFilter.value = state.taskOverdueOnly
      ? "all"
      : state.taskFilter;
    const visibleTasks = stats.tasks.filter(
      (task) =>
        (!state.taskOverdueOnly || isTaskOverdue(task)) &&
        (state.taskFilter === "all" || task.status === state.taskFilter),
    );
    renderTaskList(
      elements.taskList,
      visibleTasks,
      { groupByStatus: true, showProject: false },
    );
    const shouldStaggerTasks = state.staggerProjectId === project.id;
    applyStagger(elements.taskList, shouldStaggerTasks);
    if (shouldStaggerTasks) {
      state.staggerProjectId = null;
    }
    elements.taskEmpty.hidden = visibleTasks.length > 0;
    elements.taskEmpty.querySelector("p").textContent =
      stats.tasks.length === 0
        ? "这个项目还没有任务。"
        : "当前筛选下没有任务。";
    elements.taskEmptyAction.textContent =
      stats.tasks.length === 0 ? "添加第一个任务" : "查看全部任务";
    elements.taskEmptyAction.dataset.mode =
      stats.tasks.length === 0 ? "add" : "clear-filter";
    renderProjectActivity(stats.tasks);
  }

  function renderProjectActivity(tasks) {
    const recentTasks = tasks
      .slice()
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 5);
    elements.projectActivityList.replaceChildren();
    if (recentTasks.length === 0) {
      elements.projectActivityList.append(
        createElement("p", "activity-empty", "这个项目还没有活动记录。"),
      );
      return;
    }
    recentTasks.forEach((task) => {
      const button = createElement("button", "project-activity-item");
      button.type = "button";
      button.dataset.taskId = task.id;
      button.append(
        createElement("strong", "", task.title),
        createElement(
          "span",
          "",
          `${taskStatusLabels[task.status]} · ${relativeUpdate(task.updatedAt)}`,
        ),
      );
      if (task.sourceIdeaId) {
        button.append(createElement("small", "", "来自灵感箱"));
      }
      elements.projectActivityList.append(button);
    });
  }

  function renderTaskList(container, tasks, { groupByStatus, showProject }) {
    container.replaceChildren();
    if (tasks.length === 0) {
      return;
    }

    if (!groupByStatus) {
      tasks.sort(compareTasks).forEach((task) => {
        container.append(buildTaskItem(task, showProject));
      });
      return;
    }

    ["doing", "blocked", "todo", "done"].forEach((status) => {
      const statusTasks = tasks
        .filter((task) => task.status === status)
        .sort(compareTasks);
      if (statusTasks.length === 0) {
        return;
      }
      const group = createElement("section", "task-group");
      const heading = createElement(
        "h4",
        "task-group-title",
        `${taskStatusLabels[status]} · ${statusTasks.length}`,
      );
      group.append(heading);
      statusTasks.forEach((task) => {
        group.append(buildTaskItem(task, showProject));
      });
      container.append(group);
    });
  }

  function buildTaskItem(task, showProject) {
    const item = createElement(
      "article",
      `task-item${task.status === "done" ? " is-done" : ""}${
        task.status === "blocked" ? " is-blocked" : ""
      }`,
    );
    item.dataset.taskId = task.id;

    const checkbox = createSvgButton(
      "task-check",
      "toggle",
      task.status === "done" ? "标记为未完成" : "标记为已完成",
      '<path d="m5 12 4 4L19 6"></path>',
    );
    checkbox.setAttribute("aria-pressed", String(task.status === "done"));

    const main = createElement("div", "task-item-main");
    main.dataset.taskAction = "edit";
    main.tabIndex = 0;
    main.setAttribute("role", "button");
    main.setAttribute("aria-label", `编辑任务：${task.title}`);

    const heading = createElement("div", "task-item-heading");
    heading.append(createElement("h4", "", task.title));
    const priority = createElement("span", "task-priority", priorityLabels[task.priority]);
    priority.dataset.priority = task.priority;
    heading.append(priority);
    if (task.focusDate === localDateString() && task.status !== "done") {
      heading.append(createElement("span", "task-focus-badge", "今日重点"));
    }

    const meta = createElement("div", "task-item-meta");
    const status = createElement(
      "span",
      "task-state-label",
      taskStatusLabels[task.status],
    );
    status.dataset.state = task.status;
    meta.append(status);

    if (showProject) {
      const project = findProject(task.projectId);
      meta.append(createElement("span", "", project?.name || "未知项目"));
    }

    const due = dueText(task.dueAt);
    const dueElement = createElement(
      "span",
      due.isOverdue ? "is-overdue" : "",
      due.text,
    );
    meta.append(dueElement);

    if (task.checklist.length > 0) {
      meta.append(
        createElement(
          "span",
          "",
          `子任务 ${task.checklist.filter((item) => item.done).length}/${
            task.checklist.length
          }`,
        ),
      );
    }

    main.append(heading, meta);
    if (task.description) {
      main.append(createElement("p", "task-description-preview", task.description));
    }

    const editButton = createSvgButton(
      "task-edit-button",
      "edit",
      "编辑任务",
      '<path d="m14.5 5.5 4 4M4 20l4.3-1 11.2-11.2a1.8 1.8 0 0 0 0-2.5l-.8-.8a1.8 1.8 0 0 0-2.5 0L5 15.7 4 20z"></path>',
    );
    item.append(checkbox, main, editButton);
    return item;
  }

  function renderNavCounts() {
    const activeTasks = state.tasks.filter((task) => task.status !== "done");
    const attentionTasks = activeTasks.filter((task) => {
      if (task.status === "doing" || task.status === "blocked") {
        return true;
      }
      const difference = dateDifference(task.dueAt);
      return difference !== null && difference <= 0;
    });
    elements.projectNavCount.textContent = String(state.projects.length);
    elements.todayNavCount.textContent = String(attentionTasks.length);
  }

  function renderToday() {
    const now = new Date();
    const today = localDateString(now);
    const dateText = new Intl.DateTimeFormat("zh-CN", {
      month: "long",
      day: "numeric",
      weekday: "long",
    }).format(now);
    const activeTasks = state.tasks.filter((task) => task.status !== "done");
    const dueToday = activeTasks.filter((task) => task.dueAt === today);
    const overdue = activeTasks.filter((task) => {
      const difference = dateDifference(task.dueAt);
      return difference !== null && difference < 0;
    });
    const doing = activeTasks.filter((task) => task.status === "doing");
    const blocked = activeTasks.filter((task) => task.status === "blocked");

    elements.todayDescription.textContent = `${dateText} · ${
      state.projects.length
    } 个项目正在工作台里，今天先推进最清楚的一步。`;
    elements.todayDueCount.textContent = String(dueToday.length);
    elements.todayOverdueCount.textContent = String(overdue.length);
    elements.todayDoingCount.textContent = String(doing.length);
    elements.todayBlockedCount.textContent = String(blocked.length);

    const manualFocus = activeTasks.find((task) => task.focusDate === today);
    const autoFocus = getNextTask(activeTasks);
    const focusTask = manualFocus || autoFocus;
    if (focusTask) {
      const project = findProject(focusTask.projectId);
      const due = dueText(focusTask.dueAt);
      elements.todayFocusProject.textContent = project?.name || "项目任务";
      elements.todayFocusTitle.textContent = focusTask.title;
      elements.todayFocusDescription.textContent = `${
        manualFocus ? "这是你为今天设定的重点" : "系统根据优先级和截止日期推荐"
      } · ${taskStatusLabels[focusTask.status]} · ${due.text}`;
      elements.openTodayFocusButton.hidden = false;
      elements.openTodayFocusButton.dataset.taskId = focusTask.id;
      elements.clearTodayFocusButton.hidden = !manualFocus;
    } else {
      elements.todayFocusProject.textContent = "";
      elements.todayFocusTitle.textContent = "今天还没有可推进的任务";
      elements.todayFocusDescription.textContent =
        "从项目清单里添加任务，或者把一条灵感变成第一步。";
      elements.openTodayFocusButton.hidden = true;
      elements.openTodayFocusButton.dataset.taskId = "";
      elements.clearTodayFocusButton.hidden = true;
    }

    const attentionMap = new Map();
    [...overdue, ...dueToday, ...doing, ...blocked].forEach((task) => {
      attentionMap.set(task.id, task);
    });
    if (manualFocus) {
      attentionMap.set(manualFocus.id, manualFocus);
    }
    const attentionTasks = [...attentionMap.values()].sort(compareTasks);
    const filteredTasks =
      state.todayFilter === "due"
        ? dueToday.slice().sort(compareTasks)
        : state.todayFilter === "overdue"
          ? overdue.slice().sort(compareTasks)
          : state.todayFilter === "doing"
            ? doing.slice().sort(compareTasks)
            : state.todayFilter === "blocked"
              ? blocked.slice().sort(compareTasks)
              : attentionTasks;
    const filterLabels = {
      due: "今天到期",
      overdue: "已逾期",
      doing: "正在进行",
      blocked: "被阻塞",
    };
    elements.todaySummaryButtons.forEach((button) => {
      const active = button.dataset.todayFilter === state.todayFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    elements.todayTaskMeta.textContent = state.todayFilter
      ? `${filterLabels[state.todayFilter]} · ${filteredTasks.length} 项`
      : `${filteredTasks.length} 项需要关注`;
    renderTaskList(elements.todayTaskList, filteredTasks, {
      groupByStatus: false,
      showProject: true,
    });
    applyStagger(elements.todayTaskList, state.staggerToday);
    state.staggerToday = false;
    elements.todayTaskEmpty.hidden = filteredTasks.length > 0;
    elements.todayTaskEmpty.querySelector("p").textContent = state.todayFilter
      ? "当前统计筛选下没有任务。再点一次统计卡可清除筛选。"
      : "今天没有到期或进行中的任务。";

    renderIdeaActions();
    renderProjectPulse();
  }

  function renderIdeaActions() {
    const ideas = readIdeas();
    const activeTaskIdeaIds = new Set(
      state.tasks
        .filter((task) => task.status !== "done" && task.sourceIdeaId)
        .map((task) => task.sourceIdeaId),
    );
    const actions = ideas.filter(
      (idea) =>
        ["active", "paused"].includes(idea.sprout?.status) &&
        !activeTaskIdeaIds.has(idea.id),
    );

    elements.ideaActionList.replaceChildren();
    actions.forEach((idea) => {
      const row = createElement("article", "idea-action-row");
      const text = createElement("div");
      text.append(
        createElement("h4", "", idea.sprout?.nextAction || idea.content),
        createElement(
          "p",
          "",
          idea.sprout?.status === "paused"
            ? "这条灵感暂时暂停"
            : dueText(idea.sprout?.dueAt).text,
        ),
      );
      const button = createElement("button", "text-button", "去处理");
      button.type = "button";
      button.dataset.ideaId = idea.id;
      row.append(text, button);
      elements.ideaActionList.append(row);
    });
    elements.ideaActionEmpty.hidden = actions.length > 0;
  }

  function renderProjectPulse() {
    const activeProjects = state.projects
      .filter((project) => ["planning", "active"].includes(project.status))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 5);
    elements.todayProjectPulse.replaceChildren();
    if (activeProjects.length === 0) {
      elements.todayProjectPulse.append(
        createElement("p", "pulse-empty", "还没有进行中的项目。"),
      );
      return;
    }

    activeProjects.forEach((project) => {
      const stats = projectStats(project.id);
      const button = createElement("button", "pulse-project");
      button.type = "button";
      button.dataset.projectId = project.id;
      button.append(
        createElement("h3", "", project.name),
        createElement(
          "p",
          "",
          `完成 ${stats.completed} / ${stats.total}`,
        ),
      );
      const progress = createElement("div", "mini-progress");
      const bar = createElement("span");
      bar.style.width = `${stats.progress}%`;
      progress.append(bar);
      button.append(progress);
      elements.todayProjectPulse.append(button);
    });
  }

  function renderAll() {
    renderNavCounts();
    renderProjectList();
    renderProjectDetail();
    renderToday();
  }

  function renderViewContent(validView) {
    if (validView === "today") {
      renderToday();
    } else if (validView === "projects") {
      renderProjectList();
      renderProjectDetail();
    } else if (validView === "ideas") {
      window.dispatchEvent(new CustomEvent("ideas:refresh"));
    }
  }

  function activateView(validView) {
    const isChangingView = state.currentView !== validView;
    if (isChangingView && validView === "projects") {
      state.staggerProjects = true;
      state.staggerProjectId = state.selectedProjectId;
    } else if (isChangingView && validView === "today") {
      state.staggerToday = true;
    }

    state.currentView = validView;
    elements.views.forEach((panel) => {
      panel.hidden = panel.id !== `${validView}View`;
      panel.classList.remove("is-view-entering", "is-view-leaving");
    });
    updateNavigationSelection(validView, { animate: false });
    renderViewContent(validView);
    window.scrollTo({
      top: state.scrollPositions[validView] || 0,
      behavior: "auto",
    });
  }

  function updateNavigationSelection(
    validView,
    { animate = false, previousView = null } = {},
  ) {
    elements.navItems.forEach((button) => {
      const isActive = button.dataset.view === validView;
      button.classList.toggle("is-active", isActive);
      if (isActive) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });
    if (animate && previousView && previousView !== validView) {
      animateNavIndicator(previousView, validView);
    } else {
      positionNavIndicator({ targetView: validView, animate: false });
    }
  }

  function animateNavIndicator(previousView, validView) {
    const previousItem = elements.navItems.find(
      (button) => button.dataset.view === previousView,
    );
    const targetItem = elements.navItems.find(
      (button) => button.dataset.view === validView,
    );
    if (!previousItem || !targetItem || !elements.navIndicator) {
      positionNavIndicator({ targetView: validView, animate: false });
      return;
    }

    state.navAnimation?.cancel?.();
    const startLeft = previousItem.offsetLeft;
    const startRight = startLeft + previousItem.offsetWidth;
    const endLeft = targetItem.offsetLeft;
    const endWidth = targetItem.offsetWidth;
    const endRight = endLeft + endWidth;
    const movingRight = endLeft > startLeft;
    const startWidth = previousItem.offsetWidth;
    const scale = motionScale();
    const frames = movingRight
      ? [
          {
            offset: 0,
            width: `${startWidth}px`,
            transform: `translate3d(${startLeft}px, 0, 0) scaleY(1)`,
          },
          {
            offset: 0.28,
            width: `${Math.max(startWidth, endRight + 5 - (startLeft + 8))}px`,
            transform: `translate3d(${startLeft + 8}px, 0, 0) scaleY(0.92)`,
            easing: "cubic-bezier(0.2, 0.75, 0.2, 1)",
          },
          {
            offset: 0.62,
            width: `${endWidth + 5}px`,
            transform: `translate3d(${endLeft - 3}px, 0, 0) scaleY(0.96)`,
          },
          {
            offset: 0.82,
            width: `${Math.max(24, endWidth - 3)}px`,
            transform: `translate3d(${endLeft + 2}px, 0, 0) scaleY(1)`,
          },
          {
            offset: 1,
            width: `${endWidth}px`,
            transform: `translate3d(${endLeft}px, 0, 0) scaleY(1)`,
          },
        ]
      : [
          {
            offset: 0,
            width: `${startWidth}px`,
            transform: `translate3d(${startLeft}px, 0, 0) scaleY(1)`,
          },
          {
            offset: 0.28,
            width: `${Math.max(startWidth, startRight - (endLeft - 8))}px`,
            transform: `translate3d(${endLeft - 8}px, 0, 0) scaleY(0.92)`,
            easing: "cubic-bezier(0.2, 0.75, 0.2, 1)",
          },
          {
            offset: 0.62,
            width: `${endWidth + 5}px`,
            transform: `translate3d(${endLeft - 2}px, 0, 0) scaleY(0.96)`,
          },
          {
            offset: 0.82,
            width: `${Math.max(24, endWidth - 3)}px`,
            transform: `translate3d(${endLeft + 2}px, 0, 0) scaleY(1)`,
          },
          {
            offset: 1,
            width: `${endWidth}px`,
            transform: `translate3d(${endLeft}px, 0, 0) scaleY(1)`,
          },
        ];
    const animation = elements.navIndicator.animate(frames, {
      duration: 420 * scale,
      easing: "linear",
      fill: "forwards",
    });
    state.navAnimation = animation;
    let finalized = false;
    const finalizeNav = () => {
      if (finalized) {
        return;
      }
      finalized = true;
      window.clearTimeout(state.navFinalizeTimer);
      elements.navIndicator.style.width = `${endWidth}px`;
      elements.navIndicator.style.transform = `translate3d(${endLeft}px, 0, 0)`;
      animation.cancel();
      if (state.navAnimation === animation) {
        state.navAnimation = null;
      }
    };
    animation.finished.catch(() => undefined).finally(finalizeNav);
    state.navFinalizeTimer = window.setTimeout(
      finalizeNav,
      420 * scale + 90,
    );

    const icon = targetItem.querySelector("svg");
    icon?.animate(
      [
        { offset: 0, transform: "scale(0.86)" },
        { offset: 0.58, transform: "scale(1.07)" },
        { offset: 0.82, transform: "scale(0.985)" },
        { offset: 1, transform: "scale(1)" },
      ],
      {
        duration: 380 * scale,
        delay: 35 * scale,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    );
  }

  function positionNavIndicator({
    animate = true,
    targetView = state.currentView,
  } = {}) {
    const activeItem = elements.navItems.find(
      (button) => button.dataset.view === targetView,
    );
    if (!activeItem || !elements.navIndicator) {
      return;
    }
    if (!animate) {
      elements.nav.classList.remove("is-indicator-ready");
    }
    elements.navIndicator.style.width = `${activeItem.offsetWidth}px`;
    elements.navIndicator.style.transform = `translate3d(${activeItem.offsetLeft}px, 0, 0)`;
    if (!animate) {
      requestAnimationFrame(() => {
        elements.nav.classList.add("is-indicator-ready");
      });
      return;
    }
    if (!state.navIndicatorReady) {
      state.navIndicatorReady = true;
      requestAnimationFrame(() => {
        elements.nav.classList.add("is-indicator-ready");
      });
    }
  }

  function setView(view, { animate = true } = {}) {
    const validView = ["projects", "today", "ideas"].includes(view)
      ? view
      : "projects";
    if (state.viewTransition) {
      state.pendingView = validView;
      return;
    }
    if (state.currentView === validView && state.currentView !== "") {
      activateView(validView);
      return;
    }

    const order = { projects: 0, today: 1, ideas: 2 };
    const direction = Math.sign(order[validView] - order[state.currentView]) || 1;
    state.scrollPositions[state.currentView] = window.scrollY;
    document.documentElement.style.setProperty(
      "--view-direction",
      String(direction),
    );

    if (!animate || prefersReducedMotion()) {
      activateView(validView);
      return;
    }

    const previousView = state.currentView;
    const previousPanel = document.querySelector(`#${previousView}View`);
    const nextPanel = document.querySelector(`#${validView}View`);
    const thirdPanels = elements.views.filter(
      (panel) => panel !== previousPanel && panel !== nextPanel,
    );
    thirdPanels.forEach((panel) => {
      panel.hidden = true;
    });
    nextPanel.hidden = false;
    nextPanel.classList.add("is-view-entering");
    previousPanel.classList.add("is-view-leaving");
    elements.viewStage.classList.add("is-transitioning");

    const isChangingView = state.currentView !== validView;
    if (isChangingView && validView === "projects") {
      state.staggerProjects = true;
      state.staggerProjectId = state.selectedProjectId;
    } else if (isChangingView && validView === "today") {
      state.staggerToday = true;
    }
    state.currentView = validView;
    updateNavigationSelection(validView, {
      animate: true,
      previousView,
    });
    renderViewContent(validView);
    window.scrollTo({
      top: state.scrollPositions[validView] || 0,
      behavior: "auto",
    });

    const incomingOffset = direction * 24;
    const outgoingOffset = direction * -12;
    const scale = motionScale();
    const outgoingAnimation = previousPanel.animate(
      [
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
        { opacity: 0, transform: `translate3d(${outgoingOffset}px, 0, 0)` },
      ],
      {
        duration: 235 * scale,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
        fill: "forwards",
      },
    );
    const incomingAnimation = nextPanel.animate(
      [
        { opacity: 0, transform: `translate3d(${incomingOffset}px, 0, 0)` },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      {
        duration: 350 * scale,
        delay: 55 * scale,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      },
    );
    const transition = {
      outgoingAnimation,
      incomingAnimation,
      previousPanel,
      nextPanel,
    };
    state.viewTransition = transition;
    let finalized = false;
    const finalizeTransition = () => {
      if (finalized) {
        return;
      }
      finalized = true;
      window.clearTimeout(state.viewTransitionTimer);
      outgoingAnimation.cancel();
      incomingAnimation.cancel();
      previousPanel.hidden = true;
      previousPanel.classList.remove("is-view-leaving");
      nextPanel.classList.remove("is-view-entering");
      elements.viewStage.classList.remove("is-transitioning");
      if (state.viewTransition === transition) {
        state.viewTransition = null;
        const pendingView = state.pendingView;
        state.pendingView = null;
        if (pendingView && pendingView !== state.currentView) {
          window.setTimeout(() => setView(pendingView), 0);
        }
      }
    };
    Promise.allSettled([
      outgoingAnimation.finished,
      incomingAnimation.finished,
    ]).finally(finalizeTransition);
    state.viewTransitionTimer = window.setTimeout(
      finalizeTransition,
      405 * scale + 120,
    );
  }

  function openProjectDialog(projectId = null) {
    const project = projectId ? findProject(projectId) : null;
    elements.projectDialogTitle.textContent = project ? "编辑项目" : "新建项目";
    elements.projectIdInput.value = project?.id || "";
    elements.projectNameInput.value = project?.name || "";
    elements.projectObjectiveInput.value = project?.objective || "";
    elements.projectStatusInput.value = project?.status || "active";
    elements.projectDeadlineInput.value = project?.deadline || "";
    elements.projectDialog.showModal();
    syncModalBodyState();
    window.setTimeout(() => elements.projectNameInput.focus(), 50);
  }

  function saveProject(event) {
    event.preventDefault();
    const name = elements.projectNameInput.value.trim();
    if (!name) {
      showToast("先给项目起一个名字");
      elements.projectNameInput.focus();
      return;
    }

    const existing = elements.projectIdInput.value
      ? findProject(elements.projectIdInput.value)
      : null;
    const now = new Date().toISOString();
    const project = existing || {
      id: makeId("project"),
      name: "",
      objective: "",
      status: "active",
      pinned: false,
      order:
        state.projects.reduce(
          (maximum, item) =>
            Number.isFinite(Number(item.order))
              ? Math.max(maximum, Number(item.order))
              : maximum,
          0,
        ) + 1,
      deadline: null,
      createdAt: now,
      updatedAt: now,
    };

    project.name = name.slice(0, 60);
    project.objective = elements.projectObjectiveInput.value.trim().slice(0, 500);
    project.status = elements.projectStatusInput.value;
    project.deadline = normalizeDateOnly(elements.projectDeadlineInput.value);
    project.updatedAt = now;

    if (!existing) {
      state.projects.unshift(project);
    }
    state.selectedProjectId = project.id;
    saveWorkspace();
    elements.projectDialog.close();
    renderAll();
    const hasPendingFollowup =
      !existing && (state.pendingIdeaId || state.pendingNewTask);
    setView("projects", { animate: !hasPendingFollowup });
    showToast(existing ? "项目已更新" : "项目已经创建");

    if (!existing && state.pendingIdeaId) {
      const ideaId = state.pendingIdeaId;
      state.pendingIdeaId = null;
      openTaskFromIdea(ideaId, project.id);
    } else if (!existing && state.pendingNewTask) {
      state.pendingNewTask = false;
      openTaskDialog(null, { projectId: project.id });
    }
  }

  function deleteCurrentProject() {
    const project = findProject(state.selectedProjectId);
    if (!project) {
      return;
    }
    const count = projectTasks(project.id).length;
    if (
      !window.confirm(
        `确定删除“${project.name}”吗？其下的 ${count} 个任务也会一起删除。`,
      )
    ) {
      return;
    }
    state.projects = state.projects.filter((item) => item.id !== project.id);
    state.tasks = state.tasks.filter((task) => task.projectId !== project.id);
    state.selectedProjectId = state.projects[0]?.id || null;
    saveWorkspace();
    renderAll();
    showToast("项目已经删除");
  }

  function taskDialogTargetRow() {
    if (!state.editingTaskId) {
      return null;
    }
    return [...document.querySelectorAll(".task-item")].find(
      (item) =>
        item.dataset.taskId === state.editingTaskId &&
        item.getClientRects().length > 0,
    );
  }

  function animateTaskDrawerIn(sourceRect) {
    if (prefersReducedMotion()) {
      return;
    }
    requestAnimationFrame(() => {
      const dialogRect = elements.taskDialog.getBoundingClientRect();
      if (dialogRect.width === 0 || dialogRect.height === 0) {
        return;
      }

      let keyframes;
      if (sourceRect && sourceRect.width > 0 && sourceRect.height > 0) {
        const translateX = sourceRect.left - dialogRect.left;
        const translateY = sourceRect.top - dialogRect.top;
        const scaleX = Math.max(0.08, sourceRect.width / dialogRect.width);
        const scaleY = Math.max(0.05, sourceRect.height / dialogRect.height);
        keyframes = [
          {
            opacity: 0.24,
            transformOrigin: "top left",
            transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scaleX}, ${scaleY})`,
            borderRadius: "0.9rem",
          },
          {
            opacity: 1,
            transformOrigin: "top left",
            transform: "translate3d(0, 0, 0) scale(1, 1)",
            borderRadius: window.matchMedia("(max-width: 760px)").matches
              ? "1.5rem"
              : "1.35rem",
          },
        ];
      } else {
        const isMobile = window.matchMedia("(max-width: 760px)").matches;
        keyframes = [
          {
            opacity: 0.5,
            transform: isMobile
              ? "translate3d(0, 26px, 0)"
              : "translate3d(34px, 0, 0)",
          },
          {
            opacity: 1,
            transform: "translate3d(0, 0, 0)",
          },
        ];
      }

      const duration = sourceRect ? 320 : 220;
      elements.taskDialog._openAnimation?.cancel?.();
      window.clearTimeout(elements.taskDialog._openAnimationTimer);
      const animation = elements.taskDialog.animate(keyframes, {
        duration,
        easing: sourceRect
          ? "cubic-bezier(0.22, 1, 0.36, 1)"
          : "cubic-bezier(0.34, 1.2, 0.64, 1)",
      });
      elements.taskDialog._openAnimation = animation;
      elements.taskDialog._openAnimationTimer = window.setTimeout(() => {
        if (!elements.taskDialog.classList.contains("is-dragging")) {
          animation.cancel();
        }
      }, duration + 60);
    });
  }

  function finishTaskDialogClose() {
    window.clearTimeout(elements.taskDialog._closeAnimationTimer);
    window.clearTimeout(elements.taskDialog._openAnimationTimer);
    elements.taskDialog.getAnimations().forEach((animation) => animation.cancel());
    elements.taskDialog.classList.remove(
      "is-closing",
      "is-dragging",
      "is-half",
    );
    elements.taskDialog.style.transform = "";
    elements.taskDialog.close();
    state.sheetHalf = false;
    state.sheetDrag = null;
    state.editingTaskId = null;
  }

  function closeTaskDialog({ slide = false } = {}) {
    if (!elements.taskDialog.open || elements.taskDialog.classList.contains("is-closing")) {
      return;
    }

    const targetRow = taskDialogTargetRow();
    elements.taskDialog._openAnimation?.cancel?.();
    window.clearTimeout(elements.taskDialog._openAnimationTimer);
    if (prefersReducedMotion() || (!slide && !targetRow)) {
      finishTaskDialogClose();
      return;
    }

    elements.taskDialog.classList.add("is-closing");
    const currentTransform = getComputedStyle(elements.taskDialog).transform;
    let keyframes;

    if (!slide && targetRow) {
      const dialogRect = elements.taskDialog.getBoundingClientRect();
      const targetRect = targetRow.getBoundingClientRect();
      const translateX = targetRect.left - dialogRect.left;
      const translateY = targetRect.top - dialogRect.top;
      const scaleX = Math.max(0.08, targetRect.width / dialogRect.width);
      const scaleY = Math.max(0.05, targetRect.height / dialogRect.height);
      keyframes = [
        {
          opacity: 1,
          transform: currentTransform === "none" ? "none" : currentTransform,
          borderRadius: window.matchMedia("(max-width: 760px)").matches
            ? "1.5rem"
            : "1.35rem",
        },
        {
          opacity: 0.12,
          transformOrigin: "top left",
          transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scaleX}, ${scaleY})`,
          borderRadius: "0.9rem",
        },
      ];
    } else {
      keyframes = [
        {
          opacity: 1,
          transform: currentTransform === "none" ? "none" : currentTransform,
        },
        {
          opacity: 0.45,
          transform: window.matchMedia("(max-width: 760px)").matches
            ? "translate3d(0, 100%, 0)"
            : "translate3d(100%, 0, 0)",
        },
      ];
    }

    const duration = slide ? 240 : 280;
    const animation = elements.taskDialog.animate(keyframes, {
      duration,
      easing: slide
        ? "cubic-bezier(0.4, 0, 0.2, 1)"
        : "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    });
    let finished = false;
    const finishOnce = () => {
      if (finished) {
        return;
      }
      finished = true;
      finishTaskDialogClose();
    };
    animation.addEventListener("finish", finishOnce, { once: true });
    elements.taskDialog._closeAnimationTimer = window.setTimeout(
      finishOnce,
      duration + 80,
    );
  }

  function sheetHalfOffset() {
    return Math.min(window.innerHeight * 0.3, 250);
  }

  function setTaskSheetAnchor(half) {
    state.sheetHalf = half;
    elements.taskDialog.classList.toggle("is-half", half);
    elements.taskDialog.style.transform = half
      ? `translate3d(0, ${sheetHalfOffset()}px, 0)`
      : "translate3d(0, 0, 0)";
  }

  function startTaskSheetDrag(event) {
    if (
      !window.matchMedia("(max-width: 760px)").matches ||
      prefersReducedMotion() ||
      !elements.taskDialog.open
    ) {
      return;
    }
    event.preventDefault();
    const baseOffset = state.sheetHalf ? sheetHalfOffset() : 0;
    state.sheetDrag = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: performance.now(),
      baseOffset,
      currentOffset: baseOffset,
      velocity: 0,
    };
    elements.taskDialog.classList.add("is-dragging");
    elements.taskDrawerGrabber.setPointerCapture(event.pointerId);
  }

  function moveTaskSheetDrag(event) {
    const drag = state.sheetDrag;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    event.preventDefault();
    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.velocity = (event.clientY - drag.lastY) / elapsed;
    drag.lastY = event.clientY;
    drag.lastTime = now;

    const rawOffset = drag.baseOffset + event.clientY - drag.startY;
    const half = sheetHalfOffset();
    let resistedOffset = rawOffset;
    if (rawOffset > half) {
      resistedOffset = half + (rawOffset - half) * 0.4;
    } else if (rawOffset < 0) {
      resistedOffset = rawOffset * 0.18;
    }
    drag.currentOffset = resistedOffset;
    elements.taskDialog.style.transform = `translate3d(0, ${resistedOffset}px, 0)`;
  }

  function endTaskSheetDrag(event) {
    const drag = state.sheetDrag;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    state.sheetDrag = null;
    elements.taskDialog.classList.remove("is-dragging");
    const half = sheetHalfOffset();
    const movedDown = drag.currentOffset - drag.baseOffset;
    const shouldClose =
      (drag.velocity > 0.62 && movedDown > 55) ||
      drag.currentOffset > half * 1.6;

    if (shouldClose) {
      elements.taskDialog.style.transform = `translate3d(0, ${Math.max(
        drag.currentOffset,
        half,
      )}px, 0)`;
      closeTaskDialog({ slide: true });
      return;
    }

    setTaskSheetAnchor(drag.currentOffset > half * 0.55);
  }

  function toggleTaskSheetAnchor() {
    if (!elements.taskDialog.open) {
      return;
    }
    setTaskSheetAnchor(!state.sheetHalf);
  }

  function openTaskDialog(taskId = null, defaults = {}, sourceElement = null) {
    if (state.projects.length === 0) {
      state.pendingNewTask = true;
      showToast("先创建一个项目，再添加任务");
      openProjectDialog();
      return;
    }

    const task = taskId ? findTask(taskId) : null;
    state.editingTaskId = task?.id || null;
    state.editingChecklist = task
      ? task.checklist.map((item) => ({ ...item }))
      : [];

    while (elements.taskProjectInput.options.length) {
      elements.taskProjectInput.remove(0);
    }
    state.projects.forEach((project) => {
      const option = document.createElement("option");
      option.value = project.id;
      option.textContent = project.name;
      elements.taskProjectInput.append(option);
    });

    const targetProjectId =
      task?.projectId ||
      defaults.projectId ||
      state.selectedProjectId ||
      state.projects[0].id;
    elements.taskProjectInput.value = targetProjectId;
    elements.taskTitleInput.value = task?.title || defaults.title || "";
    elements.taskStatusInput.value = task?.status || defaults.status || "todo";
    elements.taskPriorityInput.value =
      task?.priority || defaults.priority || "medium";
    elements.taskDueDateInput.value =
      task?.dueAt || normalizeDateOnly(defaults.dueAt) || "";
    elements.taskDescriptionInput.value =
      task?.description || defaults.description || "";
    elements.taskSourceIdeaId.value =
      task?.sourceIdeaId || defaults.sourceIdeaId || "";
    elements.taskFocusInput.checked =
      task?.focusDate === localDateString() || Boolean(defaults.focus);
    elements.deleteTaskButton.hidden = !task;
    elements.taskDialogTitle.textContent = task ? "编辑任务" : "新建任务";

    const sourceIdeaId = task?.sourceIdeaId || defaults.sourceIdeaId;
    const sourceIdea = sourceIdeaId
      ? readIdeas().find((idea) => idea.id === sourceIdeaId)
      : null;
    elements.taskSourceNote.hidden = !sourceIdea;
    elements.taskSourceNote.textContent = sourceIdea
      ? `来源灵感：${sourceIdea.content.slice(0, 120)}`
      : "";

    renderChecklistEditor();
    const sourceRect = sourceElement?.getBoundingClientRect();
    elements.taskDialog.classList.remove(
      "is-closing",
      "is-dragging",
      "is-half",
    );
    elements.taskDialog.style.transform = "";
    state.sheetHalf = false;
    elements.taskDialog.showModal();
    syncModalBodyState();
    animateTaskDrawerIn(sourceRect);
    window.setTimeout(() => elements.taskTitleInput.focus(), 50);
  }

  function renderChecklistEditor() {
    elements.taskChecklist.replaceChildren();
    state.editingChecklist.forEach((item) => {
      const row = createElement(
        "label",
        `checklist-item${item.done ? " is-done" : ""}`,
      );
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.done;
      checkbox.dataset.checklistId = item.id;
      const text = createElement("span", "", item.text);
      const remove = createElement("button");
      remove.type = "button";
      remove.dataset.removeChecklistId = item.id;
      remove.setAttribute("aria-label", `删除子任务 ${item.text}`);
      remove.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"></path></svg>';
      row.append(checkbox, text, remove);
      elements.taskChecklist.append(row);
    });
  }

  function addChecklistItem() {
    const text = elements.checklistInput.value.trim();
    if (!text) {
      return;
    }
    state.editingChecklist.push({
      id: makeId("check"),
      text: text.slice(0, 100),
      done: false,
    });
    elements.checklistInput.value = "";
    renderChecklistEditor();
    elements.checklistInput.focus();
  }

  function saveTask(event) {
    event.preventDefault();
    const title = elements.taskTitleInput.value.trim();
    if (!title) {
      showToast("先写下任务名称");
      elements.taskTitleInput.focus();
      return;
    }

    const projectId = elements.taskProjectInput.value;
    if (!findProject(projectId)) {
      showToast("请选择这个任务所属的项目");
      return;
    }

    const existing = state.editingTaskId
      ? findTask(state.editingTaskId)
      : null;
    const now = new Date().toISOString();
    const status = elements.taskStatusInput.value;
    const task = existing || {
      id: makeId("task"),
      projectId,
      title: "",
      description: "",
      status: "todo",
      priority: "medium",
      dueAt: null,
      order: state.tasks.length + 1,
      focusDate: null,
      sourceIdeaId: null,
      checklist: [],
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    task.projectId = projectId;
    task.title = title.slice(0, 120);
    task.description = elements.taskDescriptionInput.value.trim().slice(0, 800);
    task.status = status;
    task.priority = elements.taskPriorityInput.value;
    task.dueAt = normalizeDateOnly(elements.taskDueDateInput.value);
    task.sourceIdeaId = elements.taskSourceIdeaId.value || null;
    task.checklist = state.editingChecklist.map((item) => ({ ...item }));
    task.updatedAt = now;
    task.completedAt =
      status === "done" ? task.completedAt || now : null;

    state.tasks.forEach((item) => {
      if (item.id !== task.id) {
        item.focusDate = null;
      }
    });
    if (elements.taskFocusInput.checked && status !== "done") {
      task.focusDate = localDateString();
    } else {
      task.focusDate = null;
    }
    if (status === "done") {
      task.focusDate = null;
    }

    if (!existing) {
      state.tasks.push(task);
    }
    touchProject(projectId);
    state.selectedProjectId = projectId;
    saveWorkspace();
    renderAll();
    closeTaskDialog();
    showToast(existing ? "任务已更新" : "任务已经添加");
  }

  function deleteEditingTask() {
    const task = findTask(state.editingTaskId);
    if (!task) {
      return;
    }
    if (!window.confirm(`确定删除任务“${task.title}”吗？`)) {
      return;
    }
    state.tasks = state.tasks.filter((item) => item.id !== task.id);
    touchProject(task.projectId);
    saveWorkspace();
    renderAll();
    closeTaskDialog({ slide: true });
    showToast("任务已经删除");
  }

  function toggleTask(taskId) {
    const task = findTask(taskId);
    if (!task) {
      return;
    }
    const isDone = task.status === "done";
    task.status = isDone ? "todo" : "done";
    task.completedAt = isDone ? null : new Date().toISOString();
    task.focusDate = null;
    task.updatedAt = new Date().toISOString();
    touchProject(task.projectId);
    saveWorkspace();
    renderAll();
    showToast(isDone ? "任务已重新打开" : "完成了一项任务");
  }

  function addQuickTask(event) {
    event.preventDefault();
    const title = elements.quickTaskInput.value.trim();
    const project = findProject(state.selectedProjectId);
    if (!title || !project) {
      return;
    }
    const now = new Date().toISOString();
    state.tasks.push({
      id: makeId("task"),
      projectId: project.id,
      title: title.slice(0, 120),
      description: "",
      status: "todo",
      priority: "medium",
      dueAt: null,
      order: state.tasks.length + 1,
      focusDate: null,
      sourceIdeaId: null,
      checklist: [],
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    });
    project.updatedAt = now;
    elements.quickTaskInput.value = "";
    saveWorkspace();
    renderAll();
    showToast("任务已加入清单");
  }

  function clearTodayFocus() {
    state.tasks.forEach((task) => {
      if (task.focusDate === localDateString()) {
        task.focusDate = null;
      }
    });
    saveWorkspace();
    renderAll();
    showToast("已取消今日重点");
  }

  function handleTaskEvent(event) {
    const item = event.target.closest(".task-item");
    if (!item) {
      return;
    }
    const actionElement = event.target.closest("[data-task-action]");
    if (!actionElement) {
      return;
    }
    const action = actionElement.dataset.taskAction;
    const taskId = item.dataset.taskId;
    if (action === "toggle") {
      event.stopPropagation();
      toggleTask(taskId);
    } else if (action === "edit") {
      openTaskDialog(taskId, {}, item);
    }
  }

  function handleTaskKeydown(event) {
    const main = event.target.closest('[data-task-action="edit"]');
    if (!main || !["Enter", " "].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const item = main.closest(".task-item");
    if (item) {
      openTaskDialog(item.dataset.taskId, {}, item);
    }
  }

  function openTaskFromIdea(ideaId, forcedProjectId = null) {
    const idea = readIdeas().find((item) => item.id === ideaId);
    if (!idea) {
      return;
    }
    const existingTask = state.tasks.find(
      (task) => task.sourceIdeaId === idea.id && task.status !== "done",
    );
    if (existingTask) {
      state.selectedProjectId = existingTask.projectId;
      setView("projects", { animate: false });
      openTaskDialog(existingTask.id);
      return;
    }

    if (state.projects.length === 0) {
      state.pendingIdeaId = idea.id;
      showToast("先创建一个项目，再安排这条灵感");
      openProjectDialog();
      return;
    }

    const title = idea.sprout?.nextAction || idea.content.slice(0, 80);
    openTaskDialog(null, {
      projectId:
        forcedProjectId ||
        state.selectedProjectId ||
        state.projects[0].id,
      title,
      description: idea.content,
      dueAt: idea.sprout?.dueAt || null,
      sourceIdeaId: idea.id,
    });
  }

  function showToast(message, duration = 3200) {
    window.clearTimeout(toastTimer);
    elements.toastMessage.textContent = message;
    elements.toastAction.hidden = true;
    elements.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      elements.toast.classList.remove("is-visible");
    }, duration);
  }

  function syncModalBodyState() {
    document.body.classList.toggle(
      "modal-open",
      Boolean(document.querySelector("dialog[open]")),
    );
  }

  function bindEvents() {
    elements.nav.addEventListener("click", (event) => {
      const button = event.target.closest("[data-view]");
      if (button) {
        setView(button.dataset.view);
      }
    });

    [
      elements.newProjectButton,
      elements.railNewProjectButton,
      elements.emptyNewProjectButton,
    ].forEach((button) => {
      button.addEventListener("click", () => openProjectDialog());
    });

    elements.projectSearchInput.addEventListener("input", () => {
      state.projectSearch = elements.projectSearchInput.value;
      renderProjectList();
    });

    elements.projectFilters.forEach((button) => {
      button.addEventListener("click", () => {
        state.projectFilter = button.dataset.projectFilter;
        elements.projectFilters.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        renderProjectList();
      });
    });

    elements.projectList.addEventListener("click", (event) => {
      if (state.suppressProjectClick) {
        return;
      }
      const card = event.target.closest("[data-project-id]");
      const action = event.target.closest("[data-project-action]");
      if (action && action.dataset.projectAction === "pin") {
        toggleProjectPin(card.dataset.projectId);
        return;
      }
      const select = event.target.closest("[data-project-select]");
      if (!card || !select) {
        return;
      }
      state.selectedProjectId = card.dataset.projectId;
      state.taskFilter = "all";
      state.taskOverdueOnly = false;
      state.staggerProjectId = card.dataset.projectId;
      saveWorkspace();
      renderProjectList();
      renderProjectDetail();
      if (window.matchMedia("(max-width: 760px)").matches) {
        elements.projectDetail.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
    elements.projectList.addEventListener("pointerdown", startProjectDrag);
    elements.projectList.addEventListener("keydown", (event) => {
      const handle = event.target.closest("[data-project-drag]");
      if (!handle) {
        return;
      }
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        moveProjectByKeyboard(
          handle.closest(".project-card").dataset.projectId,
          event.key === "ArrowUp" ? -1 : 1,
        );
      }
    });
    elements.projectList.addEventListener("pointermove", handleProjectTilt);
    elements.projectList.addEventListener("pointerleave", () => {
      elements.projectList
        .querySelectorAll(".project-card.is-tilting")
        .forEach(resetProjectTilt);
    });
    elements.projectList.addEventListener("scroll", () => {
      elements.projectList
        .querySelectorAll(".project-card.is-tilting")
        .forEach(resetProjectTilt);
    });

    elements.projectMetricStrip.addEventListener("click", (event) => {
      const button = event.target.closest("[data-project-metric]");
      if (!button) {
        return;
      }
      const metric = button.dataset.projectMetric;
      if (metric === "overdue") {
        const active = state.taskOverdueOnly;
        state.taskOverdueOnly = !active;
        if (!active) {
          state.taskFilter = "all";
        }
      } else {
        const active = !state.taskOverdueOnly && state.taskFilter === metric;
        state.taskOverdueOnly = false;
        state.taskFilter = active ? "all" : metric;
      }
      renderProjectDetail();
    });
    elements.projectActivityList.addEventListener("click", (event) => {
      const item = event.target.closest("[data-task-id]");
      if (item) {
        openTaskDialog(item.dataset.taskId, {}, item);
      }
    });

    elements.editProjectButton.addEventListener("click", () => {
      openProjectDialog(state.selectedProjectId);
    });
    elements.deleteProjectButton.addEventListener("click", deleteCurrentProject);
    elements.backToProjectListButton.addEventListener("click", () => {
      elements.projectList.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    elements.completeProjectButton.addEventListener("click", () => {
      const project = findProject(state.selectedProjectId);
      if (!project) {
        return;
      }
      const stats = projectStats(project.id);
      if (stats.total === 0 || stats.completed !== stats.total) {
        showToast("全部任务完成后才能提交项目");
        return;
      }
      project.status = "done";
      project.updatedAt = new Date().toISOString();
      saveWorkspace();
      renderAll();
      showToast("项目已提交并标记为完成");
    });
    elements.openNextTaskButton.addEventListener("click", () => {
      const taskId = elements.openNextTaskButton.dataset.taskId;
      if (taskId) {
        openTaskDialog(taskId);
      }
    });

    elements.taskStatusFilter.addEventListener("change", () => {
      state.taskFilter = elements.taskStatusFilter.value;
      state.taskOverdueOnly = false;
      renderProjectDetail();
    });
    elements.quickTaskForm.addEventListener("submit", addQuickTask);
    elements.taskEmptyAction.addEventListener("click", () => {
      if (elements.taskEmptyAction.dataset.mode === "clear-filter") {
        state.taskFilter = "all";
        state.taskOverdueOnly = false;
        renderProjectDetail();
      } else {
        elements.quickTaskInput.focus();
      }
    });
    elements.taskList.addEventListener("click", handleTaskEvent);
    elements.taskList.addEventListener("keydown", handleTaskKeydown);

    elements.todayTaskList.addEventListener("click", handleTaskEvent);
    elements.todayTaskList.addEventListener("keydown", handleTaskKeydown);
    elements.todaySummaryButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.todayFilter;
        state.todayFilter = state.todayFilter === filter ? null : filter;
        renderToday();
      });
    });
    elements.todayNewTaskButton.addEventListener("click", () => openTaskDialog());
    elements.todayEmptyAction.addEventListener("click", () => setView("projects"));
    elements.chooseTodayFocusButton.addEventListener("click", () => {
      setView("projects");
      showToast("打开一个任务，在详情里选择“设为今日重点”");
    });
    elements.openTodayFocusButton.addEventListener("click", () => {
      const taskId = elements.openTodayFocusButton.dataset.taskId;
      if (taskId) {
        openTaskDialog(taskId);
      }
    });
    elements.clearTodayFocusButton.addEventListener("click", clearTodayFocus);
    elements.openIdeasButton.addEventListener("click", () => setView("ideas"));
    elements.ideaActionList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-idea-id]");
      if (button) {
        const ideaId = button.dataset.ideaId;
        setView("ideas");
        window.setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent("ideas:focus", { detail: { id: ideaId } }),
          );
        }, 80);
      }
    });
    elements.todayProjectPulse.addEventListener("click", (event) => {
      const button = event.target.closest("[data-project-id]");
      if (!button) {
        return;
      }
      state.selectedProjectId = button.dataset.projectId;
      saveWorkspace();
      setView("projects");
      renderAll();
    });

    elements.ideaGrid.addEventListener("click", (event) => {
      const button = event.target.closest('[data-workbench-action="make-task"]');
      if (!button) {
        return;
      }
      const card = button.closest("[data-id]");
      if (card) {
        openTaskFromIdea(card.dataset.id);
      }
    });

    elements.projectDialog.addEventListener("close", syncModalBodyState);
    elements.projectDialog.addEventListener("cancel", () => {
      state.pendingIdeaId = null;
      state.pendingNewTask = false;
    });
    elements.closeProjectButton.addEventListener("click", () => {
      state.pendingIdeaId = null;
      state.pendingNewTask = false;
      elements.projectDialog.close();
    });
    elements.cancelProjectButton.addEventListener("click", () => {
      state.pendingIdeaId = null;
      state.pendingNewTask = false;
      elements.projectDialog.close();
    });
    elements.projectForm.addEventListener("submit", saveProject);

    elements.taskDialog.addEventListener("close", syncModalBodyState);
    elements.taskDialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeTaskDialog();
    });
    elements.taskDialog.addEventListener("click", (event) => {
      if (event.target === elements.taskDialog) {
        closeTaskDialog();
      }
    });
    elements.taskDrawerGrabber.addEventListener(
      "pointerdown",
      startTaskSheetDrag,
    );
    elements.taskDrawerGrabber.addEventListener(
      "pointermove",
      moveTaskSheetDrag,
    );
    elements.taskDrawerGrabber.addEventListener("pointerup", endTaskSheetDrag);
    elements.taskDrawerGrabber.addEventListener(
      "pointercancel",
      endTaskSheetDrag,
    );
    elements.taskDrawerGrabber.addEventListener("keydown", (event) => {
      if (["Enter", " "].includes(event.key)) {
        event.preventDefault();
        toggleTaskSheetAnchor();
      }
    });
    elements.closeTaskButton.addEventListener("click", () => {
      closeTaskDialog();
    });
    elements.cancelTaskButton.addEventListener("click", () => {
      closeTaskDialog();
    });
    elements.taskForm.addEventListener("submit", saveTask);
    elements.deleteTaskButton.addEventListener("click", deleteEditingTask);
    elements.addChecklistButton.addEventListener("click", addChecklistItem);
    elements.checklistInput.addEventListener("keydown", (event) => {
      if (event.isComposing) {
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        addChecklistItem();
      }
    });
    elements.taskChecklist.addEventListener("change", (event) => {
      if (event.target.matches("[data-checklist-id]")) {
        const item = state.editingChecklist.find(
          (entry) => entry.id === event.target.dataset.checklistId,
        );
        if (item) {
          item.done = event.target.checked;
          renderChecklistEditor();
        }
      }
    });
    elements.taskChecklist.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-remove-checklist-id]");
      if (!remove) {
        return;
      }
      state.editingChecklist = state.editingChecklist.filter(
        (item) => item.id !== remove.dataset.removeChecklistId,
      );
      renderChecklistEditor();
    });

    document.querySelectorAll("dialog").forEach((dialog) => {
      dialog.addEventListener("close", syncModalBodyState);
    });
    document.addEventListener("keydown", (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "Enter" &&
        elements.projectDialog.open
      ) {
        event.preventDefault();
        elements.projectForm.requestSubmit();
      }
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "Enter" &&
        elements.taskDialog.open
      ) {
        event.preventDefault();
        elements.taskForm.requestSubmit();
      }
    });

    elements.toastClose.addEventListener("click", () => {
      window.clearTimeout(toastTimer);
      elements.toast.classList.remove("is-visible");
    });

    window.addEventListener("storage", (event) => {
      if (event.key === WORKSPACE_KEY) {
        loadWorkspace();
        renderAll();
      } else if (event.key === IDEAS_KEY) {
        renderToday();
      }
    });
    window.addEventListener("workbench:refresh", () => {
      loadWorkspace();
      renderAll();
    });
    window.addEventListener("ideas:refresh", () => {
      renderIdeaActions();
    });
    window.addEventListener("resize", () => {
      positionNavIndicator({ animate: false });
      if (!window.matchMedia("(max-width: 760px)").matches) {
        state.sheetHalf = false;
        state.sheetDrag = null;
        elements.taskDialog.classList.remove("is-dragging", "is-half");
        elements.taskDialog.style.transform = "";
      }
    });
    if ("ResizeObserver" in window) {
      const navResizeObserver = new ResizeObserver(() => {
        positionNavIndicator({ animate: false });
      });
      navResizeObserver.observe(elements.nav);
    }
    document.fonts?.ready.then(() => positionNavIndicator({ animate: false }));
  }

  function initialize() {
    loadWorkspace();
    state.staggerProjectId = state.selectedProjectId;
    bindEvents();
    renderAll();
    setView("projects", { animate: false });
  }

  initialize();
})();
