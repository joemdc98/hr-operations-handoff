const STORAGE_DATABASE = "localFolderConnector";
const STORAGE_STORE = "settings";
const DIRECTORY_KEY = "selectedDirectory";
const CALENDAR_VIEW_KEY = "calendarView";
const TASK_FILTER_STATE_KEY = "taskFilterState";
const USER_PREFERENCES_KEY = "userPreferences";
const OT_EARNINGS_STATE_KEY = "otEarningsInputs";
const DATA_FILE_NAME = "hr-shift-handoff.json";
const DATA_VERSION = 14;
const CUTOFF_BACKUP_FORMAT = "hr-shift-handoff-cutoff";
const CUTOFF_BACKUP_VERSION = 1;
const DEFAULT_OT_REPORT_TEMPLATE = [
  "Rendered OT Report",
  "Client: {{client}}",
  "Cutoff: {{cutoff}} ({{startDate}} to {{endDate}})",
  "HR Representative: {{currentUser}}",
  "",
  "{{entries}}",
  "",
  "Total OT hours: {{totalHours}}",
].join("\n");
const TASK_STATUSES = ["to do", "in progress", "for review", "completed"];
const OVERTIME_RATE_UNITS = ["hourly", "daily", "monthly"];
const RESIGNED_CLEARANCE_STATUSES = ["pending", "in-progress", "cleared"];
const RESIGNED_FINAL_PAY_STATUSES = ["pending", "computed", "released"];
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
  chooseFolder: document.getElementById("chooseFolderButton"),
  navigation: document.getElementById("appNavigation"),
  panels: [...document.querySelectorAll(".panel")],
  navigationButtons: [...document.querySelectorAll("[data-panel]")],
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
  clientEmployeePosition: document.getElementById("clientEmployeePosition"),
  clientEmployeeSearch: document.getElementById("clientEmployeeSearch"),
  clientEmployeeDepartmentFilter: document.getElementById("clientEmployeeDepartmentFilter"),
  clientEmployeeWorkspace: document.getElementById("clientEmployeeWorkspace"),
  clientEmployeeFiltersDetails: document.getElementById("clientEmployeeFiltersDetails"),
  clientEmployeeFiltersSummary: document.getElementById("clientEmployeeFiltersSummary"),
  clientEmployeeEditorPanel: document.getElementById("clientEmployeeEditorPanel"),
  clientEmployeeFormHeading: document.getElementById("clientEmployeeFormHeading"),
  addClientEmployeeButton: document.getElementById("addClientEmployeeButton"),
  clientEmployeeImportFile: document.getElementById("clientEmployeeImportFile"),
  importClientEmployeesButton: document.getElementById("importClientEmployeesButton"),
  exportClientEmployeesButton: document.getElementById("exportClientEmployeesButton"),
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
  trackerCutoffSelect: document.getElementById("trackerCutoffSelect"),
  trackerCutoffForm: document.getElementById("trackerCutoffForm"),
  trackerCutoffStart: document.getElementById("trackerCutoffStart"),
  trackerCutoffEnd: document.getElementById("trackerCutoffEnd"),
  cutoffReadOnlyBadge: document.getElementById("cutoffReadOnlyBadge"),
  completeVisibleTrackerEmployeesButton: document.getElementById("completeVisibleTrackerEmployeesButton"),
  resetTrackerCutoffButton: document.getElementById("resetTrackerCutoffButton"),
  deleteTrackerCutoffButton: document.getElementById("deleteTrackerCutoffButton"),
  completeCutoffCheckbox: document.getElementById("completeCutoffCheckbox"),
  cutoffCompletionDialog: document.getElementById("cutoffCompletionDialog"),
  cutoffCompletionSummary: document.getElementById("cutoffCompletionSummary"),
  confirmCutoffCompletionButton: document.getElementById("confirmCutoffCompletionButton"),
  cancelCutoffCompletionButton: document.getElementById("cancelCutoffCompletionButton"),
  trackerStatusFilter: document.getElementById("trackerStatusFilter"),
  trackerEmployeeSearch: document.getElementById("trackerEmployeeSearch"),
  trackerDepartmentFilter: document.getElementById("trackerDepartmentFilter"),
  trackerCompletionCount: document.getElementById("trackerCompletionCount"),
  trackerEmployeeList: document.getElementById("trackerEmployeeList"),
  cutoffBackupFile: document.getElementById("cutoffBackupFile"),
  exportCutoffBackupButton: document.getElementById("exportCutoffBackupButton"),
  importCutoffBackupButton: document.getElementById("importCutoffBackupButton"),
  generateHandoffButton: document.getElementById("generateHandoffButton"),
  copyHandoffButton: document.getElementById("copyHandoffButton"),
  handoffSummaryOutput: document.getElementById("handoffSummaryOutput"),
  userSettingsForm: document.getElementById("userSettingsForm"),
  currentUserName: document.getElementById("currentUserName"),
  currentUserInitials: document.getElementById("currentUserInitials"),
  departmentForm: document.getElementById("departmentForm"),
  departmentFormHeading: document.getElementById("departmentFormHeading"),
  departmentId: document.getElementById("departmentId"),
  departmentName: document.getElementById("departmentName"),
  saveDepartmentButton: document.getElementById("saveDepartmentButton"),
  cancelDepartmentEditButton: document.getElementById("cancelDepartmentEditButton"),
  departmentList: document.getElementById("departmentList"),
  defaultReminderHours: document.getElementById("defaultReminderHours"),
  defaultCutoffStartDay: document.getElementById("defaultCutoffStartDay"),
  daysPerCutoff: document.getElementById("daysPerCutoff"),
  hrLogUserMessage: document.getElementById("hrLogUserMessage"),
  hrOvertimeForm: document.getElementById("hrOvertimeForm"),
  hrOvertimeTotal: document.getElementById("hrOvertimeTotal"),
  hrOvertimeId: document.getElementById("hrOvertimeId"),
  hrOvertimeDate: document.getElementById("hrOvertimeDate"),
  hrOvertimeHours: document.getElementById("hrOvertimeHours"),
  hrOvertimeNote: document.getElementById("hrOvertimeNote"),
  saveHrOvertimeButton: document.getElementById("saveHrOvertimeButton"),
  cancelHrOvertimeEdit: document.getElementById("cancelHrOvertimeEdit"),
  hrOvertimeList: document.getElementById("hrOvertimeList"),
  hrLogReadOnlyBadge: document.getElementById("hrLogReadOnlyBadge"),
  hrLogReadOnlyMessage: document.getElementById("hrLogReadOnlyMessage"),
  hrOvertimePreviousButton: document.getElementById("hrOvertimePreviousButton"),
  hrOvertimeTodayButton: document.getElementById("hrOvertimeTodayButton"),
  hrOvertimeNextButton: document.getElementById("hrOvertimeNextButton"),
  hrOvertimePeriodLabel: document.getElementById("hrOvertimePeriodLabel"),
  hrOvertimeWeekGrid: document.getElementById("hrOvertimeWeekGrid"),
  otEarningsHours: document.getElementById("otEarningsHours"),
  otEarningsRate: document.getElementById("otEarningsRate"),
  otEarningsRateUnit: document.getElementById("otEarningsRateUnit"),
  otEarningsMultiplier: document.getElementById("otEarningsMultiplier"),
  otEarningsAmount: document.getElementById("otEarningsAmount"),
  clearOtEarningsButton: document.getElementById("clearOtEarningsButton"),
  openOtReportPreviewButton: document.getElementById("openOtReportPreviewButton"),
  otReportPreviewDialog: document.getElementById("otReportPreviewDialog"),
  closeOtReportPreviewButton: document.getElementById("closeOtReportPreviewButton"),
  otReportPreview: document.getElementById("otReportPreview"),
  resignedEmployeeForm: document.getElementById("resignedEmployeeForm"),
  resignedEmployeeFormHeading: document.getElementById("resignedEmployeeFormHeading"),
  resignedEmployeeId: document.getElementById("resignedEmployeeId"),
  resignedEmployeeName: document.getElementById("resignedEmployeeName"),
  resignedEmployeeNameSuggestions: document.getElementById("resignedEmployeeNameSuggestions"),
  clearResignedEmployeeNameButton: document.getElementById("clearResignedEmployeeNameButton"),
  resignedClearanceStatus: document.getElementById("resignedClearanceStatus"),
  resignedFinalPayStatus: document.getElementById("resignedFinalPayStatus"),
  resignedEmployeeNotes: document.getElementById("resignedEmployeeNotes"),
  saveResignedEmployeeButton: document.getElementById("saveResignedEmployeeButton"),
  cancelResignedEmployeeEdit: document.getElementById("cancelResignedEmployeeEdit"),
  resignedEmployeeList: document.getElementById("resignedEmployeeList"),
  resignedClientIndicator: document.getElementById("resignedClientIndicator"),
  hrScheduleForm: document.getElementById("hrScheduleForm"),
  hrScheduleId: document.getElementById("hrScheduleId"),
  hrScheduleDate: document.getElementById("hrScheduleDate"),
  hrScheduleShiftLabel: document.getElementById("hrScheduleShiftLabel"),
  hrScheduleType: document.getElementById("hrScheduleType"),
  hrScheduleStatus: document.getElementById("hrScheduleStatus"),
  hrScheduleRemindAfterHours: document.getElementById("hrScheduleRemindAfterHours"),
  saveHrScheduleButton: document.getElementById("saveHrScheduleButton"),
  cancelHrScheduleEdit: document.getElementById("cancelHrScheduleEdit"),
  hrScheduleList: document.getElementById("hrScheduleList"),
  hrSchedulePreviousButton: document.getElementById("hrSchedulePreviousButton"),
  hrScheduleTodayButton: document.getElementById("hrScheduleTodayButton"),
  hrScheduleNextButton: document.getElementById("hrScheduleNextButton"),
  hrSchedulePeriodLabel: document.getElementById("hrSchedulePeriodLabel"),
  hrScheduleWeekButton: document.getElementById("hrScheduleWeekButton"),
  hrScheduleMonthButton: document.getElementById("hrScheduleMonthButton"),
  hrScheduleCalendarGrid: document.getElementById("hrScheduleCalendarGrid"),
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
  toast: document.getElementById("toast"),
  followUpToast: document.getElementById("followUpToast"),
  followUpToastMessage: document.getElementById("followUpToastMessage"),
  dismissFollowUpToastButton: document.getElementById("dismissFollowUpToastButton"),
};

let directoryHandle;
let database;
let cutoffViewInitialized = false;
let savedTaskFilterState;
let taskFilterStateInitialized = false;
let toastTimer;
let visibleFollowUpToastKey = "";
let dismissedFollowUpToastKey = "";
let calendarView = "week";
let calendarDate = new Date();
let activeClientEmployeeSuggestionIndex = -1;
let selectedTrackerCutoffId = "";
let cutoffCompletionPendingId = "";
const openTrackerSickSections = new Set();
let currentUserProfile = { name: "", initials: "" };
let defaultReminderHours = 24;
let defaultCutoffStartDay = 1;
let daysPerCutoff = 15;
let userPreferences = {
  currentUser: { name: "", initials: "" },
  reminderHours: 24,
  defaultCutoffStartDay: 1,
  daysPerCutoff: 15,
  scheduleCalendarView: "week",
};
let otEarningsInputState = { hours: "", rate: "", rateUnit: "hourly", multiplier: "" };
let otEarningsSaveTimer;
let hrOvertimeCalendarDate = new Date();
let hrScheduleCalendarDate = new Date();
let hrScheduleCalendarView = "week";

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
elements.importClientEmployeesButton.addEventListener("click", () => (
  elements.clientEmployeeImportFile.click()
));
elements.clientEmployeeImportFile.addEventListener("change", () => {
  const file = elements.clientEmployeeImportFile.files[0];
  if (file) runSafely(() => importClientEmployees(file));
});
elements.exportClientEmployeesButton.addEventListener("click", () => (
  runSafely(exportClientEmployees)
));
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
elements.trackerCutoffSelect.addEventListener("change", () => {
  selectedTrackerCutoffId = elements.trackerCutoffSelect.value;
  renderCutoffTracker();
  renderClientEmployeeList();
  renderMyHrLog();
  renderResignedEmployees();
  renderHandoffPreview();
});
elements.trackerCutoffStart.addEventListener("change", updateCutoffEndFromStart);
elements.trackerCutoffForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(createTrackerCutoff);
});
elements.completeCutoffCheckbox.addEventListener("change", () => {
  const cycle = database?.cutoffCycles.find((item) => item.id === selectedTrackerCutoffId);
  if (!elements.completeCutoffCheckbox.checked) {
    if (!isCutoffCompleted(cycle)) return;
    runSafely(async () => {
      try {
        await unmarkTrackerCutoffCompleted(cycle.id);
      } catch (error) {
        elements.completeCutoffCheckbox.checked = isCutoffCompleted(
          database?.cutoffCycles.find((item) => item.id === cycle.id),
        );
        throw error;
      }
    });
    return;
  }
  runSafely(async () => {
    try {
      await markTrackerCutoffCompleted();
    } catch (error) {
      elements.completeCutoffCheckbox.checked = isCutoffCompleted(
        database?.cutoffCycles.find((item) => item.id === selectedTrackerCutoffId),
      );
      throw error;
    }
  });
});
elements.confirmCutoffCompletionButton.addEventListener("click", () => {
  runSafely(async () => {
    try {
      await confirmTrackerCutoffCompleted();
    } catch (error) {
      elements.completeCutoffCheckbox.checked = isCutoffCompleted(
        database?.cutoffCycles.find((item) => item.id === cutoffCompletionPendingId),
      );
      throw error;
    }
  });
});
elements.cancelCutoffCompletionButton.addEventListener("click", closeCutoffCompletionDialog);
elements.exportCutoffBackupButton.addEventListener("click", () => runSafely(exportActiveCutoffBackup));
elements.importCutoffBackupButton.addEventListener("click", () => elements.cutoffBackupFile.click());
elements.resetTrackerCutoffButton.addEventListener("click", () => (
  runSafely(resetSelectedCutoffTracking)
));
elements.completeVisibleTrackerEmployeesButton.addEventListener("click", () => (
  runSafely(completeVisibleTrackerEmployees)
));
elements.deleteTrackerCutoffButton.addEventListener("click", () => (
  runSafely(deleteSelectedTrackerCutoff)
));
elements.cutoffBackupFile.addEventListener("change", () => {
  const file = elements.cutoffBackupFile.files[0];
  if (file) runSafely(() => importActiveCutoffBackup(file));
});
elements.trackerStatusFilter.addEventListener("change", renderCutoffTracker);
elements.trackerEmployeeSearch.addEventListener("input", renderCutoffTracker);
elements.trackerDepartmentFilter.addEventListener("change", renderCutoffTracker);
elements.trackerEmployeeList.addEventListener("change", (event) => {
  const field = event.target;
  if (!field.dataset.trackerField) return;
  runSafely(() => saveTrackerField(field));
});
elements.generateHandoffButton.addEventListener("click", () => runSafely(generateHandoffPreview));
elements.copyHandoffButton.addEventListener("click", () => runSafely(copyHandoffSummary));
elements.userSettingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveUserSettings);
});
elements.departmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveDepartment);
});
elements.cancelDepartmentEditButton.addEventListener("click", resetDepartmentForm);
elements.hrOvertimeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveHrOvertime);
});
elements.hrOvertimeHours.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  elements.hrOvertimeForm.requestSubmit();
});
elements.hrOvertimeDate.addEventListener("change", renderMyHrLog);
elements.cancelHrOvertimeEdit.addEventListener("click", resetHrOvertimeForm);
elements.hrOvertimePreviousButton.addEventListener("click", () => moveHrOvertimeWeek(-1));
elements.hrOvertimeTodayButton.addEventListener("click", () => {
  hrOvertimeCalendarDate = new Date();
  renderHrOvertimeWeekCalendar(database.hrOtEntries);
});
elements.hrOvertimeNextButton.addEventListener("click", () => moveHrOvertimeWeek(1));
for (const field of [
  elements.otEarningsHours,
  elements.otEarningsRate,
  elements.otEarningsRateUnit,
  elements.otEarningsMultiplier,
]) {
  field.addEventListener("input", handleOtEarningsInput);
  field.addEventListener("change", handleOtEarningsInput);
}
elements.clearOtEarningsButton.addEventListener("click", () => runSafely(clearOtEarningsInputs));
elements.hrScheduleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveHrSchedule);
});
elements.cancelHrScheduleEdit.addEventListener("click", resetHrScheduleForm);
elements.hrSchedulePreviousButton.addEventListener("click", () => moveHrSchedulePeriod(-1));
elements.hrScheduleTodayButton.addEventListener("click", () => {
  hrScheduleCalendarDate = new Date();
  renderHrScheduleCalendar();
});
elements.hrScheduleNextButton.addEventListener("click", () => moveHrSchedulePeriod(1));
elements.hrScheduleWeekButton.addEventListener("click", () => runSafely(() => setHrScheduleCalendarView("week")));
elements.hrScheduleMonthButton.addEventListener("click", () => runSafely(() => setHrScheduleCalendarView("month")));
elements.openOtReportPreviewButton.addEventListener("click", () => {
  elements.otReportPreviewDialog.showModal();
});
elements.closeOtReportPreviewButton.addEventListener("click", () => {
  elements.otReportPreviewDialog.close();
});
elements.resignedEmployeeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  runSafely(saveResignedEmployee);
});
elements.cancelResignedEmployeeEdit.addEventListener("click", resetResignedEmployeeForm);
elements.resignedEmployeeName.addEventListener("input", handleResignedEmployeeNameInput);
elements.clearResignedEmployeeNameButton.addEventListener("click", clearResignedEmployeeName);
elements.dismissFollowUpToastButton.addEventListener("click", () => {
  dismissedFollowUpToastKey = visibleFollowUpToastKey;
  visibleFollowUpToastKey = "";
  elements.followUpToast.hidden = true;
  elements.followUpToast.classList.remove("visible");
});
initialize();

