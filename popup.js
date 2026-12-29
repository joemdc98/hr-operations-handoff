const STORAGE_DATABASE = "localFolderConnector";
const STORAGE_STORE = "settings";
const DIRECTORY_KEY = "selectedDirectory";
const CALENDAR_VIEW_KEY = "calendarView";
const TASK_FILTER_STATE_KEY = "taskFilterState";
const DATA_FILE_NAME = "hr-shift-handoff.json";
const DEFAULT_CLIENT_NAME = "Winford Resort and Casino Manila";
const DATA_VERSION = 8;
const TASK_STATUSES = ["to do", "in progress", "for review", "completed"];
const OVERTIME_RATE_UNITS = ["hourly", "daily", "monthly"];
const DEFAULT_DEPARTMENTS = ["Engineering", "Housekeeping"];
const DEFAULT_CUTOFF_OCCURRENCE_DAYS = [15, 30];
const TASK_EXCEL_HEADERS = [
  "Task ID",
  "Task Type",
  "Employee / Task Name",
  "Department",
  "Remarks / Notes",
  "Status",
  "Task Cutoff",
  "Task Cutoff Start",
  "Task Cutoff End",
  "Created At",
  "Updated At",
  "Updated By",
  "Completed At",
  "Completed By",
  "Assigned To",
  "Handoff Shift ID",
  "Handoff Shift Start",
  "Handoff Shift End",
  "Handoff Shift Overtime",
  "OT Hours",
  "OT Rate",
  "OT Rate Unit",
  "OT Hourly Equivalent",
  "OT Multiplier",
  "OT Amount",
  "Credited to Payroll",
  "Payroll Credit Cutoff",
  "Payroll Credit Cutoff Start",
  "Payroll Credit Cutoff End",
  "Status History",
];
const DEFAULT_SHIFT_TEMPLATES = [
  ["09:00", "18:00"],
  ["12:00", "21:00"],
  ["08:00", "17:00"],
  ["10:00", "19:00"],
  ["13:00", "22:00"],
];

const elements = {
  appRoot: document.getElementById("appRoot"),
  status: document.getElementById("status"),
  clientTitle: document.getElementById("clientTitle"),
  selectedFolder: document.getElementById("selectedFolder"),
  folderSelection: document.getElementById("folderSelection"),
  databaseFolderSettings: document.getElementById("databaseFolderSettings"),
  chooseFolder: document.getElementById("chooseFolderButton"),
  navigation: document.getElementById("appNavigation"),
  panels: [...document.querySelectorAll(".panel")],
  navigationButtons: [...document.querySelectorAll("[data-panel]")],
  setupGuide: document.getElementById("setupGuide"),
  setupUserStep: document.getElementById("setupUserStep"),
  setupEmployeeStep: document.getElementById("setupEmployeeStep"),
  setupCutoffStep: document.getElementById("setupCutoffStep"),
  setupShiftStep: document.getElementById("setupShiftStep"),
  taskWorkspace: document.getElementById("taskWorkspace"),
  taskFiltersDetails: document.getElementById("taskFiltersDetails"),
  taskFiltersSummary: document.getElementById("taskFiltersSummary"),
  taskEditorPanel: document.getElementById("taskEditorPanel"),
  addTaskButton: document.getElementById("addTaskButton"),
  closeTaskEditorButton: document.getElementById("closeTaskEditorButton"),
  clientEmployeeHelpButton: document.getElementById("clientEmployeeHelpButton"),
  clientEmployeeHelp: document.getElementById("clientEmployeeHelp"),
  taskAuditDetails: document.getElementById("taskAuditDetails"),
  taskAuditContent: document.getElementById("taskAuditContent"),
  taskForm: document.getElementById("taskForm"),
  taskId: document.getElementById("taskId"),
  isAdHocTask: document.getElementById("isAdHocTask"),
  taskEmployeeLabel: document.getElementById("taskEmployeeLabel"),
  taskEmployeeName: document.getElementById("taskEmployeeName"),
  clearTaskEmployeeButton: document.getElementById("clearTaskEmployeeButton"),
  clientEmployeeSuggestions: document.getElementById("clientEmployeeSuggestions"),
  clientEmployeeForm: document.getElementById("clientEmployeeForm"),
  clientEmployeeOriginalName: document.getElementById("clientEmployeeOriginalName"),
  clientEmployeeName: document.getElementById("clientEmployeeName"),
  clientEmployeeDepartment: document.getElementById("clientEmployeeDepartment"),
  clientEmployeeSearch: document.getElementById("clientEmployeeSearch"),
  clientEmployeeDepartmentFilter: document.getElementById("clientEmployeeDepartmentFilter"),
  clientEmployeeWorkspace: document.getElementById("clientEmployeeWorkspace"),
  clientEmployeeFiltersDetails: document.getElementById("clientEmployeeFiltersDetails"),
  clientEmployeeFiltersSummary: document.getElementById("clientEmployeeFiltersSummary"),
  clientEmployeeEditorPanel: document.getElementById("clientEmployeeEditorPanel"),
  clientEmployeeFormHeading: document.getElementById("clientEmployeeFormHeading"),
  addClientEmployeeButton: document.getElementById("addClientEmployeeButton"),
  closeClientEmployeeEditorButton: document.getElementById("closeClientEmployeeEditorButton"),
  saveClientEmployeeButton: document.getElementById("saveClientEmployeeButton"),
  cancelClientEmployeeEdit: document.getElementById("cancelClientEmployeeEdit"),
  clientEmployeeList: document.getElementById("clientEmployeeList"),
  taskDepartment: document.getElementById("taskDepartment"),
  taskDepartmentLabel: document.getElementById("taskDepartmentLabel"),
  taskStatus: document.getElementById("taskStatus"),
  taskCutoff: document.getElementById("taskCutoff"),
  taskCutoffLabel: document.getElementById("taskCutoffLabel"),
  taskCutoffHint: document.getElementById("taskCutoffHint"),
  taskNotes: document.getElementById("taskNotes"),
  taskFormHeading: document.getElementById("taskFormHeading"),
  saveTaskButton: document.getElementById("saveTaskButton"),
  cancelTaskEdit: document.getElementById("cancelTaskEdit"),
  taskAssignee: document.getElementById("taskAssignee"),
  taskAssigneeLabel: document.getElementById("taskAssigneeLabel"),
  handoffHint: document.getElementById("handoffHint"),
  assignedToMeFilter: document.getElementById("assignedToMeFilter"),
  taskCutoffFilter: document.getElementById("taskCutoffFilter"),
  taskStatusFilter: document.getElementById("taskStatusFilter"),
  taskDepartmentFilter: document.getElementById("taskDepartmentFilter"),
  userRequiredMessage: document.getElementById("userRequiredMessage"),
  taskList: document.getElementById("taskList"),
  payrollTaskCount: document.getElementById("payrollTaskCount"),
  adHocTaskCount: document.getElementById("adHocTaskCount"),
  overtimeFields: document.getElementById("overtimeFields"),
  overtimeHours: document.getElementById("overtimeHours"),
  overtimeRate: document.getElementById("overtimeRate"),
  overtimeRateUnit: document.getElementById("overtimeRateUnit"),
  overtimeRateGuide: document.getElementById("overtimeRateGuide"),
  overtimeMultiplier: document.getElementById("overtimeMultiplier"),
  overtimeAmount: document.getElementById("overtimeAmount"),
  overtimeCredited: document.getElementById("overtimeCredited"),
  payrollCreditCutoff: document.getElementById("payrollCreditCutoff"),
  overtimeSettingsForm: document.getElementById("overtimeSettingsForm"),
  overtimeHoursPerWorkday: document.getElementById("overtimeHoursPerWorkday"),
  overtimeWorkdaysPerMonth: document.getElementById("overtimeWorkdaysPerMonth"),
  importTasksButton: document.getElementById("importTasksButton"),
  exportTasksButton: document.getElementById("exportTasksButton"),
  excludeCompletedOnExport: document.getElementById("excludeCompletedOnExport"),
  taskImportFile: document.getElementById("taskImportFile"),
  employeeForm: document.getElementById("employeeForm"),
  employeeId: document.getElementById("employeeId"),
  employeeFirstName: document.getElementById("employeeFirstName"),
  employeeLastName: document.getElementById("employeeLastName"),
  employeeSearch: document.getElementById("employeeSearch"),
  employeeWorkspace: document.getElementById("employeeWorkspace"),
  employeeFiltersDetails: document.getElementById("employeeFiltersDetails"),
  employeeFiltersSummary: document.getElementById("employeeFiltersSummary"),
  employeeEditorPanel: document.getElementById("employeeEditorPanel"),
  employeeFormHeading: document.getElementById("employeeFormHeading"),
  addEmployeeButton: document.getElementById("addEmployeeButton"),
  closeEmployeeEditorButton: document.getElementById("closeEmployeeEditorButton"),
  saveEmployeeButton: document.getElementById("saveEmployeeButton"),
  cancelEmployeeEdit: document.getElementById("cancelEmployeeEdit"),
  employeeList: document.getElementById("employeeList"),
  shiftsPanel: document.getElementById("shiftsPanel"),
  shiftForm: document.getElementById("shiftForm"),
  shiftId: document.getElementById("shiftId"),
  shiftEmployee: document.getElementById("shiftEmployee"),
  shiftDate: document.getElementById("shiftDate"),
  shiftTemplate: document.getElementById("shiftTemplate"),
  shiftOvertimeHours: document.getElementById("shiftOvertimeHours"),
  saveShiftButton: document.getElementById("saveShiftButton"),
  cancelShiftEdit: document.getElementById("cancelShiftEdit"),
  shiftDialog: document.getElementById("shiftDialog"),
  shiftDialogTitle: document.getElementById("shiftDialogTitle"),
  closeShiftDialogButton: document.getElementById("closeShiftDialogButton"),
  addShiftButton: document.getElementById("addShiftButton"),
  calendarFullscreenButton: document.getElementById("calendarFullscreenButton"),
  calendarPreviousButton: document.getElementById("calendarPreviousButton"),
  calendarTodayButton: document.getElementById("calendarTodayButton"),
  calendarNextButton: document.getElementById("calendarNextButton"),
  calendarPeriodLabel: document.getElementById("calendarPeriodLabel"),
  calendarWeekButton: document.getElementById("calendarWeekButton"),
  calendarMonthButton: document.getElementById("calendarMonthButton"),
  shiftCalendarGrid: document.getElementById("shiftCalendarGrid"),
  shiftTemplateForm: document.getElementById("shiftTemplateForm"),
  shiftTemplateId: document.getElementById("shiftTemplateId"),
  templateStartTime: document.getElementById("templateStartTime"),
  templateEndTime: document.getElementById("templateEndTime"),
  saveShiftTemplateButton: document.getElementById("saveShiftTemplateButton"),
  cancelShiftTemplateEdit: document.getElementById("cancelShiftTemplateEdit"),
  shiftTemplateList: document.getElementById("shiftTemplateList"),
  departmentForm: document.getElementById("departmentForm"),
  departmentId: document.getElementById("departmentId"),
  departmentName: document.getElementById("departmentName"),
  saveDepartmentButton: document.getElementById("saveDepartmentButton"),
  cancelDepartmentEdit: document.getElementById("cancelDepartmentEdit"),
  departmentList: document.getElementById("departmentList"),
  cutoffScheduleForm: document.getElementById("cutoffScheduleForm"),
  cutoffOccurrenceDays: document.getElementById("cutoffOccurrenceDays"),
  saveCutoffScheduleButton: document.getElementById("saveCutoffScheduleButton"),
  cutoffList: document.getElementById("cutoffList"),
  clientForm: document.getElementById("clientForm"),
  clientName: document.getElementById("clientName"),
  toast: document.getElementById("toast"),
};

function resetShiftTemplateForm() {
  elements.shiftTemplateForm.reset();
  elements.shiftTemplateId.value = "";
  elements.saveShiftTemplateButton.textContent = "Add Allowed Shift";
  elements.cancelShiftTemplateEdit.hidden = true;
}

let directoryHandle;
let database;
let cutoffViewInitialized = false;
let savedTaskFilterState;
let taskFilterStateInitialized = false;
let toastTimer;
let calendarView = "week";
let calendarDate = new Date();
let activeClientEmployeeSuggestionIndex = -1;

elements.chooseFolder.addEventListener("click", chooseFolder);
elements.navigationButtons.forEach((button) => {
  button.addEventListener("click", () => showPanel(button.dataset.panel));
});
elements.taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveTask);
});
elements.taskEmployeeName.addEventListener("input", handleTaskEmployeeInput);
elements.taskEmployeeName.addEventListener("focus", showClientEmployeeSuggestions);
elements.taskEmployeeName.addEventListener("blur", hideClientEmployeeSuggestions);
elements.taskEmployeeName.addEventListener("keydown", handleClientEmployeeSuggestionKeydown);
elements.clearTaskEmployeeButton.addEventListener("click", clearTaskEmployeeSelection);
elements.clientEmployeeSuggestions.addEventListener("mousedown", (event) => event.preventDefault());
elements.isAdHocTask.addEventListener("change", updateTaskFormMode);
elements.clientEmployeeHelpButton.addEventListener("click", () => {
  const expanded = !elements.clientEmployeeHelp.className.split(/\s+/).includes("is-open");
  elements.clientEmployeeHelp.classList.toggle("is-open", expanded);
  elements.clientEmployeeHelpButton.setAttribute("aria-expanded", String(expanded));
});
elements.taskStatus.addEventListener("change", () => {
  updateTaskAssigneeLabel();
  if (elements.taskStatus.value === "completed" && !elements.taskId.value) {
    restoreLastUsedOvertime();
  }
  renderOvertimeFields();
  selectCurrentTaskCutoffForCompletion();
});
elements.overtimeCredited.addEventListener("change", renderPayrollCreditCutoff);
elements.overtimeRateUnit.addEventListener("change", () => {
  renderOvertimeRateGuide();
  updateOvertimeAmount();
});
for (const field of [elements.overtimeHours, elements.overtimeRate, elements.overtimeMultiplier]) {
  field.addEventListener("input", updateOvertimeAmount);
}
elements.clientEmployeeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveClientEmployee);
});
elements.cancelClientEmployeeEdit.addEventListener("click", () => {
  resetClientEmployeeForm();
  closeClientEmployeeEditor();
});
elements.addClientEmployeeButton.addEventListener("click", addClientEmployee);
elements.closeClientEmployeeEditorButton.addEventListener("click", () => closeClientEmployeeEditor());
elements.clientEmployeeSearch.addEventListener("input", renderClientEmployeeList);
elements.clientEmployeeDepartmentFilter.addEventListener("change", renderClientEmployeeList);
elements.clientEmployeeFiltersDetails.addEventListener("toggle", () => renderClientEmployeeList());
elements.taskFiltersDetails.addEventListener("toggle", () => runSafely(saveTaskFilterState));
elements.taskCutoffFilter.addEventListener("change", handleTaskFilterChange);
elements.taskStatusFilter.addEventListener("change", handleTaskFilterChange);
elements.taskDepartmentFilter.addEventListener("change", handleTaskFilterChange);
elements.assignedToMeFilter.addEventListener("change", handleTaskFilterChange);
elements.addTaskButton.addEventListener("click", addTask);
elements.closeTaskEditorButton.addEventListener("click", () => closeTaskEditor());
elements.cancelTaskEdit.addEventListener("click", cancelTaskEdit);
elements.importTasksButton.addEventListener("click", () => elements.taskImportFile.click());
elements.taskImportFile.addEventListener("change", () => {
  const file = elements.taskImportFile.files[0];
  if (file) runSafely(() => importTasks(file));
});
elements.exportTasksButton.addEventListener("click", () => runSafely(exportTasks));
elements.employeeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveEmployee);
});
elements.cancelEmployeeEdit.addEventListener("click", () => {
  resetEmployeeForm();
  closeEmployeeEditor();
});
elements.addEmployeeButton.addEventListener("click", addEmployee);
elements.closeEmployeeEditorButton.addEventListener("click", () => closeEmployeeEditor());
elements.employeeSearch.addEventListener("input", renderEmployeeList);
elements.employeeFiltersDetails.addEventListener("toggle", renderEmployeeList);
elements.shiftForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveShift);
});
elements.cancelShiftEdit.addEventListener("click", resetShiftForm);
elements.closeShiftDialogButton.addEventListener("click", resetShiftForm);
elements.shiftDialog.addEventListener("click", (event) => {
  if (event.target !== elements.shiftDialog) return;
  const bounds = elements.shiftDialog.getBoundingClientRect();
  if (
    event.clientX < bounds.left
    || event.clientX > bounds.right
    || event.clientY < bounds.top
    || event.clientY > bounds.bottom
  ) {
    resetShiftForm();
  }
});
elements.addShiftButton.addEventListener("click", openShiftDialog);
elements.calendarPreviousButton.addEventListener("click", () => moveCalendarPeriod(-1));
elements.calendarTodayButton.addEventListener("click", () => {
  calendarDate = new Date();
  renderShiftCalendar();
});
elements.calendarNextButton.addEventListener("click", () => moveCalendarPeriod(1));
elements.calendarWeekButton.addEventListener("click", () => runSafely(() => setCalendarView("week")));
elements.calendarMonthButton.addEventListener("click", () => runSafely(() => setCalendarView("month")));
elements.calendarFullscreenButton.addEventListener("click", () => runSafely(toggleCalendarFullscreen));
elements.shiftCalendarGrid.addEventListener("dragstart", handleShiftDragStart);
elements.shiftCalendarGrid.addEventListener("dragover", handleShiftDragOver);
elements.shiftCalendarGrid.addEventListener("drop", handleShiftDrop);
document.addEventListener("fullscreenchange", updateCalendarFullscreenButton);
elements.shiftTemplateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveShiftTemplate);
});
elements.cancelShiftTemplateEdit.addEventListener("click", resetShiftTemplateForm);
elements.departmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveDepartment);
});
elements.cancelDepartmentEdit.addEventListener("click", resetDepartmentForm);
elements.cutoffScheduleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveCutoffSchedule);
});
elements.overtimeSettingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveOvertimeSettings);
});
elements.clientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveClientName);
});
initialize();

async function initialize() {
  try {
    calendarView = await readSavedCalendarView();
    savedTaskFilterState = await readSavedTaskFilterState();
    directoryHandle = await readSavedDirectory();
    if (!directoryHandle) return;

    elements.selectedFolder.textContent = `${directoryHandle.name} / ${DATA_FILE_NAME}`;
    const permission = await directoryHandle.queryPermission({ mode: "readwrite" });
    if (permission !== "granted") {
      elements.status.textContent = "Folder access expired. Choose the folder again.";
      return;
    }

    await loadDatabaseFromFolder();
  } catch (error) {
    elements.status.textContent = "Could not load the saved folder";
    showToast(error.message, true);
  }
}

async function chooseFolder() {
  elements.chooseFolder.disabled = true;
  try {
    if (typeof window.showDirectoryPicker !== "function") {
      throw new Error("Your browser does not support choosing a local folder here.");
    }

    const handle = await window.showDirectoryPicker({ mode: "readwrite" });
    let permission = await handle.queryPermission({ mode: "readwrite" });
    if (permission !== "granted") {
      permission = await handle.requestPermission({ mode: "readwrite" });
    }
    if (permission !== "granted") {
      throw new Error("Read and write access to the selected folder was not granted.");
    }

    await saveDirectory(handle);
    directoryHandle = handle;
    elements.selectedFolder.textContent = `${handle.name} / ${DATA_FILE_NAME}`;
    await loadDatabaseFromFolder();
  } catch (error) {
    if (error.name !== "AbortError") {
      elements.navigation.hidden = true;
      elements.status.textContent = "Could not open the selected folder";
      showToast(error.message, true);
    }
  } finally {
    elements.chooseFolder.disabled = false;
  }
}