async function initialize() {
  try {
    calendarView = await readSavedCalendarView();
    savedTaskFilterState = await readSavedTaskFilterState();
    userPreferences = await readSavedUserPreferences();
    currentUserProfile = userPreferences.currentUser;
    defaultReminderHours = userPreferences.reminderHours;
    defaultCutoffStartDay = userPreferences.defaultCutoffStartDay;
    daysPerCutoff = userPreferences.daysPerCutoff;
    hrScheduleCalendarView = userPreferences.scheduleCalendarView;
    elements.currentUserName.value = currentUserProfile.name;
    elements.currentUserInitials.value = currentUserProfile.initials;
    elements.defaultReminderHours.value = String(defaultReminderHours);
    elements.defaultCutoffStartDay.value = String(defaultCutoffStartDay);
    elements.daysPerCutoff.value = String(daysPerCutoff);
    elements.hrScheduleRemindAfterHours.value = String(defaultReminderHours);
    otEarningsInputState = normalizeOtEarningsInputs(
      await readLocalPreference(OT_EARNINGS_STATE_KEY),
    );
    applyOtEarningsInputs();
    directoryHandle = await readSavedDirectory();
    renderFolderContext();
    if (!directoryHandle) return;

    elements.selectedFolder.textContent = `${directoryHandle.name} / ${DATA_FILE_NAME}`;
    const permission = await directoryHandle.queryPermission({ mode: "readwrite" });
    if (permission !== "granted") {
      elements.status.textContent = "Folder access expired. Choose the folder again.";
      showPanel("settingsPanel");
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
    renderFolderContext();
    await loadDatabaseFromFolder();
  } catch (error) {
    if (error.name !== "AbortError") {
      elements.navigation.hidden = true;
      showPanel("settingsPanel");
      elements.status.textContent = "Could not open the selected folder";
      showToast(error.message, true);
    }
  } finally {
    elements.chooseFolder.disabled = false;
  }
}

async function loadDatabaseFromFolder() {
  database = undefined;
  selectedTrackerCutoffId = "";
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
    removeEmptyGeneratedTrackerCycles(database);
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
    removeEmptyGeneratedTrackerCycles(database);
    validateDatabase(database);
    cutoffScheduleUpdated = savedBeforeRefresh !== JSON.stringify(database);
    if (needsMigration || cutoffScheduleUpdated) {
      await writeDatabaseFile(database, fileHandle);
    }
  }

  elements.navigation.hidden = false;
  renderApplication();
  showPanel("cutoffTrackerPanel");
  elements.status.textContent = currentUserProfile.name
    ? currentUserProfileLabel()
    : createdDatabase
      ? `New database created in ${directoryHandle.name}. Set Current User in Settings to begin.`
      : "Set Current User in Settings to begin.";
  if (cutoffScheduleUpdated) {
    showToast("Cutoff schedule refreshed. Existing task and OT cutoff assignments were preserved.");
  }
}

function createEmptyDatabase() {
  return {
    version: DATA_VERSION,
    currentUserId: null,
    employees: [],
    clientEmployees: [],
    departments: [...DEFAULT_DEPARTMENTS],
    shiftTemplates: createDefaultShiftTemplates(),
    cutoffOccurrenceDays: [...DEFAULT_CUTOFF_OCCURRENCE_DAYS],
    overtimeSettings: createDefaultOvertimeSettings(),
    payrollCutoffs: [],
    cutoffHistory: [],
    cutoffCycles: [],
    employeeCutoffRecords: [],
    hrOvertimeLogs: [],
    hrScheduleRequests: [],
    hrOtEntries: [],
    hrScheduleItems: [],
    resignedEmployees: [],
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

function upsertClientEmployee(employees, employeeName, department, position = undefined) {
  const name = employeeName.trim();
  const existing = findClientEmployee(employees, name);
  if (existing) {
    existing.name = name;
    existing.department = department;
    if (position !== undefined) existing.position = position;
  } else if (name) {
    employees.push({ name, department, position: position || "" });
  }
}

function createDefaultShiftTemplates() {
  return DEFAULT_SHIFT_TEMPLATES.map(([startTime, endTime]) => ({
    id: `default-${startTime.replace(":", "")}-${endTime.replace(":", "")}`,
    startTime,
    endTime,
  }));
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

function createEmployeeCutoffRecord(employee, cutoffId) {
  return {
    cutoffId,
    employeeName: employee.name,
    position: typeof employee.position === "string" ? employee.position : "",
    sickDates: [],
    checks: {
      btw: false,
      absent: false,
      leave: false,
      dtr: false,
      ot: false,
    },
    completed: false,
    needsAttention: false,
    handoffNote: "",
    updatedAt: new Date().toISOString(),
    processedBy: "",
  };
}

function removeEmptyGeneratedTrackerCycles(target) {
  if (!Array.isArray(target.cutoffCycles)) target.cutoffCycles = [];
  if (!Array.isArray(target.employeeCutoffRecords)) target.employeeCutoffRecords = [];
  const generatedCycleIds = new Set();
  for (const cycle of target.cutoffCycles) {
    if (cycle.id !== `tracker-${cycle.startDate}-${cycle.endDate}` || cycle.completedAt) continue;
    const records = target.employeeCutoffRecords.filter((record) => record.cutoffId === cycle.id);
    const hasProgress = records.some((record) => (
      record.completed
      || record.needsAttention
      || Boolean(record.handoffNote.trim())
      || record.sickDates.length > 0
      || Boolean(record.processedBy)
      || Object.values(record.checks).some(Boolean)
    ));
    const hasOvertime = target.hrOtEntries?.some((entry) => entry.cutoffId === cycle.id);
    if (!hasProgress && !hasOvertime) generatedCycleIds.add(cycle.id);
  }
  if (!generatedCycleIds.size) return;
  target.cutoffCycles = target.cutoffCycles.filter((cycle) => !generatedCycleIds.has(cycle.id));
  target.employeeCutoffRecords = target.employeeCutoffRecords.filter(
    (record) => !generatedCycleIds.has(record.cutoffId),
  );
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
    || ![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, DATA_VERSION].includes(sourceVersion)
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
  if (sourceVersion < 9) {
    value.cutoffTracking = Array.isArray(value.cutoffTracking) ? value.cutoffTracking : [];
    value.hrOvertimeLogs = Array.isArray(value.hrOvertimeLogs) ? value.hrOvertimeLogs : [];
    value.hrScheduleRequests = Array.isArray(value.hrScheduleRequests)
      ? value.hrScheduleRequests
      : [];
    value.version = DATA_VERSION;
  }
  if (sourceVersion < 10) {
    const legacyCycles = Array.isArray(value.cutoffTracking) ? value.cutoffTracking : [];
    value.cutoffCycles = legacyCycles.map((cycle) => ({
      id: cycle.id,
      name: cycle.name,
      startDate: cycle.startDate,
      endDate: cycle.endDate,
    }));
    value.employeeCutoffRecords = legacyCycles.flatMap((cycle) => (
      (Array.isArray(cycle.entries) ? cycle.entries : []).map((entry) => ({
        cutoffId: cycle.id,
        employeeName: entry.employeeName,
        clientGroup: typeof entry.clientGroup === "string"
          ? entry.clientGroup
          : entry.department || "",
        sickDates: Array.isArray(entry.sickDates)
          ? entry.sickDates
          : entry.sickDate
            ? [entry.sickDate]
            : [],
        checks: {
          btw: Boolean(entry.checks?.btw ?? entry.btwComplete),
          absent: Boolean(entry.checks?.absent ?? entry.absentComplete),
          leave: Boolean(entry.checks?.leave ?? entry.leaveComplete),
          dtr: Boolean(entry.checks?.dtr ?? entry.dtrComplete),
          ot: Boolean(entry.checks?.ot ?? entry.otComplete),
        },
        needsAttention: Boolean(entry.needsAttention),
        handoffNote: typeof entry.handoffNote === "string"
          ? entry.handoffNote
          : entry.note || "",
        updatedAt: isValidDate(entry.updatedAt) ? entry.updatedAt : new Date().toISOString(),
      }))
    ));
    delete value.cutoffTracking;
    value.hrOtEntries = Array.isArray(value.hrOtEntries) ? value.hrOtEntries : [];
    value.hrScheduleItems = Array.isArray(value.hrScheduleItems) ? value.hrScheduleItems : [];
    value.version = DATA_VERSION;
  }
  if (sourceVersion < 11) value.version = DATA_VERSION;
  delete value.clientName;
  if (Array.isArray(value.employeeCutoffRecords)) {
    const recordsWithLegacyGroups = value.employeeCutoffRecords.filter((record) => (
      typeof record?.clientGroup === "string" && record.clientGroup.trim()
    ));
    if (recordsWithLegacyGroups.length) {
      if (!Array.isArray(value.clientEmployees)) value.clientEmployees = [];
      if (!Array.isArray(value.departments)) value.departments = [...DEFAULT_DEPARTMENTS];
    }
    for (const record of recordsWithLegacyGroups) {
      const department = record.clientGroup.trim();
      const employeeName = typeof record.employeeName === "string"
        ? record.employeeName.trim()
        : "";
      if (!value.departments.includes(department)) value.departments.push(department);
      if (
        employeeName
        && !value.clientEmployees.some((employee) => (
          employee?.name?.toLocaleLowerCase() === employeeName.toLocaleLowerCase()
        ))
      ) {
        value.clientEmployees.push({ name: employeeName, department });
      }
    }
    for (const record of value.employeeCutoffRecords) {
      if (!record || typeof record !== "object") continue;
      delete record.clientGroup;
      if (record.processedBy === undefined) record.processedBy = "";
    }
  }
  if (sourceVersion < 12) value.version = DATA_VERSION;
  if (Array.isArray(value.clientEmployees)) {
    for (const employee of value.clientEmployees) {
      if (employee && employee.position === undefined) employee.position = "";
    }
  }
  if (Array.isArray(value.cutoffCycles)) {
    for (const cycle of value.cutoffCycles) {
      if (!cycle || !isValidDateOnly(cycle.startDate) || !isValidDateOnly(cycle.endDate)) continue;
      cycle.name = formatTrackerCutoffName(cycle.startDate, cycle.endDate);
      if (cycle.completedAt === undefined) cycle.completedAt = null;
    }
  }
  if (Array.isArray(value.employeeCutoffRecords)) {
    for (const record of value.employeeCutoffRecords) {
      if (!record || typeof record !== "object") continue;
      if (record.position === undefined) {
        const employee = Array.isArray(value.clientEmployees)
          ? findClientEmployee(
            value.clientEmployees,
            typeof record.employeeName === "string" ? record.employeeName : "",
          )
          : null;
        record.position = employee?.position || "";
      }
      if (record.completed === undefined) {
        record.completed = Boolean(
          record.checks?.dtr
          && (!record.sickDates?.length || record.checks?.btw),
        );
      }
    }
  }
  if (sourceVersion < 13) value.version = DATA_VERSION;
  if (sourceVersion < 14) {
    if (!Array.isArray(value.resignedEmployees)) value.resignedEmployees = [];
    value.version = DATA_VERSION;
  }
  if (!Array.isArray(value.shiftTemplates)) {
    throw new Error(`${DATA_FILE_NAME} contains an invalid allowed-shift list.`);
  }
  if (
    !Array.isArray(value.departments)
    || !Array.isArray(value.payrollCutoffs)
    || !Array.isArray(value.cutoffHistory)
    || !Array.isArray(value.cutoffCycles)
    || !Array.isArray(value.employeeCutoffRecords)
    || !Array.isArray(value.hrOvertimeLogs)
    || !Array.isArray(value.hrScheduleRequests)
    || !Array.isArray(value.hrOtEntries)
    || !Array.isArray(value.hrScheduleItems)
    || !Array.isArray(value.resignedEmployees)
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
      || typeof employee.position !== "string"
      || employee.position.length > 120
      || employee.position !== employee.position.trim()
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
  const trackingRanges = new Set();
  const cutoffCycleIds = new Set();
  for (const cycle of value.cutoffCycles) {
    if (
      !cycle
      || typeof cycle.id !== "string"
      || typeof cycle.name !== "string"
      || !isValidDateOnly(cycle.startDate)
      || !isValidDateOnly(cycle.endDate)
      || cycle.startDate > cycle.endDate
      || !(cycle.completedAt === null || isValidDate(cycle.completedAt))
      || cutoffCycleIds.has(cycle.id)
      || trackingRanges.has(`${cycle.startDate}\u0000${cycle.endDate}`)
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid client-employee cutoff cycle.`);
    }
    cutoffCycleIds.add(cycle.id);
    trackingRanges.add(`${cycle.startDate}\u0000${cycle.endDate}`);
  }
  const cutoffEmployeeKeys = new Set();
  for (const record of value.employeeCutoffRecords) {
    const employeeKey = typeof record?.employeeName === "string"
      ? `${record.cutoffId}\u0000${record.employeeName.toLocaleLowerCase()}`
      : "";
    if (
      !record
      || typeof record.cutoffId !== "string"
      || !cutoffCycleIds.has(record.cutoffId)
      || typeof record.employeeName !== "string"
      || !record.employeeName.trim()
      || typeof record.position !== "string"
      || record.position.length > 120
      || record.position !== record.position.trim()
      || !Array.isArray(record.sickDates)
      || record.sickDates.some((date) => !isValidDateOnly(date))
      || new Set(record.sickDates).size !== record.sickDates.length
      || !record.checks
      || !["btw", "absent", "leave", "dtr", "ot"].every(
        (check) => typeof record.checks[check] === "boolean",
      )
      || typeof record.completed !== "boolean"
      || (record.completed && (
        !record.checks.dtr || (record.sickDates.length > 0 && !record.checks.btw)
      ))
      || !(record.needsAttention === undefined || typeof record.needsAttention === "boolean")
      || typeof record.handoffNote !== "string"
      || record.handoffNote.length > 500
      || !isValidDate(record.updatedAt)
      || typeof record.processedBy !== "string"
      || record.processedBy.length > 131
      || (record.checks.btw && record.sickDates.length === 0)
      || cutoffEmployeeKeys.has(employeeKey)
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid employee cutoff record.`);
    }
    cutoffEmployeeKeys.add(employeeKey);
  }
  for (const log of value.hrOvertimeLogs) {
    if (
      !log
      || typeof log.id !== "string"
      || typeof log.employeeId !== "string"
      || typeof log.employeeName !== "string"
      || !isValidDateOnly(log.date)
      || !Number.isFinite(log.hours)
      || log.hours <= 0
      || typeof log.note !== "string"
      || log.note.length > 300
      || !isValidDate(log.updatedAt)
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid HR overtime log.`);
    }
  }
  for (const request of value.hrScheduleRequests) {
    if (
      !request
      || typeof request.id !== "string"
      || typeof request.employeeId !== "string"
      || typeof request.employeeName !== "string"
      || !isValidDateOnly(request.date)
      || !["shift", "dayoff", "leave"].includes(request.type)
      || !["pending", "approved", "rejected"].includes(request.status)
      || typeof request.managerFollowUp !== "boolean"
      || typeof request.note !== "string"
      || request.note.length > 300
      || !isValidDate(request.updatedAt)
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid HR schedule request.`);
    }
  }
  for (const entry of value.hrOtEntries) {
    if (
      !entry
      || typeof entry.id !== "string"
      || !(entry.cutoffId === null || typeof entry.cutoffId === "string")
      || (entry.cutoffId !== null && !cutoffCycleIds.has(entry.cutoffId))
      || !isValidDateOnly(entry.date)
      || !Number.isFinite(entry.hours)
      || entry.hours <= 0
      || typeof entry.note !== "string"
      || entry.note.length > 300
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid HR overtime entry.`);
    }
  }
  for (const item of value.hrScheduleItems) {
    if (
      !item
      || typeof item.id !== "string"
      || !isValidDateOnly(item.date)
      || typeof item.shiftLabel !== "string"
      || !["shift", "dayoff", "leave"].includes(item.requestType)
      || !["pending", "approved", "rejected"].includes(item.status)
      || !(item.lastFollowedUpAt === null || isValidDate(item.lastFollowedUpAt))
      || !Number.isFinite(item.remindAfterHours)
      || item.remindAfterHours <= 0
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid HR schedule item.`);
    }
  }
  const resignedEmployeeIds = new Set();
  const resignedEmployeeNames = new Set();
  for (const record of value.resignedEmployees) {
    const employeeName = typeof record?.employeeName === "string"
      ? record.employeeName.toLocaleLowerCase()
      : "";
    if (
      !record
      || typeof record.id !== "string"
      || !record.id
      || typeof record.employeeName !== "string"
      || !record.employeeName.trim()
      || record.employeeName !== record.employeeName.trim()
      || !RESIGNED_CLEARANCE_STATUSES.includes(record.clearanceStatus)
      || !RESIGNED_FINAL_PAY_STATUSES.includes(record.finalPayStatus)
      || typeof record.notes !== "string"
      || record.notes.length > 1000
      || !isValidDate(record.updatedAt)
      || resignedEmployeeIds.has(record.id)
      || resignedEmployeeNames.has(employeeName)
    ) {
      throw new Error(`${DATA_FILE_NAME} contains an invalid resigned-employee clearance record.`);
    }
    resignedEmployeeIds.add(record.id);
    resignedEmployeeNames.add(employeeName);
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
  elements.status.textContent = currentUserProfile.name
    ? currentUserProfileLabel()
    : "Set Current User in Settings to begin.";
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

async function readSavedUserPreferences() {
  const saved = await readLocalPreference(USER_PREFERENCES_KEY);
  const currentUser = saved?.currentUser;
  const reminderHours = Number(saved?.reminderHours);
  return {
    currentUser: currentUser && typeof currentUser.name === "string"
      ? {
        name: currentUser.name.trim(),
        initials: typeof currentUser.initials === "string"
          ? currentUser.initials.trim().toLocaleUpperCase()
          : "",
      }
      : { name: "", initials: "" },
    reminderHours: Number.isInteger(reminderHours) && reminderHours > 0
      ? reminderHours
      : 24,
    defaultCutoffStartDay: [1, 16].includes(Number(saved?.defaultCutoffStartDay))
      ? Number(saved.defaultCutoffStartDay)
      : 1,
    daysPerCutoff: Number.isInteger(Number(saved?.daysPerCutoff))
      && Number(saved.daysPerCutoff) >= 1
      && Number(saved.daysPerCutoff) <= 31
      ? Number(saved.daysPerCutoff)
      : 15,
    scheduleCalendarView: saved?.scheduleCalendarView === "month" ? "month" : "week",
  };
}

function normalizeOtEarningsInputs(saved) {
  const source = saved && typeof saved === "object" ? saved : {};
  return {
    hours: typeof source.hours === "string" ? source.hours.slice(0, 20) : "",
    rate: typeof source.rate === "string" ? source.rate.slice(0, 20) : "",
    rateUnit: source.rateUnit === "" || OVERTIME_RATE_UNITS.includes(source.rateUnit)
      ? source.rateUnit
      : "hourly",
    multiplier: typeof source.multiplier === "string" ? source.multiplier.slice(0, 20) : "",
  };
}

async function readLocalPreference(key) {
  const storage = await openStorageDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readonly");
      const request = transaction.objectStore(STORAGE_STORE).get(key);
      let value;
      request.onsuccess = () => { value = request.result; };
      request.onerror = () => reject(request.error || new Error("Could not read local extension settings."));
      transaction.oncomplete = () => resolve(value);
      transaction.onerror = () => reject(transaction.error || new Error("Could not read local extension settings."));
      transaction.onabort = () => reject(transaction.error || new Error("Reading local extension settings was cancelled."));
    });
  } finally {
    storage.close();
  }
}