async function loadDatabaseFromFolder() {
  database = undefined;
  cutoffViewInitialized = false;
  elements.navigation.hidden = true;
  const permission = await directoryHandle.queryPermission({ mode: "readwrite" });
  if (permission !== "granted") {
    throw new Error("Folder access is required. Choose the folder again to grant access.");
  }

  let fileHandle;
  let createdDatabase = false;
  let cutoffScheduleUpdated = false;
  try {
    fileHandle = await directoryHandle.getFileHandle(DATA_FILE_NAME);
  } catch (error) {
    if (error.name !== "NotFoundError") throw error;
  }

  if (!fileHandle) {
    fileHandle = await directoryHandle.getFileHandle(DATA_FILE_NAME, { create: true });
    database = createEmptyDatabase();
    refreshCutoffSchedule(database);
    await writeDatabaseFile(database, fileHandle);
    createdDatabase = true;
  } else {
    const file = await fileHandle.getFile();
    if (file.size === 0) {
      throw new Error(`${DATA_FILE_NAME} is empty. The file was not overwritten.`);
    }
    const savedDatabase = JSON.parse(await file.text());
    const needsMigration = savedDatabase?.version < DATA_VERSION;
    const savedBeforeRefresh = JSON.stringify(savedDatabase);
    database = validateDatabase(savedDatabase);
    refreshCutoffSchedule(database);
    validateDatabase(database);
    cutoffScheduleUpdated = savedBeforeRefresh !== JSON.stringify(database);
    if (needsMigration || cutoffScheduleUpdated) {
      await writeDatabaseFile(database, fileHandle);
    }
  }

  elements.navigation.hidden = false;
  elements.databaseFolderSettings.append(elements.folderSelection);
  renderApplication();
  showPanel(!database.currentUserId
    ? "employeesPanel"
    : database.tasks.length === 0
      ? "settingsPanel"
      : "tasksPanel");
  const currentUser = getCurrentUser();
  elements.status.textContent = createdDatabase
    ? `New database created in ${directoryHandle.name}. Start in Settings.`
    : !currentUser
      ? "Set the current HR user from the HR Employees page to begin."
      : fullName(currentUser);
  if (cutoffScheduleUpdated) {
    showToast("Cutoff schedule refreshed. Existing task and OT cutoff assignments were preserved.");
  }
}

function createEmptyDatabase() {
  return {
    version: DATA_VERSION,
    clientName: DEFAULT_CLIENT_NAME,
    currentUserId: null,
    employees: [],
    clientEmployees: [],
    departments: [...DEFAULT_DEPARTMENTS],
    shiftTemplates: createDefaultShiftTemplates(),
    cutoffOccurrenceDays: [...DEFAULT_CUTOFF_OCCURRENCE_DAYS],
    overtimeSettings: createDefaultOvertimeSettings(),
    payrollCutoffs: [],
    cutoffHistory: [],
    shifts: [],
    tasks: [],
  };
}

function createDefaultOvertimeSettings() {
  return {
    hoursPerWorkday: 8,
    workdaysPerMonth: 26,
    lastUsed: {
      hours: null,
      rate: null,
      rateUnit: "hourly",
      multiplier: null,
    },
  };
}