async function saveLocalPreference(key, value) {
  const storage = await openStorageDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = storage.transaction(STORAGE_STORE, "readwrite");
      transaction.objectStore(STORAGE_STORE).put(value, key);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save local extension settings."));
      transaction.onabort = () => reject(transaction.error || new Error("Saving local extension settings was cancelled."));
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

async function saveUserSettings() {
  const name = elements.currentUserName.value.trim();
  const initials = elements.currentUserInitials.value.trim().toLocaleUpperCase();
  const reminderHours = parseNumberField(elements.defaultReminderHours.value, "default reminder hours");
  if (!name) throw new Error("Enter the current user's name.");
  if (name.length > 120 || !initials || initials.length > 8) {
    throw new Error("Enter a name and initials (up to 8 characters).");
  }
  if (!Number.isInteger(reminderHours) || reminderHours <= 0) {
    throw new Error("Default reminder hours must be a positive whole number.");
  }
  const cutoffStartDay = Number(elements.defaultCutoffStartDay.value);
  if (![1, 16].includes(cutoffStartDay)) {
    throw new Error("Choose either the 1st or 16th as the default cutoff start day.");
  }
  const cutoffDays = Number(elements.daysPerCutoff.value);
  if (!Number.isInteger(cutoffDays) || cutoffDays < 1 || cutoffDays > 31) {
    throw new Error("Days per cutoff must be a whole number from 1 to 31.");
  }
  const preferences = {
    ...userPreferences,
    currentUser: { name, initials },
    reminderHours,
    defaultCutoffStartDay: cutoffStartDay,
    daysPerCutoff: cutoffDays,
  };
  await saveLocalPreference(USER_PREFERENCES_KEY, preferences);
  currentUserProfile = preferences.currentUser;
  defaultReminderHours = reminderHours;
  defaultCutoffStartDay = cutoffStartDay;
  daysPerCutoff = cutoffDays;
  userPreferences = preferences;
  elements.hrScheduleRemindAfterHours.value = String(defaultReminderHours);
  resetTrackerCutoffDates();
  if (database) {
    renderApplication();
    elements.status.textContent = currentUserProfileLabel();
  }
  showToast("Settings saved on this browser.");
}

function currentUserProfileLabel() {
  if (!currentUserProfile.name) return "";
  return `${currentUserProfile.name} (${currentUserProfile.initials})`;
}

function isCurrentUserName(name) {
  return typeof name === "string"
    && Boolean(currentUserProfile.name)
    && name.trim().toLocaleLowerCase() === currentUserProfile.name.toLocaleLowerCase();
}

function getActiveClientName() {
  return directoryHandle?.name?.trim() || "HR Operations Handoff";
}

function renderFolderContext() {
  const clientName = getActiveClientName();
  elements.clientTitle.textContent = clientName;
  document.title = `${clientName} HR Shift Handoff`;
  elements.selectedFolder.textContent = directoryHandle
    ? `${directoryHandle.name} / ${DATA_FILE_NAME}`
    : "No folder selected";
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
  if (!currentUser) throw new Error("Set Current User in Settings first.");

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
    ? "Set Current User in Settings before recording a task."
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
  if (activeCutoffIsReadOnly()) throw new Error("The selected cutoff is completed and read-only.");
  const employeeName = elements.clientEmployeeName.value.trim();
  const department = elements.clientEmployeeDepartment.value;
  const position = elements.clientEmployeePosition.value.trim();
  const originalName = elements.clientEmployeeOriginalName.value;
  if (!employeeName) throw new Error("Enter the client employee's name.");
  if (position.length > 120) throw new Error("Position must be 120 characters or fewer.");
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
    updated.position = position;
    renameClientEmployeeTasks(next.tasks, previousName, employeeName);
    for (const record of next.employeeCutoffRecords) {
      if (record.employeeName.toLocaleLowerCase() === previousName.toLocaleLowerCase()) {
        record.employeeName = employeeName;
      }
    }
  } else {
    next.clientEmployees.push({ name: employeeName, department, position });
  }
  await persist(next);
  resetClientEmployeeForm();
  closeClientEmployeeEditor(false);
  showToast(existing ? "Client employee updated." : "Client employee added.");
}

async function deleteClientEmployee(employeeName) {
  if (activeCutoffIsReadOnly()) throw new Error("The selected cutoff is completed and read-only.");
  const employee = findClientEmployee(database.clientEmployees, employeeName);
  if (!employee) return;
  if (database.tasks.some((task) => (
    !task.isAdHoc
    && task.employeeName.toLocaleLowerCase() === employee.name.toLocaleLowerCase()
  )) || database.employeeCutoffRecords.some((record) => (
    record.employeeName.toLocaleLowerCase() === employee.name.toLocaleLowerCase()
  ))) {
    throw new Error("This client employee is used by task or cutoff records and cannot be deleted.");
  }
  if (!window.confirm(
    `Remove ${employee.name} from the client employee list? Existing task and cutoff details will be retained.`,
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
  elements.clientEmployeePosition.value = "";
  elements.clientEmployeeFormHeading.textContent = "Add Client Employee";
  elements.saveClientEmployeeButton.textContent = "Add Client Employee";
  elements.cancelClientEmployeeEdit.hidden = true;
}

function addClientEmployee() {
  if (activeCutoffIsReadOnly()) {
    showToast("The selected cutoff is completed and read-only.", true);
    return;
  }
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
  const hasHrLogReferences = database.hrOvertimeLogs.some((log) => log.employeeId === id)
    || database.hrScheduleRequests.some((request) => request.employeeId === id);
  if (
    database.currentUserId === id
    || database.shifts.some((shift) => shift.employeeId === id)
    || hasTaskReferences
    || hasHrLogReferences
  ) {
    throw new Error("This HR employee is used by the current-user setting, a task, dated shift, or HR log and cannot be deleted.");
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
  renderFolderContext();
  if (!elements.shiftDate.value) {
    elements.shiftDate.value = toLocalDateInput(new Date());
  }
  renderCurrentUser();
  renderDepartmentOptions();
  renderClientEmployeeOptions();
  renderEmployeeOptions();
  renderCutoffOptions();
  restoreTaskFilterState();
  renderCutoffTracker();
  renderDepartmentList();
  renderClientEmployeeList();
  renderMyHrLog();
  renderResignedEmployees();
  renderHandoffPreview();
  renderShiftTemplateOptions();
  renderShiftCalendar();
  renderOvertimeFields();
  updateTaskFormMode();
  renderTaskAssigneeOptions(elements.taskId.value ? elements.taskAssignee.value : "");
  renderTasks();
}

async function createTrackerCutoff() {
  const startDate = elements.trackerCutoffStart.value;
  const endDate = elements.trackerCutoffEnd.value;
  if (!isValidDateOnly(startDate) || !isValidDateOnly(endDate) || startDate > endDate) {
    throw new Error("Enter a valid cutoff start date and an end date on or after it.");
  }
  const existingCycle = database.cutoffCycles.find((cycle) => (
    cycle.startDate === startDate && cycle.endDate === endDate
  ));
  if (existingCycle) {
    const next = structuredClone(database);
    const cycle = next.cutoffCycles.find((item) => item.id === existingCycle.id);
    const records = next.employeeCutoffRecords.filter((record) => record.cutoffId === cycle.id);
    const rosterNames = new Set(records.map((record) => record.employeeName.toLocaleLowerCase()));
    const resignedNames = new Set(next.resignedEmployees.map((record) => (
      record.employeeName.toLocaleLowerCase()
    )));
    const missingEmployees = isCutoffCompleted(cycle) ? [] : next.clientEmployees.filter((employee) => (
      !resignedNames.has(employee.name.toLocaleLowerCase())
      && !rosterNames.has(employee.name.toLocaleLowerCase())
    ));
    next.employeeCutoffRecords.push(...missingEmployees.map((employee) => (
      createEmployeeCutoffRecord(employee, cycle.id)
    )));
    if (missingEmployees.length) {
      validateDatabase(next);
      await persist(next);
    }
    selectedTrackerCutoffId = cycle.id;
    resetTrackerCutoffDates();
    renderCutoffTracker();
    renderClientEmployeeList();
    renderMyHrLog();
    renderHandoffPreview();
    showToast(isCutoffCompleted(cycle)
      ? "This cutoff already exists and is completed. Selected it in read-only mode."
      : missingEmployees.length
      ? `This cutoff already exists. Selected it and added ${missingEmployees.length} roster employee${missingEmployees.length === 1 ? "" : "s"}; existing checklist progress was preserved.`
      : "This cutoff already exists. Selected it; existing checklist progress was preserved.");
    return;
  }

  const next = structuredClone(database);
  const sourceCycle = next.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId);
  const sourceRecords = sourceCycle
    ? next.employeeCutoffRecords.filter((record) => record.cutoffId === sourceCycle.id)
    : [];
  const resignedNames = new Set(next.resignedEmployees.map((record) => (
    record.employeeName.toLocaleLowerCase()
  )));
  const currentRoster = next.clientEmployees.filter((employee) => (
    !resignedNames.has(employee.name.toLocaleLowerCase())
  ));
  const roster = next.clientEmployees.length
    ? currentRoster.map((employee) => {
      const sourceRecord = sourceRecords.find((record) => (
        record.employeeName.toLocaleLowerCase() === employee.name.toLocaleLowerCase()
      ));
      return {
        ...employee,
        position: employee.position || sourceRecord?.position || "",
      };
    })
    : sourceRecords.filter((record) => (
      !resignedNames.has(record.employeeName.toLocaleLowerCase())
    )).map((record) => ({
      name: record.employeeName,
      department: "",
      position: record.position || "",
    }));
  const name = formatTrackerCutoffName(startDate, endDate);
  if (!window.confirm(
    `Create ${name} by cloning the selected roster? The new cutoff checklist and handoff notes will start reset; existing cutoffs will be kept.`,
  )) return;
  const cycle = {
    id: `tracker-${newId()}`,
    name,
    startDate,
    endDate,
    completedAt: null,
  };
  next.cutoffCycles.push(cycle);
  next.employeeCutoffRecords.push(...roster.map((employee) => (
    createEmployeeCutoffRecord(employee, cycle.id)
  )));
  validateDatabase(next);
  await persist(next);
  selectedTrackerCutoffId = cycle.id;
  resetTrackerCutoffDates();
  renderCutoffTracker();
  renderClientEmployeeList();
  renderMyHrLog();
  renderHandoffPreview();
  showToast(`Cutoff cycle created with ${roster.length} employees and reset checklist items.`);
}

function formatTrackerCutoffName(startDate, endDate) {
  const startDateObject = new Date(`${startDate}T00:00:00`);
  const endDateObject = new Date(`${endDate}T00:00:00`);
  const dateOptions = { month: "short", day: "numeric" };
  const start = new Intl.DateTimeFormat(undefined, dateOptions).format(startDateObject);
  const end = new Intl.DateTimeFormat(undefined, dateOptions).format(endDateObject);
  const startYear = startDateObject.getFullYear();
  const endYear = endDateObject.getFullYear();
  if (startDate === endDate) return `${start}, ${startYear}`;
  if (startYear === endYear) return `${start} – ${end}, ${endYear}`;
  return `${start}, ${startYear} – ${end}, ${endYear}`;
}

function isCutoffCompleted(cycle) {
  return Boolean(cycle?.completedAt);
}

function activeCutoffIsReadOnly() {
  return isCutoffCompleted(
    database?.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId),
  );
}

async function resetSelectedCutoffTracking() {
  const cycle = database.cutoffCycles.find((item) => item.id === selectedTrackerCutoffId);
  if (!cycle) throw new Error("Choose a cutoff cycle before resetting employee tracking.");
  if (isCutoffCompleted(cycle)) {
    throw new Error("Reopen the completed cutoff before resetting employee tracking.");
  }
  const records = database.employeeCutoffRecords.filter((record) => record.cutoffId === cycle.id);
  if (!records.length) {
    showToast("There are no employee entries to reset for this cutoff.");
    return;
  }
  if (!currentUserProfile.name) {
    throw new Error("Set Current User in Settings before resetting employee tracking.");
  }
  const cutoffLabel = formatTrackerCutoffName(cycle.startDate, cycle.endDate);
  if (!window.confirm(
    `Reset employee tracking for ${cutoffLabel}? Employee names and roster details will be kept. Checklist flags, sick dates, completion states, attention flags, and handoff notes will be cleared.`,
  )) {
    return;
  }

  const next = structuredClone(database);
  const updatedAt = new Date().toISOString();
  for (const record of next.employeeCutoffRecords) {
    if (record.cutoffId !== cycle.id) continue;
    record.checks = { btw: false, absent: false, leave: false, dtr: false, ot: false };
    record.sickDates = [];
    record.completed = false;
    record.needsAttention = false;
    record.handoffNote = "";
    record.updatedAt = updatedAt;
    record.processedBy = currentUserProfileLabel();
  }
  validateDatabase(next);
  await persist(next);
  showToast(`Employee tracking reset for ${cutoffLabel}; roster entries were kept.`);
}

async function completeVisibleTrackerEmployees() {
  const cycle = database.cutoffCycles.find((item) => item.id === selectedTrackerCutoffId);
  if (!cycle) throw new Error("Choose a cutoff cycle before completing employees.");
  if (isCutoffCompleted(cycle)) {
    throw new Error("The selected cutoff is completed and read-only.");
  }
  const visibleRecords = getFilteredTrackerRecords(cycle);
  if (!visibleRecords.length) {
    showToast("No visible employee records to complete.");
    return;
  }
  const incompleteRecords = visibleRecords.filter((record) => !record.completed);
  const awaitingBtw = incompleteRecords.filter((record) => (
    record.sickDates.length > 0 && !record.checks.btw
  ));
  const recordsToComplete = incompleteRecords.filter((record) => !awaitingBtw.includes(record));
  if (!recordsToComplete.length) {
    showToast(awaitingBtw.length
      ? `${awaitingBtw.length} employee${awaitingBtw.length === 1 ? "" : "s"} skipped; complete BTW first.`
      : "All visible employees are already completed.");
    return;
  }
  if (!currentUserProfile.name) {
    throw new Error("Set Current User in Settings before updating cutoff records.");
  }
  const alreadyCompleted = visibleRecords.length - incompleteRecords.length;
  const confirmation = [
    `Mark ${recordsToComplete.length} of ${visibleRecords.length} visible employee${visibleRecords.length === 1 ? "" : "s"} as completed?`,
    "DTR will be checked automatically for each employee completed.",
    `${awaitingBtw.length} awaiting BTW will be skipped; ${alreadyCompleted} already completed will remain unchanged.`,
  ].join("\n\n");
  if (!window.confirm(confirmation)) return;

  const next = structuredClone(database);
  const updatedAt = new Date().toISOString();
  for (const record of next.employeeCutoffRecords) {
    if (!recordsToComplete.some((target) => (
      target.cutoffId === record.cutoffId && target.employeeName === record.employeeName
    ))) {
      continue;
    }
    record.completed = true;
    record.checks.dtr = true;
    record.updatedAt = updatedAt;
    record.processedBy = currentUserProfileLabel();
  }
  validateDatabase(next);
  await persist(next);
  showToast(`Marked ${recordsToComplete.length} employee${recordsToComplete.length === 1 ? "" : "s"} completed.${awaitingBtw.length ? ` ${awaitingBtw.length} skipped while awaiting BTW.` : ""}`);
}

async function deleteSelectedTrackerCutoff() {
  const cycle = database.cutoffCycles.find((item) => item.id === selectedTrackerCutoffId);
  if (!cycle) throw new Error("Choose a cutoff cycle before deleting it.");
  const employeeRecordCount = database.employeeCutoffRecords.filter(
    (record) => record.cutoffId === cycle.id,
  ).length;
  const overtimeEntries = database.hrOtEntries.filter((entry) => entry.cutoffId === cycle.id);
  const label = formatTrackerCutoffName(cycle.startDate, cycle.endDate);
  const confirmation = [
    `Delete cutoff ${label}?`,
    `This permanently deletes the selected cutoff and ${employeeRecordCount} existing employee checklist record${employeeRecordCount === 1 ? "" : "s"}.`,
    `${overtimeEntries.length} rendered OT entr${overtimeEntries.length === 1 ? "y will" : "ies will"} be kept but unassigned from this cutoff. Schedule items will be kept.`,
  ].join("\n\n");
  if (!window.confirm(confirmation)) return;

  const next = structuredClone(database);
  next.cutoffCycles = next.cutoffCycles.filter((item) => item.id !== cycle.id);
  next.employeeCutoffRecords = next.employeeCutoffRecords.filter(
    (record) => record.cutoffId !== cycle.id,
  );
  next.hrOtEntries = next.hrOtEntries.map((entry) => (
    entry.cutoffId === cycle.id ? { ...entry, cutoffId: null } : entry
  ));
  validateDatabase(next);
  await persist(next);
  showToast(`${label} deleted with its employee checklist entries.`);
}

async function unmarkTrackerCutoffCompleted(cycleId) {
  const cycle = database.cutoffCycles.find((item) => item.id === cycleId);
  if (!cycle) throw new Error("The selected cutoff is no longer available.");
  if (!isCutoffCompleted(cycle)) return;
  const next = structuredClone(database);
  next.cutoffCycles.find((item) => item.id === cycleId).completedAt = null;
  validateDatabase(next);
  await persist(next);
  showToast(`${formatTrackerCutoffName(cycle.startDate, cycle.endDate)} reopened for editing.`);
}

function getTrackerCutoffForDate(date) {
  if (!isValidDateOnly(date)) return null;
  return database.cutoffCycles
    .filter((cycle) => cycle.startDate <= date && date <= cycle.endDate)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0] || null;
}

function isOtDateReadOnly(date) {
  return database.cutoffCycles.some((cycle) => (
    isCutoffCompleted(cycle) && cycle.startDate <= date && date <= cycle.endDate
  ));
}

function isOtEntryReadOnly(entry) {
  return (Boolean(entry.cutoffId)
      && isCutoffCompleted(database.cutoffCycles.find((cycle) => cycle.id === entry.cutoffId)))
    || isOtDateReadOnly(entry.date);
}

function getDefaultTrackerCutoffStartDate(now = new Date()) {
  return toLocalDateInput(new Date(now.getFullYear(), now.getMonth(), defaultCutoffStartDay));
}

function updateCutoffEndFromStart() {
  const startDate = elements.trackerCutoffStart.value;
  if (!isValidDateOnly(startDate)) return;
  const [year, month, day] = startDate.split("-").map(Number);
  const monthEnd = new Date(year, month, 0).getDate();
  const endDay = daysPerCutoff === 15 && day === 1
    ? 15
    : daysPerCutoff === 15 && day === 16
      ? monthEnd
      : Math.min(day + daysPerCutoff - 1, monthEnd);
  elements.trackerCutoffEnd.value = toLocalDateInput(new Date(year, month - 1, endDay));
}

function resetTrackerCutoffDates() {
  elements.trackerCutoffStart.value = getDefaultTrackerCutoffStartDate();
  updateCutoffEndFromStart();
}

async function markTrackerCutoffCompleted() {
  const cycle = database.cutoffCycles.find((item) => item.id === selectedTrackerCutoffId);
  if (!cycle) throw new Error("Choose a cutoff cycle before marking it completed.");
  if (isCutoffCompleted(cycle)) return;
  cutoffCompletionPendingId = cycle.id;
  const records = database.employeeCutoffRecords.filter((record) => record.cutoffId === cycle.id);
  const completedRecords = records.filter(isCutoffEntryComplete);
  const incompleteRecords = records.filter((record) => !isCutoffEntryComplete(record));
  const otHours = database.hrOtEntries
    .filter((entry) => entry.cutoffId === cycle.id)
    .reduce((total, entry) => total + entry.hours, 0);
  const pendingScheduleItems = database.hrScheduleItems
    .filter((item) => (
      isScheduleReminderOverdue(item)
      && cycle.startDate <= item.date
      && item.date <= cycle.endDate
    ))
    .sort((a, b) => a.date.localeCompare(b.date));
  const summary = elements.cutoffCompletionSummary;
  summary.replaceChildren(
    makeElement("p", "", `Cutoff range: ${formatTrackerCutoffName(cycle.startDate, cycle.endDate)}`),
    makeElement(
      "p",
      "",
      `Completed employees: ${completedRecords.length} of ${records.length}. Incomplete: ${incompleteRecords.length}.`,
    ),
    makeElement("p", "", `Total rendered OT: ${otHours.toFixed(2)} hours`),
  );
  if (incompleteRecords.length) {
    summary.append(makeElement(
      "p",
      "",
      `Still incomplete: ${incompleteRecords.map((record) => record.employeeName).join(", ")}`,
    ));
  }
  const followUpHeading = makeElement(
    "p",
    "",
    `Overdue pending schedule follow-ups: ${pendingScheduleItems.length}`,
  );
  summary.append(followUpHeading);
  if (pendingScheduleItems.length) {
    const list = makeElement("ul", "cutoff-completion-follow-ups");
    for (const item of pendingScheduleItems) {
      const overdueLabel = isScheduleReminderOverdue(item) ? " · follow-up overdue" : "";
      list.append(makeElement(
        "li",
        "",
        `${item.date} — ${scheduleRequestLabel(item.requestType)}${item.shiftLabel ? ` · ${item.shiftLabel}` : ""}${overdueLabel}`,
      ));
    }
    summary.append(list);
  }
  elements.cutoffCompletionDialog.showModal();
}

function closeCutoffCompletionDialog() {
  const pendingCycle = database?.cutoffCycles.find((item) => item.id === cutoffCompletionPendingId);
  elements.completeCutoffCheckbox.checked = isCutoffCompleted(pendingCycle);
  cutoffCompletionPendingId = "";
  if (elements.cutoffCompletionDialog.open) elements.cutoffCompletionDialog.close();
}

async function confirmTrackerCutoffCompleted() {
  const cycle = database.cutoffCycles.find((item) => item.id === cutoffCompletionPendingId);
  if (!cycle) throw new Error("The cutoff selected for completion is no longer available.");
  if (isCutoffCompleted(cycle)) {
    closeCutoffCompletionDialog();
    return;
  }
  const next = structuredClone(database);
  const nextCycle = next.cutoffCycles.find((item) => item.id === cycle.id);
  nextCycle.completedAt = new Date().toISOString();
  validateDatabase(next);
  await persist(next);
  closeCutoffCompletionDialog();
  const label = formatTrackerCutoffName(cycle.startDate, cycle.endDate);
  showToast(`${label} marked completed and made read-only.`);
}

function createActiveCutoffBackup(cutoff) {
  return {
    format: CUTOFF_BACKUP_FORMAT,
    version: CUTOFF_BACKUP_VERSION,
    clientName: getActiveClientName(),
    exportedAt: new Date().toISOString(),
    cutoff: structuredClone(cutoff),
    employeeCutoffRecords: structuredClone(database.employeeCutoffRecords.filter((record) => (
      record.cutoffId === cutoff.id
    ))),
    hrOtEntries: structuredClone(database.hrOtEntries.filter((entry) => (
      entry.cutoffId === cutoff.id
    ))),
    hrScheduleItems: structuredClone(database.hrScheduleItems.filter((item) => (
      cutoff.startDate <= item.date && item.date <= cutoff.endDate
    ))),
  };
}