function addUniqueClientEmployeeName(names, employeeName) {
  const name = employeeName.trim();
  if (name && !names.some((existing) => existing.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
    names.push(name);
  }
}

function findClientEmployee(employees, employeeName) {
  const normalizedName = employeeName.trim().toLocaleLowerCase();
  return employees.find((employee) => employee.name.toLocaleLowerCase() === normalizedName);
}

function upsertClientEmployee(employees, employeeName, department) {
  const name = employeeName.trim();
  const existing = findClientEmployee(employees, name);
  if (existing) {
    existing.name = name;
    existing.department = department;
  } else if (name) {
    employees.push({ name, department });
  }
}

function createDefaultShiftTemplates() {
  return DEFAULT_SHIFT_TEMPLATES.map(([startTime, endTime]) => ({
    id: `default-${startTime.replace(":", "")}-${endTime.replace(":", "")}`,
    startTime,
    endTime,
  }));
}

function parseCutoffOccurrenceDays(value) {
  const entries = value.split(",").map((entry) => entry.trim());
  if (!entries.length || entries.some((entry) => !/^\d{1,2}$/.test(entry))) {
    throw new Error("Enter cutoff occurrence days as comma-separated numbers from 1 to 31.");
  }
  const days = entries.map(Number);
  if (
    days.some((day) => day < 1 || day > 31)
    || new Set(days).size !== days.length
  ) {
    throw new Error("Cutoff occurrence days must be unique numbers from 1 to 31.");
  }
  return days.sort((a, b) => a - b);
}

function refreshCutoffSchedule(target, now = new Date()) {
  const previousCutoffs = target.payrollCutoffs;
  const cutoffHistory = target.cutoffHistory || [];
  const currentDate = toLocalDateInput(now);
  const historyStart = toLocalDateInput(new Date(now.getFullYear(), now.getMonth() - 11, 1));
  const anchorDates = [currentDate, historyStart];

  for (const task of target.tasks) {
    const taskDate = getTaskCutoffDate(task);
    anchorDates.push(taskDate);
    if (task.creditedToPayroll) {
      const previousCreditCutoff = previousCutoffs.find((cutoff) => (
        cutoff.id === task.payrollCreditCutoffId
        && (!task.payrollCreditCutoffName || cutoff.name === task.payrollCreditCutoffName)
      )) || cutoffHistory.find((cutoff) => (
        cutoff.id === task.payrollCreditCutoffId
        && cutoff.name === task.payrollCreditCutoffName
      )) || previousCutoffs.find((cutoff) => cutoff.id === task.payrollCreditCutoffId);
      anchorDates.push(previousCreditCutoff?.endDate || taskDate);
    }
  }

  const firstDate = anchorDates.reduce((earliest, date) => (date < earliest ? date : earliest));
  const lastDate = anchorDates.reduce((latest, date) => (date > latest ? date : latest));
  const generatedCutoffs = generateCutoffPeriods(
    target.cutoffOccurrenceDays,
    firstDate,
    lastDate,
  );

  const archivedByKey = new Map(cutoffHistory.map((cutoff) => [
    `${cutoff.id}\u0000${cutoff.name}\u0000${cutoff.startDate}\u0000${cutoff.endDate}`,
    cutoff,
  ]));
  const preserveCutoffReference = (id, name) => {
    if (!id) return;
    const previous = previousCutoffs.find((cutoff) => (
      cutoff.id === id && (!name || cutoff.name === name)
    ))
      || cutoffHistory.find((cutoff) => cutoff.id === id && cutoff.name === name)
      || previousCutoffs.find((cutoff) => cutoff.id === id);
    if (!previous) return;
    const snapshot = { ...previous, name: name || previous.name };
    const remainsGenerated = generatedCutoffs.some((cutoff) => (
      cutoff.id === snapshot.id
      && cutoff.name === snapshot.name
      && cutoff.startDate === snapshot.startDate
      && cutoff.endDate === snapshot.endDate
    ));
    if (!remainsGenerated) {
      archivedByKey.set(
        `${snapshot.id}\u0000${snapshot.name}\u0000${snapshot.startDate}\u0000${snapshot.endDate}`,
        snapshot,
      );
    }
  };
  for (const task of target.tasks) {
    preserveCutoffReference(task.cutoffId, task.cutoffName);
    preserveCutoffReference(task.payrollCreditCutoffId, task.payrollCreditCutoffName);
  }

  for (const cutoff of generatedCutoffs) {
    if (archivedByKeyHasId(archivedByKey, cutoff.id)) {
      const baseId = `period-${cutoff.startDate}-${cutoff.endDate}`;
      let uniqueId = baseId;
      let suffix = 2;
      while (archivedByKeyHasId(archivedByKey, uniqueId)) {
        uniqueId = `${baseId}-${suffix}`;
        suffix += 1;
      }
      cutoff.id = uniqueId;
    }
  }

  target.payrollCutoffs = generatedCutoffs;
  target.cutoffHistory = [...archivedByKey.values()];
}

function archivedByKeyHasId(archivedByKey, id) {
  return [...archivedByKey.values()].some((cutoff) => cutoff.id === id);
}

function generateCutoffPeriods(occurrenceDays, firstDate, lastDate) {
  const first = new Date(`${firstDate}T00:00:00`);
  const last = new Date(`${lastDate}T00:00:00`);
  const finalMonth = new Date(last.getFullYear(), last.getMonth(), 1);
  const cutoffs = [];

  for (
    let month = new Date(first.getFullYear(), first.getMonth(), 1);
    month <= finalMonth;
    month = new Date(month.getFullYear(), month.getMonth() + 1, 1)
  ) {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const monthEnd = new Date(year, monthIndex + 1, 0).getDate();
    const endDays = new Set([monthEnd]);
    occurrenceDays.forEach((day, index) => {
      const isFinalDayThirty = index === occurrenceDays.length - 1 && day === 30;
      endDays.add(isFinalDayThirty ? monthEnd : Math.min(day, monthEnd));
    });

    let startDay = 1;
    for (const endDay of [...endDays].sort((a, b) => a - b)) {
      const startDate = toLocalDateInput(new Date(year, monthIndex, startDay));
      const endDate = toLocalDateInput(new Date(year, monthIndex, endDay));
      cutoffs.push({
        id: `period-${startDate}`,
        name: cutoffPeriodName(startDate, endDate),
        startDate,
        endDate,
      });
      startDay = endDay + 1;
    }
  }
  return cutoffs;
}

function cutoffPeriodName(startDate, endDate) {
  const [year, month, startDay] = startDate.split("-").map(Number);
  const endDay = Number(endDate.slice(-2));
  const monthName = new Intl.DateTimeFormat(undefined, { month: "long" })
    .format(new Date(year, month - 1, 1));
  return `${monthName} ${startDay}–${endDay}, ${year}`;
}

function getTaskCutoffDate(task) {
  const timestamp = task.status === "completed"
    ? task.completedAt || task.updatedAt
    : task.updatedAt || task.createdAt;
  return toLocalDateInput(new Date(timestamp));
}

function cutoffForDate(cutoffs, date) {
  return cutoffs.find((cutoff) => cutoff.startDate <= date && date <= cutoff.endDate);
}

function cutoffReferenceExists(target, id, name) {
  if (!id) return true;
  return [...target.payrollCutoffs, ...target.cutoffHistory].some((cutoff) => (
    cutoff.id === id && (!name || cutoff.name === name)
  ));
}

function getCutoffReference(id, name) {
  if (!id) return null;
  return [...database.payrollCutoffs, ...database.cutoffHistory].find((cutoff) => (
    cutoff.id === id && (!name || cutoff.name === name)
  )) || null;
}

function getCurrentCutoff() {
  return cutoffForDate(database.payrollCutoffs, toLocalDateInput(new Date()));
}

function selectCurrentTaskCutoffForCompletion() {
  if (!database || elements.isAdHocTask.checked || elements.taskStatus.value !== "completed") return;
  const cutoff = cutoffForDate(database.payrollCutoffs, toLocalDateInput(new Date()));
  if (cutoff) elements.taskCutoff.value = cutoff.id;
}

function validateDatabase(value) {
  const sourceVersion = value?.version;
  if (
    !value
    || typeof value !== "object"
    || ![1, 2, 3, 4, 5, 6, 7, DATA_VERSION].includes(sourceVersion)
    || typeof value.clientName !== "string"
    || !(value.currentUserId === null || typeof value.currentUserId === "string")
    || !Array.isArray(value.employees)
    || !Array.isArray(value.shifts)
    || !Array.isArray(value.tasks)
  ) {
    throw new Error(`${DATA_FILE_NAME} has an unsupported or invalid format.`);
  }

  if (sourceVersion === 1 && !Array.isArray(value.shiftTemplates)) {
    value.shiftTemplates = createDefaultShiftTemplates();
  }
  if (sourceVersion < 3) {
    value.version = 3;
    value.departments = Array.isArray(value.departments)
      ? value.departments
      : [...DEFAULT_DEPARTMENTS];
    value.payrollCutoffs = Array.isArray(value.payrollCutoffs) ? value.payrollCutoffs : [];
    const migratedAt = new Date().toISOString();
    value.tasks = value.tasks.map((task) => {
      const status = TASK_STATUSES.includes(task.status) ? task.status : "completed";
      const completedAt = isValidDate(task.completedAt)
        ? task.completedAt
        : status === "completed"
          ? migratedAt
          : null;
      return {
        ...task,
        employeeName: typeof task.employeeName === "string" ? task.employeeName : "",
        department: typeof task.department === "string" ? task.department : "",
        notes: typeof task.notes === "string" ? task.notes : "",
        status,
        cutoffId: typeof task.cutoffId === "string" ? task.cutoffId : null,
        cutoffName: typeof task.cutoffName === "string" ? task.cutoffName : "",
        createdAt: isValidDate(task.createdAt) ? task.createdAt : completedAt || migratedAt,
        updatedAt: isValidDate(task.updatedAt) ? task.updatedAt : completedAt || migratedAt,
        updatedBy: typeof task.updatedBy === "string"
          ? task.updatedBy
          : task.completedByName || "",
        completedAt: status === "completed" ? completedAt : null,
        completedByName: typeof task.completedByName === "string" ? task.completedByName : "",
        handoffToId: typeof task.handoffToId === "string" ? task.handoffToId : null,
        handoffToName: typeof task.handoffToName === "string" ? task.handoffToName : "",
        handoffShiftId: typeof task.handoffShiftId === "string" ? task.handoffShiftId : null,
        handoffShiftStartAt: isValidDate(task.handoffShiftStartAt) ? task.handoffShiftStartAt : null,
        handoffShiftEndAt: isValidDate(task.handoffShiftEndAt) ? task.handoffShiftEndAt : null,
        handoffShiftOvertime: Boolean(task.handoffShiftOvertime),
        overtimeHours: Number.isFinite(task.overtimeHours) ? task.overtimeHours : null,
        overtimeRate: Number.isFinite(task.overtimeRate) ? task.overtimeRate : null,
        overtimeMultiplier: Number.isFinite(task.overtimeMultiplier) ? task.overtimeMultiplier : null,
        overtimeAmount: Number.isFinite(task.overtimeAmount) ? task.overtimeAmount : null,
        creditedToPayroll: Boolean(task.creditedToPayroll),
        payrollCreditCutoffId: typeof task.payrollCreditCutoffId === "string"
          ? task.payrollCreditCutoffId
          : null,
        payrollCreditCutoffName: typeof task.payrollCreditCutoffName === "string"
          ? task.payrollCreditCutoffName
          : "",
        statusHistory: Array.isArray(task.statusHistory)
          ? task.statusHistory
          : [{
            status,
            changedAt: completedAt || migratedAt,
            changedBy: task.completedByName || "Imported record",
          }],
      };
    });
  }
  if (sourceVersion < 4) {
    value.version = 4;
    value.cutoffOccurrenceDays = [...DEFAULT_CUTOFF_OCCURRENCE_DAYS];
  }
  if (sourceVersion < 5) {
    const clientEmployees = Array.isArray(value.clientEmployees) ? value.clientEmployees : [];
    value.tasks = value.tasks.map((task) => {
      const migratedTask = {
        ...task,
        overtimeRateUnit: task.overtimeRate === null ? null : "hourly",
        overtimeHourlyRate: task.overtimeRate,
      };
      delete migratedTask.title;
      return migratedTask;
    });
    value.clientEmployees = [];
    for (const name of [...clientEmployees, ...value.tasks.map((task) => task.employeeName)]) {
      if (typeof name === "string") addUniqueClientEmployeeName(value.clientEmployees, name);
    }
    value.overtimeSettings = createDefaultOvertimeSettings();
    const lastOvertimeTask = [...value.tasks]
      .filter((task) => task.overtimeHours !== null)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    if (lastOvertimeTask) {
      value.overtimeSettings.lastUsed = {
        hours: lastOvertimeTask.overtimeHours,
        rate: lastOvertimeTask.overtimeRate,
        rateUnit: "hourly",
        multiplier: lastOvertimeTask.overtimeMultiplier,
      };
    }
    value.version = 5;
  }
  if (sourceVersion < 6) {
    if (
      !Array.isArray(value.clientEmployees)
      || value.clientEmployees.some((name) => typeof name !== "string" || !name.trim())
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid client-employee list.`);
    }
    const names = [];
    for (const name of value.clientEmployees) addUniqueClientEmployeeName(names, name);
    for (const task of value.tasks) addUniqueClientEmployeeName(names, task.employeeName);
    const sortedTasks = [...value.tasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const configuredDepartments = Array.isArray(value.departments) ? value.departments : [];
    value.clientEmployees = names.map((name) => {
      const task = sortedTasks.find((item) => (
        item.employeeName.trim().toLocaleLowerCase() === name.toLocaleLowerCase()
      ));
      const department = task && configuredDepartments.includes(task.department)
        ? task.department
        : configuredDepartments[0] || "";
      return { name, department };
    });
    value.version = DATA_VERSION;
  }
  if (sourceVersion < 7) {
    value.tasks = value.tasks.map((task) => ({
      ...task,
      isAdHoc: Boolean(task.isAdHoc),
    }));
    value.version = DATA_VERSION;
  }
  if (sourceVersion < 8) {
    value.cutoffHistory = Array.isArray(value.cutoffHistory) ? value.cutoffHistory : [];
    value.version = DATA_VERSION;
  }
  if (!Array.isArray(value.shiftTemplates)) {
    throw new Error(`${DATA_FILE_NAME} contains an invalid allowed-shift list.`);
  }
  if (
    !Array.isArray(value.departments)
    || !Array.isArray(value.payrollCutoffs)
    || !Array.isArray(value.cutoffHistory)
    || !Array.isArray(value.cutoffOccurrenceDays)
    || value.cutoffOccurrenceDays.length === 0
    || value.cutoffOccurrenceDays.some((day) => !Number.isInteger(day) || day < 1 || day > 31)
    || new Set(value.cutoffOccurrenceDays).size !== value.cutoffOccurrenceDays.length
  ) {
    throw new Error(`${DATA_FILE_NAME} contains invalid department or payroll cutoff settings.`);
  }
  value.cutoffOccurrenceDays.sort((a, b) => a - b);

  for (const employee of value.employees) {
    if (
      !employee
      || typeof employee.id !== "string"
      || typeof employee.firstName !== "string"
      || typeof employee.lastName !== "string"
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid HR employee record.`);
    }
  }
  for (const template of value.shiftTemplates) {
    if (
      !template
      || typeof template.id !== "string"
      || !isValidTime(template.startTime)
      || !isValidTime(template.endTime)
      || template.startTime === template.endTime
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid allowed shift time.`);
    }
  }
  if (value.departments.some((department) => typeof department !== "string" || !department.trim())) {
    throw new Error(`${DATA_FILE_NAME} contains an invalid department name.`);
  }
  if (
    !Array.isArray(value.clientEmployees)
    || value.clientEmployees.some((employee) => (
      !employee
      || typeof employee.name !== "string"
      || !employee.name.trim()
      || employee.name !== employee.name.trim()
      || typeof employee.department !== "string"
      || (employee.department && !value.departments.includes(employee.department))
    ))
    || new Set(value.clientEmployees.map((employee) => employee.name.toLocaleLowerCase())).size !== value.clientEmployees.length
  ) {
    throw new Error(`${DATA_FILE_NAME} contains an invalid client-employee list.`);
  }
  const overtimeSettings = value.overtimeSettings;
  const lastUsedOvertime = overtimeSettings?.lastUsed;
  if (
    !overtimeSettings
    || !Number.isFinite(overtimeSettings.hoursPerWorkday)
    || overtimeSettings.hoursPerWorkday <= 0
    || overtimeSettings.hoursPerWorkday > 24
    || !Number.isFinite(overtimeSettings.workdaysPerMonth)
    || overtimeSettings.workdaysPerMonth <= 0
    || overtimeSettings.workdaysPerMonth > 31
    || !lastUsedOvertime
    || !(
      lastUsedOvertime.rateUnit === null
      || OVERTIME_RATE_UNITS.includes(lastUsedOvertime.rateUnit)
    )
    || ![lastUsedOvertime.hours, lastUsedOvertime.rate, lastUsedOvertime.multiplier].every(
      (number) => number === null || Number.isFinite(number),
    )
  ) {
    throw new Error(`${DATA_FILE_NAME} contains invalid overtime settings.`);
  }
  const lastUsedValues = [
    lastUsedOvertime.hours,
    lastUsedOvertime.rate,
    lastUsedOvertime.multiplier,
  ];
  const hasLastUsedOvertime = lastUsedValues.some((number) => number !== null);
  if (
    (hasLastUsedOvertime && lastUsedValues.some((number) => number === null))
    || (hasLastUsedOvertime && (
      lastUsedOvertime.hours <= 0
      || lastUsedOvertime.rate < 0
      || lastUsedOvertime.multiplier <= 0
      || !OVERTIME_RATE_UNITS.includes(lastUsedOvertime.rateUnit)
    ))
  ) {
    throw new Error(`${DATA_FILE_NAME} contains invalid saved overtime defaults.`);
  }
  for (const cutoff of value.payrollCutoffs) {
    if (
      !cutoff
      || typeof cutoff.id !== "string"
      || typeof cutoff.name !== "string"
      || !isValidDateOnly(cutoff.startDate)
      || !isValidDateOnly(cutoff.endDate)
      || cutoff.startDate > cutoff.endDate
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid payroll cutoff.`);
    }
  }
  for (const cutoff of value.cutoffHistory) {
    if (
      !cutoff
      || typeof cutoff.id !== "string"
      || typeof cutoff.name !== "string"
      || !isValidDateOnly(cutoff.startDate)
      || !isValidDateOnly(cutoff.endDate)
      || cutoff.startDate > cutoff.endDate
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid historical payroll cutoff.`);
    }
  }
  for (const shift of value.shifts) {
    if (
      !shift
      || typeof shift.id !== "string"
      || typeof shift.employeeId !== "string"
      || !isValidDate(shift.startAt)
      || !isValidDate(shift.endAt)
      || !(shift.overtimeEndAt === null || isValidDate(shift.overtimeEndAt))
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid shift record.`);
    }
  }
  for (const task of value.tasks) {
    if (
      !task
      || typeof task.id !== "string"
      || typeof task.isAdHoc !== "boolean"
      || typeof task.employeeName !== "string"
      || typeof task.department !== "string"
      || !TASK_STATUSES.includes(task.status)
      || typeof task.notes !== "string"
      || !(task.cutoffId === null || typeof task.cutoffId === "string")
      || typeof task.cutoffName !== "string"
      || !isValidDate(task.createdAt)
      || !isValidDate(task.updatedAt)
      || typeof task.completedByName !== "string"
      || !(task.completedAt === null || isValidDate(task.completedAt))
      || (task.status === "completed" && task.completedAt === null)
      || typeof task.handoffToName !== "string"
      || !(task.handoffShiftStartAt === null || isValidDate(task.handoffShiftStartAt))
      || !(task.handoffShiftEndAt === null || isValidDate(task.handoffShiftEndAt))
      || !(task.overtimeHours === null || Number.isFinite(task.overtimeHours))
      || !(task.overtimeRate === null || Number.isFinite(task.overtimeRate))
      || !(task.overtimeRateUnit === null || OVERTIME_RATE_UNITS.includes(task.overtimeRateUnit))
      || !(task.overtimeHourlyRate === null || Number.isFinite(task.overtimeHourlyRate))
      || !(task.overtimeMultiplier === null || Number.isFinite(task.overtimeMultiplier))
      || !(task.overtimeAmount === null || Number.isFinite(task.overtimeAmount))
      || typeof task.creditedToPayroll !== "boolean"
      || !(task.payrollCreditCutoffId === null || typeof task.payrollCreditCutoffId === "string")
      || typeof task.payrollCreditCutoffName !== "string"
      || !Array.isArray(task.statusHistory)
      || task.statusHistory.some((entry) => (
        !entry
        || !TASK_STATUSES.includes(entry.status)
        || !isValidDate(entry.changedAt)
        || typeof entry.changedBy !== "string"
      ))
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid task record.`);
    }
    const overtimeValues = [
      task.overtimeHours,
      task.overtimeRate,
      task.overtimeRateUnit,
      task.overtimeHourlyRate,
      task.overtimeMultiplier,
    ];
    const hasOvertime = overtimeValues.some((value) => value !== null);
    if (
      (task.cutoffId && !cutoffReferenceExists(value, task.cutoffId, task.cutoffName))
      || (task.payrollCreditCutoffId
        && !cutoffReferenceExists(value, task.payrollCreditCutoffId, task.payrollCreditCutoffName))
      || (task.department && !value.departments.includes(task.department))
      || (task.status !== "completed" && task.completedAt !== null)
      || (hasOvertime && overtimeValues.some((number) => number === null))
      || (hasOvertime && (
        task.overtimeHours <= 0
        || task.overtimeRate < 0
        || task.overtimeHourlyRate < 0
        || task.overtimeMultiplier <= 0
        || task.overtimeAmount === null
        || Math.abs(task.overtimeAmount - calculateOvertimeAmount(
          task.overtimeHours,
          task.overtimeHourlyRate,
          task.overtimeMultiplier,
        )) > 0.01
      ))
      || (!hasOvertime && task.overtimeAmount !== null)
      || (task.creditedToPayroll && (!hasOvertime || !task.payrollCreditCutoffId))
    ) {
      throw new Error(`${DATA_FILE_NAME} contains inconsistent task cutoff or overtime data.`);
    }
  }

  if (
    value.currentUserId
    && !value.employees.some((employee) => employee.id === value.currentUserId)
  ) {
    throw new Error(`${DATA_FILE_NAME} refers to a current user who is not in the employee list.`);
  }
  return value;
}

async function writeDatabaseFile(data, existingFileHandle) {
  const permission = await directoryHandle.queryPermission({ mode: "readwrite" });
  if (permission !== "granted") {
    throw new Error("Folder access expired. Choose the folder again before saving.");
  }

  const fileHandle = existingFileHandle
    || await directoryHandle.getFileHandle(DATA_FILE_NAME, { create: true });
  const writable = await fileHandle.createWritable();
  try {
    await writable.write(JSON.stringify(data, null, 2));
    await writable.close();
  } catch (error) {
    await writable.abort();
    throw error;
  }
}

async function persist(nextDatabase) {
  await writeDatabaseFile(nextDatabase);
  database = nextDatabase;
  const currentUser = getCurrentUser();
  elements.status.textContent = currentUser
    ? fullName(currentUser)
    : "Set the current HR user from the HR Employees page to begin.";
  renderApplication();
}

async function openStorageDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(STORAGE_DATABASE, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORAGE_STORE)) {
        request.result.createObjectStore(STORAGE_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open local extension storage."));
  });
}

async function readSavedDirectory() {
  const storage = await openStorageDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readonly");
      const request = transaction.objectStore(STORAGE_STORE).get(DIRECTORY_KEY);
      let handle;
      request.onsuccess = () => {
        handle = request.result;
      };
      request.onerror = () => reject(request.error || new Error("Could not read the selected folder."));
      transaction.oncomplete = () => resolve(handle);
      transaction.onerror = () => reject(transaction.error || new Error("Could not read the selected folder."));
      transaction.onabort = () => reject(transaction.error || new Error("Reading the selected folder was cancelled."));
    });
  } finally {
    storage.close();
  }
}

async function readSavedCalendarView() {
  const storage = await openStorageDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readonly");
      const request = transaction.objectStore(STORAGE_STORE).get(CALENDAR_VIEW_KEY);
      let view;
      request.onsuccess = () => {
        view = request.result;
      };
      request.onerror = () => reject(request.error || new Error("Could not read the saved calendar view."));
      transaction.oncomplete = () => resolve(view === "month" ? "month" : "week");
      transaction.onerror = () => reject(transaction.error || new Error("Could not read the saved calendar view."));
      transaction.onabort = () => reject(transaction.error || new Error("Reading the saved calendar view was cancelled."));
    });
  } finally {
    storage.close();
  }
}

async function readSavedTaskFilterState() {
  const storage = await openStorageDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readonly");
      const request = transaction.objectStore(STORAGE_STORE).get(TASK_FILTER_STATE_KEY);
      let state;
      request.onsuccess = () => {
        state = request.result;
      };
      request.onerror = () => reject(request.error || new Error("Could not read saved task filters."));
      transaction.oncomplete = () => resolve(
        state && typeof state === "object"
          ? {
            cutoff: typeof state.cutoff === "string" ? state.cutoff : "",
            status: typeof state.status === "string" ? state.status : "",
            department: typeof state.department === "string" ? state.department : "",
            assignedToMe: state.assignedToMe === true,
            filtersOpen: state.filtersOpen === true,
          }
          : null,
      );
      transaction.onerror = () => reject(transaction.error || new Error("Could not read saved task filters."));
      transaction.onabort = () => reject(transaction.error || new Error("Reading saved task filters was cancelled."));
    });
  } finally {
    storage.close();
  }
}

async function saveDirectory(handle) {
  const storage = await openStorageDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readwrite");
      transaction.objectStore(STORAGE_STORE).put(handle, DIRECTORY_KEY);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save the selected folder."));
      transaction.onabort = () => reject(transaction.error || new Error("Saving the selected folder was cancelled."));
    });
  } finally {
    storage.close();
  }
}

async function saveTaskFilterState() {
  const storage = await openStorageDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readwrite");
      transaction.objectStore(STORAGE_STORE).put({
        cutoff: elements.taskCutoffFilter.value,
        status: elements.taskStatusFilter.value,
        department: elements.taskDepartmentFilter.value,
        assignedToMe: elements.assignedToMeFilter.checked,
        filtersOpen: elements.taskFiltersDetails.open,
      }, TASK_FILTER_STATE_KEY);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save task filters."));
      transaction.onabort = () => reject(transaction.error || new Error("Saving task filters was cancelled."));
    });
  } finally {
    storage.close();
  }
}

async function saveCalendarView(view) {
  const storage = await openStorageDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readwrite");
      transaction.objectStore(STORAGE_STORE).put(view, CALENDAR_VIEW_KEY);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save the calendar view."));
      transaction.onabort = () => reject(transaction.error || new Error("Saving the calendar view was cancelled."));
    });
  } finally {
    storage.close();
  }
}

async function saveClientName() {
  const clientName = elements.clientName.value.trim();
  if (!clientName) throw new Error("Enter a client name.");
  const next = structuredClone(database);
  next.clientName = clientName;
  await persist(next);
  showToast("Client name saved.");
}

async function saveDepartment() {
  const id = elements.departmentId.value;
  const name = elements.departmentName.value.trim();
  if (!name) throw new Error("Enter a department name.");
  if (database.departments.some((department) => (
    department.toLocaleLowerCase() === name.toLocaleLowerCase() && department !== id
  ))) {
    throw new Error("That department is already configured.");
  }

  const next = structuredClone(database);
  if (id) {
    const index = next.departments.indexOf(id);
    if (index < 0) throw new Error("The department no longer exists.");
    next.departments[index] = name;
    for (const task of next.tasks) {
      if (task.department === id) task.department = name;
    }
    for (const employee of next.clientEmployees) {
      if (employee.department === id) employee.department = name;
    }
  } else {
    next.departments.push(name);
  }
  await persist(next);
  resetDepartmentForm();
  showToast(id ? "Department updated." : "Department added.");
}

async function deleteDepartment(name) {
  if (!database.departments.includes(name)) return;
  if (
    database.tasks.some((task) => task.department === name)
    || database.clientEmployees.some((employee) => employee.department === name)
  ) {
    throw new Error("This department is used by tasks or client employees. Reassign them before deleting it.");
  }
  if (!window.confirm(`Delete the ${name} department?`)) return;
  const next = structuredClone(database);
  next.departments = next.departments.filter((department) => department !== name);
  await persist(next);
  resetDepartmentForm();
  showToast("Department deleted.");
}

async function saveCutoffSchedule() {
  const occurrenceDays = parseCutoffOccurrenceDays(elements.cutoffOccurrenceDays.value);
  const next = structuredClone(database);
  next.cutoffOccurrenceDays = occurrenceDays;
  refreshCutoffSchedule(next);
  validateDatabase(next);
  await persist(next);
  const currentCutoff = getCurrentCutoff();
  elements.taskCutoff.value = currentCutoff?.id || "";
  elements.payrollCreditCutoff.value = currentCutoff?.id || "";
  elements.taskCutoffFilter.value = currentCutoff?.id || "";
  renderTasks();
  showToast("Cutoff schedule saved. Existing task and OT cutoff assignments were preserved.");
}

async function setCurrentUser(id) {
  const employee = database.employees.find((person) => person.id === id);
  if (!employee) throw new Error("Choose an HR employee to set as the current user.");
  if (database.currentUserId === employee.id) return;
  const next = structuredClone(database);
  next.currentUserId = employee.id;
  await persist(next);
  showToast(`${fullName(employee)} is now the current user.`);
}

async function saveTask({ keepEditing = false } = {}) {
  const saveTime = new Date();
  const now = saveTime.toISOString();
  const currentUser = getCurrentUser();
  if (!currentUser) throw new Error("Set the current HR user from the HR Employees page first.");

  const taskId = elements.taskId.value;
  const existing = database.tasks.find((task) => task.id === taskId);
  if (taskId && !existing) throw new Error("The task no longer exists.");
  const isAdHoc = elements.isAdHocTask.checked;
  const inputEmployeeName = elements.taskEmployeeName.value.trim();
  const clientEmployee = isAdHoc
    ? null
    : findClientEmployee(database.clientEmployees, inputEmployeeName);
  if (!isAdHoc && !clientEmployee) {
    throw new Error("Choose a saved client employee or add them under Client employees.");
  }
  const employeeName = isAdHoc ? inputEmployeeName : clientEmployee.name;
  const department = elements.taskDepartment.value;
  const status = elements.taskStatus.value;
  if (elements.taskCutoff.value.startsWith("unavailable:")) {
    throw new Error("The original payroll cutoff is no longer generated. Choose a currently generated cutoff before saving.");
  }
  const selectedCutoff = database.payrollCutoffs.find((item) => item.id === elements.taskCutoff.value);
  const preserveCompletion = keepEditing && existing?.status === "completed" && status === "completed";
  const cutoffDate = preserveCompletion && existing.completedAt
    ? toLocalDateInput(new Date(existing.completedAt))
    : toLocalDateInput(saveTime);
  const cutoff = isAdHoc
    ? selectedCutoff
    : selectedCutoff || (
      !existing && status === "completed"
        ? cutoffForDate(database.payrollCutoffs, cutoffDate)
        : null
    );
  if (!employeeName) {
    throw new Error(isAdHoc ? "Enter an ad hoc task name." : "Enter the client's employee name.");
  }
  if (
    (!isAdHoc && !database.departments.includes(department))
    || (isAdHoc && department && !database.departments.includes(department))
  ) {
    throw new Error("Choose a configured department.");
  }
  if (!TASK_STATUSES.includes(status)) throw new Error("Choose a valid task status.");
  if (!isAdHoc && !cutoff) throw new Error("Create and choose a payroll cutoff in Settings.");
  if (cutoff) elements.taskCutoff.value = cutoff.id;
  const normalizedEmployeeName = employeeName.toLocaleLowerCase();
  const normalizedDepartment = department.toLocaleLowerCase();
  const cutoffId = cutoff?.id || null;
  if (database.tasks.some((task) => {
    if (
      task.id === taskId
      || task.employeeName.trim().toLocaleLowerCase() !== normalizedEmployeeName
      || task.department.toLocaleLowerCase() !== normalizedDepartment
    ) {
      return false;
    }
    if ((task.cutoffId || null) === cutoffId) return true;
    const taskCutoff = getCutoffReference(task.cutoffId, task.cutoffName);
    return Boolean(
      cutoff
      && taskCutoff
      && taskCutoff.startDate === cutoff.startDate
      && taskCutoff.endDate === cutoff.endDate
    );
  })) {
    throw new Error("A task with the same name, department, and cutoff already exists.");
  }

  const completedAt = status === "completed"
    ? preserveCompletion && existing.completedAt
      ? new Date(existing.completedAt)
      : saveTime
    : null;
  if (elements.taskAssignee.value.startsWith("unavailable:")) {
    throw new Error("The assigned HR employee no longer exists. Choose a configured HR employee before saving.");
  }
  const assignee = database.employees.find((person) => person.id === elements.taskAssignee.value);
  if (status === "for review" && !assignee) {
    throw new Error("Choose a reviewer for this task.");
  }
  if (!assignee) throw new Error("Choose an HR employee to assign this task to.");
  const preserveReviewerShift = existing?.handoffToId === assignee.id;
  if (
    preserveReviewerShift
    && existing.handoffShiftId
    && !database.shifts.some((shift) => shift.id === existing.handoffShiftId)
  ) {
    throw new Error("The task's original shift assignment no longer exists. Choose another HR employee before saving.");
  }

  const overtimeValues = [
    elements.overtimeHours.value,
    elements.overtimeRate.value,
    elements.overtimeMultiplier.value,
  ];
  const hasOvertimeDetails = overtimeValues.some((value) => value !== "");
  let overtimeHours = null;
  let overtimeRate = null;
  let overtimeRateUnit = null;
  let overtimeHourlyRate = null;
  let overtimeMultiplier = null;
  let overtimeAmount = null;
  if (hasOvertimeDetails) {
    overtimeHours = parseNumberField(elements.overtimeHours.value, "OT hours");
    overtimeRate = parseNumberField(elements.overtimeRate.value, "OT rate amount");
    overtimeRateUnit = elements.overtimeRateUnit.value;
    overtimeMultiplier = parseNumberField(elements.overtimeMultiplier.value, "OT multiplier");
    if (
      overtimeHours <= 0
      || overtimeRate < 0
      || overtimeMultiplier <= 0
      || !OVERTIME_RATE_UNITS.includes(overtimeRateUnit)
    ) {
      throw new Error("Enter positive OT hours and multiplier, a non-negative rate, and a valid rate unit.");
    }
    overtimeHourlyRate = convertOvertimeRateToHourly(
      overtimeRate,
      overtimeRateUnit,
      database.overtimeSettings,
      existing,
    );
    overtimeAmount = calculateOvertimeAmount(overtimeHours, overtimeHourlyRate, overtimeMultiplier);
  }
  const creditedToPayroll = elements.overtimeCredited.checked;
  if (creditedToPayroll && elements.payrollCreditCutoff.value.startsWith("unavailable:")) {
    throw new Error("The original OT payroll cutoff is no longer generated. Choose a currently generated cutoff before saving.");
  }
  const creditCutoff = creditedToPayroll
    ? database.payrollCutoffs.find((item) => item.id === elements.payrollCreditCutoff.value)
    : null;
  if (creditedToPayroll && !hasOvertimeDetails) {
    throw new Error("Enter the overtime details before marking them credited to payroll.");
  }
  if (creditedToPayroll && !creditCutoff) {
    throw new Error("Choose the payroll cutoff where this overtime was credited.");
  }

  const next = structuredClone(database);
  if (hasOvertimeDetails) {
    next.overtimeSettings.lastUsed = {
      hours: overtimeHours,
      rate: overtimeRate,
      rateUnit: overtimeRateUnit,
      multiplier: overtimeMultiplier,
    };
  }
  const task = {
    ...(existing || {}),
    id: taskId || newId(),
    isAdHoc,
    employeeName,
    department,
    notes: elements.taskNotes.value.trim(),
    status,
    cutoffId: cutoff?.id || null,
    cutoffName: cutoff?.name || "",
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    updatedBy: fullName(currentUser),
    completedAt: completedAt?.toISOString() || null,
    completedById: completedAt
      ? preserveCompletion ? existing.completedById || currentUser.id : currentUser.id
      : null,
    completedByName: completedAt
      ? preserveCompletion ? existing.completedByName || fullName(currentUser) : fullName(currentUser)
      : "",
    handoffToId: assignee.id,
    handoffToName: fullName(assignee),
    handoffShiftId: preserveReviewerShift ? existing.handoffShiftId : null,
    handoffShiftStartAt: preserveReviewerShift ? existing.handoffShiftStartAt : null,
    handoffShiftEndAt: preserveReviewerShift ? existing.handoffShiftEndAt : null,
    handoffShiftOvertime: preserveReviewerShift ? existing.handoffShiftOvertime : false,
    overtimeHours,
    overtimeRate,
    overtimeRateUnit,
    overtimeHourlyRate,
    overtimeMultiplier,
    overtimeAmount,
    creditedToPayroll,
    payrollCreditCutoffId: creditCutoff?.id || null,
    payrollCreditCutoffName: creditCutoff?.name || "",
    statusHistory: [...(existing?.statusHistory || [])],
  };
  if (!existing || existing.status !== status) {
    task.statusHistory.push({
      status,
      changedAt: now,
      changedBy: fullName(currentUser),
    });
  }
  const existingIndex = next.tasks.findIndex((item) => item.id === taskId);
  if (existingIndex >= 0) next.tasks[existingIndex] = task;
  else next.tasks.push(task);
  await persist(next);
  if (keepEditing) editTask(task);
  else resetTaskForm();
  showToast(keepEditing ? "Task updated automatically." : existing ? "Task updated." : "Task added.");
}

async function saveEmployee() {
  const firstName = elements.employeeFirstName.value.trim();
  const lastName = elements.employeeLastName.value.trim();
  const id = elements.employeeId.value;
  if (!firstName || !lastName) throw new Error("Enter both the employee's first and last name.");

  const duplicate = database.employees.find((person) => (
    person.id !== id && sameName(person, firstName, lastName)
  ));
  if (duplicate) throw new Error("That HR employee is already in the list.");

  const next = structuredClone(database);
  if (id) {
    const employee = next.employees.find((person) => person.id === id);
    if (!employee) throw new Error("The HR employee no longer exists.");
    const previousName = fullName(employee);
    employee.firstName = firstName;
    employee.lastName = lastName;
    renameHrEmployeeReferences(next.tasks, previousName, fullName(employee));
  } else {
    next.employees.push({ id: newId(), firstName, lastName });
  }

  await persist(next);
  resetEmployeeForm();
  closeEmployeeEditor(false);
  showToast(id ? "HR employee updated." : "HR employee added.");
}

function addEmployee() {
  showPanel("employeesPanel");
  resetEmployeeForm();
  openEmployeeEditor();
  elements.employeeFirstName.focus();
}

function openEmployeeEditor() {
  elements.employeeEditorPanel.hidden = false;
  elements.employeeWorkspace.classList.add("has-task-editor");
}

function closeEmployeeEditor(returnFocus = true) {
  elements.employeeEditorPanel.hidden = true;
  elements.employeeWorkspace.classList.remove("has-task-editor");
  if (database) renderEmployeeList();
  if (returnFocus) elements.employeeFiltersSummary.focus();
}

function editEmployee(employee) {
  if (!database.employees.some((person) => person.id === employee.id)) return;
  openEmployeeEditor();
  elements.employeeId.value = employee.id;
  elements.employeeFirstName.value = employee.firstName;
  elements.employeeLastName.value = employee.lastName;
  elements.employeeFormHeading.textContent = "Edit HR Employee";
  elements.saveEmployeeButton.textContent = "Save Changes";
  elements.cancelEmployeeEdit.hidden = false;
  elements.employeeFirstName.focus();
  renderEmployeeList();
}

function toggleEmployeeEditor(employee) {
  if (
    !elements.employeeEditorPanel.hidden
    && elements.employeeId.value === employee.id
  ) {
    closeEmployeeEditor();
    return;
  }
  editEmployee(employee);
}

function renameHrEmployeeReferences(tasks, previousName, nextName) {
  if (previousName === nextName) return;
  const previousNameKey = previousName.toLocaleLowerCase();
  for (const task of tasks) {
    for (const field of ["updatedBy", "completedByName", "handoffToName"]) {
      if (
        typeof task[field] === "string"
        && task[field].toLocaleLowerCase() === previousNameKey
      ) {
        task[field] = nextName;
      }
    }
    for (const entry of task.statusHistory) {
      if (entry.changedBy.toLocaleLowerCase() === previousNameKey) entry.changedBy = nextName;
    }
  }
}

function applyClientEmployeeDepartment() {
  if (!database) return;
  const employee = findClientEmployee(database.clientEmployees, elements.taskEmployeeName.value);
  if (employee?.department && database.departments.includes(employee.department)) {
    elements.taskDepartment.value = employee.department;
  }
}

function updateTaskEmployeeSelection(applyDefaultDepartment = true) {
  if (elements.isAdHocTask.checked) {
    elements.taskEmployeeName.readOnly = false;
    elements.clearTaskEmployeeButton.hidden = true;
    elements.taskDepartment.disabled = false;
    hideClientEmployeeSuggestions();
    return;
  }
  const employee = database
    ? findClientEmployee(database.clientEmployees, elements.taskEmployeeName.value)
    : null;
  elements.taskDepartment.disabled = true;
  if (employee) {
    elements.taskEmployeeName.value = employee.name;
    elements.taskEmployeeName.readOnly = true;
    elements.clearTaskEmployeeButton.hidden = false;
    if (applyDefaultDepartment) applyClientEmployeeDepartment();
    hideClientEmployeeSuggestions();
    return;
  }

  elements.taskEmployeeName.readOnly = false;
  elements.clearTaskEmployeeButton.hidden = true;
}

function handleTaskEmployeeInput() {
  if (!database) return;
  if (elements.isAdHocTask.checked) {
    elements.taskEmployeeName.readOnly = false;
    elements.clearTaskEmployeeButton.hidden = true;
    elements.taskDepartment.disabled = false;
    hideClientEmployeeSuggestions();
    return;
  }
  const employee = findClientEmployee(database.clientEmployees, elements.taskEmployeeName.value);
  if (employee) {
    selectClientEmployee(employee.name);
    return;
  }

  elements.taskEmployeeName.readOnly = false;
  elements.clearTaskEmployeeButton.hidden = true;
  elements.taskDepartment.value = "";
  elements.taskDepartment.disabled = true;
  renderClientEmployeeSuggestions(elements.taskEmployeeName.value);
}

function selectClientEmployee(employeeName) {
  const employee = findClientEmployee(database.clientEmployees, employeeName);
  if (!employee) return;
  const existingTask = database.tasks.find((task) => task.id === elements.taskId.value);
  const changedEmployee = existingTask
    && existingTask.employeeName.toLocaleLowerCase() !== employee.name.toLocaleLowerCase();
  elements.taskEmployeeName.value = employee.name;
  elements.taskEmployeeName.readOnly = true;
  elements.clearTaskEmployeeButton.hidden = false;
  elements.taskDepartment.disabled = true;
  applyClientEmployeeDepartment();
  hideClientEmployeeSuggestions();
  if (changedEmployee) runSafely(() => saveTask({ keepEditing: true }));
}

function showClientEmployeeSuggestions() {
  if (!database || elements.taskEmployeeName.readOnly || elements.isAdHocTask.checked) return;
  renderClientEmployeeSuggestions(elements.taskEmployeeName.value);
}

function hideClientEmployeeSuggestions() {
  activeClientEmployeeSuggestionIndex = -1;
  elements.clientEmployeeSuggestions.hidden = true;
  elements.taskEmployeeName.setAttribute("aria-expanded", "false");
  elements.taskEmployeeName.setAttribute("aria-activedescendant", "");
}

function renderClientEmployeeSuggestions(query) {
  if (elements.isAdHocTask.checked) {
    hideClientEmployeeSuggestions();
    return;
  }
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const employees = [...database.clientEmployees]
    .filter((employee) => employee.name.toLocaleLowerCase().includes(normalizedQuery))
    .sort((a, b) => a.name.localeCompare(b.name));
  elements.clientEmployeeSuggestions.replaceChildren(...employees.map((employee, index) => {
    const option = makeButton(employee.name, "employee-suggestion", () => {
      selectClientEmployee(employee.name);
    });
    option.id = `clientEmployeeSuggestion${index}`;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    return option;
  }));
  elements.clientEmployeeSuggestions.hidden = employees.length === 0;
  elements.taskEmployeeName.setAttribute("aria-expanded", String(employees.length > 0));
  activeClientEmployeeSuggestionIndex = -1;
}

function handleClientEmployeeSuggestionKeydown(event) {
  const options = [...elements.clientEmployeeSuggestions.children];
  if (event.key === "Escape") {
    hideClientEmployeeSuggestions();
    return;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    if (elements.clientEmployeeSuggestions.hidden) showClientEmployeeSuggestions();
    const availableOptions = [...elements.clientEmployeeSuggestions.children];
    if (!availableOptions.length) return;
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    if (activeClientEmployeeSuggestionIndex < 0) {
      activeClientEmployeeSuggestionIndex = direction > 0 ? 0 : availableOptions.length - 1;
    } else {
      activeClientEmployeeSuggestionIndex = (
        activeClientEmployeeSuggestionIndex + direction + availableOptions.length
      ) % availableOptions.length;
    }
    for (const [index, option] of availableOptions.entries()) {
      const active = index === activeClientEmployeeSuggestionIndex;
      option.classList.toggle("active", active);
      option.setAttribute("aria-selected", String(active));
    }
    elements.taskEmployeeName.setAttribute(
      "aria-activedescendant",
      availableOptions[activeClientEmployeeSuggestionIndex].id,
    );
    return;
  }
  if (event.key === "Enter" && activeClientEmployeeSuggestionIndex >= 0) {
    event.preventDefault();
    options[activeClientEmployeeSuggestionIndex]?.click();
  }
}

function clearTaskEmployeeSelection() {
  elements.taskEmployeeName.value = "";
  elements.taskEmployeeName.readOnly = false;
  elements.clearTaskEmployeeButton.hidden = true;
  elements.taskDepartment.value = "";
  elements.taskDepartment.disabled = true;
  elements.taskEmployeeName.focus();
}

function updateTaskFormMode() {
  const isAdHoc = elements.isAdHocTask.checked;
  elements.taskEmployeeLabel.textContent = isAdHoc ? "Ad Hoc Task Name" : "Client Employee";
  elements.taskDepartmentLabel.textContent = isAdHoc ? "Department (Optional)" : "Department";
  elements.taskCutoffLabel.textContent = isAdHoc ? "Payroll Cutoff (Optional)" : "Payroll Cutoff";
  elements.taskCutoffHint.textContent = isAdHoc
    ? "Cutoff is optional for ad hoc tasks. Completed At is recorded when you save the completed task."
    : "Defaults to the current period. Completed At is recorded when you save the completed task.";
  elements.taskDepartment.required = !isAdHoc;
  elements.taskCutoff.required = !isAdHoc;
  elements.clientEmployeeHelpButton.hidden = isAdHoc;
  elements.clientEmployeeHelp.hidden = isAdHoc;
  if (isAdHoc) {
    elements.clientEmployeeHelp.classList.remove("is-open");
    elements.clientEmployeeHelpButton.setAttribute("aria-expanded", "false");
  }
  updateTaskEmployeeSelection();
  updateTaskAssigneeLabel();
}

function updateTaskAssigneeLabel() {
  const isReview = elements.taskStatus.value === "for review";
  elements.taskAssigneeLabel.textContent = isReview ? "Reviewer" : "Assigned To";
  elements.handoffHint.textContent = !getCurrentUser()
    ? "Set the current user from the HR Employees page before recording a task."
    : isReview
      ? "Choose the HR employee who will review this task."
      : "Tasks default to you. You can assign them to any HR employee.";
}

function renderTaskAssigneeOptions(selectedId = elements.taskAssignee.value) {
  if (!database) return;
  const currentUser = getCurrentUser();
  const employees = [...database.employees].sort((a, b) => fullName(a).localeCompare(fullName(b)));
  const editingTask = database.tasks.find((task) => task.id === elements.taskId.value);
  elements.taskAssignee.replaceChildren(new Option("Choose an HR Employee", ""));
  for (const employee of employees) {
    elements.taskAssignee.add(new Option(fullName(employee), employee.id));
  }
  const selectedEmployee = employees.find((employee) => employee.id === selectedId);
  const missingEmployeeById = editingTask?.handoffToId
    && !employees.some((employee) => employee.id === editingTask.handoffToId);
  const missingEmployeeByName = !editingTask?.handoffToId
    && editingTask?.handoffToName
    && !employees.some((employee) => (
      fullName(employee).toLocaleLowerCase() === editingTask.handoffToName.toLocaleLowerCase()
    ));
  if (!selectedEmployee && editingTask && (missingEmployeeById || missingEmployeeByName)) {
    const missingReference = editingTask.handoffToId || `name:${editingTask.handoffToName}`;
    const unavailableValue = `unavailable:${missingReference}`;
    elements.taskAssignee.add(new Option(
      `${editingTask.handoffToName || "Unknown HR employee"} (not configured)`,
      unavailableValue,
    ));
    elements.taskAssignee.value = unavailableValue;
  } else {
    elements.taskAssignee.value = selectedEmployee?.id || currentUser?.id || "";
  }
  updateTaskAssigneeLabel();
}

async function saveClientEmployee() {
  const employeeName = elements.clientEmployeeName.value.trim();
  const department = elements.clientEmployeeDepartment.value;
  const originalName = elements.clientEmployeeOriginalName.value;
  if (!employeeName) throw new Error("Enter the client employee's name.");
  if (!database.departments.includes(department)) {
    throw new Error("Choose a configured department for the client employee.");
  }

  const existing = originalName
    ? findClientEmployee(database.clientEmployees, originalName)
    : null;
  if (originalName && !existing) throw new Error("The client employee no longer exists.");
  const duplicate = findClientEmployee(database.clientEmployees, employeeName);
  if (duplicate && duplicate !== existing) {
    throw new Error("That client employee is already in the list.");
  }

  const next = structuredClone(database);
  if (existing) {
    const updated = findClientEmployee(next.clientEmployees, originalName);
    const previousName = updated.name;
    updated.name = employeeName;
    updated.department = department;
    renameClientEmployeeTasks(next.tasks, previousName, employeeName);
  } else {
    next.clientEmployees.push({ name: employeeName, department });
  }
  await persist(next);
  resetClientEmployeeForm();
  closeClientEmployeeEditor(false);
  showToast(existing ? "Client employee updated." : "Client employee added.");
}

async function deleteClientEmployee(employeeName) {
  const employee = findClientEmployee(database.clientEmployees, employeeName);
  if (!employee) return;
  if (database.tasks.some((task) => (
    !task.isAdHoc
    && task.employeeName.toLocaleLowerCase() === employee.name.toLocaleLowerCase()
  ))) {
    throw new Error("This client employee is used by task records and cannot be deleted.");
  }
  if (!window.confirm(
    `Remove ${employee.name} from the client employee list? Existing task details will be retained.`,
  )) return;

  const next = structuredClone(database);
  next.clientEmployees = next.clientEmployees.filter((item) => item.name !== employee.name);
  await persist(next);
  if (elements.clientEmployeeOriginalName.value === employee.name) {
    resetClientEmployeeForm();
    closeClientEmployeeEditor(false);
  }
  showToast("Client employee removed. Existing task details were retained.");
}

function resetClientEmployeeForm() {
  elements.clientEmployeeForm.reset();
  elements.clientEmployeeOriginalName.value = "";
  elements.clientEmployeeName.value = "";
  elements.clientEmployeeDepartment.value = "";
  elements.clientEmployeeFormHeading.textContent = "Add Client Employee";
  elements.saveClientEmployeeButton.textContent = "Add Client Employee";
  elements.cancelClientEmployeeEdit.hidden = true;
}

function addClientEmployee() {
  showPanel("clientEmployeesPanel");
  resetClientEmployeeForm();
  openClientEmployeeEditor();
  elements.clientEmployeeName.focus();
}

function openClientEmployeeEditor() {
  elements.clientEmployeeEditorPanel.hidden = false;
  elements.clientEmployeeWorkspace.classList.add("has-task-editor");
}

function closeClientEmployeeEditor(returnFocus = true) {
  elements.clientEmployeeEditorPanel.hidden = true;
  elements.clientEmployeeWorkspace.classList.remove("has-task-editor");
  if (database) renderClientEmployeeList();
  if (returnFocus) elements.clientEmployeeFiltersSummary.focus();
}

function renameClientEmployeeTasks(tasks, previousName, nextName) {
  if (previousName === nextName) return;
  for (const task of tasks) {
    if (task.employeeName.toLocaleLowerCase() === previousName.toLocaleLowerCase()) {
      task.employeeName = nextName;
    }
  }
}

async function saveOvertimeSettings() {
  const hoursPerWorkday = parseNumberField(elements.overtimeHoursPerWorkday.value, "Hours per workday");
  const workdaysPerMonth = parseNumberField(elements.overtimeWorkdaysPerMonth.value, "Workdays per month");
  if (hoursPerWorkday <= 0 || hoursPerWorkday > 24) {
    throw new Error("Hours per workday must be greater than 0 and no more than 24.");
  }
  if (workdaysPerMonth <= 0 || workdaysPerMonth > 31) {
    throw new Error("Workdays per month must be greater than 0 and no more than 31.");
  }

  const next = structuredClone(database);
  next.overtimeSettings.hoursPerWorkday = hoursPerWorkday;
  next.overtimeSettings.workdaysPerMonth = workdaysPerMonth;
  await persist(next);
  showToast("Overtime rate conversion saved. Existing task amounts were not changed.");
}

async function deleteEmployee(id) {
  const employee = database.employees.find((person) => person.id === id);
  if (!employee) return;
  const employeeName = fullName(employee).toLocaleLowerCase();
  const hasTaskReferences = database.tasks.some((task) => (
    task.handoffToId === id
    || task.completedById === id
    || task.handoffToName.toLocaleLowerCase() === employeeName
    || task.completedByName.toLocaleLowerCase() === employeeName
    || (typeof task.updatedBy === "string" && task.updatedBy.toLocaleLowerCase() === employeeName)
    || task.statusHistory.some((entry) => entry.changedBy.toLocaleLowerCase() === employeeName)
  ));
  if (
    database.currentUserId === id
    || database.shifts.some((shift) => shift.employeeId === id)
    || hasTaskReferences
  ) {
    throw new Error("This HR employee is used by the current-user setting, a task, or a dated shift and cannot be deleted.");
  }
  if (!window.confirm(`Delete ${fullName(employee)}?`)) return;

  const next = structuredClone(database);
  next.employees = next.employees.filter((person) => person.id !== id);
  await persist(next);
  if (elements.employeeId.value === id) {
    resetEmployeeForm();
    closeEmployeeEditor(false);
  }
  showToast("HR employee deleted.");
}

async function saveShift() {
  const id = elements.shiftId.value;
  const employeeId = elements.shiftEmployee.value;
  const employee = database.employees.find((person) => person.id === employeeId);
  if (!employee) throw new Error("Choose an HR employee for this shift.");

  const template = database.shiftTemplates.find((item) => item.id === elements.shiftTemplate.value);
  if (!template) {
    throw new Error("The selected allowed shift time no longer exists. Choose a configured shift time before saving.");
  }

  const startTime = template.startTime;
  const endTime = template.endTime;
  const startAt = combineDateAndTime(elements.shiftDate.value, startTime, "shift start");
  const endAt = combineDateAndTime(elements.shiftDate.value, endTime, "planned shift end");
  if (endAt <= startAt) endAt.setDate(endAt.getDate() + 1);
  const overtimeHoursValue = elements.shiftOvertimeHours.value.trim();
  const overtimeHours = overtimeHoursValue ? Number(overtimeHoursValue) : null;
  if (overtimeHours !== null && (!Number.isFinite(overtimeHours) || overtimeHours <= 0)) {
    throw new Error("Enter a positive number of overtime hours.");
  }
  const overtimeEndAt = overtimeHours === null
    ? null
    : new Date(endAt.getTime() + Math.round(overtimeHours * 60 * 60 * 1000));
  if (overtimeEndAt && !Number.isFinite(overtimeEndAt.getTime())) {
    throw new Error("Enter a valid overtime duration.");
  }

  const next = structuredClone(database);
  const shift = {
    id: id || newId(),
    employeeId,
    templateId: template.id,
    templateLabel: formatShiftTemplate(template),
    startAt: startAt.toISOString(),
    endAt: endAt.toISOString(),
    overtimeEndAt: overtimeEndAt?.toISOString() || null,
  };
  const existingIndex = next.shifts.findIndex((item) => item.id === id);
  if (id && existingIndex < 0) throw new Error("The shift no longer exists.");
  if (existingIndex >= 0) next.shifts[existingIndex] = shift;
  else next.shifts.push(shift);

  await persist(next);
  resetShiftForm();
  showToast(id ? "Dated shift updated." : "Dated shift added.");
}

async function moveShift(id, dateValue, templateId) {
  const shift = database.shifts.find((item) => item.id === id);
  if (!shift) throw new Error("The shift no longer exists.");

  const template = templateId
    ? database.shiftTemplates.find((item) => item.id === templateId)
    : getShiftTemplateForCalendar(shift);
  if (!template) throw new Error("The selected allowed shift time no longer exists.");

  const startTime = template.startTime;
  const endTime = template.endTime;
  const startAt = combineDateAndTime(dateValue, startTime, "shift start");
  const endAt = combineDateAndTime(dateValue, endTime, "planned shift end");
  if (endAt <= startAt) endAt.setDate(endAt.getDate() + 1);

  const overtimeDuration = shift.overtimeEndAt
    ? new Date(shift.overtimeEndAt).getTime() - new Date(shift.endAt).getTime()
    : null;
  const next = structuredClone(database);
  const nextShift = next.shifts.find((item) => item.id === id);
  nextShift.startAt = startAt.toISOString();
  nextShift.endAt = endAt.toISOString();
  if (overtimeDuration !== null) {
    nextShift.overtimeEndAt = new Date(endAt.getTime() + overtimeDuration).toISOString();
  }
  nextShift.templateId = template.id;
  nextShift.templateLabel = formatShiftTemplate(template);

  await persist(next);
  showToast("Shift date and time updated.");
}

async function saveShiftTemplate() {
  const id = elements.shiftTemplateId.value;
  const startTime = elements.templateStartTime.value;
  const endTime = elements.templateEndTime.value;
  if (!isValidTime(startTime) || !isValidTime(endTime) || startTime === endTime) {
    throw new Error("Enter different, valid start and end times.");
  }
  if (database.shiftTemplates.some((template) => (
    template.id !== id && template.startTime === startTime && template.endTime === endTime
  ))) {
    throw new Error("That allowed shift time is already in the list.");
  }

  const next = structuredClone(database);
  const template = { id: id || newId(), startTime, endTime };
  const existingIndex = next.shiftTemplates.findIndex((item) => item.id === id);
  if (id && existingIndex < 0) throw new Error("The allowed shift time no longer exists.");
  if (existingIndex >= 0) next.shiftTemplates[existingIndex] = template;
  else next.shiftTemplates.push(template);

  await persist(next);
  resetShiftTemplateForm();
  showToast(id ? "Allowed shift time updated." : "Allowed shift time added.");
}

async function deleteShiftTemplate(id) {
  const template = database.shiftTemplates.find((item) => item.id === id);
  if (!template) return;
  if (database.shifts.some((shift) => getShiftTemplateForCalendar(shift)?.id === id)) {
    throw new Error("This shift time is used by dated shifts and cannot be deleted.");
  }
  if (!window.confirm(`Remove ${formatShiftTemplate(template)} from allowed shift times?`)) return;
  const next = structuredClone(database);
  next.shiftTemplates = next.shiftTemplates.filter((item) => item.id !== id);
  await persist(next);
  resetShiftTemplateForm();
  showToast("Allowed shift time removed. Existing dated shifts were retained.");
}

async function deleteShift(id) {
  const shift = database.shifts.find((item) => item.id === id);
  if (!shift) return;
  if (database.tasks.some((task) => taskUsesShift(task, shift))) {
    throw new Error("This shift is referenced by a task and cannot be deleted.");
  }
  if (!window.confirm("Delete this dated shift?")) return;
  const next = structuredClone(database);
  next.shifts = next.shifts.filter((item) => item.id !== id);
  await persist(next);
  resetShiftForm();
  showToast("Dated shift deleted.");
}

function renderApplication() {
  elements.clientTitle.textContent = database.clientName || DEFAULT_CLIENT_NAME;
  elements.clientName.value = database.clientName || DEFAULT_CLIENT_NAME;
  elements.cutoffOccurrenceDays.value = database.cutoffOccurrenceDays.join(",");
  elements.overtimeHoursPerWorkday.value = database.overtimeSettings.hoursPerWorkday;
  elements.overtimeWorkdaysPerMonth.value = database.overtimeSettings.workdaysPerMonth;
  elements.selectedFolder.textContent = `${directoryHandle.name} / ${DATA_FILE_NAME}`;
  if (!elements.shiftDate.value) {
    elements.shiftDate.value = toLocalDateInput(new Date());
  }
  renderCurrentUser();
  renderDepartmentOptions();
  renderClientEmployeeOptions();
  renderClientEmployeeList();
  renderEmployeeOptions();
  renderEmployeeList();
  renderDepartmentList();
  renderCutoffOptions();
  restoreTaskFilterState();
  renderCutoffList();
  renderShiftTemplateOptions();
  renderShiftTemplateList();
  renderShiftCalendar();
  renderSetupGuide();
  renderOvertimeFields();
  updateTaskFormMode();
  renderTaskAssigneeOptions(elements.taskId.value ? elements.taskAssignee.value : "");
  renderTasks();
}

function restoreTaskFilterState() {
  if (taskFilterStateInitialized) return;
  taskFilterStateInitialized = true;
  if (!savedTaskFilterState) return;

  const cutoffIsAvailable = [...elements.taskCutoffFilter.options].some(
    (option) => option.value === savedTaskFilterState.cutoff,
  );
  if (cutoffIsAvailable) elements.taskCutoffFilter.value = savedTaskFilterState.cutoff;
  if (!savedTaskFilterState.status || TASK_STATUSES.includes(savedTaskFilterState.status)) {
    elements.taskStatusFilter.value = savedTaskFilterState.status;
  }
  if (
    !savedTaskFilterState.department
    || database.departments.includes(savedTaskFilterState.department)
  ) {
    elements.taskDepartmentFilter.value = savedTaskFilterState.department;
  }
  elements.assignedToMeFilter.checked = savedTaskFilterState.assignedToMe;
  elements.taskFiltersDetails.open = savedTaskFilterState.filtersOpen;
}

function handleTaskFilterChange() {
  renderTasks();
  runSafely(saveTaskFilterState);
}

function addTask() {
  showPanel("tasksPanel");
  resetTaskForm();
  openTaskEditor();
  elements.taskEmployeeName.focus();
}

function openTaskEditor() {
  elements.taskEditorPanel.hidden = false;
  elements.taskWorkspace.classList.add("has-task-editor");
}

function closeTaskEditor(returnFocus = true) {
  elements.taskEditorPanel.hidden = true;
  elements.taskWorkspace.classList.remove("has-task-editor");
  if (database) renderTasks();
  if (returnFocus) elements.taskFiltersSummary.focus();
}

function cancelTaskEdit() {
  resetTaskForm();
  closeTaskEditor();
}

function renderSetupGuide() {
  const currentUser = getCurrentUser();
  const hasOtherEmployee = database.employees.some((employee) => employee.id !== currentUser?.id);
  const hasCutoff = database.payrollCutoffs.length > 0;
  elements.setupGuide.hidden = database.tasks.length > 0;
  elements.setupUserStep.textContent = currentUser
    ? `Done: current user is ${fullName(currentUser)}.`
    : "Action: add an HR employee, then select Set as Current User on that employee's card under HR Employees.";
  elements.setupEmployeeStep.textContent = hasOtherEmployee
    ? "Done: another HR representative is in the employee list."
    : "Action: add at least one other HR representative under HR employees.";
  elements.setupCutoffStep.textContent = hasCutoff
    ? `Done: cutoff days ${database.cutoffOccurrenceDays.join(", ")} are generating payroll periods.`
    : "Action: configure cutoff occurrence days in Settings.";
  elements.setupShiftStep.textContent = currentUser
    ? `Done: new tasks default to ${fullName(currentUser)} and can be reassigned.`
    : "Action: set the current HR user before assigning tasks.";
}

function renderCurrentUser() {
  const employee = getCurrentUser();
  elements.userRequiredMessage.hidden = Boolean(employee);
  for (const field of elements.taskForm.querySelectorAll("input, textarea, select, button")) {
    field.disabled = !employee || field === elements.overtimeAmount || field === elements.taskDepartment;
  }
  elements.taskDepartment.disabled = true;
  if (database) updateTaskEmployeeSelection(false);
  elements.addTaskButton.disabled = !employee;
  elements.importTasksButton.disabled = !employee;
  elements.exportTasksButton.disabled = !database;
  if (!employee) elements.handoffHint.textContent = "Set the current user from the HR Employees page before recording a task.";
}

function renderEmployeeOptions() {
  const selectedEmployee = elements.shiftEmployee.value;
  elements.shiftEmployee.replaceChildren(new Option("Choose an Employee", ""));
  const employees = [...database.employees].sort((a, b) => fullName(a).localeCompare(fullName(b)));
  for (const employee of employees) {
    elements.shiftEmployee.add(new Option(fullName(employee), employee.id));
  }
  if (employees.some((employee) => employee.id === selectedEmployee)) {
    elements.shiftEmployee.value = selectedEmployee;
  }
}

function renderClientEmployeeOptions() {
  if (!elements.clientEmployeeSuggestions.hidden) {
    renderClientEmployeeSuggestions(elements.taskEmployeeName.value);
  }
}

function renderClientEmployeeList() {
  elements.clientEmployeeList.replaceChildren();
  const allEmployees = [...database.clientEmployees].sort((a, b) => a.name.localeCompare(b.name));
  if (!allEmployees.length) {
    elements.clientEmployeeList.append(emptyMessage("No client employees have been added."));
    return;
  }
  const searchTerm = elements.clientEmployeeSearch.value.trim().toLocaleLowerCase();
  const departmentFilter = elements.clientEmployeeDepartmentFilter.value;
  const employees = allEmployees.filter((employee) => (
    (!searchTerm || employee.name.toLocaleLowerCase().includes(searchTerm))
    && (!departmentFilter || employee.department === departmentFilter)
  ));
  if (!employees.length) {
    elements.clientEmployeeList.append(emptyMessage("No client employees match these filters."));
    return;
  }

  for (const employee of employees) {
    const card = recordCard();
    card.classList.add("client-employee-card");
    const selected = (
      !elements.clientEmployeeEditorPanel.hidden
      && elements.clientEmployeeOriginalName.value === employee.name
    );
    card.classList.toggle("is-selected", selected);
    const employeeTasks = database.tasks.filter((task) => (
      task.employeeName.toLocaleLowerCase() === employee.name.toLocaleLowerCase()
    ));
    const editButton = makeButton("", "client-employee-card-main", () => toggleClientEmployeeEditor(employee));
    editButton.setAttribute("aria-label", `Edit Client Employee ${employee.name}`);
    const name = makeElement("strong", "", employee.name);
    name.title = employee.name;
    const department = makeElement("span", "client-employee-department", employee.department || "Not set");
    editButton.append(name);
    editButton.append(department);
    card.append(
      editButton,
      makeButton("Delete", "danger", (event) => {
        event?.stopPropagation();
        runSafely(() => deleteClientEmployee(employee.name));
      }),
    );
    appendUsageDetails(
      card,
      "Tasks for this client employee",
      employeeTasks.map((task) => `${statusLabel(task.status)} — ${task.cutoffName || "No cutoff"}`),
    );
    elements.clientEmployeeList.append(card);
  }
}

function editClientEmployee(employeeName) {
  const employee = findClientEmployee(database.clientEmployees, employeeName);
  if (!employee) return;
  openClientEmployeeEditor();
  elements.clientEmployeeOriginalName.value = employee.name;
  elements.clientEmployeeName.value = employee.name;
  elements.clientEmployeeDepartment.value = employee.department;
  elements.clientEmployeeFormHeading.textContent = "Edit Client Employee";
  elements.saveClientEmployeeButton.textContent = "Save Changes";
  elements.cancelClientEmployeeEdit.hidden = false;
  elements.clientEmployeeName.focus();
  renderClientEmployeeList();
}

function toggleClientEmployeeEditor(employee) {
  if (
    !elements.clientEmployeeEditorPanel.hidden
    && elements.clientEmployeeOriginalName.value === employee.name
  ) {
    closeClientEmployeeEditor();
    return;
  }
  editClientEmployee(employee.name);
}

function renderEmployeeList() {
  elements.employeeList.replaceChildren();
  const allEmployees = [...database.employees].sort((a, b) => fullName(a).localeCompare(fullName(b)));
  if (!allEmployees.length) {
    elements.employeeList.append(emptyMessage("No HR employees have been added."));
    return;
  }
  const searchTerm = elements.employeeSearch.value.trim().toLocaleLowerCase();
  const employees = allEmployees.filter((employee) => (
    !searchTerm || fullName(employee).toLocaleLowerCase().includes(searchTerm)
  ));
  if (!employees.length) {
    elements.employeeList.append(emptyMessage("No HR employees match this search."));
    return;
  }

  for (const employee of employees) {
    const card = recordCard();
    card.classList.add("hr-employee-card");
    card.classList.toggle(
      "is-selected",
      !elements.employeeEditorPanel.hidden && elements.employeeId.value === employee.id,
    );
    const name = makeElement("strong", "", fullName(employee));
    name.title = fullName(employee);
    const openEditorButton = makeButton("", "hr-employee-card-main", () => toggleEmployeeEditor(employee));
    openEditorButton.setAttribute("aria-label", `Edit HR Employee ${fullName(employee)}`);
    openEditorButton.append(name);
    if (employee.id === database.currentUserId) {
      openEditorButton.append(makeElement("span", "badge current-user-badge", "Current User"));
    }
    card.append(openEditorButton);
    const employeeName = fullName(employee).toLocaleLowerCase();
    appendUsageDetails(
      card,
      "Tasks assigned to this HR employee",
      database.tasks
        .filter((task) => (
          task.handoffToId === employee.id
          || (!task.handoffToId && task.handoffToName.toLocaleLowerCase() === employeeName)
        ))
        .map((task) => `${task.employeeName} — ${statusLabel(task.status)}`),
    );
    appendUsageDetails(
      card,
      "Dated shifts for this HR employee",
      database.shifts
        .filter((shift) => shift.employeeId === employee.id)
        .map((shift) => `${formatDateTime(shift.startAt)} — ${formatClock(shift.startAt)} to ${formatClock(shift.endAt)}`),
    );
    const actions = makeElement("div", "record-actions");
    if (employee.id !== database.currentUserId) {
      actions.append(makeButton(
        "Set as Current User",
        "secondary",
        () => runSafely(() => setCurrentUser(employee.id)),
      ));
    }
    const remove = makeButton("Delete", "danger", () => runSafely(() => deleteEmployee(employee.id)));
    actions.append(remove);
    card.append(actions);
    elements.employeeList.append(card);
  }
}

function renderDepartmentOptions() {
  const selectedDepartment = elements.taskDepartment.value;
  const selectedFilterDepartment = elements.taskDepartmentFilter.value;
  const selectedClientEmployeeDepartment = elements.clientEmployeeDepartment.value;
  const selectedClientEmployeeFilter = elements.clientEmployeeDepartmentFilter.value;
  const departments = [...database.departments].sort((a, b) => a.localeCompare(b));
  elements.taskDepartment.replaceChildren(new Option("Choose a Department", ""));
  for (const department of departments) {
    elements.taskDepartment.add(new Option(department, department));
  }
  if (database.departments.includes(selectedDepartment)) {
    elements.taskDepartment.value = selectedDepartment;
  }
  elements.taskDepartmentFilter.replaceChildren(
    new Option("All Departments", ""),
    ...departments.map((department) => new Option(department, department)),
  );
  elements.taskDepartmentFilter.value = departments.includes(selectedFilterDepartment)
    ? selectedFilterDepartment
    : "";
  elements.clientEmployeeDepartment.replaceChildren(
    new Option("Choose a Department", ""),
    ...departments.map((department) => new Option(department, department)),
  );
  elements.clientEmployeeDepartment.value = departments.includes(selectedClientEmployeeDepartment)
    ? selectedClientEmployeeDepartment
    : "";
  elements.clientEmployeeDepartmentFilter.replaceChildren(
    new Option("All Departments", ""),
    ...departments.map((department) => new Option(department, department)),
  );
  elements.clientEmployeeDepartmentFilter.value = departments.includes(selectedClientEmployeeFilter)
    ? selectedClientEmployeeFilter
    : "";
}

function renderDepartmentList() {
  elements.departmentList.replaceChildren();
  const departments = [...database.departments].sort((a, b) => a.localeCompare(b));
  if (!departments.length) {
    elements.departmentList.append(emptyMessage("No departments configured."));
    return;
  }
  for (const department of departments) {
    const card = recordCard();
    card.append(makeElement("strong", "", department));
    appendUsageDetails(
      card,
      "Tasks in this department",
      database.tasks
        .filter((task) => task.department === department)
        .map((task) => `${task.employeeName} — ${statusLabel(task.status)}`),
    );
    appendUsageDetails(
      card,
      "Client employees in this department",
      database.clientEmployees
        .filter((employee) => employee.department === department)
        .map((employee) => employee.name),
    );
    const actions = makeElement("div", "record-actions");
    actions.append(
      makeButton("Edit", "secondary", () => {
        elements.departmentId.value = department;
        elements.departmentName.value = department;
        elements.saveDepartmentButton.textContent = "Save Changes";
        elements.cancelDepartmentEdit.hidden = false;
        elements.departmentName.focus();
      }),
      makeButton("Delete", "danger", () => runSafely(() => deleteDepartment(department))),
    );
    card.append(actions);
    elements.departmentList.append(card);
  }
}

function renderCutoffOptions() {
  const cutoffs = [...database.payrollCutoffs].sort((a, b) => (
    b.startDate.localeCompare(a.startDate) || a.name.localeCompare(b.name)
  ));
  const currentCutoffId = getCurrentCutoff()?.id || "";
  const editingTask = database.tasks.find((task) => task.id === elements.taskId.value);
  const selectedTaskCutoff = elements.taskCutoff.value;
  elements.taskCutoff.replaceChildren(new Option("Choose a Cutoff", ""));
  for (const cutoff of cutoffs) {
    elements.taskCutoff.add(new Option(cutoffLabel(cutoff), cutoff.id));
  }
  const taskCutoffIsActive = !editingTask?.cutoffId || cutoffs.some((cutoff) => (
    cutoff.id === editingTask.cutoffId
    && (!editingTask.cutoffName || cutoff.name === editingTask.cutoffName)
  ));
  if (
    cutoffs.some((cutoff) => cutoff.id === selectedTaskCutoff)
    && (!editingTask || selectedTaskCutoff !== editingTask.cutoffId || taskCutoffIsActive)
  ) {
    elements.taskCutoff.value = selectedTaskCutoff;
  } else if (editingTask?.cutoffId) {
    selectCutoffReference(elements.taskCutoff, editingTask.cutoffId, editingTask.cutoffName);
  } else {
    elements.taskCutoff.value = currentCutoffId;
  }

  const selectedCreditCutoff = elements.payrollCreditCutoff.value;
  elements.payrollCreditCutoff.replaceChildren(new Option("Choose a Cutoff", ""));
  for (const cutoff of cutoffs) {
    elements.payrollCreditCutoff.add(new Option(cutoffLabel(cutoff), cutoff.id));
  }
  const creditCutoffIsActive = !editingTask?.payrollCreditCutoffId || cutoffs.some((cutoff) => (
    cutoff.id === editingTask.payrollCreditCutoffId
    && (!editingTask.payrollCreditCutoffName || cutoff.name === editingTask.payrollCreditCutoffName)
  ));
  if (
    cutoffs.some((cutoff) => cutoff.id === selectedCreditCutoff)
    && (!editingTask
      || selectedCreditCutoff !== editingTask.payrollCreditCutoffId
      || creditCutoffIsActive)
  ) {
    elements.payrollCreditCutoff.value = selectedCreditCutoff;
  } else if (editingTask?.payrollCreditCutoffId) {
    selectCutoffReference(
      elements.payrollCreditCutoff,
      editingTask.payrollCreditCutoffId,
      editingTask.payrollCreditCutoffName,
    );
  } else {
    elements.payrollCreditCutoff.value = currentCutoffId;
  }

  const selectedViewCutoff = elements.taskCutoffFilter.value;
  const viewCutoff = !cutoffViewInitialized
    ? currentCutoffId
    : selectedViewCutoff === ""
      || selectedViewCutoff === "unassigned"
      || cutoffs.some((cutoff) => cutoff.id === selectedViewCutoff)
        ? selectedViewCutoff
        : currentCutoffId;
  elements.taskCutoffFilter.replaceChildren(
    new Option("All Cutoffs", ""),
    new Option("Unassigned cutoff", "unassigned"),
  );
  for (const cutoff of cutoffs) {
    elements.taskCutoffFilter.add(new Option(cutoffLabel(cutoff), cutoff.id));
  }
  elements.taskCutoffFilter.value = viewCutoff;
  cutoffViewInitialized = true;
}

function selectCutoffReference(select, id, name) {
  if (!id) {
    select.value = "";
    return;
  }
  const cutoff = database.payrollCutoffs.find((item) => (
    item.id === id && (!name || item.name === name)
  ));
  if (cutoff) {
    select.value = cutoff.id;
    return;
  }
  const unavailableValue = `unavailable:${id}`;
  if (![...select.options].some((option) => option.value === unavailableValue)) {
    select.add(new Option(`${name || "Unknown cutoff"} (no longer generated)`, unavailableValue));
  }
  select.value = unavailableValue;
}

function renderCutoffList() {
  elements.cutoffList.replaceChildren();
  const cutoffs = [...database.payrollCutoffs].sort((a, b) => (
    b.startDate.localeCompare(a.startDate) || a.name.localeCompare(b.name)
  ));
  const historicalCutoffs = database.cutoffHistory.filter((cutoff) => (
    database.tasks.some((task) => (
      (
        task.cutoffId === cutoff.id
        && (!task.cutoffName || task.cutoffName === cutoff.name)
        && !database.payrollCutoffs.some((active) => active.id === cutoff.id && active.name === cutoff.name)
      )
      || (
        task.payrollCreditCutoffId === cutoff.id
        && (!task.payrollCreditCutoffName || task.payrollCreditCutoffName === cutoff.name)
        && !database.payrollCutoffs.some((active) => active.id === cutoff.id && active.name === cutoff.name)
      )
    ))
  ));
  if (!cutoffs.length && !historicalCutoffs.length) {
    elements.cutoffList.append(emptyMessage("No generated payroll periods."));
    return;
  }
  const currentCutoff = getCurrentCutoff();
  if (cutoffs.length) {
    elements.cutoffList.append(makeElement(
      "p",
      "hint",
      `Current period: ${currentCutoff?.name || "Unavailable"}. Showing the latest ${Math.min(8, cutoffs.length)} of ${cutoffs.length} generated periods.`,
    ));
  }
  for (const cutoff of cutoffs.slice(0, 8)) {
    const card = recordCard();
    card.append(makeElement("strong", "", cutoff.name));
    card.append(makeElement("p", "record-meta", `${cutoff.startDate} to ${cutoff.endDate}`));
    if (cutoff.id === currentCutoff?.id) card.append(makeElement("span", "badge", "Current"));
    appendCutoffUsage(card, cutoff);
    elements.cutoffList.append(card);
  }
  if (historicalCutoffs.length) {
    elements.cutoffList.append(makeElement("h3", "historical-cutoff-heading", "Historical Cutoffs In Use"));
    for (const cutoff of historicalCutoffs) {
      const card = recordCard();
      card.append(makeElement("strong", "", cutoff.name));
      card.append(makeElement("p", "record-meta", `${cutoff.startDate} to ${cutoff.endDate}`));
      card.append(makeElement("span", "badge", "Historical"));
      appendCutoffUsage(card, cutoff);
      elements.cutoffList.append(card);
    }
  }
}

function appendCutoffUsage(card, cutoff) {
  appendUsageDetails(
    card,
    "Tasks using this cutoff",
    database.tasks
      .filter((task) => (
        task.cutoffId === cutoff.id && (!task.cutoffName || task.cutoffName === cutoff.name)
      ))
      .map((task) => `${task.employeeName} — ${statusLabel(task.status)}`),
  );
  appendUsageDetails(
    card,
    "OT credits using this cutoff",
    database.tasks
      .filter((task) => (
        task.payrollCreditCutoffId === cutoff.id
        && (!task.payrollCreditCutoffName || task.payrollCreditCutoffName === cutoff.name)
      ))
      .map((task) => task.employeeName),
  );
}

function renderShiftCalendar() {
  if (!database) return;
  elements.shiftCalendarGrid.replaceChildren();
  const shifts = [...database.shifts].sort((a, b) => new Date(a.startAt) - new Date(b.startAt));
  const shiftsByDate = new Map();
  for (const shift of shifts) {
    const date = toLocalDateInput(new Date(shift.startAt));
    if (!shiftsByDate.has(date)) shiftsByDate.set(date, []);
    shiftsByDate.get(date).push(shift);
  }

  if (calendarView === "month") {
    const first = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
    const last = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 0);
    const start = new Date(first);
    start.setDate(first.getDate() - first.getDay());
    const end = new Date(last);
    end.setDate(last.getDate() + 6 - last.getDay());
    elements.calendarPeriodLabel.textContent = new Intl.DateTimeFormat(undefined, {
      month: "long",
      year: "numeric",
    }).format(calendarDate);
    elements.shiftCalendarGrid.className = "shift-calendar-grid month-view";
    for (let day = 0; day < 7; day += 1) {
      elements.shiftCalendarGrid.append(makeElement(
        "div",
        "calendar-weekday",
        new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(
          new Date(2023, 0, 1 + day),
        ),
      ));
    }
    for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      const day = new Date(date);
      const dateKey = toLocalDateInput(day);
      const cell = makeCalendarDay(day, dateKey);
      cell.classList.toggle("outside-month", day.getMonth() !== calendarDate.getMonth());
      cell.classList.add("calendar-drop-target");
      cell.dataset.calendarDate = dateKey;
      cell.setAttribute("aria-label", new Intl.DateTimeFormat(undefined, {
        dateStyle: "full",
      }).format(day));
      appendShiftCards(cell, shiftsByDate.get(dateKey) || []);
      elements.shiftCalendarGrid.append(cell);
    }
  } else {
    const weekStart = new Date(calendarDate);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
    elements.calendarPeriodLabel.textContent = `${dateLabel.format(weekStart)} – ${dateLabel.format(weekEnd)}, ${weekEnd.getFullYear()}`;
    elements.shiftCalendarGrid.className = "shift-calendar-grid week-view";
    const templates = [...database.shiftTemplates].sort((a, b) => (
      a.startTime.localeCompare(b.startTime) || a.endTime.localeCompare(b.endTime)
    ));

    for (let day = 0; day < 7; day += 1) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + day);
      const dateKey = toLocalDateInput(date);
      const dayCell = makeCalendarDay(date, dateKey, true);
      const dayShifts = shiftsByDate.get(dateKey) || [];
      const assignedTemplateIds = new Set(dayShifts.map((shift) => (
        getShiftTemplateForCalendar(shift)?.id || ""
      )));
      for (const [colorIndex, template] of templates.entries()) {
        const lane = makeCalendarLane(
          formatShiftTemplate(template),
          dateKey,
          template.id,
          true,
          colorIndex % 5,
        );
        appendShiftCards(lane, dayShifts.filter((shift) => (
          getShiftTemplateForCalendar(shift)?.id === template.id
        )), colorIndex % 5);
        dayCell.append(lane);
      }
      if (assignedTemplateIds.has("")) {
        const lane = makeCalendarLane("Other shifts", dateKey, "", false);
        appendShiftCards(lane, dayShifts.filter((shift) => !getShiftTemplateForCalendar(shift)));
        dayCell.append(lane);
      }
      if (!templates.length && !dayCell.querySelector(".calendar-lane")) {
        dayCell.append(makeElement("p", "calendar-no-lanes", "Add allowed shift times in Settings."));
      }
      elements.shiftCalendarGrid.append(dayCell);
    }
  }

  const visibleDates = [...elements.shiftCalendarGrid.querySelectorAll("[data-calendar-date]")];
  const visibleDateKeys = new Set(visibleDates.map((day) => day.dataset.calendarDate));
  if (![...visibleDateKeys].some((date) => (shiftsByDate.get(date) || []).length)) {
    elements.shiftCalendarGrid.append(emptyMessage("No dated shifts in this period."));
  }
  for (const button of [elements.calendarWeekButton, elements.calendarMonthButton]) {
    button.classList.toggle("active", button.dataset.calendarView === calendarView);
  }
}

function makeCalendarDay(date, dateKey, weekView = false) {
  const day = makeElement("section", `calendar-day${weekView ? " week-calendar-day" : ""}`);
  const heading = makeElement("div", "calendar-day-heading");
  heading.append(
    makeElement(
      "strong",
      "",
      new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date),
    ),
    makeElement("span", "", String(date.getDate())),
  );
  if (toLocalDateInput(date) === toLocalDateInput(new Date())) {
    heading.append(makeElement("span", "calendar-today-badge", "Today"));
  }
  day.append(heading);
  if (weekView) day.dataset.calendarDate = dateKey;
  return day;
}

function makeCalendarLane(label, date, templateId, droppable = true, colorIndex = null) {
  const lane = makeElement(
    "div",
    droppable ? "calendar-lane calendar-drop-target" : "calendar-lane",
  );
  lane.dataset.calendarDate = date;
  lane.dataset.calendarTemplateId = templateId;
  if (colorIndex !== null) lane.dataset.shiftColor = String(colorIndex);
  lane.setAttribute("aria-label", `${label}, ${date}`);
  lane.append(makeElement("span", "calendar-lane-label", label));
  return lane;
}

function appendShiftCards(container, shifts, colorIndex = null) {
  for (const shift of shifts) {
    const employee = database.employees.find((person) => person.id === shift.employeeId);
    const card = makeElement("article", "calendar-shift-card");
    card.draggable = true;
    card.dataset.shiftId = shift.id;
    const shiftColorIndex = colorIndex ?? getShiftColorIndex(shift);
    if (shiftColorIndex !== null) card.dataset.shiftColor = String(shiftColorIndex);
    card.append(
      makeElement("strong", "", employee ? fullName(employee) : "Deleted HR employee"),
      makeElement(
        "span",
        "calendar-shift-time",
        `${formatClock(shift.startAt)} – ${formatClock(shift.endAt)}`,
      ),
    );
    if (shift.overtimeEndAt) {
      card.append(makeElement("span", "calendar-shift-overtime", `${formatShiftOvertimeHours(shift)} OT`));
    }
    const actions = makeElement("div", "calendar-card-actions");
    actions.append(
      makeButton("Edit", "secondary", () => editShift(shift)),
      makeButton("Delete", "danger", () => runSafely(() => deleteShift(shift.id))),
    );
    card.append(actions);
    container.append(card);
  }
}

function getShiftColorIndex(shift) {
  const template = getShiftTemplateForCalendar(shift);
  if (!template) return null;
  const templates = [...database.shiftTemplates].sort((a, b) => (
    a.startTime.localeCompare(b.startTime) || a.endTime.localeCompare(b.endTime)
  ));
  const index = templates.findIndex((item) => item.id === template.id);
  return index < 0 ? null : index % 5;
}

function getShiftTemplateForCalendar(shift) {
  const startTime = localTimeValue(new Date(shift.startAt));
  const endTime = localTimeValue(new Date(shift.endAt));
  return database.shiftTemplates.find((template) => template.id === shift.templateId)
    || database.shiftTemplates.find((template) => (
      template.startTime === startTime && template.endTime === endTime
    ));
}

function moveCalendarPeriod(direction) {
  const nextDate = new Date(calendarDate);
  if (calendarView === "week") {
    nextDate.setDate(nextDate.getDate() + direction * 7);
  } else {
    const day = nextDate.getDate();
    nextDate.setDate(1);
    nextDate.setMonth(nextDate.getMonth() + direction);
    const lastDay = new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate();
    nextDate.setDate(Math.min(day, lastDay));
  }
  calendarDate = nextDate;
  renderShiftCalendar();
}

async function setCalendarView(view) {
  if (!["week", "month"].includes(view)) throw new Error("Choose a valid calendar view.");
  calendarView = view;
  renderShiftCalendar();
  await saveCalendarView(view);
}

function handleShiftDragStart(event) {
  const card = event.target.closest(".calendar-shift-card");
  if (!card) return;
  event.dataTransfer.setData("text/plain", card.dataset.shiftId);
  event.dataTransfer.effectAllowed = "move";
}

function handleShiftDragOver(event) {
  const target = event.target.closest(".calendar-drop-target");
  if (!target) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
}

function handleShiftDrop(event) {
  const target = event.target.closest(".calendar-drop-target");
  if (!target) return;
  event.preventDefault();
  const shiftId = event.dataTransfer.getData("text/plain");
  if (!shiftId) return;
  runSafely(() => moveShift(
    shiftId,
    target.dataset.calendarDate,
    target.dataset.calendarTemplateId || null,
  ));
}

function renderShiftTemplateOptions() {
  const selectedTemplate = elements.shiftTemplate.value;
  elements.shiftTemplate.replaceChildren(new Option("Choose a Shift Time", ""));
  const templates = [...database.shiftTemplates].sort((a, b) => (
    a.startTime.localeCompare(b.startTime) || a.endTime.localeCompare(b.endTime)
  ));
  for (const template of templates) {
    elements.shiftTemplate.add(new Option(formatShiftTemplate(template), template.id));
  }
  if (templates.some((template) => template.id === selectedTemplate)) {
    elements.shiftTemplate.value = selectedTemplate;
  }
}

function renderShiftTemplateList() {
  elements.shiftTemplateList.replaceChildren();
  const templates = [...database.shiftTemplates].sort((a, b) => (
    a.startTime.localeCompare(b.startTime) || a.endTime.localeCompare(b.endTime)
  ));
  if (!templates.length) {
    elements.shiftTemplateList.append(emptyMessage("No allowed shift times. Add one to schedule shifts."));
    return;
  }

  for (const template of templates) {
    const card = recordCard();
    card.append(makeElement("strong", "", formatShiftTemplate(template)));
    appendUsageDetails(
      card,
      "Dated shifts using this time",
      database.shifts
        .filter((shift) => getShiftTemplateForCalendar(shift)?.id === template.id)
        .map((shift) => {
          const employee = database.employees.find((person) => person.id === shift.employeeId);
          return `${employee ? fullName(employee) : "Unknown HR employee"} — ${formatDateTime(shift.startAt)}`;
        }),
    );
    const actions = makeElement("div", "record-actions");
    actions.append(
      makeButton("Edit", "secondary", () => {
        elements.shiftTemplateId.value = template.id;
        elements.templateStartTime.value = template.startTime;
        elements.templateEndTime.value = template.endTime;
        elements.saveShiftTemplateButton.textContent = "Save Changes";
        elements.cancelShiftTemplateEdit.hidden = false;
        elements.templateStartTime.focus();
      }),
      makeButton("Delete", "danger", () => runSafely(() => deleteShiftTemplate(template.id))),
    );
    card.append(actions);
    elements.shiftTemplateList.append(card);
  }
}

function renderTasks() {
  elements.taskList.replaceChildren();
  const currentUser = getCurrentUser();
  const tasks = getVisibleTasks();
  const payrollTaskCount = tasks.filter((task) => !task.isAdHoc).length;
  const adHocTaskCount = tasks.length - payrollTaskCount;
  elements.payrollTaskCount.textContent = `Payroll Tasks: ${payrollTaskCount}`;
  elements.adHocTaskCount.textContent = `Ad Hoc Tasks: ${adHocTaskCount}`;

  if (!tasks.length) {
    const message = elements.assignedToMeFilter.checked && !currentUser
      ? "Set the current user from the HR Employees page to view tasks assigned to you."
      : "No task details match the selected filters.";
    elements.taskList.append(emptyMessage(message));
    return;
  }

  for (const task of tasks) {
    const card = recordCard();
    const taskCutoff = getCutoffReference(task.cutoffId, task.cutoffName);
    card.classList.add("task-card");
    card.classList.toggle(
      "is-selected",
      !elements.taskEditorPanel.hidden && task.id === elements.taskId.value,
    );
    card.setAttribute("role", "button");
    card.setAttribute(
      "aria-label",
      `Edit ${task.isAdHoc ? "Ad Hoc Task" : "Task"} For ${task.employeeName}`,
    );
    card.tabIndex = 0;
    card.title = "Click to edit task";
    const heading = makeElement("div", "task-card-heading");
    const employeeName = makeElement("strong", "", task.employeeName);
    employeeName.title = task.employeeName;
    const badges = makeElement("div", "task-card-badges");
    if (task.isAdHoc) {
      badges.append(makeElement("span", "badge ad-hoc-badge", "Ad Hoc"));
    }
    badges.append(makeElement("span", "badge", statusLabel(task.status)));
    heading.append(employeeName, badges);
    card.append(heading);
    const meta = makeElement("div", "task-card-meta");
    const department = makeElement("span", "task-card-meta-value", task.department || "No department");
    department.title = task.department || "No department";
    const cutoff = task.cutoffName
      || taskCutoff?.name
      || (task.isAdHoc ? "No Cutoff" : "Unassigned");
    const cutoffValue = makeElement("span", "task-card-meta-value", cutoff);
    cutoffValue.title = cutoff;
    meta.append(department, cutoffValue);
    card.append(meta);
    card.addEventListener("click", () => toggleTaskEditor(task));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleTaskEditor(task);
      }
    });
    elements.taskList.append(card);
  }
}

function renderTaskAuditDetails(task) {
  elements.taskAuditContent.replaceChildren();
  elements.taskAuditContent.append(makeElement(
    "p",
    "record-meta",
    `Last updated ${formatDateTime(task.updatedAt)} by ${task.updatedBy || "Unknown"}`,
  ));
  if (!task.statusHistory.length) {
    elements.taskAuditContent.append(emptyMessage("No status changes recorded."));
    return;
  }
  const history = makeElement("ol", "task-status-history");
  for (const entry of task.statusHistory) {
    history.append(makeElement(
      "li",
      "",
      `${statusLabel(entry.status)} by ${entry.changedBy} at ${formatDateTime(entry.changedAt)}`,
    ));
  }
  elements.taskAuditContent.append(history);
}

function getVisibleTasks() {
  const currentUser = getCurrentUser();
  const cutoffFilter = elements.taskCutoffFilter.value;
  const statusFilter = elements.taskStatusFilter.value;
  const departmentFilter = elements.taskDepartmentFilter.value;
  return [...database.tasks].filter((task) => {
    if (
      elements.assignedToMeFilter.checked
      && (!currentUser || task.handoffToId !== currentUser.id)
    ) return false;
    if (statusFilter && task.status !== statusFilter) return false;
    if (departmentFilter && task.department !== departmentFilter) return false;
    if (cutoffFilter === "unassigned" && task.cutoffId) return false;
    if (
      cutoffFilter
      && cutoffFilter !== "unassigned"
      && task.cutoffId !== cutoffFilter
      && task.payrollCreditCutoffId !== cutoffFilter
    ) return false;
    return true;
  }).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

async function exportTasks() {
  if (!window.ExcelJS) throw new Error("The Excel workbook library could not be loaded.");
  const visibleTasks = getVisibleTasks();
  const tasks = elements.excludeCompletedOnExport.checked
    ? visibleTasks.filter((task) => task.status !== "completed")
    : visibleTasks;
  const workbook = new window.ExcelJS.Workbook();
  workbook.creator = "HR Shift Handoff";
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet("Tasks");
  worksheet.columns = TASK_EXCEL_HEADERS.map((header) => ({
    header,
    key: header,
    width: Math.min(34, Math.max(14, header.length + 3)),
  }));
  worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  worksheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF005A9E" } };
  worksheet.views = [{ state: "frozen", ySplit: 1 }];
  for (const header of [
    "Created At",
    "Updated At",
    "Completed At",
    "Handoff Shift Start",
    "Handoff Shift End",
  ]) {
    worksheet.getColumn(TASK_EXCEL_HEADERS.indexOf(header) + 1).numFmt = "yyyy-mm-dd hh:mm";
  }

  for (const task of tasks) {
    const taskCutoff = getCutoffReference(task.cutoffId, task.cutoffName);
    const creditCutoff = getCutoffReference(
      task.payrollCreditCutoffId,
      task.payrollCreditCutoffName,
    );
    const values = {
      "Task ID": task.id,
      "Task Type": task.isAdHoc ? "Ad Hoc" : "Client Employee",
      "Employee / Task Name": task.employeeName,
      Department: task.department,
      "Remarks / Notes": task.notes,
      Status: statusLabel(task.status),
      "Task Cutoff": task.cutoffName,
      "Task Cutoff Start": taskCutoff?.startDate || "",
      "Task Cutoff End": taskCutoff?.endDate || "",
      "Created At": task.createdAt ? new Date(task.createdAt) : null,
      "Updated At": task.updatedAt ? new Date(task.updatedAt) : null,
      "Updated By": task.updatedBy,
      "Completed At": task.completedAt ? new Date(task.completedAt) : null,
      "Completed By": task.completedByName,
      "Assigned To": task.handoffToName,
      "Handoff Shift ID": task.handoffShiftId,
      "Handoff Shift Start": task.handoffShiftStartAt ? new Date(task.handoffShiftStartAt) : null,
      "Handoff Shift End": task.handoffShiftEndAt ? new Date(task.handoffShiftEndAt) : null,
      "Handoff Shift Overtime": task.handoffShiftOvertime ? "Yes" : "No",
      "OT Hours": task.overtimeHours,
      "OT Rate": task.overtimeRate,
      "OT Rate Unit": task.overtimeRateUnit,
      "OT Hourly Equivalent": task.overtimeHourlyRate,
      "OT Multiplier": task.overtimeMultiplier,
      "OT Amount": task.overtimeAmount,
      "Credited to Payroll": task.creditedToPayroll ? "Yes" : "No",
      "Payroll Credit Cutoff": task.payrollCreditCutoffName,
      "Payroll Credit Cutoff Start": creditCutoff?.startDate || "",
      "Payroll Credit Cutoff End": creditCutoff?.endDate || "",
      "Status History": JSON.stringify(task.statusHistory),
    };
    worksheet.addRow(TASK_EXCEL_HEADERS.map((header) => values[header]));
  }
  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, tasks.length + 1), column: TASK_EXCEL_HEADERS.length },
  };

  const clientEmployeesWorksheet = workbook.addWorksheet("Client Employees");
  clientEmployeesWorksheet.columns = [
    { header: "Employee Name", key: "name", width: 32 },
    { header: "Department", key: "department", width: 24 },
    { header: "Original Name", key: "originalName", width: 32 },
  ];
  clientEmployeesWorksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  clientEmployeesWorksheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF005A9E" },
  };
  const clientEmployees = [...database.clientEmployees].sort((a, b) => a.name.localeCompare(b.name));
  for (const employee of clientEmployees) {
    clientEmployeesWorksheet.addRow([employee.name, employee.department, employee.name]);
  }
  clientEmployeesWorksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, clientEmployees.length + 1), column: 3 },
  };

  const instructions = workbook.addWorksheet("Instructions");
  instructions.addRows([
    ["HR Task Details Workbook"],
    ["Use one row per task on the Tasks sheet. Choose Client Employee or Ad Hoc in Task Type. Keep the Task ID to update an existing task; leave it blank for a new task."],
    ["Ad Hoc tasks use a free-form Employee / Task Name and may omit Department and Task Cutoff. Ad Hoc names are not added to the client employee roster."],
    ["Assigned To is an HR employee; new tasks default to the current user. For Review tasks are assigned to the selected reviewer and do not require a dated shift."],
    ["Original Name is the import match key for an existing roster record. Keep it unchanged when renaming; leave it blank when adding a new employee."],
    ["Import adds or updates client employees; it does not delete omitted employees. Delete employees from the Client Employees panel."],
    ["Client Employee tasks require Employee / Task Name, Department, Status, and Task Cutoff. Ad Hoc tasks require a name and status; Department and Task Cutoff are optional."],
    [`Allowed statuses: ${TASK_STATUSES.map(statusLabel).join(", ")}.`],
    [`Configured departments: ${database.departments.join(", ")}.`],
    [`Configured occurrence days: ${database.cutoffOccurrenceDays.join(", ")}.`],
    ["The current period is generated from the current date. For 15 and 30, periods run from day 1–15 and day 16–month-end."],
    [`OT amount is OT Hours × hourly-equivalent rate × OT Multiplier, rounded to two decimals. Daily rates divide by ${database.overtimeSettings.hoursPerWorkday} hours per workday; monthly rates divide by ${database.overtimeSettings.workdaysPerMonth} workdays × ${database.overtimeSettings.hoursPerWorkday} hours. OT Hourly Equivalent preserves each saved calculation.`],
    ["To credit OT to payroll, set Credited to Payroll to Yes and choose a configured Payroll Credit Cutoff."],
    ["Dates may be entered as Excel dates or ISO date/time values."],
  ]);
  instructions.getColumn(1).width = 110;
  instructions.getColumn(1).alignment = { wrapText: true, vertical: "top" };
  instructions.getRow(1).font = { bold: true, size: 14 };

  const buffer = await workbook.xlsx.writeBuffer();
  const isTemplate = tasks.length === 0;
  downloadWorkbook(buffer, isTemplate ? "hr-task-template.xlsx" : "hr-task-details.xlsx");
  showToast(isTemplate ? "Excel template and client employee list downloaded." : "Excel task details and client employee list downloaded.");
}

async function importTasks(file) {
  if (!window.ExcelJS) throw new Error("The Excel workbook library could not be loaded.");
  try {
    const workbook = new window.ExcelJS.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const clientEmployeesWorksheet = workbook.getWorksheet("Client Employees");
    const tasksWorksheet = workbook.getWorksheet("Tasks")
      || (!clientEmployeesWorksheet ? workbook.worksheets[0] : null);
    if (!tasksWorksheet && !clientEmployeesWorksheet) {
      throw new Error("The workbook does not contain a Tasks or Client Employees worksheet.");
    }

    const importedTasks = [];
    const seenIds = new Set();
    const rowErrors = [];
    const importedClientEmployees = clientEmployeesWorksheet
      ? parseClientEmployeeWorksheet(clientEmployeesWorksheet, rowErrors)
      : [];

    if (tasksWorksheet) {
      const columns = mapTaskExcelColumns(tasksWorksheet.getRow(1));
      const requiredColumns = ["employeeName", "status"];
      const missingColumns = requiredColumns.filter((name) => !columns.has(name));
      if (missingColumns.length) {
        throw new Error(`Missing required Excel columns: ${missingColumns.join(", ")}.`);
      }

      const taskRows = [];
      for (let rowNumber = 2; rowNumber <= tasksWorksheet.rowCount; rowNumber += 1) {
        const row = tasksWorksheet.getRow(rowNumber);
        if (!isBlankExcelRow(row)) taskRows.push({ row, rowNumber });
      }
      const currentUser = getCurrentUser();
      if (taskRows.length && !currentUser) {
        throw new Error("Set the current HR user from the HR Employees page before importing tasks.");
      }
      for (const { row, rowNumber } of taskRows) {
        try {
          const task = parseTaskExcelRow(row, columns, currentUser);
          if (seenIds.has(task.id)) throw new Error(`Task ID "${task.id}" appears more than once in this workbook.`);
          seenIds.add(task.id);
          importedTasks.push(task);
        } catch (error) {
          rowErrors.push(`Tasks row ${rowNumber}: ${error.message}`);
        }
      }
    }
    if (rowErrors.length) {
      throw new Error(`Import cancelled; no rows were saved.\n${rowErrors.slice(0, 8).join("\n")}`);
    }
    if (!importedTasks.length && !importedClientEmployees.length) {
      throw new Error("The workbook contains no task or client employee rows to import.");
    }

    const next = structuredClone(database);
    for (const task of importedTasks) {
      const index = next.tasks.findIndex((item) => item.id === task.id);
      if (index >= 0) next.tasks[index] = task;
      else next.tasks.push(task);
      if (!clientEmployeesWorksheet && !task.isAdHoc) {
        upsertClientEmployee(next.clientEmployees, task.employeeName, task.department);
      }
      if (task.overtimeHours !== null) {
        next.overtimeSettings.lastUsed = {
          hours: task.overtimeHours,
          rate: task.overtimeRate,
          rateUnit: task.overtimeRateUnit,
          multiplier: task.overtimeMultiplier,
        };
      }
    }
    for (const employee of importedClientEmployees) {
      applyImportedClientEmployee(next, employee);
    }
    await persist(next);
    const importedParts = [];
    if (importedTasks.length) {
      importedParts.push(`${importedTasks.length} task${importedTasks.length === 1 ? "" : "s"}`);
    }
    if (importedClientEmployees.length) {
      importedParts.push(`${importedClientEmployees.length} client employee${importedClientEmployees.length === 1 ? "" : "s"}`);
    }
    showToast(`Imported ${importedParts.join(" and ")}.`);
  } finally {
    elements.taskImportFile.value = "";
  }
}

function parseClientEmployeeWorksheet(worksheet, rowErrors) {
  const columns = mapClientEmployeeExcelColumns(worksheet.getRow(1));
  const missingColumns = ["name", "department"].filter((name) => !columns.has(name));
  if (missingColumns.length) {
    throw new Error(`Client Employees worksheet is missing required columns: ${missingColumns.join(", ")}.`);
  }

  const imported = [];
  const seenNames = new Set();
  const seenOriginalNames = new Set();
  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber);
    if (isBlankExcelRow(row)) continue;
    try {
      const value = (name) => {
        const column = columns.get(name);
        return column ? excelCellValue(row.getCell(column).value) : null;
      };
      const name = String(value("name") ?? "").trim();
      const departmentValue = String(value("department") ?? "").trim();
      const originalName = String(value("originalName") ?? "").trim();
      const department = database.departments.find((item) => (
        item.toLocaleLowerCase() === departmentValue.toLocaleLowerCase()
      ));
      if (!name) throw new Error("Employee Name is required.");
      if (!department) throw new Error(`Department "${departmentValue}" is not configured.`);
      const normalizedName = name.toLocaleLowerCase();
      const normalizedOriginal = (originalName || name).toLocaleLowerCase();
      if (seenNames.has(normalizedName)) throw new Error(`Employee Name "${name}" appears more than once.`);
      if (seenOriginalNames.has(normalizedOriginal)) {
        throw new Error(`Original Name "${originalName || name}" appears more than once.`);
      }
      seenNames.add(normalizedName);
      seenOriginalNames.add(normalizedOriginal);
      imported.push({ name, department, originalName });
    } catch (error) {
      rowErrors.push(`Client Employees row ${rowNumber}: ${error.message}`);
    }
  }
  return imported;
}

function mapClientEmployeeExcelColumns(headerRow) {
  const aliases = {
    clientemployee: "name",
    clientemployeename: "name",
    employeename: "name",
    name: "name",
    department: "department",
    originalname: "originalName",
  };
  const columns = new Map();
  headerRow.eachCell((cell, columnNumber) => {
    const key = String(cell.value || "").trim().toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
    const canonical = aliases[key];
    if (canonical && !columns.has(canonical)) columns.set(canonical, columnNumber);
  });
  return columns;
}

function applyImportedClientEmployee(databaseValue, imported) {
  const existing = imported.originalName
    ? findClientEmployee(databaseValue.clientEmployees, imported.originalName)
    : null;
  if (imported.originalName && !existing) {
    throw new Error(`Original client employee "${imported.originalName}" no longer exists.`);
  }
  const duplicate = findClientEmployee(databaseValue.clientEmployees, imported.name);
  if (existing && duplicate && duplicate !== existing) {
    throw new Error(`Client employee "${imported.name}" conflicts with another employee name.`);
  }
  if (existing) {
    const previousName = existing.name;
    existing.name = imported.name;
    existing.department = imported.department;
    renameClientEmployeeTasks(databaseValue.tasks, previousName, imported.name);
  } else if (duplicate) {
    duplicate.department = imported.department;
  } else {
    databaseValue.clientEmployees.push({
      name: imported.name,
      department: imported.department,
    });
  }
}

function mapTaskExcelColumns(headerRow) {
  const aliases = {
    taskid: "id",
    id: "id",
    tasktype: "taskType",
    employeetaskname: "employeeName",
    adhoc: "taskType",
    otrate: "overtimeRate",
    otrateunit: "overtimeRateUnit",
    othourlyequivalent: "overtimeHourlyRate",
    clientemployee: "employeeName",
    clientemployeename: "employeeName",
    employeename: "employeeName",
    department: "department",
    remarksnotes: "notes",
    remarks: "notes",
    notes: "notes",
    status: "status",
    taskcutoff: "cutoffName",
    cutoff: "cutoffName",
    cutoffname: "cutoffName",
    createdat: "createdAt",
    updatedat: "updatedAt",
    updatedby: "updatedBy",
    completedat: "completedAt",
    completedby: "completedByName",
    assignedto: "handoffToName",
    assignto: "handoffToName",
    reviewer: "handoffToName",
    hrhandoffrecipient: "handoffToName",
    handofftoname: "handoffToName",
    handoffshiftid: "handoffShiftId",
    handoffshiftstart: "handoffShiftStartAt",
    handoffshiftend: "handoffShiftEndAt",
    handoffshiftovertime: "handoffShiftOvertime",
    othours: "overtimeHours",
    othourlyrate: "overtimeRate",
    otmultiplier: "overtimeMultiplier",
    otamount: "overtimeAmount",
    creditedtopayroll: "creditedToPayroll",
    payrollcreditcutoff: "payrollCreditCutoffName",
    statushistory: "statusHistory",
  };
  const columns = new Map();
  headerRow.eachCell((cell, columnNumber) => {
    const key = String(cell.value || "").trim().toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
    const canonical = aliases[key];
    if (canonical && !columns.has(canonical)) columns.set(canonical, columnNumber);
  });
  return columns;
}

function parseTaskExcelRow(row, columns, currentUser) {
  const cell = (name) => {
    const columnNumber = columns.get(name);
    return columnNumber ? excelCellValue(row.getCell(columnNumber).value) : null;
  };
  const text = (name) => {
    const value = cell(name);
    return value === null || value === undefined ? "" : String(value).trim();
  };
  const existingId = text("id");
  const existing = existingId ? database.tasks.find((task) => task.id === existingId) : null;
  const id = existingId || newId();
  const employeeName = text("employeeName");
  const department = text("department");
  const status = text("status").toLocaleLowerCase();
  const cutoffName = text("cutoffName");
  const cutoffDefinitions = [...database.payrollCutoffs, ...database.cutoffHistory];
  const cutoffByName = (name) => cutoffDefinitions.find((item) => (
    item.name.toLocaleLowerCase() === name.toLocaleLowerCase()
  ));
  const taskType = text("taskType").toLocaleLowerCase();
  if (taskType && !["ad hoc", "adhoc", "client employee", "client"].includes(taskType)) {
    throw new Error(`Unknown task type "${text("taskType")}".`);
  }
  const isAdHoc = taskType
    ? taskType === "ad hoc" || taskType === "adhoc"
    : Boolean(existing?.isAdHoc);
  if (!employeeName || (!isAdHoc && (!department || !cutoffName))) {
    throw new Error(isAdHoc
      ? "Ad Hoc Task Name is required."
      : "Client Employee, Department, and Task Cutoff are required.");
  }
  if (!TASK_STATUSES.includes(status)) throw new Error(`Unknown status "${text("status")}".`);
  if (department && !database.departments.some((item) => (
    item.toLocaleLowerCase() === department.toLocaleLowerCase()
  ))) {
    throw new Error(`Department "${department}" is not configured in Settings.`);
  }
  const cutoff = cutoffName
    ? cutoffByName(cutoffName)
    : null;
  if (cutoffName && !cutoff) throw new Error(`Payroll cutoff "${cutoffName}" does not exist in Settings.`);
  if (!isAdHoc && !cutoff) throw new Error(`Payroll cutoff "${cutoffName}" does not exist in Settings.`);

  const overtimeHours = parseExcelNumber(cell("overtimeHours"), "OT Hours");
  const overtimeRate = parseExcelNumber(cell("overtimeRate"), "OT Rate");
  const overtimeMultiplier = parseExcelNumber(cell("overtimeMultiplier"), "OT Multiplier");
  const importedHourlyRate = parseExcelNumber(cell("overtimeHourlyRate"), "OT Hourly Equivalent");
  const importedAmount = parseExcelNumber(cell("overtimeAmount"), "OT Amount");
  const hasOtValues = [
    overtimeHours,
    overtimeRate,
    overtimeMultiplier,
    importedHourlyRate,
  ].some((value) => value !== null);
  if (hasOtValues && [overtimeHours, overtimeRate, overtimeMultiplier].some((value) => value === null)) {
    throw new Error("Enter OT Hours, OT Rate, and OT Multiplier together.");
  }
  const overtimeRateUnit = hasOtValues
    ? text("overtimeRateUnit").toLocaleLowerCase() || "hourly"
    : null;
  if (hasOtValues && !OVERTIME_RATE_UNITS.includes(overtimeRateUnit)) {
    throw new Error("OT Rate Unit must be Hourly, Daily, or Monthly.");
  }
  if (
    hasOtValues
    && (overtimeHours <= 0 || overtimeRate < 0 || overtimeMultiplier <= 0)
  ) {
    throw new Error("OT Hours and OT Multiplier must be positive; OT Rate cannot be negative.");
  }
  const overtimeHourlyRate = hasOtValues
    ? importedHourlyRate ?? convertOvertimeRateToHourly(
      overtimeRate,
      overtimeRateUnit,
      database.overtimeSettings,
      existing,
    )
    : null;
  if (hasOtValues && overtimeHourlyRate < 0) {
    throw new Error("OT Hourly Equivalent cannot be negative.");
  }
  const overtimeAmount = hasOtValues
    ? calculateOvertimeAmount(overtimeHours, overtimeHourlyRate, overtimeMultiplier)
    : null;
  if (importedAmount !== null && (
    overtimeAmount === null || Math.abs(importedAmount - overtimeAmount) > 0.01
  )) {
    throw new Error("OT Amount does not match Hours × Hourly Equivalent × Multiplier.");
  }

  const creditedToPayroll = parseExcelBoolean(cell("creditedToPayroll"));
  const payrollCreditCutoffName = text("payrollCreditCutoffName");
  const payrollCreditCutoff = creditedToPayroll
    ? cutoffByName(payrollCreditCutoffName)
    : null;
  if (creditedToPayroll && !hasOtValues) {
    throw new Error("Enter overtime details before marking them credited to payroll.");
  }
  if (creditedToPayroll && !payrollCreditCutoff) {
    throw new Error("Choose a configured Payroll Credit Cutoff when Credited to Payroll is Yes.");
  }

  const completedAt = status === "completed"
    ? parseExcelDate(cell("completedAt"), "Completed At") || new Date().toISOString()
    : null;
  const handoffToName = text("handoffToName") || existing?.handoffToName || "";
  const handoffEmployee = database.employees.find((employee) => (
    fullName(employee).toLocaleLowerCase() === handoffToName.toLocaleLowerCase()
  ));
  const handoffShiftIdFromFile = text("handoffShiftId");
  const handoffShiftStartAt = parseExcelDate(cell("handoffShiftStartAt"), "Handoff Shift Start");
  const handoffShiftEndAt = parseExcelDate(cell("handoffShiftEndAt"), "Handoff Shift End");
  const handoffShiftOvertime = parseExcelBoolean(cell("handoffShiftOvertime"));
  const handoffShift = database.shifts.find((shift) => (
    shift.id === handoffShiftIdFromFile
    || (handoffEmployee && shift.employeeId === handoffEmployee.id
      && handoffShiftStartAt && shift.startAt === handoffShiftStartAt)
  ));
  if (
    (handoffShiftIdFromFile || handoffShiftStartAt || handoffShiftEndAt)
    && !handoffShift
  ) {
    throw new Error("The task references a dated shift that is not configured.");
  }
  const resolvedHandoffEmployee = handoffEmployee || database.employees.find((employee) => (
    handoffShift && employee.id === handoffShift.employeeId
  ));
  if (handoffToName && !resolvedHandoffEmployee) {
    throw new Error(`Assigned To employee "${handoffToName}" is not configured in HR employees.`);
  }
  const resolvedAssignee = resolvedHandoffEmployee || currentUser;
  const resolvedHandoffToName = resolvedAssignee ? fullName(resolvedAssignee) : handoffToName;

  const completedByName = status === "completed"
    ? text("completedByName") || existing?.completedByName || fullName(currentUser)
    : "";
  const completedBy = database.employees.find((employee) => (
    fullName(employee).toLocaleLowerCase() === completedByName.toLocaleLowerCase()
  ));
  const now = new Date().toISOString();
  const previousHistory = existing?.statusHistory || [];
  const importedHistory = text("statusHistory");
  let statusHistory = previousHistory;
  if (importedHistory) {
    try {
      statusHistory = JSON.parse(importedHistory);
      if (!Array.isArray(statusHistory) || statusHistory.some((entry) => (
        !entry || !TASK_STATUSES.includes(entry.status)
          || !isValidDate(entry.changedAt) || typeof entry.changedBy !== "string"
      ))) {
        throw new Error("invalid status history");
      }
    } catch {
      throw new Error("Status History must contain valid JSON task history.");
    }
  }
  if (
    (!existing || existing.status !== status)
    && statusHistory[statusHistory.length - 1]?.status !== status
  ) {
    statusHistory = [...statusHistory, {
      status,
      changedAt: now,
      changedBy: fullName(currentUser),
    }];
  }

  return {
    ...(existing || {}),
    id,
    isAdHoc,
    employeeName,
    department: database.departments.find((item) => (
      item.toLocaleLowerCase() === department.toLocaleLowerCase()
    )) || "",
    notes: text("notes"),
    status,
    cutoffId: cutoff?.id || null,
    cutoffName: cutoff?.name || "",
    createdAt: parseExcelDate(cell("createdAt"), "Created At") || existing?.createdAt || now,
    updatedAt: now,
    updatedBy: fullName(currentUser),
    completedAt,
    completedById: status === "completed" ? completedBy?.id || existing?.completedById || currentUser.id : null,
    completedByName,
    handoffToId: resolvedAssignee?.id || null,
    handoffToName: resolvedHandoffToName,
    handoffShiftId: handoffShift?.id || null,
    handoffShiftStartAt: handoffShift?.startAt || handoffShiftStartAt,
    handoffShiftEndAt: handoffShift ? effectiveShiftEnd(handoffShift) : handoffShiftEndAt,
    handoffShiftOvertime: handoffShift ? Boolean(handoffShift.overtimeEndAt) : handoffShiftOvertime,
    overtimeHours,
    overtimeRate,
    overtimeRateUnit,
    overtimeHourlyRate,
    overtimeMultiplier,
    overtimeAmount,
    creditedToPayroll,
    payrollCreditCutoffId: payrollCreditCutoff?.id || null,
    payrollCreditCutoffName: payrollCreditCutoff?.name || "",
    statusHistory,
  };
}

function excelCellValue(value) {
  if (value && typeof value === "object") {
    if ("result" in value) return value.result;
    if (Array.isArray(value.richText)) return value.richText.map((part) => part.text).join("");
    if ("text" in value) return value.text;
  }
  return value;
}

function isBlankExcelRow(row) {
  let hasValue = false;
  row.eachCell((cell) => {
    const value = excelCellValue(cell.value);
    if (value !== null && value !== undefined && String(value).trim() !== "") hasValue = true;
  });
  return !hasValue;
}

function parseExcelNumber(value, label) {
  if (value === null || value === undefined || String(value).trim() === "") return null;
  const number = typeof value === "number"
    ? value
    : Number(String(value).replace(/,/g, "").trim());
  if (!Number.isFinite(number)) throw new Error(`${label} must be a number.`);
  return number;
}

function parseExcelBoolean(value) {
  if (value === true || value === 1) return true;
  if (
    value === false
    || value === 0
    || value === null
    || value === undefined
    || (typeof value === "string" && !value.trim())
  ) return false;
  const normalized = String(value).trim().toLocaleLowerCase();
  if (["yes", "true", "1"].includes(normalized)) return true;
  if (["no", "false", "0"].includes(normalized)) return false;
  throw new Error("Credited to Payroll must be Yes or No.");
}

function parseExcelDate(value, label) {
  if (value === null || value === undefined || value === "") return null;
  let date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "number") {
    date = new Date(Math.round((value - 25569) * 86400000));
  } else {
    date = new Date(String(value));
  }
  if (Number.isNaN(date.getTime())) throw new Error(`${label} must be a valid Excel date or ISO date/time.`);
  return date.toISOString();
}

function downloadWorkbook(buffer, filename) {
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderOvertimeFields() {
  const hasSavedOvertime = [
    elements.overtimeHours.value,
    elements.overtimeRate.value,
    elements.overtimeMultiplier.value,
  ].some((value) => value !== "") || elements.overtimeCredited.checked;
  const statusAllowsOvertime = ["in progress", "for review", "completed"].includes(elements.taskStatus.value);
  elements.overtimeFields.hidden = !statusAllowsOvertime && !hasSavedOvertime;
  renderPayrollCreditCutoff();
  renderOvertimeRateGuide();
  updateOvertimeAmount();
}

function renderPayrollCreditCutoff() {
  elements.payrollCreditCutoff.disabled = !elements.overtimeCredited.checked;
}

function renderOvertimeRateGuide() {
  const settings = database?.overtimeSettings;
  if (!settings) return;
  elements.overtimeRateGuide.textContent = {
    hourly: "Hourly rate is used directly.",
    daily: `Hourly equivalent = daily rate ÷ ${settings.hoursPerWorkday} hours per workday.`,
    monthly: `Hourly equivalent = monthly rate ÷ (${settings.workdaysPerMonth} workdays × ${settings.hoursPerWorkday} hours).`,
  }[elements.overtimeRateUnit.value] || "Choose a rate unit.";
}

function convertOvertimeRateToHourly(rate, rateUnit, settings, existingTask) {
  if (
    existingTask
    && existingTask.overtimeRate === rate
    && existingTask.overtimeRateUnit === rateUnit
  ) {
    return existingTask.overtimeHourlyRate;
  }
  if (rateUnit === "hourly") return rate;
  const divisor = rateUnit === "daily"
    ? settings.hoursPerWorkday
    : rateUnit === "monthly"
      ? settings.workdaysPerMonth * settings.hoursPerWorkday
      : null;
  if (!divisor) throw new Error("Choose a valid OT rate unit.");
  return rate / divisor;
}

function calculateOvertimeAmount(hours, hourlyRate, multiplier) {
  return Math.round((hours * hourlyRate * multiplier + Number.EPSILON) * 100) / 100;
}

function updateOvertimeAmount() {
  const values = [
    elements.overtimeHours.value,
    elements.overtimeRate.value,
    elements.overtimeMultiplier.value,
  ];
  if (values.some((value) => value === "")) {
    elements.overtimeAmount.value = "";
    return;
  }
  const [hours, rate, multiplier] = values.map(Number);
  if (![hours, rate, multiplier].every(Number.isFinite) || hours <= 0 || rate < 0 || multiplier <= 0) {
    elements.overtimeAmount.value = "";
    return;
  }
  const existingTask = database.tasks.find((task) => task.id === elements.taskId.value);
  const hourlyRate = convertOvertimeRateToHourly(
    rate,
    elements.overtimeRateUnit.value,
    database.overtimeSettings,
    existingTask,
  );
  elements.overtimeAmount.value = calculateOvertimeAmount(hours, hourlyRate, multiplier).toFixed(2);
}

function restoreLastUsedOvertime() {
  const lastUsed = database.overtimeSettings.lastUsed;
  elements.overtimeHours.value = lastUsed.hours ?? "";
  elements.overtimeRate.value = lastUsed.rate ?? "";
  elements.overtimeRateUnit.value = lastUsed.rateUnit || "hourly";
  elements.overtimeMultiplier.value = lastUsed.multiplier ?? "";
}

function editTask(task) {
  showPanel("tasksPanel");
  openTaskEditor();
  elements.taskAuditDetails.hidden = false;
  elements.taskAuditDetails.open = false;
  elements.taskId.value = task.id;
  elements.isAdHocTask.checked = Boolean(task.isAdHoc);
  elements.taskEmployeeName.value = task.employeeName;
  elements.taskDepartment.value = task.department || "";
  updateTaskFormMode();
  updateTaskEmployeeSelection(false);
  elements.taskStatus.value = task.status;
  selectCutoffReference(elements.taskCutoff, task.cutoffId, task.cutoffName);
  elements.taskNotes.value = task.notes;
  elements.overtimeHours.value = task.overtimeHours ?? "";
  elements.overtimeRate.value = task.overtimeRate ?? "";
  elements.overtimeRateUnit.value = task.overtimeRateUnit || "hourly";
  elements.overtimeMultiplier.value = task.overtimeMultiplier ?? "";
  elements.overtimeAmount.value = task.overtimeAmount ?? "";
  elements.overtimeCredited.checked = task.creditedToPayroll;
  selectCutoffReference(
    elements.payrollCreditCutoff,
    task.payrollCreditCutoffId,
    task.payrollCreditCutoffName,
  );
  elements.taskFormHeading.textContent = "Edit Task";
  elements.saveTaskButton.textContent = "Save Changes";
  elements.cancelTaskEdit.hidden = false;
  const assignee = database.employees.find((employee) => (
    employee.id === task.handoffToId
    || fullName(employee).toLocaleLowerCase() === task.handoffToName.toLocaleLowerCase()
  ));
  renderTaskAssigneeOptions(assignee?.id || "");
  renderOvertimeFields();
  renderTaskAuditDetails(task);
  renderTasks();
  elements.taskEmployeeName.focus();
}

function toggleTaskEditor(task) {
  if (!elements.taskEditorPanel.hidden && elements.taskId.value === task.id) {
    closeTaskEditor();
    return;
  }
  editTask(task);
}

function resetTaskForm() {
  elements.taskForm.reset();
  elements.taskAuditDetails.hidden = true;
  elements.taskAuditDetails.open = false;
  elements.taskAuditContent.replaceChildren();
  elements.taskId.value = "";
  elements.taskCutoff.value = getCurrentCutoff()?.id || "";
  elements.payrollCreditCutoff.value = getCurrentCutoff()?.id || "";
  elements.overtimeRateUnit.value = "hourly";
  elements.taskFormHeading.textContent = "Add Task";
  elements.saveTaskButton.textContent = "Save Task";
  elements.cancelTaskEdit.hidden = true;
  updateTaskFormMode();
  renderOvertimeFields();
  renderTaskAssigneeOptions("");
  if (database) renderTasks();
}

function editShift(shift) {
  elements.shiftId.value = shift.id;
  elements.shiftEmployee.value = shift.employeeId;
  elements.shiftDate.value = toLocalDateInput(new Date(shift.startAt));
  const startTime = localTimeValue(new Date(shift.startAt));
  const endTime = localTimeValue(new Date(shift.endAt));
  const template = database.shiftTemplates.find((item) => item.id === shift.templateId)
    || database.shiftTemplates.find((item) => (
      item.startTime === startTime && item.endTime === endTime
    ));
  if (!template) {
    const retainedOption = new Option(
      `Existing shift time: ${formatClock(shift.startAt)} – ${formatClock(shift.endAt)}`,
      `retained:${shift.id}`,
    );
    elements.shiftTemplate.add(retainedOption);
  }
  elements.shiftTemplate.value = template?.id || `retained:${shift.id}`;
  elements.shiftOvertimeHours.value = shift.overtimeEndAt
    ? overtimeHoursForShift(shift).toFixed(6).replace(/0+$/, "").replace(/\.$/, "")
    : "";
  elements.shiftDialogTitle.textContent = "Edit Dated Shift";
  elements.saveShiftButton.textContent = "Save Changes";
  elements.cancelShiftEdit.hidden = false;
  elements.shiftDialog.showModal();
}

function openShiftDialog() {
  resetShiftForm();
  elements.shiftDate.value = toLocalDateInput(calendarDate);
  elements.shiftDialogTitle.textContent = "Add Dated Shift";
  elements.shiftDialog.showModal();
}

async function toggleCalendarFullscreen() {
  if (document.fullscreenElement === elements.appRoot) {
    await document.exitFullscreen();
    return;
  }
  if (typeof elements.appRoot.requestFullscreen !== "function") {
    throw new Error("Full screen is not available in this browser.");
  }
  await elements.appRoot.requestFullscreen();
}

function updateCalendarFullscreenButton() {
  const isFullscreen = document.fullscreenElement === elements.appRoot;
  elements.calendarFullscreenButton.textContent = isFullscreen
    ? "Exit Full Screen"
    : "Maximize Calendar";
  elements.calendarFullscreenButton.setAttribute("aria-pressed", String(isFullscreen));
}

function statusLabel(status) {
  return {
    "to do": "To Do",
    "in progress": "In Progress",
    "for review": "For Review",
    completed: "Completed",
  }[status] || status;
}

function resetEmployeeForm() {
  elements.employeeForm.reset();
  elements.employeeId.value = "";
  elements.employeeFirstName.value = "";
  elements.employeeLastName.value = "";
  elements.employeeFormHeading.textContent = "Add HR Employee";
  elements.saveEmployeeButton.textContent = "Add HR Employee";
  elements.cancelEmployeeEdit.hidden = true;
}

function resetDepartmentForm() {
  elements.departmentForm.reset();
  elements.departmentId.value = "";
  elements.saveDepartmentButton.textContent = "Add Department";
  elements.cancelDepartmentEdit.hidden = true;
}

function resetShiftForm() {
  elements.shiftForm.reset();
  elements.shiftId.value = "";
  elements.shiftDate.value = toLocalDateInput(calendarDate);
  elements.saveShiftButton.textContent = "Add Shift";
  elements.shiftDialogTitle.textContent = "Add Dated Shift";
  elements.cancelShiftEdit.hidden = true;
  if (database) renderShiftTemplateOptions();
  if (elements.shiftDialog.open) elements.shiftDialog.close();
}

function showPanel(panelId) {
  if (panelId !== "tasksPanel" && !elements.taskEditorPanel.hidden) closeTaskEditor(false);
  if (panelId !== "employeesPanel" && !elements.employeeEditorPanel.hidden) {
    closeEmployeeEditor(false);
  }
  if (panelId !== "clientEmployeesPanel" && !elements.clientEmployeeEditorPanel.hidden) {
    closeClientEmployeeEditor(false);
  }
  for (const panel of elements.panels) panel.hidden = panel.id !== panelId;
  for (const button of elements.navigationButtons) {
    button.classList.toggle("active", button.dataset.panel === panelId);
  }
}

function isEligibleShift(shift, currentUserId, completedAt) {
  return shift.employeeId !== currentUserId
    && new Date(effectiveShiftEnd(shift)) > completedAt;
}

function effectiveShiftEnd(shift) {
  return shift.overtimeEndAt || shift.endAt;
}

function taskUsesShift(task, shift) {
  return task.handoffShiftId === shift.id
    || (
      task.handoffShiftStartAt === shift.startAt
      && task.handoffShiftEndAt === effectiveShiftEnd(shift)
    );
}

function overtimeHoursForShift(shift) {
  return shift.overtimeEndAt
    ? (new Date(shift.overtimeEndAt).getTime() - new Date(shift.endAt).getTime()) / 3600000
    : 0;
}

function formatShiftOvertimeHours(shift) {
  return `${Number(overtimeHoursForShift(shift).toFixed(2))} h`;
}

function getCurrentUser() {
  return database?.employees.find((employee) => employee.id === database.currentUserId);
}

function sameName(employee, firstName, lastName) {
  return employee.firstName.trim().toLocaleLowerCase() === firstName.toLocaleLowerCase()
    && employee.lastName.trim().toLocaleLowerCase() === lastName.toLocaleLowerCase();
}

function fullName(employee) {
  return `${employee.firstName} ${employee.lastName}`;
}

function parseLocalDateTime(value, label) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw new Error(`Enter a valid ${label}.`);
  return date;
}

function isValidDate(value) {
  return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
}

function isValidDateOnly(value) {
  return typeof value === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(new Date(`${value}T00:00:00`).getTime())
    && toLocalDateInput(new Date(`${value}T00:00:00`)) === value;
}

function isValidTime(value) {
  if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) return false;
  const [hours, minutes] = value.split(":").map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

function parseNumberField(value, label) {
  const number = Number(value);
  if (!value || !Number.isFinite(number)) throw new Error(`Enter a valid ${label}.`);
  return number;
}

function combineDateAndTime(dateValue, timeValue, label) {
  if (!dateValue || !isValidTime(timeValue)) throw new Error(`Enter a valid ${label}.`);
  const date = new Date(`${dateValue}T${timeValue}:00`);
  if (Number.isNaN(date.getTime())) throw new Error(`Enter a valid ${label}.`);
  return date;
}

function formatShiftTemplate(template) {
  return `${formatClock(`2000-01-01T${template.startTime}:00`)} – ${formatClock(`2000-01-01T${template.endTime}:00`)}`;
}

function cutoffLabel(cutoff) {
  return cutoff.name;
}

function formatClock(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function localTimeValue(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toLocalDateInput(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toLocalDateTimeInput(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function newId() {
  return crypto.randomUUID();
}

function recordCard() {
  return makeElement("article", "record-card");
}

function emptyMessage(text) {
  return makeElement("p", "empty-message", text);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function appendUsageDetails(container, label, entries) {
  if (!entries.length) return;
  const details = makeElement("details", "record-usage-details");
  details.append(makeElement("summary", "", `${label} (${entries.length})`));
  const list = makeElement("ul", "record-usage-list");
  for (const entry of entries) {
    list.append(makeElement("li", "", entry));
  }
  details.append(list);
  container.append(details);
}

function makeButton(text, className, action) {
  const button = makeElement("button", className, text);
  button.type = "button";
  button.addEventListener("click", action);
  return button;
}

function runSafely(action) {
  action().catch((error) => showToast(error.message || String(error), true));
}

function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", isError);
  elements.toast.classList.add("visible");
  toastTimer = setTimeout(() => elements.toast.classList.remove("visible"), 5000);
}