async function exportActiveCutoffBackup() {
  const cutoff = database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId);
  if (!cutoff) throw new Error("Choose an active cutoff before exporting a backup.");
  const backup = createActiveCutoffBackup(cutoff);
  const filename = `hr-shift-handoff-${cutoff.startDate}-${cutoff.endDate}.json`;
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Backup for ${cutoff.name} exported.`);
}

async function importActiveCutoffBackup(file) {
  try {
    const activeCutoff = database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId);
    if (!activeCutoff) throw new Error("Choose an active cutoff before importing a backup.");
    if (isCutoffCompleted(activeCutoff)) {
      throw new Error("This cutoff is completed and read-only; its backup cannot be imported.");
    }
    const contents = await file.text();
    let backup;
    try {
      backup = JSON.parse(contents);
    } catch {
      throw new Error("The selected file is not valid JSON.");
    }
    if (
      !backup
      || backup.format !== CUTOFF_BACKUP_FORMAT
      || backup.version !== CUTOFF_BACKUP_VERSION
      || backup.clientName !== getActiveClientName()
      || !backup.cutoff
      || typeof backup.cutoff.id !== "string"
      || backup.cutoff.startDate !== activeCutoff.startDate
      || backup.cutoff.endDate !== activeCutoff.endDate
      || !Array.isArray(backup.employeeCutoffRecords)
      || !Array.isArray(backup.hrOtEntries)
      || !Array.isArray(backup.hrScheduleItems)
    ) {
      throw new Error("This backup does not match the active cutoff or client.");
    }
    if (
      !backup.employeeCutoffRecords.every((record) => (
        record && typeof record === "object" && !Array.isArray(record)
        && record.cutoffId === backup.cutoff.id
      ))
      || !backup.hrOtEntries.every((entry) => (
        entry && typeof entry === "object" && !Array.isArray(entry)
        && entry.cutoffId === backup.cutoff.id
      ))
      || !backup.hrScheduleItems.every((item) => (
        item && typeof item === "object" && !Array.isArray(item)
        && typeof item.date === "string"
        && item.date >= activeCutoff.startDate && item.date <= activeCutoff.endDate
      ))
    ) {
      throw new Error("The backup contains records outside its cutoff snapshot.");
    }

    const next = structuredClone(database);
    const employeeRecordCount = next.employeeCutoffRecords.filter((record) => (
      record.cutoffId === activeCutoff.id
    )).length;
    const overtimeEntryCount = next.hrOtEntries.filter((entry) => (
      entry.cutoffId === activeCutoff.id
    )).length;
    const scheduleItemCount = next.hrScheduleItems.filter((item) => (
      activeCutoff.startDate <= item.date && item.date <= activeCutoff.endDate
    )).length;
    const employeeRecords = backup.employeeCutoffRecords.map((record) => ({
      ...record,
      cutoffId: activeCutoff.id,
      processedBy: typeof record.processedBy === "string" ? record.processedBy : "",
    }));
    const overtimeEntries = backup.hrOtEntries.map((entry) => ({
      ...entry,
      cutoffId: activeCutoff.id,
    }));
    const retainedOtIds = new Set(next.hrOtEntries
      .filter((entry) => entry.cutoffId !== activeCutoff.id)
      .map((entry) => entry.id));
    if (overtimeEntries.some((entry) => retainedOtIds.has(entry.id))) {
      throw new Error("The backup contains an OT entry ID already used by another cutoff.");
    }
    const retainedScheduleIds = new Set(next.hrScheduleItems
      .filter((item) => item.date < activeCutoff.startDate || item.date > activeCutoff.endDate)
      .map((item) => item.id));
    if (backup.hrScheduleItems.some((item) => retainedScheduleIds.has(item.id))) {
      throw new Error("The backup contains a schedule item ID already used outside this cutoff.");
    }

    next.employeeCutoffRecords = next.employeeCutoffRecords
      .filter((record) => record.cutoffId !== activeCutoff.id)
      .concat(employeeRecords);
    next.hrOtEntries = next.hrOtEntries
      .filter((entry) => entry.cutoffId !== activeCutoff.id)
      .concat(overtimeEntries);
    next.hrScheduleItems = next.hrScheduleItems
      .filter((item) => item.date < activeCutoff.startDate || item.date > activeCutoff.endDate)
      .concat(structuredClone(backup.hrScheduleItems));
    validateDatabase(next);
    const formatCount = (count, singular, plural) => `${count} ${count === 1 ? singular : plural}`;
    const confirmImport = window.confirm(
      `Import the ${activeCutoff.name} backup? This replaces ${formatCount(employeeRecordCount, "employee record", "employee records")}, ${formatCount(overtimeEntryCount, "OT entry", "OT entries")}, and ${formatCount(scheduleItemCount, "schedule item", "schedule items")} for this cutoff. Other cutoff data will be kept.`,
    );
    if (!confirmImport) {
      showToast("Backup import cancelled.");
      return;
    }
    await persist(next);
    showToast(`Backup for ${activeCutoff.name} imported.`);
  } finally {
    elements.cutoffBackupFile.value = "";
  }
}

function renderCutoffTracker() {
  if (!database) return;
  const cycles = [...database.cutoffCycles].sort((a, b) => (
    b.startDate.localeCompare(a.startDate) || a.name.localeCompare(b.name)
  ));
  elements.trackerCutoffSelect.replaceChildren(
    new Option(cycles.length ? "Choose a Cutoff Cycle" : "No cutoff cycles", ""),
    ...cycles.map((cycle) => new Option(
      `${formatTrackerCutoffName(cycle.startDate, cycle.endDate)}${isCutoffCompleted(cycle) ? " · Completed" : ""}`,
      cycle.id,
    )),
  );
  elements.trackerCutoffSelect.disabled = cycles.length === 0;
  if (!cycles.some((cycle) => cycle.id === selectedTrackerCutoffId)) {
    selectedTrackerCutoffId = "";
  }
  elements.trackerCutoffSelect.value = selectedTrackerCutoffId;
  if (!elements.trackerCutoffStart.value) resetTrackerCutoffDates();
  elements.trackerEmployeeList.replaceChildren();
  const cycle = cycles.find((item) => item.id === selectedTrackerCutoffId);
  const readOnly = isCutoffCompleted(cycle);
  elements.cutoffReadOnlyBadge.hidden = !readOnly;
  elements.completeCutoffCheckbox.checked = readOnly;
  elements.completeCutoffCheckbox.disabled = !cycle;
  elements.completeVisibleTrackerEmployeesButton.disabled = !cycle || readOnly;
  elements.resetTrackerCutoffButton.disabled = !cycle || readOnly;
  elements.deleteTrackerCutoffButton.disabled = !cycle;
  elements.exportCutoffBackupButton.disabled = !cycle;
  elements.importCutoffBackupButton.disabled = !cycle;
  if (!cycle) {
    elements.trackerCompletionCount.textContent = "Completed employees: 0 of 0";
    elements.trackerEmployeeList.append(emptyMessage(
      cycles.length
        ? "Choose a cutoff cycle to view employee entries."
        : "No cutoff cycle is available yet.",
    ));
    return;
  }

  const cycleRecords = database.employeeCutoffRecords.filter((record) => (
    record.cutoffId === cycle.id
  ));
  const cycleTotal = cycleRecords.length;
  const entries = getFilteredTrackerRecords(cycle);
  elements.completeVisibleTrackerEmployeesButton.disabled = readOnly || entries.length === 0;
  const completed = entries.filter(isCutoffEntryComplete).length;
  elements.trackerCompletionCount.textContent = `Completed employees: ${completed} of ${entries.length}`;
  if (!entries.length) {
    elements.trackerEmployeeList.append(emptyMessage(
      cycleTotal
        ? "No employees match these filters."
        : "This cutoff has no employees. Create the next cycle from a populated roster.",
    ));
    return;
  }

  for (const entry of entries) {
    const card = recordCard();
    card.classList.add("tracker-employee-card");
    if (isCutoffEntryComplete(entry)) card.classList.add("is-completed");
    const sickDatesReadOnly = readOnly || cycle.id !== selectedTrackerCutoffId;
    const heading = makeElement("div", "task-card-heading");
    heading.append(makeElement("strong", "tracker-employee-name", entry.employeeName));
    const rosterEmployee = findClientEmployee(database.clientEmployees, entry.employeeName);
    const position = rosterEmployee?.position || entry.position;
    if (position) heading.append(makeElement("span", "client-employee-position", position));
    heading.append(makeElement(
      "span",
      "client-employee-department",
      rosterEmployee?.department || "No department",
    ));
    card.append(heading);
    const sickSectionKey = `${cycle.id}\u0000${entry.employeeName}`;
    const sickDetails = makeElement("details", "tracker-sick-details");
    sickDetails.open = openTrackerSickSections.has(sickSectionKey);
    sickDetails.addEventListener("toggle", () => {
      if (sickDetails.open) openTrackerSickSections.add(sickSectionKey);
      else openTrackerSickSections.delete(sickSectionKey);
    });
    sickDetails.append(makeElement(
      "summary",
      "",
      `Sick dates (${entry.sickDates.length})`,
    ));
    const sickFields = makeElement("div", "tracker-sick-fields");
    for (let index = 0; index <= entry.sickDates.length; index += 1) {
      const sickDate = makeElement("input", "tracker-sick-date");
      sickDate.type = "date";
      sickDate.value = entry.sickDates[index] || "";
      sickDate.min = cycle.startDate;
      sickDate.max = cycle.endDate;
      sickDate.disabled = sickDatesReadOnly;
      sickDate.dataset.trackerCutoffId = cycle.id;
      sickDate.dataset.trackerEmployee = entry.employeeName;
      sickDate.dataset.trackerField = "sickDate";
      sickDate.dataset.sickDateIndex = String(index);
      const row = makeElement("div", "tracker-sick-date-row");
      row.append(sickDate);
      if (index < entry.sickDates.length && !sickDatesReadOnly) {
        const deleteButton = makeButton(
          "\u00d7",
          "icon-button tracker-delete-sick-date",
          () => runSafely(() => removeTrackerSickDate(cycle.id, entry.employeeName, index)),
        );
        deleteButton.setAttribute("aria-label", `Delete sick date ${entry.sickDates[index]}`);
        deleteButton.title = `Delete sick date ${entry.sickDates[index]}`;
        row.append(deleteButton);
      }
      const sickLabel = makeElement(
        "label",
        "tracker-sick-field",
        index < entry.sickDates.length ? `Sick date ${index + 1}` : "Add sick date",
      );
      sickLabel.append(row);
      sickFields.append(sickLabel);
    }
    sickDetails.append(sickFields);
    card.append(sickDetails);

    const checks = makeElement("div", "tracker-checks");
    const checklist = [
      ["absent", "Absent"],
      ["leave", "Leave"],
      ["dtr", "DTR"],
      ["ot", "OT"],
    ];
    if (entry.sickDates.length) checklist.unshift(["btw", "BTW"]);
    for (const [checkName, labelText] of checklist) {
      const input = makeElement("input", "");
      input.type = "checkbox";
      input.checked = entry.checks[checkName];
      input.disabled = readOnly;
      input.title = checkName === "btw" ? "Back to Work form" : labelText;
      input.dataset.trackerCutoffId = cycle.id;
      input.dataset.trackerEmployee = entry.employeeName;
      input.dataset.trackerField = "check";
      input.dataset.checkName = checkName;
      const label = makeElement(
        "label",
        `checkbox-label tracker-check${checkName === "btw" ? " tracker-btw-check" : ""}`,
        labelText,
      );
      label.prepend(input);
      checks.append(label);
    }
    card.append(checks);

    const completedInput = makeElement("input", "");
    completedInput.type = "checkbox";
    completedInput.checked = entry.completed;
    completedInput.disabled = readOnly || (entry.sickDates.length > 0 && !entry.checks.btw);
    completedInput.dataset.trackerCutoffId = cycle.id;
    completedInput.dataset.trackerEmployee = entry.employeeName;
    completedInput.dataset.trackerField = "completed";
    const completedLabel = makeElement(
      "label",
      "checkbox-label tracker-completed",
      "Mark as Completed",
    );
    completedLabel.prepend(completedInput);
    card.append(completedLabel);

    const attentionInput = makeElement("input", "");
    attentionInput.type = "checkbox";
    attentionInput.checked = entry.needsAttention;
    attentionInput.disabled = readOnly;
    attentionInput.dataset.trackerCutoffId = cycle.id;
    attentionInput.dataset.trackerEmployee = entry.employeeName;
    attentionInput.dataset.trackerField = "needsAttention";
    const attentionLabel = makeElement(
      "label",
      "checkbox-label tracker-attention",
      "Needs Attention / Blocked",
    );
    attentionLabel.prepend(attentionInput);
    card.append(attentionLabel);

    const note = makeElement("textarea", "tracker-note");
    note.value = entry.handoffNote;
    note.disabled = readOnly;
    note.maxLength = 500;
    note.rows = 2;
    note.placeholder = "Short handoff note";
    note.setAttribute("aria-label", `Handoff note for ${entry.employeeName}`);
    note.dataset.trackerCutoffId = cycle.id;
    note.dataset.trackerEmployee = entry.employeeName;
    note.dataset.trackerField = "handoffNote";
    card.append(note);
    const processedBy = entry.processedBy || "Not recorded";
    card.append(makeElement(
      "p",
      "record-meta tracker-updated",
      `Updated ${formatDateTime(entry.updatedAt)} · Processed by ${processedBy}`,
    ));
    elements.trackerEmployeeList.append(card);
  }
}

function getFilteredTrackerRecords(cycle) {
  const filter = elements.trackerStatusFilter.value;
  const search = elements.trackerEmployeeSearch.value.trim().toLocaleLowerCase();
  const department = elements.trackerDepartmentFilter.value;
  return database.employeeCutoffRecords.filter((record) => {
    if (record.cutoffId !== cycle.id) return false;
    if (filter === "incomplete" && isCutoffEntryComplete(record)) return false;
    if (filter === "attention" && !hasCutoffAttention(record)) return false;
    if (filter === "sick" && record.sickDates.length === 0) return false;
    if (!record.employeeName.toLocaleLowerCase().includes(search)) return false;
    return !department || findClientEmployee(database.clientEmployees, record.employeeName)?.department === department;
  }).sort((a, b) => a.employeeName.localeCompare(b.employeeName));
}

async function removeTrackerSickDate(cutoffId, employeeName, index) {
  const field = {
    type: "date",
    value: "",
    dataset: {
      trackerCutoffId: cutoffId,
      trackerEmployee: employeeName,
      trackerField: "sickDate",
      sickDateIndex: String(index),
    },
  };
  await saveTrackerField(field);
}

function isCutoffEntryComplete(entry) {
  return entry.completed === true;
}

function requiredCutoffItemsComplete(entry) {
  return entry.checks.dtr && (!entry.sickDates.length || entry.checks.btw);
}

async function saveTrackerField(field) {
  if (!currentUserProfile.name) {
    throw new Error("Set Current User in Settings before updating cutoff records.");
  }
  const entry = database.employeeCutoffRecords.find((record) => (
    record.cutoffId === field.dataset.trackerCutoffId
    && record.employeeName === field.dataset.trackerEmployee
  ));
  if (!entry) throw new Error("The cutoff employee record could not be found.");
  const cycle = database.cutoffCycles.find((item) => item.id === entry.cutoffId);
  if (isCutoffCompleted(cycle)) {
    throw new Error("This cutoff is completed and read-only.");
  }
  const fieldName = field.dataset.trackerField;
  if (fieldName === "sickDate" && entry.cutoffId !== selectedTrackerCutoffId) {
    throw new Error("Sick dates can only be updated in the selected cutoff.");
  }
  const allowedFields = [
    "sickDate",
    "check",
    "completed",
    "needsAttention",
    "handoffNote",
  ];
  if (!allowedFields.includes(fieldName)) throw new Error("This cutoff-tracking field is not supported.");
  const value = field.type === "checkbox" ? field.checked : field.value;
  if (fieldName === "sickDate" && value && !isValidDateOnly(value)) {
    throw new Error("Enter a valid sick date.");
  }
  if (fieldName === "sickDate" && value && (value < cycle.startDate || value > cycle.endDate)) {
    throw new Error("Sick dates must be within the selected cutoff date range.");
  }
  if (fieldName === "handoffNote" && value.length > 500) {
    throw new Error("Handoff notes must be 500 characters or fewer.");
  }
  if (fieldName === "check" && !["btw", "absent", "leave", "dtr", "ot"].includes(field.dataset.checkName)) {
    throw new Error("This cutoff checklist item is not supported.");
  }
  if (fieldName === "check" && field.dataset.checkName === "btw" && value && !entry.sickDates.length) {
    throw new Error("A sick date is required before marking the BTW form complete.");
  }
  if (fieldName === "completed" && value && entry.sickDates.length && !entry.checks.btw) {
    throw new Error("Complete the required BTW form before marking this employee completed.");
  }
  const next = structuredClone(database);
  const nextEntry = next.employeeCutoffRecords.find((record) => (
    record.cutoffId === entry.cutoffId && record.employeeName === entry.employeeName
  ));
  if (fieldName === "sickDate") {
    const index = Number(field.dataset.sickDateIndex);
    if (!Number.isInteger(index) || index < 0 || index > nextEntry.sickDates.length) {
      throw new Error("This sick-date field is no longer available.");
    }
    if (index === nextEntry.sickDates.length) {
      if (value) nextEntry.sickDates.push(value);
    } else if (value) {
      if (nextEntry.sickDates.some((date, dateIndex) => date === value && dateIndex !== index)) {
        throw new Error("This sick date is already recorded.");
      }
      nextEntry.sickDates[index] = value;
    } else {
      nextEntry.sickDates.splice(index, 1);
    }
    nextEntry.sickDates.sort();
    if (!nextEntry.sickDates.length) nextEntry.checks.btw = false;
  } else if (fieldName === "check") {
    nextEntry.checks[field.dataset.checkName] = value;
  } else if (fieldName === "completed") {
    nextEntry.completed = value;
    if (value) nextEntry.checks.dtr = true;
  } else {
    nextEntry[fieldName] = value;
  }
  if (nextEntry.completed && !requiredCutoffItemsComplete(nextEntry)) {
    nextEntry.completed = false;
  }
  nextEntry.updatedAt = new Date().toISOString();
  nextEntry.processedBy = currentUserProfileLabel();
  validateDatabase(next);
  await persist(next);
}

function pendingCutoffItems(entry) {
  const pending = [];
  if (entry.sickDates.length && !entry.checks.btw) pending.push("Back to Work (BTW)");
  if (!entry.checks.absent) pending.push("Absent");
  if (!entry.checks.leave) pending.push("Leave");
  if (!entry.checks.dtr) pending.push("DTR");
  if (!entry.checks.ot) pending.push("OT");
  return pending;
}

function hasCutoffAttention(entry) {
  return Boolean(entry.needsAttention);
}

function generateHandoffSummary() {
  const cycle = database.cutoffCycles.find((item) => item.id === selectedTrackerCutoffId);
  if (!cycle) throw new Error("Choose a cutoff cycle before generating the handoff summary.");
  const records = database.employeeCutoffRecords.filter((record) => record.cutoffId === cycle.id);
  const completeCount = records.filter(isCutoffEntryComplete).length;
  const legacyCurrentUser = getCurrentUser();
  const legacyFollowUps = database.hrScheduleRequests.filter((request) => (
    (currentUserProfile.name
      ? isCurrentUserName(request.employeeName)
      : legacyCurrentUser?.id === request.employeeId)
    && request.status === "pending"
    && request.managerFollowUp
  )).sort((a, b) => a.date.localeCompare(b.date));
  const scheduleFollowUps = database.hrScheduleItems
    .filter((item) => isScheduleReminderOverdue(item))
    .sort((a, b) => a.date.localeCompare(b.date));
  const clientName = getActiveClientName();
  const cutoffLabel = formatTrackerCutoffName(cycle.startDate, cycle.endDate);
  const lines = [
    `SHIFT HANDOFF REPORT`,
    `Client: ${clientName}`,
    `Prepared by: ${currentUserProfileLabel() || "Not set"}`,
    `Cutoff: ${cutoffLabel}`,
    `Client-employee checklist: ${completeCount} of ${records.length} complete`,
    ...(isCutoffCompleted(cycle) ? ["Status: Completed / Read-Only"] : []),
    "",
    "PENDING OR BLOCKED EMPLOYEE ITEMS",
  ];
  const pendingEntries = records.filter((entry) => (
    !isCutoffEntryComplete(entry)
    || entry.needsAttention
    || Boolean(entry.handoffNote.trim())
    || pendingCutoffItems(entry).length > 0
  ));
  if (!pendingEntries.length) {
    lines.push("- None");
  } else {
    for (const entry of pendingEntries) {
      const missing = pendingCutoffItems(entry);
      const state = entry.needsAttention
        ? "Needs Attention / Blocked"
        : isCutoffEntryComplete(entry)
          ? "Completed; other checklist items pending"
          : "Pending";
      const details = missing.length ? ` — pending: ${missing.join(", ")}` : "";
      lines.push(`- ${entry.employeeName} (${state})${details}`);
      if (entry.sickDates.length) lines.push(`  - Sick dates: ${entry.sickDates.join(", ")}`);
      if (entry.handoffNote.trim()) lines.push(`  - Note: ${entry.handoffNote.trim()}`);
      if (entry.processedBy) {
        lines.push(`  - Updated: ${formatDateTime(entry.updatedAt)} by ${entry.processedBy}`);
      }
    }
  }
  lines.push("", "HR MANAGER FOLLOW-UPS");
  if (!scheduleFollowUps.length && !legacyFollowUps.length) {
    lines.push("- None");
  }
  for (const item of scheduleFollowUps) {
    const shiftLabel = item.shiftLabel ? ` — ${item.shiftLabel}` : "";
    const itemText = `${item.date}${shiftLabel} (${scheduleRequestLabel(item.requestType)} · Follow-up overdue)`;
    lines.push(`- ${itemText}`);
  }
  for (const request of legacyFollowUps) {
    const requestType = request.type === "dayoff" ? "Day Off" : request.type[0].toUpperCase() + request.type.slice(1);
    lines.push(`- ${request.date} — ${requestType} (Pending)`);
    if (request.note.trim()) lines.push(`  - Note: ${request.note.trim()}`);
  }
  lines.push("", "RESIGNED EMPLOYEE CLEARANCE & FINAL PAY");
  const resignedEmployees = [...database.resignedEmployees].sort((a, b) => (
    a.employeeName.localeCompare(b.employeeName)
  ));
  if (!resignedEmployees.length) lines.push("- None");
  for (const record of resignedEmployees) {
    lines.push(
      `- ${record.employeeName}: clearance ${resignedStatusLabel(record.clearanceStatus)}; final pay ${resignedStatusLabel(record.finalPayStatus)}`,
    );
    if (record.notes.trim()) lines.push(`  - Note: ${record.notes.trim()}`);
    lines.push(`  - Updated: ${formatDateTime(record.updatedAt)}`);
  }
  return lines.join("\n");
}

function renderHandoffPreview() {
  if (!database) return;
  const cycleExists = database.cutoffCycles.some((item) => item.id === selectedTrackerCutoffId);
  elements.handoffSummaryOutput.value = cycleExists
    ? generateHandoffSummary()
    : "Select or create a cutoff cycle to preview a handoff.";
}

function generateHandoffPreview() {
  const summary = generateHandoffSummary();
  elements.handoffSummaryOutput.value = summary;
  showToast("Handoff preview generated.");
}

async function copyHandoffSummary() {
  const summary = elements.handoffSummaryOutput.value.trim();
  if (!summary || summary.startsWith("Select or create a cutoff")) {
    throw new Error("Generate a handoff preview before copying it.");
  }
  const clipboard = window.navigator?.clipboard;
  if (!clipboard?.writeText) {
    throw new Error("Clipboard access is unavailable; copy the preview text manually.");
  }
  await clipboard.writeText(summary);
  showToast("Shift handoff copied to clipboard.");
}

function renderMyHrLog() {
  if (!database) return;
  const employee = getCurrentUser();
  const activeCutoff = database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId);
  const activeCutoffReadOnly = isCutoffCompleted(activeCutoff);
  let editingOt = database.hrOtEntries.find((entry) => entry.id === elements.hrOvertimeId.value);
  if (editingOt && isOtEntryReadOnly(editingOt)) {
    resetHrOvertimeForm();
    editingOt = null;
  }
  if (activeCutoffReadOnly && elements.hrScheduleId.value) resetHrScheduleForm();
  elements.hrLogReadOnlyBadge.hidden = !activeCutoffReadOnly;
  elements.hrLogReadOnlyMessage.hidden = !activeCutoffReadOnly;
  if (!elements.hrOvertimeDate.value) elements.hrOvertimeDate.value = toLocalDateInput(new Date());
  if (!elements.hrScheduleDate.value) elements.hrScheduleDate.value = toLocalDateInput(new Date());
  const otDateReadOnly = isOtDateReadOnly(elements.hrOvertimeDate.value);
  elements.hrOvertimeDate.disabled = Boolean(editingOt && isOtEntryReadOnly(editingOt));
  for (const field of [
    elements.hrOvertimeHours,
    elements.hrOvertimeNote,
    elements.saveHrOvertimeButton,
  ]) {
    field.disabled = otDateReadOnly || Boolean(editingOt && isOtEntryReadOnly(editingOt));
  }
  elements.cancelHrOvertimeEdit.disabled = Boolean(editingOt && isOtEntryReadOnly(editingOt));
  for (const field of [
    elements.hrScheduleDate,
    elements.hrScheduleShiftLabel,
    elements.hrScheduleType,
    elements.hrScheduleStatus,
    elements.hrScheduleRemindAfterHours,
    elements.saveHrScheduleButton,
    elements.cancelHrScheduleEdit,
  ]) {
    field.disabled = activeCutoffReadOnly;
  }
  elements.hrLogUserMessage.hidden = Boolean(currentUserProfile.name);
  const activeOtEntries = activeCutoff
    ? database.hrOtEntries.filter((entry) => entry.cutoffId === activeCutoff.id)
    : [];
  const totalHours = activeOtEntries.reduce((total, entry) => total + entry.hours, 0);
  elements.hrOvertimeTotal.textContent = activeCutoff
    ? `${formatTrackerCutoffName(activeCutoff.startDate, activeCutoff.endDate)}: ${totalHours.toFixed(2)} hours for the active cutoff`
    : "No active cutoff selected. OT can still be logged for any date.";
  const legacyOvertimeLogs = database.hrOvertimeLogs.filter((log) => (
    currentUserProfile.name
      ? isCurrentUserName(log.employeeName)
      : employee?.id === log.employeeId
  ));
  elements.hrOvertimeList.replaceChildren();
  if (!database.hrOtEntries.length && !legacyOvertimeLogs.length) {
    elements.hrOvertimeList.append(emptyMessage("No rendered overtime has been logged."));
  }
  for (const entry of [...database.hrOtEntries].sort((a, b) => b.date.localeCompare(a.date))) {
    const card = recordCard();
    card.append(makeElement("strong", "", `${entry.date} — ${entry.hours} hours`));
    const entryCutoff = database.cutoffCycles.find((cycle) => cycle.id === entry.cutoffId);
    card.append(makeElement(
      "span",
      "badge",
      entryCutoff
        ? formatTrackerCutoffName(entryCutoff.startDate, entryCutoff.endDate)
        : "No cutoff cycle",
    ));
    if (entry.note) card.append(makeElement("p", "record-notes", entry.note));
    appendHrRecordActions(card, "overtime", entry, false, isOtEntryReadOnly(entry));
    elements.hrOvertimeList.append(card);
  }
  for (const log of [...legacyOvertimeLogs].sort((a, b) => b.date.localeCompare(a.date))) {
    const card = recordCard();
    card.append(makeElement("strong", "", `${log.date} — ${log.hours} hours`));
    card.append(makeElement("span", "badge", "Legacy · no cutoff"));
    if (log.note) card.append(makeElement("p", "record-notes", log.note));
    const actions = makeElement("div", "record-actions");
    actions.append(makeButton(
      "Delete",
      "danger",
      () => runSafely(() => deleteLegacyHrEntry("overtime", log.id)),
    ));
    card.append(actions);
    elements.hrOvertimeList.append(card);
  }

  const legacyRequests = database.hrScheduleRequests.filter((request) => (
    currentUserProfile.name
      ? isCurrentUserName(request.employeeName)
      : employee?.id === request.employeeId
  ));
  const scheduleItems = [...database.hrScheduleItems].sort((a, b) => (
    b.date.localeCompare(a.date) || a.shiftLabel.localeCompare(b.shiftLabel)
  ));
  elements.hrScheduleList.replaceChildren();
  if (!scheduleItems.length && !legacyRequests.length) {
    elements.hrScheduleList.append(emptyMessage("No schedule requests have been logged."));
  }
  for (const item of scheduleItems) {
    const card = recordCard();
    card.append(makeElement(
      "strong",
      "",
      `${item.date}${item.shiftLabel ? ` — ${item.shiftLabel}` : ""}`,
    ));
    card.append(makeElement("span", "badge", scheduleRequestLabel(item.requestType)));
    card.append(makeElement("span", "badge", item.status[0].toUpperCase() + item.status.slice(1)));
    const overdue = isScheduleReminderOverdue(item);
    if (overdue) {
      card.classList.add("manager-follow-up-card");
      card.append(makeElement("span", "badge manager-follow-up-badge", "Follow-up overdue"));
    }
    const followedUpText = item.lastFollowedUpAt
      ? formatDateTime(item.lastFollowedUpAt)
      : "Not yet";
    card.append(makeElement(
      "p",
      "record-meta",
      `Reminder after ${item.remindAfterHours} hours · Last followed up: ${followedUpText}`,
    ));
    appendHrRecordActions(
      card,
      "schedule",
      item,
      overdue,
      activeCutoffReadOnly || isScheduleDateInCompletedCutoff(item.date),
    );
    elements.hrScheduleList.append(card);
  }
  for (const request of [...legacyRequests].sort((a, b) => b.date.localeCompare(a.date))) {
    const card = recordCard();
    card.append(makeElement("strong", "", `${request.date} — ${scheduleRequestLabel(request.type)}`));
    card.append(makeElement("span", "badge", request.status[0].toUpperCase() + request.status.slice(1)));
    card.append(makeElement("span", "badge", "Legacy"));
    if (request.note) card.append(makeElement("p", "record-notes", request.note));
    const actions = makeElement("div", "record-actions");
    actions.append(makeButton(
      "Delete",
      "danger",
      () => runSafely(() => deleteLegacyHrEntry("schedule", request.id)),
    ));
    card.append(actions);
    elements.hrScheduleList.append(card);
  }
  updateFollowUpReminderToast();
  renderHrOvertimeWeekCalendar(database.hrOtEntries);
  renderOtReportPreview(activeCutoff, activeOtEntries);
  renderHrScheduleCalendar(activeCutoffReadOnly);
  renderOtEarningsAmount();
}

function renderResignedEmployees() {
  if (!database) return;
  elements.resignedClientIndicator.textContent = `Client: ${getActiveClientName()} · Records are saved in this folder.`;
  const employeeOptions = [...database.clientEmployees]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((employee) => {
      const option = makeElement("option", "");
      option.value = employee.name;
      return option;
    });
  elements.resignedEmployeeNameSuggestions.replaceChildren(...employeeOptions);
  updateResignedEmployeeNameClearButton();
  elements.resignedEmployeeList.replaceChildren();
  const records = [...database.resignedEmployees].sort((a, b) => (
    a.employeeName.localeCompare(b.employeeName)
  ));
  if (!records.length) {
    elements.resignedEmployeeList.append(
      emptyMessage("No resigned employees are being tracked for this client."),
    );
    return;
  }
  for (const record of records) {
    const card = recordCard();
    card.append(makeElement("strong", "", record.employeeName));
    card.append(makeElement(
      "span",
      "badge",
      `Clearance: ${resignedStatusLabel(record.clearanceStatus)}`,
    ));
    card.append(makeElement(
      "span",
      "badge",
      `Final Pay: ${resignedStatusLabel(record.finalPayStatus)}`,
    ));
    if (record.notes) card.append(makeElement("p", "record-notes", record.notes));
    card.append(makeElement("p", "record-meta", `Updated ${formatDateTime(record.updatedAt)}`));
    const actions = makeElement("div", "record-actions");
    actions.append(
      makeButton("Edit", "secondary", () => editResignedEmployee(record.id)),
      makeButton("Delete", "danger", () => runSafely(() => deleteResignedEmployee(record.id))),
    );
    card.append(actions);
    elements.resignedEmployeeList.append(card);
  }
}

function resignedStatusLabel(status) {
  return status.replace("-", " ").replace(/\b\w/g, (letter) => letter.toLocaleUpperCase());
}

function editResignedEmployee(id) {
  const record = database.resignedEmployees.find((item) => item.id === id);
  if (!record) return;
  elements.resignedEmployeeId.value = record.id;
  elements.resignedEmployeeName.value = record.employeeName;
  elements.resignedEmployeeName.readOnly = Boolean(
    findClientEmployee(database.clientEmployees, record.employeeName),
  );
  updateResignedEmployeeNameClearButton();
  elements.resignedClearanceStatus.value = record.clearanceStatus;
  elements.resignedFinalPayStatus.value = record.finalPayStatus;
  elements.resignedEmployeeNotes.value = record.notes;
  elements.resignedEmployeeFormHeading.textContent = "Edit Resigned Employee";
  elements.saveResignedEmployeeButton.textContent = "Save Changes";
  elements.cancelResignedEmployeeEdit.hidden = false;
  elements.resignedEmployeeName.focus();
}

function resetResignedEmployeeForm() {
  elements.resignedEmployeeForm.reset();
  elements.resignedEmployeeId.value = "";
  elements.resignedEmployeeName.value = "";
  elements.resignedEmployeeName.readOnly = false;
  updateResignedEmployeeNameClearButton();
  elements.resignedEmployeeFormHeading.textContent = "Add Resigned Employee";
  elements.saveResignedEmployeeButton.textContent = "Add Record";
  elements.cancelResignedEmployeeEdit.hidden = true;
}

async function saveResignedEmployee() {
  const enteredName = elements.resignedEmployeeName.value.trim();
  const clearanceStatus = elements.resignedClearanceStatus.value;
  const finalPayStatus = elements.resignedFinalPayStatus.value;
  const notes = elements.resignedEmployeeNotes.value.trim();
  const id = elements.resignedEmployeeId.value;
  if (!enteredName) throw new Error("Choose an employee from this client's roster.");
  if (enteredName.length > 120 || notes.length > 1000) {
    throw new Error("Employee names must be 120 characters or fewer and notes 1,000 or fewer.");
  }
  if (!RESIGNED_CLEARANCE_STATUSES.includes(clearanceStatus)) {
    throw new Error("Choose a valid clearance status.");
  }
  if (!RESIGNED_FINAL_PAY_STATUSES.includes(finalPayStatus)) {
    throw new Error("Choose a valid final-pay status.");
  }
  const existing = id
    ? database.resignedEmployees.find((record) => record.id === id)
    : null;
  if (id && !existing) throw new Error("The resigned-employee record no longer exists.");
  const rosterEmployee = findClientEmployee(database.clientEmployees, enteredName);
  const employeeName = rosterEmployee?.name
    || (existing && existing.employeeName.toLocaleLowerCase() === enteredName.toLocaleLowerCase()
      ? existing.employeeName
      : "");
  if (!employeeName) throw new Error("Choose a valid employee from this client's roster.");
  if (database.resignedEmployees.some((record) => (
    record.id !== id
    && record.employeeName.toLocaleLowerCase() === employeeName.toLocaleLowerCase()
  ))) {
    throw new Error("A clearance record for this employee already exists.");
  }
  const record = {
    id: existing?.id || newId(),
    employeeName,
    clearanceStatus,
    finalPayStatus,
    notes,
    updatedAt: new Date().toISOString(),
  };
  const next = structuredClone(database);
  if (existing) {
    const index = next.resignedEmployees.findIndex((item) => item.id === id);
    next.resignedEmployees[index] = record;
  } else {
    next.resignedEmployees.push(record);
  }
  validateDatabase(next);
  await persist(next);
  resetResignedEmployeeForm();
  showToast(existing ? "Resigned-employee record updated." : "Resigned-employee record added.");
}

function updateResignedEmployeeNameClearButton() {
  elements.clearResignedEmployeeNameButton.hidden = !elements.resignedEmployeeName.value;
}

function handleResignedEmployeeNameInput() {
  const employee = database
    ? findClientEmployee(database.clientEmployees, elements.resignedEmployeeName.value)
    : null;
  if (employee) {
    elements.resignedEmployeeName.value = employee.name;
    elements.resignedEmployeeName.readOnly = true;
  } else {
    elements.resignedEmployeeName.readOnly = false;
  }
  updateResignedEmployeeNameClearButton();
}

function clearResignedEmployeeName() {
  elements.resignedEmployeeName.value = "";
  elements.resignedEmployeeName.readOnly = false;
  updateResignedEmployeeNameClearButton();
  elements.resignedEmployeeName.focus();
}

async function deleteResignedEmployee(id) {
  const record = database.resignedEmployees.find((item) => item.id === id);
  if (!record) return;
  if (!window.confirm(`Delete the clearance record for ${record.employeeName}?`)) return;
  const next = structuredClone(database);
  next.resignedEmployees = next.resignedEmployees.filter((item) => item.id !== id);
  validateDatabase(next);
  await persist(next);
  if (elements.resignedEmployeeId.value === id) resetResignedEmployeeForm();
  showToast("Resigned-employee record deleted.");
}

async function deleteLegacyHrEntry(type, id) {
  const collectionName = type === "overtime" ? "hrOvertimeLogs" : "hrScheduleRequests";
  const entry = database[collectionName].find((item) => item.id === id);
  if (!entry) return;
  const label = type === "overtime" ? "legacy overtime entry" : "legacy schedule entry";
  if (!window.confirm(`Delete this ${label}? This cannot be undone.`)) return;
  const next = structuredClone(database);
  next[collectionName] = next[collectionName].filter((item) => item.id !== id);
  validateDatabase(next);
  await persist(next);
  showToast("Legacy entry deleted.");
}

function renderHrOvertimeWeekCalendar(entries = []) {
  const grid = elements.hrOvertimeWeekGrid;
  grid.replaceChildren();
  grid.className = "shift-calendar-grid week-view hr-log-calendar";
  const weekStart = getWeekStart(hrOvertimeCalendarDate);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const periodFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
  elements.hrOvertimePeriodLabel.textContent = `${periodFormat.format(weekStart)} – ${periodFormat.format(weekEnd)}, ${weekEnd.getFullYear()}`;
  const entriesByDate = new Map();
  for (const entry of entries) {
    if (!entriesByDate.has(entry.date)) entriesByDate.set(entry.date, []);
    entriesByDate.get(entry.date).push(entry);
  }
  let visibleEntryCount = 0;
  for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + dayOffset);
    const dateKey = toLocalDateInput(date);
    const cell = makeCalendarDay(date, dateKey, true);
    cell.classList.add("hr-calendar-day");
    const dayEntries = entriesByDate.get(dateKey) || [];
    for (const entry of dayEntries) {
      visibleEntryCount += 1;
      const card = makeElement("article", "calendar-hr-request-card");
      card.append(makeElement("strong", "", `${entry.hours} OT hours`));
      if (entry.note) card.append(makeElement("span", "calendar-hr-request-note", entry.note));
      appendHrRecordActions(card, "overtime", entry, false, isOtEntryReadOnly(entry));
      cell.append(card);
    }
    const logButton = makeButton("Log OT", "secondary", () => {
      if (isOtDateReadOnly(dateKey)) {
        showToast("This date belongs to a completed cutoff and is read-only.", true);
        return;
      }
      elements.hrOvertimeDate.value = dateKey;
      renderMyHrLog();
      elements.hrOvertimeHours.focus();
    });
    logButton.disabled = isOtDateReadOnly(dateKey);
    cell.append(logButton);
    grid.append(cell);
  }
  if (!visibleEntryCount) grid.append(emptyMessage("No rendered OT entries in this week."));
}

function getWeekStart(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  return start;
}

function moveHrOvertimeWeek(direction) {
  hrOvertimeCalendarDate.setDate(hrOvertimeCalendarDate.getDate() + direction * 7);
  renderHrOvertimeWeekCalendar(database.hrOtEntries);
}

function renderOtReportPreview(cutoff, entries = []) {
  if (!cutoff) {
    elements.otReportPreview.value = "Select a cutoff in Cutoff Tracker to preview its OT report.";
    return;
  }
  const sortedEntries = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  const entryLines = sortedEntries.length
    ? sortedEntries.map((entry) => (
      `- ${entry.date}: ${entry.hours} hours${entry.note ? ` — ${entry.note}` : ""}`
    )).join("\n")
    : "- None";
  const values = {
    client: getActiveClientName(),
    cutoff: formatTrackerCutoffName(cutoff.startDate, cutoff.endDate),
    startDate: cutoff.startDate,
    endDate: cutoff.endDate,
    currentUser: currentUserProfileLabel() || "Not set",
    totalHours: sortedEntries.reduce((total, entry) => total + entry.hours, 0).toFixed(2),
    entries: entryLines,
  };
  elements.otReportPreview.value = DEFAULT_OT_REPORT_TEMPLATE.replace(
    /\{\{(client|cutoff|startDate|endDate|currentUser|totalHours|entries)\}\}/g,
    (_match, key) => values[key],
  );
}

function applyOtEarningsInputs() {
  elements.otEarningsHours.value = otEarningsInputState.hours;
  elements.otEarningsRate.value = otEarningsInputState.rate;
  elements.otEarningsRateUnit.value = otEarningsInputState.rateUnit;
  elements.otEarningsMultiplier.value = otEarningsInputState.multiplier;
  renderOtEarningsAmount();
}

function handleOtEarningsInput() {
  otEarningsInputState = {
    hours: elements.otEarningsHours.value,
    rate: elements.otEarningsRate.value,
    rateUnit: elements.otEarningsRateUnit.value,
    multiplier: elements.otEarningsMultiplier.value,
  };
  renderOtEarningsAmount();
  runSafely(() => saveLocalPreference(OT_EARNINGS_STATE_KEY, otEarningsInputState));
}

function renderOtEarningsAmount() {
  const values = [
    elements.otEarningsHours.value,
    elements.otEarningsRate.value,
    elements.otEarningsMultiplier.value,
  ];
  if (values.some((value) => value === "")) {
    elements.otEarningsAmount.value = "";
    return;
  }
  const [hours, rate, multiplier] = values.map(Number);
  if (
    ![hours, rate, multiplier].every(Number.isFinite)
    || hours <= 0
    || rate < 0
    || multiplier <= 0
    || !OVERTIME_RATE_UNITS.includes(elements.otEarningsRateUnit.value)
  ) {
    elements.otEarningsAmount.value = "";
    return;
  }
  const hourlyRate = convertOvertimeRateToHourly(
    rate,
    elements.otEarningsRateUnit.value,
    database?.overtimeSettings || createDefaultOvertimeSettings(),
    null,
  );
  elements.otEarningsAmount.value = calculateOvertimeAmount(hours, hourlyRate, multiplier).toFixed(2);
}

async function clearOtEarningsInputs() {
  otEarningsInputState = { hours: "", rate: "", rateUnit: "", multiplier: "" };
  applyOtEarningsInputs();
  await saveLocalPreference(OT_EARNINGS_STATE_KEY, otEarningsInputState);
  showToast("OT earnings fields cleared.");
}

function renderHrScheduleCalendar(readOnly = false) {
  const grid = elements.hrScheduleCalendarGrid;
  grid.replaceChildren();
  const schedulesByDate = new Map();
  for (const item of database.hrScheduleItems) {
    if (!schedulesByDate.has(item.date)) schedulesByDate.set(item.date, []);
    schedulesByDate.get(item.date).push(item);
  }
  const monthView = hrScheduleCalendarView === "month";
  let start;
  let end;
  if (monthView) {
    const first = new Date(hrScheduleCalendarDate.getFullYear(), hrScheduleCalendarDate.getMonth(), 1);
    const last = new Date(hrScheduleCalendarDate.getFullYear(), hrScheduleCalendarDate.getMonth() + 1, 0);
    start = new Date(first);
    start.setDate(first.getDate() - first.getDay());
    end = new Date(last);
    end.setDate(last.getDate() + 6 - last.getDay());
    elements.hrSchedulePeriodLabel.textContent = new Intl.DateTimeFormat(undefined, {
      month: "long",
      year: "numeric",
    }).format(hrScheduleCalendarDate);
    grid.className = "shift-calendar-grid month-view hr-log-calendar";
    for (let day = 0; day < 7; day += 1) {
      grid.append(makeElement(
        "div",
        "calendar-weekday",
        new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(2023, 0, day + 1)),
      ));
    }
  } else {
    start = getWeekStart(hrScheduleCalendarDate);
    end = new Date(start);
    end.setDate(start.getDate() + 6);
    const periodFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
    elements.hrSchedulePeriodLabel.textContent = `${periodFormat.format(start)} – ${periodFormat.format(end)}, ${end.getFullYear()}`;
    grid.className = "shift-calendar-grid week-view hr-log-calendar";
  }
  let visibleCount = 0;
  for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    const day = new Date(date);
    const dateKey = toLocalDateInput(day);
    const cell = makeCalendarDay(day, dateKey, true);
    cell.classList.add("hr-calendar-day");
    if (monthView && day.getMonth() !== hrScheduleCalendarDate.getMonth()) {
      cell.classList.add("outside-month");
    }
    for (const item of schedulesByDate.get(dateKey) || []) {
      visibleCount += 1;
      const card = makeElement("article", `calendar-hr-request-card is-${item.status}`);
      const timeText = item.shiftLabel ? ` — ${item.shiftLabel}` : "";
      card.append(
        makeElement("strong", "", `${scheduleRequestLabel(item.requestType)}${timeText}`),
        makeElement("span", "calendar-hr-request-status", item.status[0].toUpperCase() + item.status.slice(1)),
      );
      if (isScheduleReminderOverdue(item)) {
        card.append(makeElement("span", "calendar-hr-request-follow-up", "Follow-up overdue"));
      }
      appendHrRecordActions(
        card,
        "schedule",
        item,
        isScheduleReminderOverdue(item),
        readOnly || isScheduleDateInCompletedCutoff(item.date),
      );
      cell.append(card);
    }
    grid.append(cell);
  }
  if (!visibleCount) grid.append(emptyMessage("No schedule requests in this period."));
  elements.hrScheduleWeekButton.classList.toggle("active", !monthView);
  elements.hrScheduleMonthButton.classList.toggle("active", monthView);
}

async function setHrScheduleCalendarView(view) {
  if (!["week", "month"].includes(view)) {
    throw new Error("Choose Week or Month for the schedule calendar.");
  }
  hrScheduleCalendarView = view;
  userPreferences = { ...userPreferences, scheduleCalendarView: view };
  renderHrScheduleCalendar(isCutoffCompleted(
    database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId),
  ));
  await saveLocalPreference(USER_PREFERENCES_KEY, userPreferences);
}

function moveHrSchedulePeriod(direction) {
  if (hrScheduleCalendarView === "month") {
    const day = hrScheduleCalendarDate.getDate();
    const nextMonth = new Date(
      hrScheduleCalendarDate.getFullYear(),
      hrScheduleCalendarDate.getMonth() + direction,
      1,
    );
    nextMonth.setDate(Math.min(
      day,
      new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate(),
    ));
    hrScheduleCalendarDate = nextMonth;
  } else {
    hrScheduleCalendarDate.setDate(hrScheduleCalendarDate.getDate() + direction * 7);
  }
  renderHrScheduleCalendar(isCutoffCompleted(
    database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId),
  ));
}

function scheduleRequestLabel(requestType) {
  if (requestType === "dayoff") return "Day Off";
  return requestType[0].toUpperCase() + requestType.slice(1);
}

function isScheduleReminderOverdue(item, now = Date.now()) {
  if (item.status !== "pending") return false;
  const reminderAnchor = item.lastFollowedUpAt
    ? new Date(item.lastFollowedUpAt).getTime()
    : new Date(`${item.date}T00:00:00`).getTime();
  return now - reminderAnchor >= item.remindAfterHours * 60 * 60 * 1000;
}

function updateFollowUpReminderToast() {
  const pendingItems = database.hrScheduleItems.filter((item) => (
    item.status === "pending" && !isScheduleDateInCompletedCutoff(item.date)
  ));
  const overdueItems = pendingItems.filter((item) => isScheduleReminderOverdue(item));
  if (!overdueItems.length) {
    if (visibleFollowUpToastKey) {
      elements.followUpToastMessage.textContent = "Follow-up status is up to date. Close this reminder with X.";
    } else {
      dismissedFollowUpToastKey = "";
    }
    return;
  }
  const key = overdueItems
    .map((item) => `${item.id}:${item.lastFollowedUpAt || ""}`)
    .sort()
    .join("|");
  if (key === dismissedFollowUpToastKey || key === visibleFollowUpToastKey) return;
  visibleFollowUpToastKey = key;
  elements.followUpToastMessage.textContent = overdueItems.length === 1
    ? "1 manager follow-up is overdue. Open My OT & Schedule to review it."
    : `${overdueItems.length} manager follow-ups are overdue. Open My OT & Schedule to review them.`;
  elements.followUpToast.hidden = false;
  elements.followUpToast.classList.add("visible");
}

function isScheduleDateInCompletedCutoff(date) {
  return database.cutoffCycles.some((cycle) => (
    isCutoffCompleted(cycle) && cycle.startDate <= date && date <= cycle.endDate
  ));
}

function appendHrRecordActions(card, type, record, showFollowUp = false, readOnly = false) {
  if (readOnly) return;
  const actions = makeElement("div", "record-actions");
  if (showFollowUp) {
    actions.append(makeButton(
      "Mark Followed Up",
      "secondary",
      () => runSafely(() => markHrScheduleFollowedUp(record.id)),
    ));
  }
  actions.append(
    makeButton("Edit", "secondary", () => editHrRecord(type, record.id)),
    makeButton("Delete", "danger", () => runSafely(() => deleteHrRecord(type, record.id))),
  );
  card.append(actions);
}

function editHrRecord(type, id) {
  if (type === "overtime") {
    const entry = database.hrOtEntries.find((item) => item.id === id);
    if (!entry) return;
    if (isOtEntryReadOnly(entry)) {
      showToast("This OT entry belongs to a completed cutoff and is read-only.", true);
      return;
    }
    elements.hrOvertimeId.value = entry.id;
    elements.hrOvertimeDate.value = entry.date;
    elements.hrOvertimeHours.value = entry.hours;
    elements.hrOvertimeNote.value = entry.note;
    elements.saveHrOvertimeButton.textContent = "Save OT Entry";
    elements.cancelHrOvertimeEdit.hidden = false;
    renderMyHrLog();
    elements.hrOvertimeDate.focus();
    return;
  }
  const activeCutoff = database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId);
  if (isCutoffCompleted(activeCutoff)) {
    showToast("This cutoff is completed and read-only.", true);
    return;
  }
  const item = database.hrScheduleItems.find((request) => request.id === id);
  if (!item) return;
  if (isScheduleDateInCompletedCutoff(item.date)) {
    showToast("This schedule item belongs to a completed cutoff and is read-only.", true);
    return;
  }
  elements.hrScheduleId.value = item.id;
  elements.hrScheduleDate.value = item.date;
  elements.hrScheduleShiftLabel.value = item.shiftLabel;
  elements.hrScheduleType.value = item.requestType;
  elements.hrScheduleStatus.value = item.status;
  elements.hrScheduleRemindAfterHours.value = item.remindAfterHours;
  elements.saveHrScheduleButton.textContent = "Save Request";
  elements.cancelHrScheduleEdit.hidden = false;
  elements.hrScheduleDate.focus();
}

async function deleteHrRecord(type, id) {
  const collection = type === "overtime" ? "hrOtEntries" : "hrScheduleItems";
  const record = database[collection].find((item) => item.id === id);
  if (!record) return;
  if (type === "overtime" && isOtEntryReadOnly(record)) {
    throw new Error("This OT entry belongs to a completed cutoff and is read-only.");
  }
  if (
    type === "schedule"
    && isCutoffCompleted(database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId))
  ) {
    throw new Error("This cutoff is completed and read-only.");
  }
  if (type === "schedule" && isScheduleDateInCompletedCutoff(record.date)) {
    throw new Error("This schedule item belongs to a completed cutoff and is read-only.");
  }
  if (!window.confirm("Delete this HR log entry?")) return;
  const next = structuredClone(database);
  next[collection] = next[collection].filter((item) => item.id !== id);
  validateDatabase(next);
  await persist(next);
  showToast("HR log entry deleted.");
}

function resetHrOvertimeForm() {
  elements.hrOvertimeForm.reset();
  elements.hrOvertimeId.value = "";
  elements.hrOvertimeDate.value = toLocalDateInput(new Date());
  elements.hrOvertimeHours.value = "";
  elements.hrOvertimeNote.value = "";
  elements.saveHrOvertimeButton.textContent = "Add OT Entry";
  elements.cancelHrOvertimeEdit.hidden = true;
}

function resetHrScheduleForm() {
  elements.hrScheduleForm.reset();
  elements.hrScheduleId.value = "";
  elements.hrScheduleDate.value = toLocalDateInput(new Date());
  elements.hrScheduleShiftLabel.value = "";
  elements.hrScheduleType.value = "shift";
  elements.hrScheduleStatus.value = "pending";
  elements.hrScheduleRemindAfterHours.value = String(defaultReminderHours);
  elements.saveHrScheduleButton.textContent = "Add Request";
  elements.cancelHrScheduleEdit.hidden = true;
}

async function saveHrOvertime() {
  if (!currentUserProfile.name) throw new Error("Set Current User in Settings before logging overtime.");
  const date = elements.hrOvertimeDate.value;
  const hours = parseNumberField(elements.hrOvertimeHours.value, "overtime hours");
  if (!isValidDateOnly(date) || hours <= 0) throw new Error("Enter a valid date and positive OT hours.");
  const dateCutoff = getTrackerCutoffForDate(date);
  if (isOtDateReadOnly(date)) {
    throw new Error("This date belongs to a completed cutoff and is read-only.");
  }
  const note = elements.hrOvertimeNote.value.trim();
  if (note.length > 300) throw new Error("The OT note must be 300 characters or fewer.");
  const id = elements.hrOvertimeId.value;
  const next = structuredClone(database);
  const existing = next.hrOtEntries.find((entry) => entry.id === id);
  if (existing && isOtEntryReadOnly(existing)) {
    throw new Error("This OT entry belongs to a completed cutoff and is read-only.");
  }
  const sameDateEntries = next.hrOtEntries.filter((entry) => (
    entry.date === date
  ));
  const primary = existing || sameDateEntries[0];
  const additionalSameDateEntries = sameDateEntries.filter((entry) => entry.id !== primary?.id);
  const mergedEntries = !existing && sameDateEntries.length > 0;
  const record = primary || {
    id: newId(),
    cutoffId: dateCutoff?.id || null,
    date,
    hours: 0,
    note: "",
  };
  record.cutoffId = dateCutoff?.id || null;
  record.date = date;
  record.hours = (existing ? hours : record.hours + hours)
    + additionalSameDateEntries.reduce((total, entry) => total + entry.hours, 0);
  record.note = mergeShortNotes(
    note,
    ...additionalSameDateEntries.map((entry) => entry.note),
    ...(existing ? [] : [record.note]),
  );
  if (!primary) next.hrOtEntries.push(record);
  if (additionalSameDateEntries.length) {
    const mergedIds = new Set(additionalSameDateEntries.map((entry) => entry.id));
    next.hrOtEntries = next.hrOtEntries.filter((entry) => !mergedIds.has(entry.id));
  }
  validateDatabase(next);
  await persist(next);
  resetHrOvertimeForm();
  showToast(mergedEntries || additionalSameDateEntries.length
    ? `OT for ${date} merged into one daily entry.`
    : existing ? "OT entry updated." : "OT entry added.");
}

function mergeShortNotes(...notes) {
  const uniqueNotes = [];
  const seen = new Set();
  for (const note of notes) {
    const normalized = note.trim();
    const key = normalized.toLocaleLowerCase();
    if (normalized && !seen.has(key)) {
      uniqueNotes.push(normalized);
      seen.add(key);
    }
  }
  return uniqueNotes.join("; ");
}

async function saveHrSchedule() {
  if (!currentUserProfile.name) throw new Error("Set Current User in Settings before recording a schedule request.");
  if (isCutoffCompleted(database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId))) {
    throw new Error("This cutoff is completed and read-only.");
  }
  const date = elements.hrScheduleDate.value;
  const shiftLabel = elements.hrScheduleShiftLabel.value.trim();
  const requestType = elements.hrScheduleType.value;
  const status = elements.hrScheduleStatus.value;
  if (!isValidDateOnly(date)) throw new Error("Enter a valid schedule-request date.");
  if (!["shift", "dayoff", "leave"].includes(requestType)) throw new Error("Choose Shift, Day Off, or Leave.");
  if (!["pending", "approved", "rejected"].includes(status)) throw new Error("Choose a valid request status.");
  if (requestType === "shift" && !shiftLabel) throw new Error("Enter a shift label for shift requests.");
  if (shiftLabel.length > 80) throw new Error("The shift label must be 80 characters or fewer.");
  const remindAfterHours = parseNumberField(
    elements.hrScheduleRemindAfterHours.value,
    "reminder hours",
  );
  if (remindAfterHours <= 0) throw new Error("Reminder hours must be greater than zero.");
  const id = elements.hrScheduleId.value;
  const next = structuredClone(database);
  const existing = next.hrScheduleItems.find((item) => item.id === id);
  if (existing && isScheduleDateInCompletedCutoff(existing.date)) {
    throw new Error("This schedule item belongs to a completed cutoff and is read-only.");
  }
  if (isScheduleDateInCompletedCutoff(date)) {
    throw new Error("Schedule items within a completed cutoff are read-only.");
  }
  const duplicate = next.hrScheduleItems.find((item) => (
    item.date === date
    && item.requestType === requestType
    && item.id !== existing?.id
  ));
  if (duplicate) {
    const typeLabel = scheduleRequestLabel(requestType);
    throw new Error(`A ${typeLabel} request for ${date} already exists. Edit the existing request instead.`);
  }
  const record = {
    id: existing?.id || newId(),
    date,
    shiftLabel,
    requestType,
    status,
    lastFollowedUpAt: existing
      && existing.date === date
      && existing.shiftLabel === shiftLabel
      && existing.requestType === requestType
      ? existing.lastFollowedUpAt
      : null,
    remindAfterHours,
  };
  if (existing) Object.assign(existing, record);
  else next.hrScheduleItems.push(record);
  validateDatabase(next);
  await persist(next);
  resetHrScheduleForm();
  showToast(existing ? "Schedule request updated." : "Schedule request added.");
}

async function markHrScheduleFollowedUp(id) {
  if (isCutoffCompleted(database.cutoffCycles.find((cycle) => cycle.id === selectedTrackerCutoffId))) {
    throw new Error("This cutoff is completed and read-only.");
  }
  const next = structuredClone(database);
  const item = next.hrScheduleItems.find((entry) => entry.id === id);
  if (!item) throw new Error("The schedule item could not be found.");
  if (isScheduleDateInCompletedCutoff(item.date)) {
    throw new Error("This schedule item belongs to a completed cutoff and is read-only.");
  }
  item.lastFollowedUpAt = new Date().toISOString();
  validateDatabase(next);
  await persist(next);
  showToast("Schedule item marked as followed up.");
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
  if (!employee) elements.handoffHint.textContent = "Set Current User in Settings before recording a task.";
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
  const readOnly = activeCutoffIsReadOnly();
  elements.addClientEmployeeButton.disabled = readOnly;
  elements.importClientEmployeesButton.disabled = readOnly;
  if (readOnly && !elements.clientEmployeeEditorPanel.hidden) {
    resetClientEmployeeForm();
    elements.clientEmployeeEditorPanel.hidden = true;
    elements.clientEmployeeWorkspace.classList.remove("has-task-editor");
  }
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
    editButton.disabled = readOnly;
    editButton.setAttribute("aria-label", `Edit Client Employee ${employee.name}`);
    const name = makeElement("strong", "", employee.name);
    name.title = employee.name;
    const department = makeElement("span", "client-employee-department", employee.department || "Not set");
    const position = makeElement("span", "client-employee-position", employee.position || "Position not set");
    editButton.append(name);
    editButton.append(department);
    editButton.append(position);
    const deleteButton = makeButton("Delete", "danger", (event) => {
      event?.stopPropagation();
      runSafely(() => deleteClientEmployee(employee.name));
    });
    deleteButton.disabled = readOnly;
    card.append(editButton, deleteButton);
    appendUsageDetails(
      card,
      "Tasks for this client employee",
      employeeTasks.map((task) => `${statusLabel(task.status)} — ${task.cutoffName || "No cutoff"}`),
    );
    elements.clientEmployeeList.append(card);
  }
}

function editClientEmployee(employeeName) {
  if (activeCutoffIsReadOnly()) {
    showToast("The selected cutoff is completed and read-only.", true);
    return;
  }
  const employee = findClientEmployee(database.clientEmployees, employeeName);
  if (!employee) return;
  openClientEmployeeEditor();
  elements.clientEmployeeOriginalName.value = employee.name;
  elements.clientEmployeeName.value = employee.name;
  elements.clientEmployeeDepartment.value = employee.department;
  elements.clientEmployeePosition.value = employee.position || "";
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
  const selectedTrackerDepartment = elements.trackerDepartmentFilter.value;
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
  elements.trackerDepartmentFilter.replaceChildren(
    new Option("All Departments", ""),
    ...departments.map((department) => new Option(department, department)),
  );
  elements.trackerDepartmentFilter.value = departments.includes(selectedTrackerDepartment)
    ? selectedTrackerDepartment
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
  if (!database) return;
  const readOnly = activeCutoffIsReadOnly();
  elements.departmentName.disabled = readOnly;
  elements.saveDepartmentButton.disabled = readOnly;
  elements.cancelDepartmentEditButton.disabled = readOnly;
  elements.departmentList.replaceChildren();
  const departments = [...database.departments].sort((a, b) => a.localeCompare(b));
  if (!departments.length) {
    elements.departmentList.append(emptyMessage("No departments are configured. Add one above."));
    return;
  }
  for (const department of departments) {
    const card = recordCard();
    card.append(makeElement("strong", "", department));
    const actions = makeElement("div", "record-actions");
    const editButton = makeButton("Edit", "secondary", () => editDepartment(department));
    const deleteButton = makeButton("Delete", "danger", () => runSafely(() => deleteDepartment(department)));
    editButton.disabled = readOnly;
    deleteButton.disabled = readOnly;
    actions.append(editButton, deleteButton);
    card.append(actions);
    elements.departmentList.append(card);
  }
}

function editDepartment(department) {
  if (activeCutoffIsReadOnly()) {
    showToast("The selected cutoff is completed and read-only.", true);
    return;
  }
  if (!database.departments.includes(department)) return;
  elements.departmentId.value = department;
  elements.departmentName.value = department;
  elements.departmentFormHeading.textContent = "Edit Department";
  elements.saveDepartmentButton.textContent = "Save Changes";
  elements.cancelDepartmentEditButton.hidden = false;
  elements.departmentName.focus();
}

function resetDepartmentForm() {
  elements.departmentForm.reset();
  elements.departmentId.value = "";
  elements.departmentName.value = "";
  elements.departmentFormHeading.textContent = "Departments";
  elements.saveDepartmentButton.textContent = "Add Department";
  elements.cancelDepartmentEditButton.hidden = true;
}

async function saveDepartment() {
  if (activeCutoffIsReadOnly()) throw new Error("The selected cutoff is completed and read-only.");
  const name = elements.departmentName.value.trim();
  const originalName = elements.departmentId.value;
  if (!name) throw new Error("Enter a department name.");
  if (name.length > 80) throw new Error("Department names must be 80 characters or fewer.");
  const existing = originalName
    ? database.departments.find((department) => department === originalName)
    : null;
  if (originalName && !existing) throw new Error("The department no longer exists.");
  if (database.departments.some((department) => (
    department !== originalName
    && department.toLocaleLowerCase() === name.toLocaleLowerCase()
  ))) {
    throw new Error("A department with that name already exists.");
  }

  const next = structuredClone(database);
  if (existing) {
    const index = next.departments.indexOf(originalName);
    next.departments[index] = name;
    for (const employee of next.clientEmployees) {
      if (employee.department === originalName) employee.department = name;
    }
    for (const task of next.tasks) {
      if (task.department === originalName) task.department = name;
    }
    for (const field of [
      elements.taskDepartment,
      elements.taskDepartmentFilter,
      elements.trackerDepartmentFilter,
      elements.clientEmployeeDepartment,
      elements.clientEmployeeDepartmentFilter,
    ]) {
      if (field.value === originalName) field.value = name;
    }
  } else {
    next.departments.push(name);
  }
  validateDatabase(next);
  await persist(next);
  resetDepartmentForm();
  showToast(existing ? "Department updated." : "Department added.");
}

async function deleteDepartment(department) {
  if (activeCutoffIsReadOnly()) throw new Error("The selected cutoff is completed and read-only.");
  if (!database.departments.includes(department)) return;
  const usedByEmployee = database.clientEmployees.some((employee) => employee.department === department);
  const usedByTask = database.tasks.some((task) => task.department === department);
  if (usedByEmployee || usedByTask) {
    throw new Error(`Cannot delete ${department} while client employees or tasks still use it.`);
  }
  if (!window.confirm(`Delete the ${department} department?`)) return;
  const next = structuredClone(database);
  next.departments = next.departments.filter((item) => item !== department);
  validateDatabase(next);
  await persist(next);
  if (elements.departmentId.value === department) resetDepartmentForm();
  showToast("Department deleted.");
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
  const requestsByDate = new Map();
  for (const request of [...database.hrScheduleRequests].sort((a, b) => (
    a.date.localeCompare(b.date) || a.employeeName.localeCompare(b.employeeName)
  ))) {
    if (!requestsByDate.has(request.date)) requestsByDate.set(request.date, []);
    requestsByDate.get(request.date).push(request);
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
      appendScheduleRequestCards(cell, requestsByDate.get(dateKey) || []);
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
      appendScheduleRequestCards(dayCell, requestsByDate.get(dateKey) || []);
      elements.shiftCalendarGrid.append(dayCell);
    }
  }

  const visibleDates = [...elements.shiftCalendarGrid.querySelectorAll("[data-calendar-date]")];
  const visibleDateKeys = new Set(visibleDates.map((day) => day.dataset.calendarDate));
  if (![...visibleDateKeys].some((date) => (
    (shiftsByDate.get(date) || []).length || (requestsByDate.get(date) || []).length
  ))) {
    elements.shiftCalendarGrid.append(emptyMessage("No dated shifts or HR requests in this period."));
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

function appendScheduleRequestCards(container, requests) {
  if (!requests.length) return;
  const list = makeElement("div", "calendar-hr-requests");
  list.append(makeElement("span", "calendar-hr-requests-heading", "HR Requests"));
  for (const request of requests) {
    const type = request.type === "dayoff"
      ? "Day Off"
      : request.type[0].toUpperCase() + request.type.slice(1);
    const card = makeElement("article", `calendar-hr-request-card is-${request.status}`);
    card.append(
      makeElement("strong", "", `${request.employeeName} — ${type}`),
      makeElement("span", "calendar-hr-request-status", request.status[0].toUpperCase() + request.status.slice(1)),
    );
    if (request.managerFollowUp && request.status === "pending") {
      card.append(makeElement("span", "calendar-hr-request-follow-up", "Manager follow-up"));
    }
    if (request.note) card.append(makeElement("span", "calendar-hr-request-note", request.note));
    list.append(card);
  }
  container.append(list);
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
      ? "Set Current User in Settings to view tasks assigned to you."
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

async function exportClientEmployees() {
  if (!window.ExcelJS) throw new Error("The Excel workbook library could not be loaded.");
  const workbook = new window.ExcelJS.Workbook();
  workbook.creator = "HR Operations Handoff";
  workbook.created = new Date();
  const worksheet = workbook.addWorksheet("Client Employees");
  worksheet.columns = [
    { header: "Employee Name", key: "name", width: 32 },
    { header: "Department", key: "department", width: 24 },
    { header: "Position", key: "position", width: 30 },
    { header: "Original Name", key: "originalName", width: 32 },
  ];
  worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  worksheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF005A9E" },
  };
  const employees = [...database.clientEmployees].sort((a, b) => a.name.localeCompare(b.name));
  for (const employee of employees) {
    worksheet.addRow([employee.name, employee.department, employee.position || "", employee.name]);
  }
  worksheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, employees.length + 1), column: 4 },
  };
  const buffer = await workbook.xlsx.writeBuffer();
  downloadWorkbook(buffer, "client-employees.xlsx");
  showToast(`${employees.length} client employee${employees.length === 1 ? "" : "s"} exported.`);
}

async function importClientEmployees(file) {
  if (activeCutoffIsReadOnly()) throw new Error("The selected cutoff is completed and read-only.");
  if (!window.ExcelJS) throw new Error("The Excel workbook library could not be loaded.");
  try {
    const workbook = new window.ExcelJS.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.getWorksheet("Client Employees") || workbook.worksheets[0];
    if (!worksheet) throw new Error("The workbook does not contain a Client Employees worksheet.");
    const rowErrors = [];
    const imported = parseClientEmployeeWorksheet(worksheet, rowErrors);
    if (rowErrors.length) {
      throw new Error(`Import cancelled; no rows were saved.\n${rowErrors.slice(0, 8).join("\n")}`);
    }
    if (!imported.length) throw new Error("The workbook contains no client employee rows to import.");
    const next = structuredClone(database);
    const addedDepartmentCount = addImportedDepartments(next, imported);
    for (const employee of imported) applyImportedClientEmployee(next, employee);
    validateDatabase(next);
    await persist(next);
    const departmentMessage = addedDepartmentCount
      ? ` Added ${addedDepartmentCount} new department${addedDepartmentCount === 1 ? "" : "s"}.`
      : "";
    showToast(`Imported ${imported.length} client employee${imported.length === 1 ? "" : "s"}.${departmentMessage}`);
  } finally {
    elements.clientEmployeeImportFile.value = "";
  }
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
    ["Departments on imported Client Employees rows are added to Settings when they are not already configured."],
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
    const importedDepartments = importedClientEmployees.map((employee) => employee.department);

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
        throw new Error("Set Current User in Settings before importing tasks.");
      }
      for (const { row, rowNumber } of taskRows) {
        try {
          const task = parseTaskExcelRow(row, columns, currentUser, importedDepartments);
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
    const addedDepartmentCount = addImportedDepartments(next, importedClientEmployees);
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
    if (addedDepartmentCount) {
      importedParts.push(`${addedDepartmentCount} new department${addedDepartmentCount === 1 ? "" : "s"}`);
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
  const importedDepartments = [];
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
      const position = columns.has("position")
        ? String(value("position") ?? "").trim()
        : undefined;
      const originalName = String(value("originalName") ?? "").trim();
      const existingDepartment = database.departments.find((item) => (
        item.toLocaleLowerCase() === departmentValue.toLocaleLowerCase()
      ));
      if (!name) throw new Error("Employee Name is required.");
      if (!departmentValue) throw new Error("Department is required.");
      if (departmentValue.length > 80) throw new Error("Department must be 80 characters or fewer.");
      const department = existingDepartment
        || importedDepartments.find((item) => item.toLocaleLowerCase() === departmentValue.toLocaleLowerCase())
        || departmentValue;
      if (position?.length > 120) throw new Error("Position must be 120 characters or fewer.");
      const normalizedName = name.toLocaleLowerCase();
      const normalizedOriginal = (originalName || name).toLocaleLowerCase();
      if (seenNames.has(normalizedName)) throw new Error(`Employee Name "${name}" appears more than once.`);
      if (seenOriginalNames.has(normalizedOriginal)) {
        throw new Error(`Original Name "${originalName || name}" appears more than once.`);
      }
      seenNames.add(normalizedName);
      seenOriginalNames.add(normalizedOriginal);
      if (!existingDepartment && !importedDepartments.some((item) => (
        item.toLocaleLowerCase() === department.toLocaleLowerCase()
      ))) {
        importedDepartments.push(department);
      }
      imported.push({ name, department, position, originalName });
    } catch (error) {
      rowErrors.push(`Client Employees row ${rowNumber}: ${error.message}`);
    }
  }
  return imported;
}

function addImportedDepartments(databaseValue, importedEmployees) {
  let addedCount = 0;
  for (const employee of importedEmployees) {
    if (databaseValue.departments.some((department) => (
      department.toLocaleLowerCase() === employee.department.toLocaleLowerCase()
    ))) {
      continue;
    }
    databaseValue.departments.push(employee.department);
    addedCount += 1;
  }
  return addedCount;
}

function mapClientEmployeeExcelColumns(headerRow) {
  const aliases = {
    clientemployee: "name",
    clientemployeename: "name",
    employeename: "name",
    name: "name",
    department: "department",
    position: "position",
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
    if (imported.position !== undefined) existing.position = imported.position;
    renameClientEmployeeTasks(databaseValue.tasks, previousName, imported.name);
    for (const record of databaseValue.employeeCutoffRecords) {
      if (record.employeeName.toLocaleLowerCase() === previousName.toLocaleLowerCase()) {
        record.employeeName = imported.name;
      }
    }
  } else if (duplicate) {
    duplicate.department = imported.department;
    if (imported.position !== undefined) duplicate.position = imported.position;
  } else {
    databaseValue.clientEmployees.push({
      name: imported.name,
      department: imported.department,
      position: imported.position || "",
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

function parseTaskExcelRow(row, columns, currentUser, importedDepartments = []) {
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
  const departmentValue = text("department");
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
  if (!employeeName || (!isAdHoc && (!departmentValue || !cutoffName))) {
    throw new Error(isAdHoc
      ? "Ad Hoc Task Name is required."
      : "Client Employee, Department, and Task Cutoff are required.");
  }
  if (!TASK_STATUSES.includes(status)) throw new Error(`Unknown status "${text("status")}".`);
  const department = database.departments.concat(importedDepartments)
    .find((item) => item.toLocaleLowerCase() === departmentValue.toLocaleLowerCase())
    || departmentValue;
  if (departmentValue && !database.departments.concat(importedDepartments).some((item) => (
    item.toLocaleLowerCase() === departmentValue.toLocaleLowerCase()
  ))) {
    throw new Error(`Department "${departmentValue}" is not configured in Settings.`);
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
  const visiblePanelIds = new Set([
    "cutoffTrackerPanel",
    "myHrLogPanel",
    "resignedEmployeesPanel",
    "handoffReportsPanel",
    "clientEmployeesPanel",
    "settingsPanel",
  ]);
  if (!visiblePanelIds.has(panelId)) panelId = "cutoffTrackerPanel";
  if (panelId !== "tasksPanel" && !elements.taskEditorPanel.hidden) closeTaskEditor(false);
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
  Promise.resolve()
    .then(action)
    .catch((error) => showToast(error.message || String(error), true));
}

function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", isError);
  elements.toast.classList.add("visible");
  toastTimer = setTimeout(() => elements.toast.classList.remove("visible"), 5000);
}
