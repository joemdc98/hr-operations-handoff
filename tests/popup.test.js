const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");

class Element {
  constructor() {
    this.children = [];
    this.handlers = {};
    this.value = "";
    this.checked = false;
    this.dataset = {};
    this.attributes = {};
    this.open = false;
    this.options = [];
    this.className = "";
    const element = this;
    this.classList = {
      add(...names) {
        element.className = [...new Set([...element.className.split(/\s+/).filter(Boolean), ...names])].join(" ");
      },
      remove(...names) {
        element.className = element.className
          .split(/\s+/)
          .filter((name) => name && !names.includes(name))
          .join(" ");
      },
      toggle(name, force) {
        const contains = element.className.split(/\s+/).includes(name);
        if (force ?? !contains) this.add(name);
        else this.remove(name);
      },
    };
  }

  addEventListener(name, handler) {
    this.handlers[name] = handler;
  }

  append(...children) {
    this.children.push(...children);
  }

  prepend(...children) {
    this.children.unshift(...children);
  }

  replaceChildren(...children) {
    this.children = children;
    this.options = children;
  }

  add(child) {
    this.children.push(child);
    this.options.push(child);
  }

  querySelectorAll(selector) {
    const descendants = this.children.flatMap((child) => [
      child,
      ...(typeof child.querySelectorAll === "function" ? child.querySelectorAll() : []),
    ]);
    if (!selector) return descendants;
    if (selector.startsWith(".")) {
      return descendants.filter((element) => (element.className || "").split(/\s+/).includes(selector.slice(1)));
    }
    if (selector === "[data-calendar-date]") {
      return descendants.filter((element) => Boolean(element.dataset?.calendarDate));
    }
    return [];
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  reset() {}

  focus() {}

  scrollIntoView(options) {
    this.scrollOptions = options;
  }

  showModal() {
    this.open = true;
  }

  close() {
    this.open = false;
  }

  closest(selector) {
    return selector.startsWith(".") && this.className.split(/\s+/).includes(selector.slice(1))
      ? this
      : null;
  }
}

class Worksheet {
  constructor(name) {
    this.name = name;
    this.rows = [];
  }

  getRow() {
    return { font: {}, fill: {} };
  }

  getColumn() {
    return { numFmt: "" };
  }

  addRow(row) {
    this.rows.push(row);
  }

  addRows(rows) {
    this.rows.push(...rows);
  }
}

class Workbook {
  constructor() {
    this.xlsx = { writeBuffer: async () => new Uint8Array([1]) };
  }

  addWorksheet(name) {
    const worksheet = new Worksheet(name);
    if (name === "Tasks") exportedTasksWorksheet = worksheet;
    if (name === "Client Employees") exportedClientEmployeesWorksheet = worksheet;
    if (name === "Attendance Monitoring") exportedAttendanceWorksheet = worksheet;
    return worksheet;
  }
}

let exportedTasksWorksheet;
let exportedClientEmployeesWorksheet;
let exportedAttendanceWorksheet;

function createContext() {
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element());
      return elements.get(id);
    },
    querySelectorAll() {
      return [];
    },
    addEventListener() {},
    createElement() {
      return new Element();
    },
    body: new Element(),
  };
  const context = {
    document,
    indexedDB: { open() { return {}; } },
    Option: class Option {
      constructor(text, value) {
        this.text = text;
        this.value = value;
      }
    },
    crypto: webcrypto,
    structuredClone,
    console,
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    clearInterval() {},
  };
  context.window = context;
  context.globalThis = context;
  context.ExcelJS = { Workbook };
  vm.createContext(context);
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "..", "popup.js"), "utf8"),
    context,
  );
  return context;
}

function createTask(id, status) {
  return {
    id,
    isAdHoc: false,
    employeeName: id,
    department: "Engineering",
    notes: "",
    status,
    cutoffId: null,
    cutoffName: "",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    updatedBy: "HR",
    completedAt: status === "completed" ? "2026-01-01T00:00:00Z" : null,
    completedByName: "",
    handoffToName: "",
    handoffShiftId: null,
    handoffShiftStartAt: null,
    handoffShiftEndAt: null,
    handoffShiftOvertime: false,
    overtimeHours: null,
    overtimeRate: null,
    overtimeRateUnit: null,
    overtimeHourlyRate: null,
    overtimeMultiplier: null,
    overtimeAmount: null,
    creditedToPayroll: false,
    payrollCreditCutoffId: null,
    payrollCreditCutoffName: "",
    statusHistory: [],
  };
}

async function exportRows(excludeCompleted) {
  exportedTasksWorksheet = null;
  exportedClientEmployeesWorksheet = null;
  const context = createContext();
  const active = createTask("active", "in progress");
  const completed = createTask("completed", "completed");
  vm.runInContext(`
    database = createEmptyDatabase();
    database.tasks = ${JSON.stringify([active, completed])};
    database.clientEmployees = [{ name: "Jordan Lee", department: "Housekeeping" }];
    elements.assignedToMeFilter.checked = false;
    elements.taskCutoffFilter.value = "";
    elements.taskStatusFilter.value = "";
    elements.excludeCompletedOnExport.checked = ${excludeCompleted};
    downloadWorkbook = (buffer, name) => {
      globalThis.exportedFilename = name;
    };
  `, context);

  await vm.runInContext("exportTasks()", context);
  assert.equal(context.exportedFilename, "hr-task-details.xlsx");
  return {
    taskRows: exportedTasksWorksheet.rows,
    clientEmployeeRows: exportedClientEmployeesWorksheet.rows,
  };
}

test("completed-task export option omits completed workbook rows only when checked", async () => {
  const includedRows = await exportRows(false);
  const excludedRows = await exportRows(true);

  assert.deepEqual(includedRows.taskRows.map((row) => row[0]), ["active", "completed"]);
  assert.deepEqual(excludedRows.taskRows.map((row) => row[0]), ["active"]);
  assert.deepEqual(
    JSON.parse(JSON.stringify(includedRows.clientEmployeeRows)),
    [["Jordan Lee", "Housekeeping", "Jordan Lee"]],
  );
});

test("empty task export downloads a template that still contains the client employee roster", async () => {
  exportedTasksWorksheet = null;
  exportedClientEmployeesWorksheet = null;
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Housekeeping" }];
    elements.excludeCompletedOnExport.checked = true;
    downloadWorkbook = (buffer, name) => { globalThis.exportedFilename = name; };
  `, context);

  await vm.runInContext("exportTasks()", context);
  assert.equal(context.exportedFilename, "hr-task-template.xlsx");
  assert.deepEqual(exportedTasksWorksheet.rows, []);
  assert.deepEqual(
    JSON.parse(JSON.stringify(exportedClientEmployeesWorksheet.rows)),
    [["Jordan Lee", "Housekeeping", "Jordan Lee"]],
  );
});

test("task entry requires a saved client employee without modifying the roster", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.payrollCutoffs = [{ id: "cutoff-a", name: "Current cutoff", startDate: "2026-12-16", endDate: "2026-12-31" }];
    persist = async (next) => { database = next; };
    elements.taskEmployeeName.value = "New Client Employee";
    elements.taskDepartment.value = "Engineering";
    elements.taskStatus.value = "to do";
    elements.taskCutoff.value = "cutoff-a";
  `, context);

  await assert.rejects(
    vm.runInContext("saveTask()", context),
    /add them under Client employees/,
  );
  assert.equal(vm.runInContext("database.clientEmployees.length", context), 0);
});

test("adding duplicate name, department, and cutoff tasks is blocked but editing the original is allowed", async () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "in progress"),
    employeeName: "Jordan Lee",
    department: "Engineering",
    cutoffId: "cutoff-a",
    cutoffName: "Current Period",
    handoffToId: "hr-a",
    handoffToName: "Alex HR",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.departments = ["Engineering"];
    database.payrollCutoffs = [{
      id: "cutoff-a",
      name: "Current Period",
      startDate: "2026-12-16",
      endDate: "2026-12-31",
    }];
    database.tasks = ${JSON.stringify([task])};
    persist = async (next) => { database = next; };
    elements.taskEmployeeName.value = " jordan lee ";
    elements.taskDepartment.value = "Engineering";
    elements.taskStatus.value = "in progress";
    elements.taskCutoff.value = "cutoff-a";
    elements.taskAssignee.value = "hr-a";
  `, context);

  await assert.rejects(
    vm.runInContext("saveTask()", context),
    /same name, department, and cutoff already exists/,
  );
  vm.runInContext('elements.taskId.value = "task-a"', context);
  await vm.runInContext("saveTask()", context);
  assert.equal(vm.runInContext("database.tasks.length", context), 1);
  assert.equal(vm.runInContext("database.tasks[0].id", context), "task-a");
});

test("ad hoc review tasks allow optional department and cutoff and default to the current HR reviewer", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.departments = ["Engineering"];
    database.shifts = [];
    persist = async (next) => { database = next; };
    showToast = () => {};
    elements.isAdHocTask.checked = true;
    elements.taskEmployeeName.value = "Urgent payroll correction";
    elements.taskDepartment.value = "";
    elements.taskStatus.value = "for review";
    elements.taskCutoff.value = "";
    renderTaskAssigneeOptions("");
  `, context);

  assert.equal(vm.runInContext("elements.taskAssignee.value", context), "hr-a");
  assert.equal(vm.runInContext("elements.taskAssigneeLabel.textContent", context), "Reviewer");
  await vm.runInContext("saveTask()", context);
  assert.equal(vm.runInContext("database.tasks[0].isAdHoc", context), true);
  assert.equal(vm.runInContext("database.tasks[0].employeeName", context), "Urgent payroll correction");
  assert.equal(vm.runInContext("database.tasks[0].department", context), "");
  assert.equal(vm.runInContext("database.tasks[0].cutoffId", context), null);
  assert.equal(vm.runInContext("database.tasks[0].handoffToId", context), "hr-a");
  assert.equal(vm.runInContext("database.clientEmployees.length", context), 0);
});

test("version 6 task data migrates to client tasks", () => {
  const context = createContext();
  const legacyTask = createTask("legacy", "to do");
  delete legacyTask.isAdHoc;
  vm.runInContext(`
    database = createEmptyDatabase();
    database.version = 6;
    database.tasks = ${JSON.stringify([legacyTask])};
    validateDatabase(database);
  `, context);

  assert.equal(vm.runInContext("database.version", context), 14);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.cutoffHistory)", context)), []);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.cutoffCycles)", context)), []);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.employeeCutoffRecords)", context)), []);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrOvertimeLogs)", context)), []);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrScheduleRequests)", context)), []);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrOtEntries)", context)), []);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrScheduleItems)", context)), []);
  assert.equal(vm.runInContext("database.tasks[0].isAdHoc", context), false);
});

test("version 7 databases with legacy missing employee and shift references still migrate", () => {
  const context = createContext();
  const task = {
    ...createTask("legacy-task", "to do"),
    handoffToId: "deleted-hr",
    handoffToName: "Former HR",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.version = 7;
    delete database.cutoffHistory;
    database.tasks = ${JSON.stringify([task])};
    database.shifts = [{
      id: "legacy-shift",
      employeeId: "deleted-hr",
      templateId: "deleted-template",
      startAt: "2026-12-28T09:00:00.000Z",
      endAt: "2026-12-28T18:00:00.000Z",
      overtimeEndAt: null,
    }];
    validateDatabase(database);
  `, context);

  assert.equal(vm.runInContext("database.version", context), 14);
  assert.equal(vm.runInContext("database.tasks[0].handoffToId", context), "deleted-hr");
  assert.equal(vm.runInContext("database.shifts[0].templateId", context), "deleted-template");
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.cutoffHistory)", context)), []);
});

test("version 9 cutoff data migrates to the flat record model without changing legacy HR logs", () => {
  const context = createContext();
  const legacyCutoff = {
    id: "tracker-feb",
    name: "February",
    startDate: "2026-02-01",
    endDate: "2026-02-15",
    entries: [{
      employeeName: "Jordan Lee",
      department: "Engineering",
      sickDate: "2026-02-12",
      btwComplete: true,
      absentComplete: false,
      leaveComplete: true,
      dtrComplete: false,
      otComplete: true,
      needsAttention: true,
      note: "Waiting on DTR",
      updatedAt: "2026-02-14T10:00:00.000Z",
    }],
  };
  const legacyOvertime = [{
    id: "legacy-ot",
    employeeId: "hr-a",
    employeeName: "Alex HR",
    date: "2026-02-14",
    hours: 2,
    note: "Legacy OT",
    updatedAt: "2026-02-14T10:00:00.000Z",
  }];
  const legacySchedule = [{
    id: "legacy-request",
    employeeId: "hr-a",
    employeeName: "Alex HR",
    date: "2026-02-15",
    type: "leave",
    status: "pending",
    managerFollowUp: true,
    note: "Legacy request",
    updatedAt: "2026-02-14T10:00:00.000Z",
  }];
  vm.runInContext(`
    database = createEmptyDatabase();
    database.version = 9;
    database.clientName = "Legacy manual client name";
    delete database.cutoffCycles;
    delete database.employeeCutoffRecords;
    delete database.hrOtEntries;
    delete database.hrScheduleItems;
    database.cutoffTracking = ${JSON.stringify([legacyCutoff])};
    database.hrOvertimeLogs = ${JSON.stringify(legacyOvertime)};
    database.hrScheduleRequests = ${JSON.stringify(legacySchedule)};
    validateDatabase(database);
  `, context);

  assert.equal(vm.runInContext("database.version", context), 14);
  assert.equal(vm.runInContext("'clientName' in database", context), false);
  assert.equal(vm.runInContext("database.cutoffCycles[0].id", context), "tracker-feb");
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].cutoffId", context), "tracker-feb");
  assert.equal(vm.runInContext("'clientGroup' in database.employeeCutoffRecords[0]", context), false);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].processedBy", context), "");
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.clientEmployees)", context)),
    [{ name: "Jordan Lee", department: "Engineering", position: "" }],
  );
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.employeeCutoffRecords[0].sickDates)", context)),
    ["2026-02-12"],
  );
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.employeeCutoffRecords[0].checks)", context)),
    { btw: true, absent: false, leave: true, dtr: false, ot: true },
  );
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].handoffNote", context), "Waiting on DTR");
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrOvertimeLogs)", context)), legacyOvertime);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrScheduleRequests)", context)), legacySchedule);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrOtEntries)", context)), []);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.hrScheduleItems)", context)), []);
  assert.equal(vm.runInContext("'cutoffTracking' in database", context), false);
});

test("the new HR entry collections validate their required model fields", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
    }];
    database.employeeCutoffRecords = [{
      cutoffId: "cutoff-a", employeeName: "Jordan Lee",
      sickDates: [], checks: { btw: false, absent: false, leave: false, dtr: false, ot: false },
      handoffNote: "", updatedAt: "2026-02-14T10:00:00.000Z",
    }];
    database.hrOtEntries = [{
      id: "ot-a", cutoffId: "cutoff-a", date: "2026-02-14", hours: 2.5, note: "Closing",
    }];
    database.hrScheduleItems = [{
      id: "schedule-a", date: "2026-02-15", shiftLabel: "9am-6pm",
      requestType: "shift", status: "pending", lastFollowedUpAt: null, remindAfterHours: 24,
    }];
    validateDatabase(database);
  `, context);

  vm.runInContext('database.hrOtEntries[0].hours = "2.5"', context);
  assert.throws(() => vm.runInContext("validateDatabase(database)", context), /invalid HR overtime entry/);
});

test("version 11 cutoffs migrate to completion and position fields with date-range labels", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.version = 11;
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffCycles = [{
      id: "cutoff-a", name: "Custom Label", startDate: "2026-12-16", endDate: "2026-12-31",
    }];
    database.employeeCutoffRecords = [{
      cutoffId: "cutoff-a", employeeName: "Jordan Lee", sickDates: [],
      checks: { btw: false, absent: false, leave: false, dtr: false, ot: false },
      handoffNote: "", updatedAt: "2026-12-20T10:00:00.000Z", processedBy: "",
    }];
    validateDatabase(database);
  `, context);

  assert.equal(vm.runInContext("database.version", context), 14);
  assert.equal(vm.runInContext("database.cutoffCycles[0].name", context), "Dec 16 – Dec 31, 2026");
  assert.equal(vm.runInContext("database.cutoffCycles[0].completedAt", context), null);
  assert.equal(vm.runInContext("database.clientEmployees[0].position", context), "");
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].position", context), "");
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].completed", context), false);
});

test("version 12 cutoff records migrate completion from required processing items", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.version = 12;
    database.cutoffCycles = [{
      id: "cutoff-a", name: "December", startDate: "2026-12-01", endDate: "2026-12-15",
      completedAt: null,
    }];
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering", position: "" }];
    database.employeeCutoffRecords = [{
      cutoffId: "cutoff-a", employeeName: "Jordan Lee", position: "",
      sickDates: [], checks: { btw: false, absent: false, leave: false, dtr: true, ot: false },
      needsAttention: false, handoffNote: "", updatedAt: "2026-12-14T10:00:00.000Z",
      processedBy: "",
    }];
    validateDatabase(database);
  `, context);

  assert.equal(vm.runInContext("database.version", context), 14);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].completed", context), true);
});

test("Current User, reminders, and cutoff date settings are saved as browser-local preferences", async () => {
  const context = createContext();
  vm.runInContext(`
    elements.currentUserName.value = "Alex HR";
    elements.currentUserInitials.value = "ah";
    elements.defaultReminderHours.value = "36";
    elements.defaultCutoffStartDay.value = "16";
    elements.daysPerCutoff.value = "15";
    showToast = () => {};
    saveLocalPreference = async (key, value) => {
      globalThis.savedPreference = { key, value };
    };
  `, context);

  await vm.runInContext("saveUserSettings()", context);

  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(savedPreference)", context)),
    {
      key: "userPreferences",
      value: {
        currentUser: { name: "Alex HR", initials: "AH" },
        reminderHours: 36,
        defaultCutoffStartDay: 16,
        daysPerCutoff: 15,
        scheduleCalendarView: "week",
      },
    },
  );
  assert.equal(vm.runInContext("currentUserProfileLabel()", context), "Alex HR (AH)");
  assert.equal(vm.runInContext("elements.hrScheduleRemindAfterHours.value", context), "36");
});

test("departments can be added, renamed with references, and deleted when unused", async () => {
  const context = createContext();
  context.confirm = () => true;
  vm.runInContext(`
    database = createEmptyDatabase();
    persist = async (next) => { database = next; };
    showToast = () => {};
    elements.departmentName.value = "Payroll";
  `, context);

  await vm.runInContext("saveDepartment()", context);
  vm.runInContext(`
    database.clientEmployees = [{
      name: "Jordan Lee", department: "Payroll", position: "",
    }];
    elements.departmentId.value = "Payroll";
    elements.departmentName.value = "Payroll Operations";
  `, context);
  await vm.runInContext("saveDepartment()", context);
  assert.equal(vm.runInContext("database.clientEmployees[0].department", context), "Payroll Operations");
  await assert.rejects(
    vm.runInContext('deleteDepartment("Payroll Operations")', context),
    /still use it/,
  );
  vm.runInContext("database.clientEmployees = []", context);
  await vm.runInContext('deleteDepartment("Payroll Operations")', context);
  assert.equal(vm.runInContext("database.departments.includes('Payroll Operations')", context), false);
});

test("exporting a cutoff backup includes only the selected cutoff snapshot", async () => {
  const context = createContext();
  const download = {};
  context.Blob = Blob;
  context.URL = {
    createObjectURL(blob) {
      download.blob = blob;
      return "blob:test";
    },
    revokeObjectURL() {},
  };
  context.document.createElement = () => {
    const link = {
      click() { download.clicked = true; },
      remove() {},
    };
    download.link = link;
    return link;
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    directoryHandle = { name: "Test Client" };
    database.cutoffCycles = [
      { id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15" },
      { id: "cutoff-b", name: "March", startDate: "2026-03-01", endDate: "2026-03-15" },
    ];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord({ name: "Jordan Lee", department: "Engineering" }, "cutoff-a"),
      createEmployeeCutoffRecord({ name: "Casey Park", department: "Housekeeping" }, "cutoff-b"),
    ];
    database.hrOtEntries = [
      { id: "ot-a", cutoffId: "cutoff-a", date: "2026-02-10", hours: 2, note: "February OT" },
      { id: "ot-b", cutoffId: "cutoff-b", date: "2026-03-10", hours: 3, note: "March OT" },
    ];
    database.hrScheduleItems = [
      { id: "schedule-before", date: "2026-01-31", shiftLabel: "9am-6pm", requestType: "shift", status: "pending", lastFollowedUpAt: null, remindAfterHours: 24 },
      { id: "schedule-a", date: "2026-02-15", shiftLabel: "", requestType: "leave", status: "approved", lastFollowedUpAt: null, remindAfterHours: 24 },
      { id: "schedule-after", date: "2026-02-16", shiftLabel: "9am-6pm", requestType: "shift", status: "pending", lastFollowedUpAt: null, remindAfterHours: 24 },
    ];
    selectedTrackerCutoffId = "cutoff-a";
    showToast = () => {};
  `, context);

  await vm.runInContext("exportActiveCutoffBackup()", context);
  const backup = JSON.parse(await download.blob.text());
  assert.equal(download.clicked, true);
  assert.equal(download.link.download, "hr-shift-handoff-2026-02-01-2026-02-15.json");
  assert.equal(backup.clientName, "Test Client");
  assert.equal(backup.cutoff.id, "cutoff-a");
  assert.deepEqual(backup.employeeCutoffRecords.map((record) => record.employeeName), ["Jordan Lee"]);
  assert.deepEqual(backup.hrOtEntries.map((entry) => entry.id), ["ot-a"]);
  assert.deepEqual(backup.hrScheduleItems.map((item) => item.id), ["schedule-a"]);
  assert.equal("clientEmployees" in backup, false);
});

test("importing a cutoff backup replaces only active-period records after confirmation", async () => {
  const context = createContext();
  let persisted = false;
  let confirmation = "";
  context.confirm = (message) => {
    confirmation = message;
    return true;
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    directoryHandle = { name: "Test Client" };
    database.cutoffCycles = [
      { id: "cutoff-active", name: "February", startDate: "2026-02-01", endDate: "2026-02-15" },
      { id: "cutoff-other", name: "March", startDate: "2026-03-01", endDate: "2026-03-15" },
    ];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord({ name: "Old Employee", department: "Engineering" }, "cutoff-active"),
      createEmployeeCutoffRecord({ name: "Keep Employee", department: "Housekeeping" }, "cutoff-other"),
    ];
    database.hrOtEntries = [
      { id: "old-ot", cutoffId: "cutoff-active", date: "2026-02-10", hours: 1, note: "Old" },
      { id: "keep-ot", cutoffId: "cutoff-other", date: "2026-03-10", hours: 3, note: "Keep" },
    ];
    database.hrScheduleItems = [
      { id: "old-schedule", date: "2026-02-10", shiftLabel: "", requestType: "leave", status: "pending", lastFollowedUpAt: null, remindAfterHours: 24 },
      { id: "keep-schedule", date: "2026-03-10", shiftLabel: "9am-6pm", requestType: "shift", status: "pending", lastFollowedUpAt: null, remindAfterHours: 24 },
    ];
    database.hrOvertimeLogs = [{
      id: "legacy-ot", employeeId: "hr-a", employeeName: "Legacy HR",
      date: "2026-02-10", hours: 1, note: "", updatedAt: "2026-02-10T10:00:00.000Z",
    }];
    database.hrScheduleRequests = [{
      id: "legacy-schedule", employeeId: "hr-a", employeeName: "Legacy HR",
      date: "2026-02-10", type: "leave", status: "pending", managerFollowUp: false,
      note: "", updatedAt: "2026-02-10T10:00:00.000Z",
    }];
    selectedTrackerCutoffId = "cutoff-active";
    showToast = () => {};
  `, context);
  const backup = {
    format: "hr-shift-handoff-cutoff",
    version: 1,
    clientName: "Test Client",
    cutoff: { id: "remote-cutoff", name: "Remote February", startDate: "2026-02-01", endDate: "2026-02-15" },
    employeeCutoffRecords: [{
      cutoffId: "remote-cutoff",
      employeeName: "New Employee",
      sickDates: [],
      checks: { btw: false, absent: false, leave: false, dtr: false, ot: false },
      handoffNote: "For next shift",
      updatedAt: "2026-02-10T10:00:00.000Z",
    }],
    hrOtEntries: [{
      id: "new-ot", cutoffId: "remote-cutoff", date: "2026-02-10", hours: 2, note: "New OT",
    }],
    hrScheduleItems: [{
      id: "new-schedule", date: "2026-02-10", shiftLabel: "", requestType: "leave",
      status: "approved", lastFollowedUpAt: null, remindAfterHours: 24,
    }],
  };
  context.backupFile = { text: async () => JSON.stringify(backup) };
  context.persistCalled = () => { persisted = true; };
  vm.runInContext("persist = async (next) => { persistCalled(); database = next; }", context);
  vm.runInContext('elements.cutoffBackupFile.value = "backup.json"', context);

  await vm.runInContext("importActiveCutoffBackup(backupFile)", context);

  assert.match(confirmation, /replaces 1 employee record, 1 OT entry, and 1 schedule item/);
  assert.equal(persisted, true);
  assert.equal(vm.runInContext("database.employeeCutoffRecords.find((record) => record.cutoffId === 'cutoff-active').employeeName", context), "New Employee");
  assert.equal(vm.runInContext("database.hrOtEntries.find((entry) => entry.cutoffId === 'cutoff-active').id", context), "new-ot");
  assert.equal(vm.runInContext("database.hrScheduleItems.find((item) => item.date === '2026-02-10').id", context), "new-schedule");
  assert.equal(vm.runInContext("database.employeeCutoffRecords.find((record) => record.cutoffId === 'cutoff-other').employeeName", context), "Keep Employee");
  assert.equal(vm.runInContext("database.hrOtEntries.find((entry) => entry.cutoffId === 'cutoff-other').id", context), "keep-ot");
  assert.equal(vm.runInContext("database.hrScheduleItems.find((item) => item.id === 'keep-schedule').id", context), "keep-schedule");
  assert.equal(vm.runInContext("database.hrOvertimeLogs[0].id", context), "legacy-ot");
  assert.equal(vm.runInContext("database.hrScheduleRequests[0].id", context), "legacy-schedule");
  assert.equal(vm.runInContext("elements.cutoffBackupFile.value", context), "");
});

test("cancelled or mismatched cutoff imports leave saved data unchanged", async () => {
  const context = createContext();
  let persisted = false;
  let confirmations = 0;
  context.confirm = () => {
    confirmations += 1;
    return false;
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    directoryHandle = { name: "Test Client" };
    database.cutoffCycles = [{
      id: "cutoff-active", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
    }];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord({ name: "Keep Employee", department: "Engineering" }, "cutoff-active"),
    ];
    selectedTrackerCutoffId = "cutoff-active";
    persist = async () => { persistCalled(); };
    showToast = () => {};
  `, context);
  context.persistCalled = () => { persisted = true; };
  const matchingBackup = {
    format: "hr-shift-handoff-cutoff",
    version: 1,
    clientName: "Test Client",
    cutoff: { id: "remote", name: "February", startDate: "2026-02-01", endDate: "2026-02-15" },
    employeeCutoffRecords: [],
    hrOtEntries: [],
    hrScheduleItems: [],
  };
  context.backupFile = { text: async () => JSON.stringify(matchingBackup) };
  await vm.runInContext("importActiveCutoffBackup(backupFile)", context);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].employeeName", context), "Keep Employee");
  assert.equal(persisted, false);
  assert.equal(confirmations, 1);

  context.backupFile = {
    text: async () => JSON.stringify({ ...matchingBackup, cutoff: { ...matchingBackup.cutoff, startDate: "2026-02-02" } }),
  };
  await assert.rejects(
    vm.runInContext("importActiveCutoffBackup(backupFile)", context),
    /does not match the active cutoff or client/,
  );
  assert.equal(persisted, false);
  assert.equal(confirmations, 1);
});

test("creating a cutoff cycle clones the selected roster and resets tracking", async () => {
  const context = createContext();
  context.confirm = () => true;
  const sourceEntry = {
    cutoffId: "tracker-old",
    employeeName: "Jordan Lee",
    sickDates: ["2026-01-12"],
    checks: { btw: true, absent: true, leave: true, dtr: true, ot: true },
    needsAttention: false,
    handoffNote: "Old cutoff note",
    updatedAt: "2026-01-13T10:00:00.000Z",
    processedBy: "Previous HR (PH)",
    position: "Front Desk Agent",
    completed: true,
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "tracker-old", name: "January", startDate: "2026-01-01", endDate: "2026-01-15",
      completedAt: "2026-01-16T10:00:00.000Z",
    }];
    database.clientEmployees = [{
      name: "Jordan Lee", department: "Engineering", position: "Front Desk Agent",
    }];
    database.employeeCutoffRecords = ${JSON.stringify([sourceEntry])};
    selectedTrackerCutoffId = "tracker-old";
    elements.trackerCutoffStart.value = "2026-02-01";
    elements.trackerCutoffEnd.value = "2026-02-28";
    persist = async (next) => { database = next; };
    showToast = () => {};
  `, context);

  await vm.runInContext("createTrackerCutoff()", context);
  const newCycle = JSON.parse(vm.runInContext(
    "JSON.stringify(database.cutoffCycles.find((cycle) => cycle.startDate === '2026-02-01'))",
    context,
  ));
  const newRecord = JSON.parse(vm.runInContext(
    "JSON.stringify(database.employeeCutoffRecords.find((record) => record.cutoffId === selectedTrackerCutoffId))",
    context,
  ));
  assert.equal(newCycle.name.includes("2026"), true);
  assert.equal(newRecord.employeeName, "Jordan Lee");
  assert.equal(newRecord.position, "Front Desk Agent");
  assert.equal(newRecord.completed, false);
  assert.equal(newCycle.completedAt, null);
  assert.equal(vm.runInContext(
    "database.cutoffCycles.find((cycle) => cycle.id === 'tracker-old').completedAt",
    context,
  ), "2026-01-16T10:00:00.000Z");
  assert.equal("clientGroup" in newRecord, false);
  assert.deepEqual(newRecord.sickDates, []);
  assert.deepEqual(newRecord.checks, { btw: false, absent: false, leave: false, dtr: false, ot: false });
  assert.equal(newRecord.needsAttention, false);
  assert.equal(newRecord.handoffNote, "");
  assert.equal(newRecord.processedBy, "");
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(database.employeeCutoffRecords.find((record) => record.cutoffId === 'tracker-old'))",
      context,
    )),
    sourceEntry,
  );
  assert.equal(
    vm.runInContext("selectedTrackerCutoffId === database.cutoffCycles[1].id", context),
    true,
  );
  vm.runInContext(`
    elements.trackerCutoffStart.value = "2026-02-01";
    elements.trackerCutoffEnd.value = "2026-02-28";
    database.clientEmployees = [{ name: "Casey Park", department: "Engineering" }];
    database.employeeCutoffRecords.find((record) => record.cutoffId === selectedTrackerCutoffId).checks.absent = true;
  `, context);
  await vm.runInContext("createTrackerCutoff()", context);
  assert.equal(vm.runInContext("database.cutoffCycles.length", context), 2);
  assert.equal(vm.runInContext("selectedTrackerCutoffId", context), newCycle.id);
  assert.equal(vm.runInContext("database.employeeCutoffRecords.filter((record) => record.cutoffId === selectedTrackerCutoffId).length", context), 2);
  assert.equal(vm.runInContext("database.employeeCutoffRecords.find((record) => record.employeeName === 'Jordan Lee').checks.absent", context), true);
  assert.equal(vm.runInContext("database.employeeCutoffRecords.find((record) => record.employeeName === 'Casey Park').cutoffId", context), newCycle.id);
});

test("new cutoff cloning excludes employees tracked as resigned", async () => {
  const context = createContext();
  context.confirm = () => true;
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering", position: "" },
      { name: "Casey Park", department: "Housekeeping", position: "" },
    ];
    database.resignedEmployees = [{
      id: "resigned-casey",
      employeeName: "Casey Park",
      clearanceStatus: "cleared",
      finalPayStatus: "released",
      notes: "",
      updatedAt: "2026-01-15T10:00:00.000Z",
    }];
    database.cutoffCycles = [{
      id: "cutoff-old", name: "January",
      startDate: "2026-01-01", endDate: "2026-01-15", completedAt: null,
    }];
    database.employeeCutoffRecords = database.clientEmployees.map((employee) => (
      createEmployeeCutoffRecord(employee, "cutoff-old")
    ));
    selectedTrackerCutoffId = "cutoff-old";
    elements.trackerCutoffStart.value = "2026-02-01";
    elements.trackerCutoffEnd.value = "2026-02-15";
    persist = async (next) => { database = next; };
    showToast = () => {};
  `, context);

  await vm.runInContext("createTrackerCutoff()", context);
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(database.employeeCutoffRecords.filter((record) => record.cutoffId === selectedTrackerCutoffId).map((record) => record.employeeName))",
      context,
    )),
    ["Jordan Lee"],
  );
});

test("cutoff labels and automatic end dates use half-month defaults and configured cutoff days", () => {
  const context = createContext();
  vm.runInContext(`
    defaultCutoffStartDay = 16;
    daysPerCutoff = 15;
    elements.trackerCutoffStart.value = "2024-02-01";
    updateCutoffEndFromStart();
    globalThis.firstHalfEnd = elements.trackerCutoffEnd.value;
    elements.trackerCutoffStart.value = "2024-02-16";
    updateCutoffEndFromStart();
    globalThis.secondHalfEnd = elements.trackerCutoffEnd.value;
    daysPerCutoff = 10;
    elements.trackerCutoffStart.value = "2024-02-05";
    updateCutoffEndFromStart();
    globalThis.configuredCutoffEnd = elements.trackerCutoffEnd.value;
    elements.trackerCutoffStart.value = "2024-02-25";
    updateCutoffEndFromStart();
    globalThis.monthEndCappedCutoffEnd = elements.trackerCutoffEnd.value;
  `, context);

  assert.equal(vm.runInContext("getDefaultTrackerCutoffStartDate(new Date(2026, 1, 5))", context), "2026-02-16");
  assert.equal(vm.runInContext("firstHalfEnd", context), "2024-02-15");
  assert.equal(vm.runInContext("secondHalfEnd", context), "2024-02-29");
  assert.equal(vm.runInContext("configuredCutoffEnd", context), "2024-02-14");
  assert.equal(vm.runInContext("monthEndCappedCutoffEnd", context), "2024-02-29");
  assert.equal(
    vm.runInContext('formatTrackerCutoffName("2026-12-16", "2026-12-31")', context),
    "Dec 16 – Dec 31, 2026",
  );
  assert.equal(
    vm.runInContext('formatTrackerCutoffName("2026-12-16", "2027-01-15")', context),
    "Dec 16, 2026 – Jan 15, 2027",
  );
});

test("completed cutoffs lock tracker and schedule controls but allow OT outside that period", async () => {
  const context = createContext();
  context.confirm = () => true;
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{
      name: "Jordan Lee", department: "Engineering", position: "Front Desk Agent",
    }];
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
      completedAt: null,
    }];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord(database.clientEmployees[0], "cutoff-a"),
    ];
    database.employeeCutoffRecords[0].sickDates = ["2026-02-03"];
    database.hrOtEntries = [{
      id: "ot-a", cutoffId: "cutoff-a", date: "2026-02-03", hours: 2, note: "",
    }];
    database.hrScheduleItems = [{
      id: "request-a", date: "2026-02-03", shiftLabel: "",
      requestType: "leave", status: "pending", lastFollowedUpAt: "2000-01-01T00:00:00.000Z", remindAfterHours: 24,
    }];
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    selectedTrackerCutoffId = "cutoff-a";
    elements.hrOvertimeDate.value = "2026-03-01";
    persist = async (next) => { database = next; };
    showToast = () => {};
    renderCutoffTracker();
    renderMyHrLog();
  `, context);
  let trackerCard = vm.runInContext("elements.trackerEmployeeList.children[0]", context);
  assert.equal(
    trackerCard.querySelector(".client-employee-position").textContent,
    "Front Desk Agent",
  );
  assert.equal(trackerCard.querySelectorAll().find((node) => node.type === "checkbox").disabled, false);

  await vm.runInContext("markTrackerCutoffCompleted()", context);
  assert.equal(vm.runInContext("elements.cutoffCompletionDialog.open", context), true);
  const completionSummary = JSON.parse(vm.runInContext(
    "JSON.stringify(elements.cutoffCompletionSummary.children.map((item) => item.textContent))",
    context,
  ));
  assert.ok(completionSummary.some((line) => line.includes("Completed employees: 0 of 1")));
  assert.ok(completionSummary.some((line) => line.includes("Total rendered OT: 2.00 hours")));
  assert.ok(completionSummary.some((line) => line.includes("Overdue pending schedule follow-ups: 1")));
  await vm.runInContext("confirmTrackerCutoffCompleted()", context);
  vm.runInContext("renderCutoffTracker(); renderClientEmployeeList(); renderMyHrLog()", context);
  trackerCard = vm.runInContext("elements.trackerEmployeeList.children[0]", context);

  assert.ok(Date.parse(vm.runInContext("database.cutoffCycles[0].completedAt", context)));
  assert.equal(vm.runInContext("elements.cutoffReadOnlyBadge.hidden", context), false);
  assert.equal(vm.runInContext("elements.completeCutoffCheckbox.checked", context), true);
  assert.equal(vm.runInContext("elements.hrLogReadOnlyBadge.hidden", context), false);
  assert.equal(trackerCard.querySelectorAll().find((node) => node.type === "checkbox").disabled, true);
  assert.equal(trackerCard.querySelectorAll(".tracker-note")[0].disabled, true);
  assert.equal(trackerCard.querySelectorAll(".danger").length, 0);
  assert.equal(vm.runInContext("elements.hrOvertimeHours.disabled", context), false);
  vm.runInContext(`
    elements.hrOvertimeDate.value = "2026-02-14";
    renderMyHrLog();
  `, context);
  assert.equal(vm.runInContext("elements.hrOvertimeHours.disabled", context), true);
  vm.runInContext(`
    elements.hrOvertimeDate.value = "2026-03-01";
    elements.hrOvertimeHours.value = "1";
    renderMyHrLog();
  `, context);
  assert.equal(vm.runInContext("elements.hrOvertimeHours.disabled", context), false);
  await vm.runInContext("saveHrOvertime()", context);
  assert.equal(vm.runInContext("database.hrOtEntries.length", context), 2);
  assert.equal(
    vm.runInContext("database.hrOtEntries.find((entry) => entry.date === '2026-03-01').cutoffId", context),
    null,
  );
  assert.equal(vm.runInContext("elements.hrScheduleStatus.disabled", context), true);
  assert.equal(vm.runInContext("elements.addClientEmployeeButton.disabled", context), true);
  assert.equal(vm.runInContext("elements.importClientEmployeesButton.disabled", context), true);
  assert.equal(vm.runInContext(
    "elements.hrOvertimeList.children[0].querySelector('.record-actions')",
    context,
  ), null);
  vm.runInContext(`
    database.clientEmployees.push({ name: "Casey Park", department: "Engineering", position: "" });
    elements.trackerCutoffStart.value = "2026-02-01";
    elements.trackerCutoffEnd.value = "2026-02-15";
  `, context);
  await vm.runInContext("createTrackerCutoff()", context);
  assert.equal(vm.runInContext("database.employeeCutoffRecords.length", context), 1);
  assert.equal(vm.runInContext("database.cutoffCycles.length", context), 1);
  await assert.rejects(vm.runInContext("saveTrackerField({ dataset: { trackerCutoffId: 'cutoff-a', trackerEmployee: 'Jordan Lee', trackerField: 'handoffNote' }, value: 'change', type: 'text' })", context), /completed and read-only/);
  await assert.rejects(vm.runInContext("saveHrOvertime()", context), /completed and read-only/);
  await assert.rejects(vm.runInContext("saveHrSchedule()", context), /completed and read-only/);
});

test("schedule items dated within a completed cutoff stay read-only from other cutoff views", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [
      {
        id: "cutoff-complete", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
        completedAt: "2026-02-16T10:00:00.000Z",
      },
      {
        id: "cutoff-active", name: "March", startDate: "2026-03-01", endDate: "2026-03-15",
        completedAt: null,
      },
    ];
    database.hrScheduleItems = [{
      id: "request-a", date: "2026-02-04", shiftLabel: "",
      requestType: "leave", status: "pending", lastFollowedUpAt: null, remindAfterHours: 24,
    }];
    selectedTrackerCutoffId = "cutoff-active";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    elements.hrScheduleId.value = "request-a";
    elements.hrScheduleDate.value = "2026-02-04";
    elements.hrScheduleType.value = "leave";
    elements.hrScheduleStatus.value = "pending";
    elements.hrScheduleRemindAfterHours.value = "24";
    renderMyHrLog();
  `, context);

  assert.equal(vm.runInContext(
    "elements.hrScheduleList.children[0].querySelector('.record-actions')",
    context,
  ), null);
  await assert.rejects(vm.runInContext("saveHrSchedule()", context), /completed cutoff and is read-only/);
  await assert.rejects(vm.runInContext('deleteHrRecord("schedule", "request-a")', context), /completed cutoff and is read-only/);
  await assert.rejects(vm.runInContext('markHrScheduleFollowedUp("request-a")', context), /completed cutoff and is read-only/);
});

test("declining a new cutoff clone keeps all saved records unchanged", async () => {
  const context = createContext();
  let persisted = false;
  context.confirm = () => false;
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-source", name: "January", startDate: "2026-01-01", endDate: "2026-01-15",
    }];
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    selectedTrackerCutoffId = "cutoff-source";
    elements.trackerCutoffStart.value = "2026-02-01";
    elements.trackerCutoffEnd.value = "2026-02-15";
    persist = async () => { persistCalled(); };
    showToast = () => {};
  `, context);
  context.persistCalled = () => { persisted = true; };

  await vm.runInContext("createTrackerCutoff()", context);

  assert.equal(persisted, false);
  assert.equal(vm.runInContext("database.cutoffCycles.length", context), 1);
  assert.equal(vm.runInContext("database.employeeCutoffRecords.length", context), 0);
  assert.equal(vm.runInContext("selectedTrackerCutoffId", context), "cutoff-source");
});

test("cutoff selector switches cycles and the New/Clone form creates from the active cycle", async () => {
  const context = createContext();
  context.confirm = () => true;
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [
      { id: "cutoff-a", name: "January", startDate: "2026-01-01", endDate: "2026-01-15" },
      { id: "cutoff-b", name: "January Late", startDate: "2026-01-16", endDate: "2026-01-31" },
    ];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord({ name: "Jordan Lee", department: "Engineering" }, "cutoff-a"),
      createEmployeeCutoffRecord({ name: "Casey Park", department: "Housekeeping" }, "cutoff-b"),
    ];
    database.hrOtEntries = [{
      id: "ot-b", cutoffId: "cutoff-b", date: "2026-01-20", hours: 3, note: "",
    }];
    selectedTrackerCutoffId = "cutoff-a";
    elements.trackerCutoffSelect.value = "cutoff-b";
    elements.trackerCutoffSelect.handlers.change();
    elements.trackerCutoffStart.value = "2026-02-01";
    elements.trackerCutoffEnd.value = "2026-02-15";
    persist = async (next) => { database = next; };
    showToast = () => {};
  `, context);
  assert.equal(vm.runInContext("selectedTrackerCutoffId", context), "cutoff-b");
  assert.equal(vm.runInContext("elements.hrOvertimeTotal.textContent", context), "Jan 16 – Jan 31, 2026: 3.00 hours for the active cutoff");
  vm.runInContext("elements.trackerCutoffForm.handlers.submit({ preventDefault() {} })", context);
  await new Promise((resolve) => setImmediate(resolve));

  assert.notEqual(vm.runInContext("selectedTrackerCutoffId", context), "cutoff-b");
  assert.match(vm.runInContext("elements.hrOvertimeTotal.textContent", context), /0\.00 hours for the active cutoff/);
  assert.equal(vm.runInContext("database.cutoffCycles.length", context), 3);
  const clonedRecord = JSON.parse(vm.runInContext(
    "JSON.stringify(database.employeeCutoffRecords.find((record) => record.cutoffId === selectedTrackerCutoffId))",
    context,
  ));
  assert.equal(clonedRecord.employeeName, "Casey Park");
  assert.deepEqual(clonedRecord.checks, { btw: false, absent: false, leave: false, dtr: false, ot: false });
});

test("completion checkbox follows the selected cutoff", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [
      {
        id: "cutoff-completed", name: "Completed",
        startDate: "2026-01-01", endDate: "2026-01-15",
        completedAt: "2026-01-16T00:00:00.000Z",
      },
      {
        id: "cutoff-open", name: "Open",
        startDate: "2026-01-16", endDate: "2026-01-31",
        completedAt: null,
      },
    ];
    selectedTrackerCutoffId = "cutoff-completed";
    renderCutoffTracker();
    globalThis.completedChecked = elements.completeCutoffCheckbox.checked;
    selectedTrackerCutoffId = "cutoff-open";
    renderCutoffTracker();
  `, context);

  assert.equal(vm.runInContext("completedChecked", context), true);
  assert.equal(vm.runInContext("elements.completeCutoffCheckbox.checked", context), false);
  assert.equal(vm.runInContext("elements.completeCutoffCheckbox.disabled", context), false);
});

test("active cutoff selector remains blank until the user selects a cutoff", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
    }];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord(database.clientEmployees[0], "cutoff-a"),
    ];
    renderCutoffTracker();
  `, context);

  assert.equal(vm.runInContext("elements.trackerCutoffSelect.value", context), "");
  assert.equal(vm.runInContext("selectedTrackerCutoffId", context), "");
  assert.equal(vm.runInContext("elements.trackerCompletionCount.textContent", context), "Completed employees: 0 of 0");
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children.length", context), 1);
  assert.equal(
    vm.runInContext("elements.trackerEmployeeList.children[0].textContent", context),
    "Choose a cutoff cycle to view employee entries.",
  );
});

test("cutoff tracker records sick BTW requirements and generates pending handoff details", async () => {
  const context = createContext();
  const entry = {
    cutoffId: "tracker-feb",
    employeeName: "Jordan Lee",
    sickDates: [],
    checks: { btw: false, absent: false, leave: true, dtr: false, ot: true },
    needsAttention: true,
    handoffNote: "Waiting for signed form",
    updatedAt: "2026-02-15T10:00:00.000Z",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    directoryHandle = { name: "Winford Resort and Casino Manila" };
    database.cutoffCycles = [{
      id: "tracker-feb", name: "February 2026", startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    database.employeeCutoffRecords = ${JSON.stringify([entry])};
    database.resignedEmployees = [{
      id: "resigned-jordan",
      employeeName: "Jordan Lee",
      clearanceStatus: "in-progress",
      finalPayStatus: "computed",
      notes: "Awaiting clearance signature",
      updatedAt: "2026-02-15T10:00:00.000Z",
    }];
    selectedTrackerCutoffId = "tracker-feb";
    const sickDateField = document.createElement("input");
    sickDateField.type = "date";
    sickDateField.value = "2026-02-14";
    sickDateField.dataset.trackerCutoffId = "tracker-feb";
    sickDateField.dataset.trackerEmployee = "Jordan Lee";
    sickDateField.dataset.trackerField = "sickDate";
    sickDateField.dataset.sickDateIndex = "0";
    globalThis.sickDateField = sickDateField;
    persist = async (next) => { database = next; };
  `, context);

  await vm.runInContext("saveTrackerField(sickDateField)", context);
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.employeeCutoffRecords[0].sickDates)", context)),
    ["2026-02-14"],
  );
  assert.notEqual(vm.runInContext("database.employeeCutoffRecords[0].updatedAt", context), "2026-02-15T10:00:00.000Z");
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].processedBy", context), "Alex HR (AH)");
  vm.runInContext(`
    const secondSickDateField = document.createElement("input");
    secondSickDateField.type = "date";
    secondSickDateField.value = "2026-02-15";
    secondSickDateField.dataset.trackerCutoffId = "tracker-feb";
    secondSickDateField.dataset.trackerEmployee = "Jordan Lee";
    secondSickDateField.dataset.trackerField = "sickDate";
    secondSickDateField.dataset.sickDateIndex = "1";
    globalThis.secondSickDateField = secondSickDateField;
  `, context);
  await vm.runInContext("saveTrackerField(secondSickDateField)", context);
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.employeeCutoffRecords[0].sickDates)", context)),
    ["2026-02-14", "2026-02-15"],
  );

  vm.runInContext(`
    elements.hrOvertimeDate.value = "2026-02-14";
    elements.hrOvertimeHours.value = "2.5";
    elements.hrOvertimeNote.value = "Closing coverage";
    elements.hrScheduleDate.value = "2026-02-16";
    elements.hrScheduleType.value = "leave";
    elements.hrScheduleStatus.value = "pending";
    elements.hrScheduleRemindAfterHours.value = "24";
    database.hrScheduleRequests = [{
      id: "legacy-request",
      employeeId: "hr-a",
      employeeName: "Alex HR",
      date: "2026-02-16",
      type: "leave",
      status: "pending",
      managerFollowUp: true,
      note: "Awaiting manager response",
      updatedAt: "2026-02-15T10:00:00.000Z",
    }];
    showToast = () => {};
  `, context);
  await vm.runInContext("saveHrOvertime()", context);
  await vm.runInContext("saveHrSchedule()", context);

  const overtime = JSON.parse(vm.runInContext("JSON.stringify(database.hrOtEntries[0])", context));
  assert.equal(overtime.hours, 2.5);
  assert.equal(overtime.note, "Closing coverage");
  assert.equal(overtime.cutoffId, "tracker-feb");
  assert.equal("rate" in overtime, false);
  const handoff = vm.runInContext("generateHandoffSummary()", context);
  assert.match(handoff, /0 of 1 complete/);
  assert.match(handoff, /\*\*Client:\*\* Winford Resort and Casino Manila/);
  assert.match(handoff, /\*\*Prepared by:\*\* Alex HR \(AH\)/);
  assert.match(handoff, /Jordan Lee/);
  assert.match(handoff, /Back to Work \(BTW\)/);
  assert.match(handoff, /Waiting for signed form/);
  assert.match(handoff, /RESIGNED EMPLOYEE CLEARANCE & FINAL PAY/);
  assert.match(handoff, /clearance In Progress; final pay Computed/);
  assert.match(handoff, /Awaiting clearance signature/);
  assert.match(handoff, /2026-02-16 — Leave/);
  assert.match(handoff, /Awaiting manager response/);
});

test("sick dates can be deleted and clear the associated BTW checkbox", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
      completedAt: null,
    }];
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering", position: "" }];
    const record = createEmployeeCutoffRecord(database.clientEmployees[0], "cutoff-a");
    record.sickDates = ["2026-02-03"];
    record.checks.btw = true;
    database.employeeCutoffRecords = [record];
    selectedTrackerCutoffId = "cutoff-a";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    persist = async (next) => { database = next; };
  `, context);

  await vm.runInContext('removeTrackerSickDate("cutoff-a", "Jordan Lee", 0)', context);

  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.employeeCutoffRecords[0].sickDates)", context)), []);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].checks.btw", context), false);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].processedBy", context), "Alex HR (AH)");
});

test("OT week and schedule week/month calendars show entry actions", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
      completedAt: null,
    }];
    database.hrOtEntries = [{
      id: "ot-a", cutoffId: "cutoff-a", date: "2026-02-04", hours: 2, note: "Coverage",
    }];
    database.hrScheduleItems = [{
      id: "request-a", date: "2026-02-04", shiftLabel: "9am-6pm",
      requestType: "shift", status: "pending", lastFollowedUpAt: null, remindAfterHours: 24,
    }];
    selectedTrackerCutoffId = "cutoff-a";
    hrOvertimeCalendarDate = new Date(2026, 1, 4);
    hrScheduleCalendarDate = new Date(2026, 1, 4);
    globalThis.savedCalendarPreference = null;
    saveLocalPreference = async (key, value) => {
      globalThis.savedCalendarPreference = { key, value };
    };
    renderMyHrLog();
  `, context);

  assert.equal(vm.runInContext("elements.hrOvertimeWeekGrid.children.filter((cell) => cell.dataset.calendarDate).length", context), 7);
  const overtimeCalendarCard = vm.runInContext(
    'elements.hrOvertimeWeekGrid.querySelector(".calendar-hr-request-card")',
    context,
  );
  assert.ok(overtimeCalendarCard);
  assert.ok(overtimeCalendarCard.querySelector(".record-actions"));
  let scheduleCalendarCard = vm.runInContext(
    'elements.hrScheduleCalendarGrid.querySelector(".calendar-hr-request-card")',
    context,
  );
  assert.ok(scheduleCalendarCard.querySelector(".record-actions"));

  await vm.runInContext('setHrScheduleCalendarView("month")', context);
  scheduleCalendarCard = vm.runInContext(
    'elements.hrScheduleCalendarGrid.querySelector(".calendar-hr-request-card")',
    context,
  );
  assert.ok(scheduleCalendarCard.querySelector(".record-actions"));
  assert.equal(vm.runInContext("elements.hrScheduleMonthButton.className.includes('active')", context), true);
  assert.equal(vm.runInContext("savedCalendarPreference.value.scheduleCalendarView", context), "month");
});

test("OT earnings inputs persist locally, calculate estimates, and clear together", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    globalThis.savedOtPreference = null;
    saveLocalPreference = async (key, value) => {
      globalThis.savedOtPreference = { key, value };
    };
    elements.otEarningsHours.value = "2";
    elements.otEarningsRate.value = "200";
    elements.otEarningsRateUnit.value = "daily";
    elements.otEarningsMultiplier.value = "1.5";
  `, context);

  vm.runInContext("handleOtEarningsInput()", context);
  assert.equal(vm.runInContext("elements.otEarningsAmount.value", context), "75.00");
  assert.equal(vm.runInContext("savedOtPreference.key", context), "otEarningsInputs");
  assert.equal(vm.runInContext("savedOtPreference.value.rateUnit", context), "daily");

  await vm.runInContext("clearOtEarningsInputs()", context);
  assert.equal(vm.runInContext("elements.otEarningsHours.value", context), "");
  assert.equal(vm.runInContext("elements.otEarningsRate.value", context), "");
  assert.equal(vm.runInContext("elements.otEarningsRateUnit.value", context), "");
  assert.equal(vm.runInContext("elements.otEarningsMultiplier.value", context), "");
  assert.equal(vm.runInContext("savedOtPreference.value.hours", context), "");
});

test("handoff and OT reports use the built-in Teams-friendly formats", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
      completedAt: null,
    }];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord({ name: "Jordan Lee", position: "Front Desk Agent" }, "cutoff-a"),
    ];
    database.hrOtEntries = [{
      id: "ot-a", cutoffId: "cutoff-a", date: "2026-02-04", hours: 2.5, note: "Coverage",
    }];
    selectedTrackerCutoffId = "cutoff-a";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
  `, context);

  vm.runInContext(`
    renderHandoffPreview();
    renderOtReportPreview(
      database.cutoffCycles[0],
      database.hrOtEntries,
    );
  `, context);

  const handoff = vm.runInContext("elements.handoffSummaryOutput.value", context);
  assert.match(handoff, /^SHIFT HANDOFF/);
  assert.match(handoff, /Prepared by: Alex HR \(AH\)/);
  assert.doesNotMatch(handoff, /\*\*|^#/m);
  assert.match(vm.runInContext("elements.otReportPreview.value", context), /Rendered OT Report\nClient: CutoffPulse\nCutoff: Feb 1 – Feb 15, 2026/);
  assert.match(vm.runInContext("elements.otReportPreview.value", context), /2026-02-04: 2.5 hours — Coverage/);
});

test("multiline handoff notes keep continuations aligned and trim uneven source indentation", () => {
  const context = createContext();
  const lines = vm.runInContext(`(() => {
    const output = [];
    appendIndentedHandoffNote(output, "  - Note: ", "First line\\n    Second line\\n\\n Third line ");
    return output;
  })()`, context);

  assert.deepEqual(
    JSON.parse(JSON.stringify(lines)),
    ["  - Note: First line", "          Second line", "", "          Third line"],
  );
});

test("employee completion excludes absent, OT, and leave while requiring DTR and applicable BTW", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    database.employeeCutoffRecords = [{
      cutoffId: "cutoff-a",
      employeeName: "Jordan Lee",
      sickDates: [],
      checks: { btw: false, absent: false, leave: false, dtr: true, ot: false },
      completed: true,
      needsAttention: false,
      handoffNote: "",
      updatedAt: "2026-02-15T10:00:00.000Z",
    }];
    selectedTrackerCutoffId = "cutoff-a";
    renderCutoffTracker();
    globalThis.completeWithoutSickDate = isCutoffEntryComplete(database.employeeCutoffRecords[0]);
    globalThis.incompleteWithSickDate = isCutoffEntryComplete({
      ...database.employeeCutoffRecords[0],
      sickDates: ["2026-02-14"],
      completed: false,
    });
    globalThis.pendingWithoutSickDate = pendingCutoffItems(database.employeeCutoffRecords[0]);
  `, context);

  assert.equal(vm.runInContext("completeWithoutSickDate", context), true);
  assert.equal(vm.runInContext("incompleteWithSickDate", context), false);
  assert.equal(vm.runInContext("pendingWithoutSickDate.includes('Back to Work (BTW)')", context), false);
  assert.equal(vm.runInContext("elements.trackerCompletionCount.textContent", context), "Completed employees: 1 of 1");
  assert.equal(
    vm.runInContext("elements.trackerEmployeeList.children[0].querySelector('.tracker-btw-check')", context),
    null,
  );
  context.staleBtwField = {
    type: "checkbox",
    checked: true,
    dataset: {
      trackerCutoffId: "cutoff-a",
      trackerEmployee: "Jordan Lee",
      trackerField: "check",
      checkName: "btw",
    },
  };
  await assert.rejects(
    vm.runInContext("saveTrackerField(staleBtwField)", context),
    /sick date is required/,
  );
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].checks.btw", context), false);
});

test("marking an employee completed automatically checks DTR after RTW notification is complete", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    const employeeRecord = createEmployeeCutoffRecord(database.clientEmployees[0], "cutoff-a");
    employeeRecord.attendanceEntries = [{
      id: "sick-entry-a",
      type: "sick",
      date: "2026-02-13",
      btwSubmitted: true,
    }];
    employeeRecord.checks.btw = true;
    employeeRecord.notifyThrough = "Email";
    employeeRecord.notificationSent = true;
    employeeRecord.rtwDate = "2026-02-14";
    employeeRecord.receivedLeaveFormDate = "2026-02-14";
    database.employeeCutoffRecords = [employeeRecord];
    selectedTrackerCutoffId = "cutoff-a";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    persist = async (next) => { database = next; };
    renderCutoffTracker();
  `, context);

  const completionInput = vm.runInContext(
    "elements.trackerEmployeeList.children[0].querySelector('.tracker-completed').children[0]",
    context,
  );
  assert.equal(completionInput.disabled, false);
  context.completeField = {
    type: "checkbox",
    checked: true,
    dataset: {
      trackerCutoffId: "cutoff-a",
      trackerEmployee: "Jordan Lee",
      trackerField: "completed",
    },
  };
  await vm.runInContext("saveTrackerField(completeField)", context);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].completed", context), true);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].checks.dtr", context), true);
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].processedBy", context), "Alex HR (AH)");
});

test("bulk completion applies to visible employees and skips employees awaiting BTW", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    const employee = (name) => createEmployeeCutoffRecord(
      { name, department: "Engineering" },
      "cutoff-a",
    );
    const eligible = employee("Jordan Eligible");
    const awaitingBtw = { ...employee("Jordan Sick"), sickDates: ["2026-02-03"] };
    const alreadyCompleted = {
      ...employee("Jordan Done"),
      checks: { btw: false, absent: false, leave: false, dtr: true, ot: false },
      completed: true,
    };
    database.employeeCutoffRecords = [
      eligible,
      awaitingBtw,
      alreadyCompleted,
      employee("Taylor Hidden"),
    ];
    selectedTrackerCutoffId = "cutoff-a";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    elements.trackerEmployeeSearch.value = "Jordan";
    persist = async (next) => { database = next; };
    showToast = () => {};
    window.confirm = (message) => {
      globalThis.bulkCompletionConfirmation = message;
      return true;
    };
  `, context);

  await vm.runInContext("completeVisibleTrackerEmployees()", context);

  assert.equal(vm.runInContext(
    'database.employeeCutoffRecords.find((record) => record.employeeName === "Jordan Eligible").completed',
    context,
  ), true);
  assert.equal(vm.runInContext(
    'database.employeeCutoffRecords.find((record) => record.employeeName === "Jordan Eligible").checks.dtr',
    context,
  ), true);
  assert.equal(vm.runInContext(
    'database.employeeCutoffRecords.find((record) => record.employeeName === "Jordan Sick").completed',
    context,
  ), false);
  assert.equal(vm.runInContext(
    'database.employeeCutoffRecords.find((record) => record.employeeName === "Taylor Hidden").completed',
    context,
  ), false);
  assert.match(vm.runInContext("bulkCompletionConfirmation", context), /Mark 1 of 3 visible employees/);
  assert.match(vm.runInContext("bulkCompletionConfirmation", context), /1 awaiting BTW will be skipped/);
});

test("resigned employee form suggests and validates client-roster names with a clear action", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Front Desk", position: "" },
      { name: "Taylor Nguyen", department: "Housekeeping", position: "" },
    ];
    persist = async (next) => { database = next; };
    showToast = () => {};
    renderResignedEmployees();
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.resignedEmployeeNameSuggestions.children.map((option) => option.value))",
      context,
    )),
    ["Jordan Lee", "Taylor Nguyen"],
  );
  vm.runInContext(`
    elements.resignedEmployeeName.value = "jordan lee";
    elements.resignedClearanceStatus.value = "in-progress";
    elements.resignedFinalPayStatus.value = "computed";
    elements.resignedEmployeeNotes.value = "Pending signature";
  `, context);
  await vm.runInContext("saveResignedEmployee()", context);
  assert.equal(vm.runInContext("database.resignedEmployees[0].employeeName", context), "Jordan Lee");
  vm.runInContext("elements.resignedEmployeeName.value = 'Taylor'; handleResignedEmployeeNameInput()", context);
  assert.equal(vm.runInContext("elements.resignedEmployeeName.readOnly", context), false);
  vm.runInContext("elements.resignedEmployeeName.value = 'Taylor Nguyen'; handleResignedEmployeeNameInput()", context);
  assert.equal(vm.runInContext("elements.resignedEmployeeName.readOnly", context), true);

  vm.runInContext(`
    clearResignedEmployeeName();
    elements.resignedEmployeeName.value = "Unknown Person";
    elements.resignedClearanceStatus.value = "pending";
    elements.resignedFinalPayStatus.value = "pending";
  `, context);
  await assert.rejects(
    vm.runInContext("saveResignedEmployee()", context),
    /valid employee from this client's roster/,
  );
  vm.runInContext(`
    elements.resignedEmployeeName.value = "Jordan Lee";
    handleResignedEmployeeNameInput();
    elements.clearResignedEmployeeNameButton.handlers.click();
  `, context);
  assert.equal(vm.runInContext("elements.resignedEmployeeName.value", context), "");
  assert.equal(vm.runInContext("elements.clearResignedEmployeeNameButton.hidden", context), true);
});

test("rendered OT entries on the same date merge hours and distinct notes", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    database.cutoffCycles = [{
      id: "cutoff-current", name: "Current cutoff",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    selectedTrackerCutoffId = "cutoff-current";
    persist = async (next) => { database = next; };
    showToast = () => {};
    elements.hrOvertimeDate.value = "2026-02-14";
    elements.hrOvertimeHours.value = "2.5";
    elements.hrOvertimeNote.value = "Closing coverage";
  `, context);

  await vm.runInContext("saveHrOvertime()", context);
  vm.runInContext(`
    elements.hrOvertimeDate.value = "2026-02-14";
    elements.hrOvertimeHours.value = "1.5";
    elements.hrOvertimeNote.value = "Handoff coverage";
  `, context);
  await vm.runInContext("saveHrOvertime()", context);

  assert.equal(vm.runInContext("database.hrOtEntries.length", context), 1);
  assert.equal(vm.runInContext("database.hrOtEntries[0].hours", context), 4);
  assert.equal(
    vm.runInContext("database.hrOtEntries[0].note", context),
    "Handoff coverage; Closing coverage",
  );
  vm.runInContext("renderMyHrLog()", context);
  assert.equal(vm.runInContext("elements.hrOvertimeTotal.textContent", context), "Feb 1 – Feb 28, 2026: 4.00 hours for the active cutoff");
  vm.runInContext(`
    elements.hrOvertimeDate.value = "2026-03-01";
    elements.hrOvertimeHours.value = "1";
  `, context);
  await vm.runInContext("saveHrOvertime()", context);
  assert.equal(vm.runInContext("database.hrOtEntries.length", context), 2);
  assert.equal(
    vm.runInContext("database.hrOtEntries.find((entry) => entry.date === '2026-03-01').cutoffId", context),
    null,
  );
  assert.equal(vm.runInContext("elements.hrOvertimeTotal.textContent", context), "Feb 1 – Feb 28, 2026: 4.00 hours for the active cutoff");
});

test("OT rejects non-positive and non-numeric hours and shows zero for an empty cutoff", async () => {
  const context = createContext();
  let persisted = false;
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    database.cutoffCycles = [{
      id: "cutoff-current", name: "Current cutoff",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    selectedTrackerCutoffId = "cutoff-current";
    elements.hrOvertimeDate.value = "2026-02-14";
    persist = async () => { persistCalled(); };
    showToast = () => {};
    renderMyHrLog();
  `, context);
  context.persistCalled = () => { persisted = true; };

  assert.match(vm.runInContext("elements.hrOvertimeTotal.textContent", context), /0\.00 hours/);
  vm.runInContext('elements.hrOvertimeHours.value = "-2"', context);
  await assert.rejects(vm.runInContext("saveHrOvertime()", context), /positive OT hours/);
  vm.runInContext('elements.hrOvertimeHours.value = "not-a-number"', context);
  await assert.rejects(vm.runInContext("saveHrOvertime()", context), /valid overtime hours/);
  assert.equal(persisted, false);
  assert.equal(vm.runInContext("database.hrOtEntries.length", context), 0);
});

test("pressing Enter in the OT hours field submits its form once", () => {
  const context = createContext();
  vm.runInContext(`
    globalThis.requestSubmitCount = 0;
    globalThis.preventedEnterDefault = false;
    elements.hrOvertimeForm.requestSubmit = () => { requestSubmitCount += 1; };
    elements.hrOvertimeHours.handlers.keydown({
      key: "Enter",
      preventDefault() { preventedEnterDefault = true; },
    });
    elements.hrOvertimeHours.handlers.keydown({
      key: "Escape",
      preventDefault() { preventedEnterDefault = true; },
    });
  `, context);

  assert.equal(vm.runInContext("requestSubmitCount", context), 1);
  assert.equal(vm.runInContext("preventedEnterDefault", context), true);
});

test("schedule requests reject duplicate dates and types but allow another request type", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    persist = async (next) => { database = next; };
    showToast = () => {};
    elements.hrScheduleDate.value = "2026-02-14";
    elements.hrScheduleShiftLabel.value = "9am-6pm";
    elements.hrScheduleType.value = "shift";
    elements.hrScheduleStatus.value = "pending";
    elements.hrScheduleRemindAfterHours.value = "24";
  `, context);

  await vm.runInContext("saveHrSchedule()", context);
  const savedItem = JSON.parse(vm.runInContext("JSON.stringify(database.hrScheduleItems[0])", context));
  assert.deepEqual(Object.keys(savedItem).sort(), [
    "date",
    "id",
    "lastFollowedUpAt",
    "remindAfterHours",
    "requestType",
    "shiftLabel",
    "status",
  ]);
  assert.equal(savedItem.shiftLabel, "9am-6pm");
  assert.equal(savedItem.remindAfterHours, 24);
  vm.runInContext(`
    elements.hrScheduleDate.value = "2026-02-14";
    elements.hrScheduleShiftLabel.value = "9am-6pm";
    elements.hrScheduleType.value = "shift";
    elements.hrScheduleStatus.value = "pending";
  `, context);
  await assert.rejects(
    vm.runInContext("saveHrSchedule()", context),
    /Shift request for 2026-02-14 already exists/,
  );
  assert.equal(vm.runInContext("database.hrScheduleItems.length", context), 1);

  vm.runInContext(`
    elements.hrScheduleType.value = "leave";
    elements.hrScheduleShiftLabel.value = "";
  `, context);
  await vm.runInContext("saveHrSchedule()", context);
  assert.equal(vm.runInContext("database.hrScheduleItems.length", context), 2);
});

test("moving approved OT and schedule requests back to pending resets their reminder timers", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-current", startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    database.hrOtEntries = [{
      id: "ot-a", cutoffId: "cutoff-current", date: "2026-02-10",
      requestType: "post-shift-overtime", hours: 2, status: "approved",
      lastFollowedUpAt: "2026-02-11T00:00:00.000Z", remindAfterHours: 24,
    }];
    database.hrScheduleItems = [{
      id: "schedule-a", date: "2026-02-12", shiftLabel: "9am-6pm",
      requestType: "shift", status: "approved",
      lastFollowedUpAt: "2026-02-13T00:00:00.000Z", remindAfterHours: 24,
    }];
    selectedTrackerCutoffId = "cutoff-current";
    currentUserProfile = { name: "Alex HR", initials: "AH" };
    persist = async (next) => { database = next; };
    showToast = () => {};
    elements.hrScheduleRecordType.value = "overtime";
    elements.hrScheduleId.value = "ot-a";
    elements.hrScheduleDate.value = "2026-02-10";
    elements.hrScheduleType.value = "post-shift-overtime";
    elements.hrScheduleHours.value = "2";
    elements.hrScheduleStatus.value = "pending";
    elements.hrScheduleRemindAfterHours.value = "24";
  `, context);

  await vm.runInContext("saveHrSchedule()", context);
  assert.equal(
    vm.runInContext("isScheduleReminderOverdue(database.hrOtEntries[0])", context),
    false,
  );
  assert.ok(
    Date.parse(vm.runInContext("database.hrOtEntries[0].lastFollowedUpAt", context))
      > Date.now() - 1000,
  );

  vm.runInContext(`
    elements.hrScheduleRecordType.value = "schedule";
    elements.hrScheduleId.value = "schedule-a";
    elements.hrScheduleDate.value = "2026-02-12";
    elements.hrScheduleType.value = "shift";
    elements.hrScheduleShiftLabel.value = "9am-6pm";
    elements.hrScheduleStatus.value = "pending";
    elements.hrScheduleRemindAfterHours.value = "24";
  `, context);
  await vm.runInContext("saveHrSchedule()", context);
  assert.equal(
    vm.runInContext("isScheduleReminderOverdue(database.hrScheduleItems[0])", context),
    false,
  );
  assert.ok(
    Date.parse(vm.runInContext("database.hrScheduleItems[0].lastFollowedUpAt", context))
      > Date.now() - 1000,
  );
});

test("overdue pending schedule items show a follow-up action that resets their reminder time", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.hrScheduleItems = [{
      id: "schedule-a",
      date: toLocalDateInput(new Date()),
      shiftLabel: "9am-6pm",
      requestType: "shift",
      status: "pending",
      lastFollowedUpAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      remindAfterHours: 1,
    }];
    persist = async (next) => { database = next; };
    showToast = () => {};
    renderMyHrLog();
  `, context);

  assert.equal(vm.runInContext("elements.followUpToast.hidden", context), false);
  assert.match(vm.runInContext("elements.followUpToastMessage.textContent", context), /1 manager follow-up is overdue/);
  assert.equal(vm.runInContext("elements.hrScheduleList.children[0].className.includes('manager-follow-up-card')", context), true);
  assert.equal(
    vm.runInContext("elements.hrScheduleList.children[0].querySelector('.manager-follow-up-badge').textContent", context),
    "Follow-up overdue",
  );
  const markButton = vm.runInContext(
    "elements.hrScheduleList.children[0].querySelector('.record-actions').children[0]",
    context,
  );
  assert.equal(markButton.textContent, "Mark Followed Up");
  markButton.handlers.click();
  await new Promise((resolve) => setImmediate(resolve));

  assert.ok(Date.parse(vm.runInContext("database.hrScheduleItems[0].lastFollowedUpAt", context)) > Date.now() - 1000);
  vm.runInContext("renderMyHrLog()", context);
  assert.equal(vm.runInContext("elements.hrScheduleList.children[0].querySelector('.manager-follow-up-badge')", context), null);
  assert.equal(vm.runInContext("elements.followUpToast.hidden", context), false);
  assert.match(vm.runInContext("elements.followUpToastMessage.textContent", context), /Close this reminder with X/);
  vm.runInContext("elements.dismissFollowUpToastButton.handlers.click()", context);
  assert.equal(vm.runInContext("elements.followUpToast.hidden", context), true);
  vm.runInContext("renderMyHrLog()", context);
  assert.equal(vm.runInContext("elements.followUpToast.hidden", context), true);
});

test("schedule reminder becomes overdue exactly at its elapsed-hours threshold", () => {
  const context = createContext();
  vm.runInContext(`
    const anchor = Date.parse("2026-02-14T10:00:00.000Z");
    const pending = {
      status: "pending",
      lastFollowedUpAt: "2026-02-14T10:00:00.000Z",
      remindAfterHours: 1,
    };
    globalThis.reminderBoundaryResults = {
      before: isScheduleReminderOverdue(pending, anchor + 60 * 60 * 1000 - 1),
      at: isScheduleReminderOverdue(pending, anchor + 60 * 60 * 1000),
      after: isScheduleReminderOverdue(pending, anchor + 60 * 60 * 1000 + 1),
      approved: isScheduleReminderOverdue({ ...pending, status: "approved" }, anchor + 2 * 60 * 60 * 1000),
    };
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(reminderBoundaryResults)", context)),
    { before: false, at: true, after: true, approved: false },
  );
});

test("legacy HR log records remain unchanged and display read-only outside cutoff totals", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.cutoffCycles = [{
      id: "cutoff-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    selectedTrackerCutoffId = "cutoff-a";
    database.hrOvertimeLogs = [{
      id: "legacy-ot", employeeId: "hr-a", employeeName: "Alex HR",
      date: "2026-02-14", hours: 2, note: "Old OT", updatedAt: "2026-02-14T10:00:00.000Z",
    }];
    database.hrScheduleRequests = [{
      id: "legacy-request", employeeId: "hr-a", employeeName: "Alex HR",
      date: "2026-02-15", type: "leave", status: "pending",
      managerFollowUp: true, note: "Old request", updatedAt: "2026-02-14T10:00:00.000Z",
    }];
    renderMyHrLog();
  `, context);

  assert.equal(vm.runInContext("elements.hrOvertimeTotal.textContent", context), "Feb 1 – Feb 28, 2026: 0.00 hours for the active cutoff");
  assert.equal(vm.runInContext("elements.hrOvertimeList.children[0].children[1].textContent", context), "Legacy · no cutoff");
  assert.equal(
    vm.runInContext("elements.hrOvertimeList.children[0].querySelector('.record-actions').children[0].textContent", context),
    "Delete",
  );
  assert.equal(vm.runInContext("elements.hrScheduleList.children[0].children[2].textContent", context), "Legacy");
  assert.equal(
    vm.runInContext("elements.hrScheduleList.children[0].querySelector('.record-actions').children[0].textContent", context),
    "Delete",
  );
  assert.equal(vm.runInContext("database.hrOvertimeLogs.length", context), 1);
  assert.equal(vm.runInContext("database.hrScheduleRequests.length", context), 1);
});

test("legacy OT and schedule entries are deleted only after confirmation", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.hrOvertimeLogs = [{
      id: "legacy-ot", employeeId: "hr-a", employeeName: "Alex HR",
      date: "2026-02-14", hours: 2, note: "", updatedAt: "2026-02-14T10:00:00.000Z",
    }];
    database.hrScheduleRequests = [{
      id: "legacy-request", employeeId: "hr-a", employeeName: "Alex HR",
      date: "2026-02-15", type: "leave", status: "pending",
      managerFollowUp: true, note: "", updatedAt: "2026-02-14T10:00:00.000Z",
    }];
    persist = async (next) => { database = next; };
    window.confirm = () => false;
  `, context);

  await vm.runInContext("deleteLegacyHrEntry('overtime', 'legacy-ot')", context);
  assert.equal(vm.runInContext("database.hrOvertimeLogs.length", context), 1);
  vm.runInContext("window.confirm = () => true", context);
  await vm.runInContext("deleteLegacyHrEntry('overtime', 'legacy-ot')", context);
  await vm.runInContext("deleteLegacyHrEntry('schedule', 'legacy-request')", context);
  assert.equal(vm.runInContext("database.hrOvertimeLogs.length", context), 0);
  assert.equal(vm.runInContext("database.hrScheduleRequests.length", context), 0);
});

test("HR schedule requests appear on the dated-shifts calendar", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.hrScheduleRequests = [{
      id: "request-a",
      employeeId: "hr-a",
      employeeName: "Alex HR",
      date: "2026-02-17",
      type: "leave",
      status: "pending",
      managerFollowUp: true,
      note: "Waiting for approval",
      updatedAt: "2026-02-15T10:00:00.000Z",
    }];
    calendarView = "week";
    calendarDate = new Date(2026, 1, 17);
    renderShiftCalendar();
  `, context);

  const card = vm.runInContext(
    "elements.shiftCalendarGrid.querySelectorAll('.calendar-hr-request-card')[0]",
    context,
  );
  assert.ok(card);
  assert.equal(card.children[0].textContent, "Alex HR — Leave");
  assert.equal(card.children[1].textContent, "Pending");
  assert.equal(card.children[2].textContent, "Manager follow-up");
  assert.equal(card.children[3].textContent, "Waiting for approval");
  assert.equal(
    vm.runInContext("elements.shiftCalendarGrid.querySelectorAll('.empty-message').length", context),
    0,
  );
  vm.runInContext('calendarView = "month"; renderShiftCalendar()', context);
  assert.equal(
    vm.runInContext("elements.shiftCalendarGrid.querySelectorAll('.calendar-hr-request-card').length", context),
    1,
  );
});

test("cutoff tracker filter shows only employees with a sick date for BTW tracking", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering" },
      { name: "Casey Park", department: "Housekeeping" },
    ];
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    database.employeeCutoffRecords = [
      { ...createEmployeeCutoffRecord(database.clientEmployees[0], "tracker-current"), sickDates: ["2026-02-12"] },
      createEmployeeCutoffRecord(database.clientEmployees[1], "tracker-current"),
    ];
    selectedTrackerCutoffId = "tracker-current";
    elements.trackerStatusFilter.value = "sick";
    renderCutoffTracker();
  `, context);

  assert.equal(vm.runInContext("elements.trackerEmployeeList.children.length", context), 1);
  assert.equal(
    vm.runInContext("elements.trackerEmployeeList.children[0].children[0].children[0].textContent", context),
    "Jordan Lee",
  );
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[0].querySelectorAll('.tracker-btw-check').length", context), 1);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[0].querySelectorAll('.tracker-check').length", context), 5);
  assert.equal(vm.runInContext("Boolean(elements.trackerEmployeeList.children[0].querySelectorAll('.tracker-btw-check')[0].children[0].disabled)", context), false);
  vm.runInContext('elements.trackerStatusFilter.value = ""; renderCutoffTracker()', context);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[0].querySelectorAll('.tracker-btw-check').length", context), 0);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[0].querySelectorAll('.tracker-check').length", context), 4);
});

test("Needs Attention filter shows only employees explicitly marked Needs Attention / Blocked", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    const completeRecord = (employeeName) => ({
      ...createEmployeeCutoffRecord({ name: employeeName, department: "Engineering" }, "tracker-current"),
      checks: { btw: false, absent: true, leave: true, dtr: true, ot: true },
      completed: true,
    });
    database.employeeCutoffRecords = [
      completeRecord("All Clear"),
      { ...completeRecord("Has Note"), handoffNote: "Please follow up" },
      {
        ...completeRecord("Unchecked"),
        checks: { btw: false, absent: false, leave: true, dtr: false, ot: true },
        completed: false,
      },
      {
        ...completeRecord("Sick BTW"),
        sickDates: ["2026-02-12"],
        checks: { btw: false, absent: true, leave: true, dtr: true, ot: true },
      },
      {
        ...completeRecord("Optional Unchecked"),
        checks: { btw: false, absent: false, leave: false, dtr: true, ot: false },
      },
      { ...completeRecord("Blocked"), needsAttention: true },
    ];
    selectedTrackerCutoffId = "tracker-current";
    renderCutoffTracker();
    elements.trackerStatusFilter.value = "attention";
    elements.trackerStatusFilter.handlers.change();
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.trackerEmployeeList.children.map((card) => card.children[0].children[0].textContent))",
      context,
    )),
    ["Blocked"],
  );
  vm.runInContext('elements.trackerStatusFilter.value = "incomplete"; elements.trackerStatusFilter.handlers.change()', context);
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.trackerEmployeeList.children.map((card) => card.children[0].children[0].textContent))",
      context,
    )),
    ["Unchecked"],
  );
  vm.runInContext('elements.trackerStatusFilter.value = ""; renderCutoffTracker()', context);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children.length", context), 4);
});

test("tracker search and department sorting work with explicit employee completion", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Mira Lee", department: "Housekeeping", position: "" },
      { name: "Ben Smith", department: "Engineering", position: "" },
      { name: "Alice Jones", department: "Engineering", position: "" },
    ];
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    database.employeeCutoffRecords = database.clientEmployees.map((employee) => (
      createEmployeeCutoffRecord(employee, "tracker-current")
    ));
    database.employeeCutoffRecords[0].updatedAt = "2026-02-04T12:00:00.000Z";
    database.employeeCutoffRecords[1].updatedAt = "2026-02-02T12:00:00.000Z";
    database.employeeCutoffRecords[2].updatedAt = "2026-02-03T12:00:00.000Z";
    database.employeeCutoffRecords[0].checks.dtr = true;
    database.employeeCutoffRecords[0].completed = true;
    database.employeeCutoffRecords[0].checks.ot = false;
    selectedTrackerCutoffId = "tracker-current";
    elements.trackerEmployeeSort.value = "department";
    renderCutoffTracker();
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.trackerEmployeeList.children.map((card) => card.children[0].children[0].children[0].textContent))",
      context,
    )),
    ["Alice Jones", "Ben Smith", "Mira Lee"],
  );
  vm.runInContext(`
    elements.trackerEmployeeSort.value = "name-desc";
  `, context);
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(getFilteredTrackerRecords(database.cutoffCycles[0]).map((record) => record.employeeName))",
      context,
    )),
    ["Mira Lee", "Ben Smith", "Alice Jones"],
  );
  vm.runInContext(`
    elements.trackerEmployeeSort.value = "department-desc";
  `, context);
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(getFilteredTrackerRecords(database.cutoffCycles[0]).map((record) => record.employeeName))",
      context,
    )),
    ["Mira Lee", "Alice Jones", "Ben Smith"],
  );
  vm.runInContext(`
    elements.trackerEmployeeSort.value = "updated";
  `, context);
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(getFilteredTrackerRecords(database.cutoffCycles[0]).map((record) => record.employeeName))",
      context,
    )),
    ["Mira Lee", "Alice Jones", "Ben Smith"],
  );
  vm.runInContext(`
    markTrackerCardSaved(database.employeeCutoffRecords[1]);
    database.employeeCutoffRecords[1].updatedAt = "2026-02-05T12:00:00.000Z";
    renderCutoffTracker();
  `, context);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[0].dataset.trackerEmployee", context), "Ben Smith");
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[0].className.includes('tracker-card-saved')", context), true);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[0].className.includes('tracker-card-moved-to-top')", context), true);
  vm.runInContext(`
    elements.trackerEmployeeSort.value = "department";
    elements.trackerEmployeeSort.handlers.change();
  `, context);
  assert.equal(vm.runInContext("elements.trackerCompletionCount.textContent", context), "Completed employees: 1 of 3");
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[2].className.includes('is-completed')", context), true);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children[2].querySelector('.client-employee-position')", context), null);
  vm.runInContext(`
    elements.trackerEmployeeSearch.value = "ben";
    renderCutoffTracker();
  `, context);
  assert.equal(vm.runInContext("elements.trackerEmployeeList.children.length", context), 1);
  assert.equal(
    vm.runInContext("elements.trackerEmployeeList.children[0].dataset.trackerEmployee", context),
    "Ben Smith",
  );
});

test("clicking a cutoff employee card opens its attendance and overtime sections", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord(database.clientEmployees[0], "tracker-current"),
    ];
    selectedTrackerCutoffId = "tracker-current";
    renderCutoffTracker();
    elements.trackerEmployeeList.handlers.click({
      target: elements.trackerEmployeeList.children[0],
    });
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.trackerEmployeeList.children[0].children.filter((child) => child.dataset.trackerDrawerKey).map((drawer) => drawer.open))",
      context,
    )),
    [true, true],
  );
});

test("notification fields appear with the RTW control and date fields appear after RTW is submitted", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    const record = createEmployeeCutoffRecord(database.clientEmployees[0], "tracker-current");
    record.attendanceEntries = [{
      id: "sick-one", type: "sick", date: "2026-02-02", btwSubmitted: false,
    }];
    database.employeeCutoffRecords = [record];
    selectedTrackerCutoffId = "tracker-current";
    renderCutoffTracker();
    const card = elements.trackerEmployeeList.children[0];
    let attendanceDetails = card.children.find(
      (child) => child.className === "tracker-attendance-details",
    );
    globalThis.notificationFieldsShownBeforeRtw = attendanceDetails.children[1].children.some(
      (child) => child.className === "tracker-notification-fields",
    );
    globalThis.rtwDateHiddenBeforeRtw = !attendanceDetails.children[1].children.some(
      (child) => child.className === "tracker-notification-date-row",
    );
    record.checks.btw = true;
    record.attendanceEntries[0].btwSubmitted = true;
    record.rtwDate = "2026-02-03";
    record.receivedLeaveFormDate = "2026-02-03";
    renderCutoffTracker();
    attendanceDetails = elements.trackerEmployeeList.children[0].children.find(
      (child) => child.className === "tracker-attendance-details",
    );
    const controls = attendanceDetails.children[1].children;
    globalThis.attendanceControlOrder = controls.slice(-3).map((child) => child.className);
    globalThis.rtwDateDisabled = controls.at(-2).children[0].children[0].disabled;
    globalThis.receivedDateDisabled = controls.at(-2).children[1].children[0].disabled;
    globalThis.rtwDateHasNoEditButton = controls.at(-2).children[0].children.length === 1;
  `, context);

  assert.equal(vm.runInContext("notificationFieldsShownBeforeRtw", context), true);
  assert.equal(vm.runInContext("rtwDateHiddenBeforeRtw", context), true);
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(attendanceControlOrder)", context)),
    ["tracker-checks", "tracker-notification-date-row", "tracker-notification-fields"],
  );
  assert.equal(vm.runInContext("rtwDateDisabled", context), false);
  assert.equal(vm.runInContext("receivedDateDisabled", context), false);
  assert.equal(vm.runInContext("rtwDateHasNoEditButton", context), true);
});

test("date-range export clips multi-day absence to its selected range", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering", position: "Clerk" },
      { name: "Taylor Nguyen", department: "Housekeeping", position: "Associate" },
    ];
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-15", completedAt: null,
    }];
    const jordan = createEmployeeCutoffRecord(database.clientEmployees[0], "tracker-current");
    jordan.attendanceEntries = [{
      id: "sick-range", type: "sick", date: "2026-02-01", endDate: "2026-02-10",
      note: "Doctor visit", btwSubmitted: false,
    }];
    const taylor = createEmployeeCutoffRecord(database.clientEmployees[1], "tracker-current");
    taylor.attendanceEntries = [{
      id: "absent-outside-range", type: "absent", date: "2026-02-11", note: "Outside range",
    }];
    database.employeeCutoffRecords = [jordan, taylor];
    selectedTrackerCutoffId = "tracker-current";
    elements.trackerExportMode.value = "date-range";
    elements.trackerExportStart.value = "2026-02-04";
    elements.trackerExportEnd.value = "2026-02-06";
    downloadWorkbook = (_buffer, filename) => { globalThis.exportedFilename = filename; };
  `, context);

  await vm.runInContext("exportFilteredTrackerData()", context);

  assert.equal(exportedAttendanceWorksheet.rows.length, 5);
  assert.equal(exportedAttendanceWorksheet.rows[4].name, "Jordan Lee");
  assert.equal(exportedAttendanceWorksheet.rows[4].numberOfDays, 3);
  assert.match(exportedAttendanceWorksheet.rows[4].dateOfAbsent, /February 4, 2026/);
  assert.match(exportedAttendanceWorksheet.rows[4].dateOfAbsent, /February 6, 2026/);
});

test("date-range absence export aggregates matching entries across cutoffs", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering", position: "Clerk" },
    ];
    database.cutoffCycles = [
      { id: "cutoff-one", name: "February 1-15", startDate: "2026-02-01", endDate: "2026-02-15" },
      { id: "cutoff-two", name: "February 16-28", startDate: "2026-02-16", endDate: "2026-02-28" },
    ];
    const first = createEmployeeCutoffRecord(database.clientEmployees[0], "cutoff-one");
    first.attendanceEntries = [{
      id: "sick-one", type: "sick", date: "2026-02-14", note: "Visit", btwSubmitted: true,
    }];
    first.notifyThrough = "Messenger";
    const second = createEmployeeCutoffRecord(database.clientEmployees[0], "cutoff-two");
    second.attendanceEntries = [{
      id: "leave-two", type: "vacation-leave", date: "2026-02-20", note: "Travel",
    }];
    database.employeeCutoffRecords = [first, second];
    elements.trackerExportMode.value = "date-range";
    elements.trackerExportStart.value = "2026-02-01";
    elements.trackerExportEnd.value = "2026-02-28";
    downloadWorkbook = (_buffer, filename) => { globalThis.exportedFilename = filename; };
  `, context);

  await vm.runInContext("exportFilteredTrackerData()", context);

  assert.equal(exportedAttendanceWorksheet.rows.length, 5);
  assert.equal(exportedAttendanceWorksheet.rows[4].name, "Jordan Lee");
  assert.equal(exportedAttendanceWorksheet.rows[4].numberOfDays, 2);
  assert.equal(exportedAttendanceWorksheet.rows[4].notification, "Yes");
  assert.match(vm.runInContext("exportedFilename", context), /2026-02-01-2026-02-28/);
});

test("active cutoff absence export includes all absence dates in the selected cutoff", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering", position: "Clerk" },
      { name: "Taylor Nguyen", department: "Housekeeping", position: "Associate" },
    ];
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-15", completedAt: null,
    }];
    const jordan = createEmployeeCutoffRecord(database.clientEmployees[0], "tracker-current");
    jordan.attendanceEntries = [{
      id: "sick-range", type: "sick", date: "2026-02-01", endDate: "2026-02-10",
      note: "Doctor visit", btwSubmitted: false,
    }];
    const taylor = createEmployeeCutoffRecord(database.clientEmployees[1], "tracker-current");
    taylor.attendanceEntries = [{
      id: "absent", type: "absent", date: "2026-02-11", note: "Within cutoff",
    }];
    database.employeeCutoffRecords = [jordan, taylor];
    selectedTrackerCutoffId = "tracker-current";
    elements.trackerExportMode.value = "active-cutoff";
    downloadWorkbook = (_buffer, filename) => { globalThis.exportedFilename = filename; };
  `, context);

  await vm.runInContext("exportFilteredTrackerData()", context);

  assert.equal(exportedAttendanceWorksheet.rows.length, 6);
  assert.equal(exportedAttendanceWorksheet.rows[4].name, "Jordan Lee");
  assert.equal(exportedAttendanceWorksheet.rows[4].numberOfDays, 10);
  assert.equal(exportedAttendanceWorksheet.rows[5].name, "Taylor Nguyen");
});

test("deleted cutoffs can be undone for 30 days only", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    const cutoff = {
      id: "cutoff-a",
      startDate: "2026-02-01",
      endDate: "2026-02-15",
    };
    database.deletedCutoffs = [{
      deletedAt: new Date(Date.now() - (30 * 24 * 60 * 60 * 1000 - 1)).toISOString(),
      cutoff,
      employeeCutoffRecords: [],
      hrOtEntries: [],
    }];
    renderDeletedCutoffs();
    globalThis.undoButtonText = elements.deletedCutoffList.children[0].children[2].textContent;
    database.deletedCutoffs[0].deletedAt = new Date(Date.now() - (30 * 24 * 60 * 60 * 1000 + 1)).toISOString();
    renderDeletedCutoffs();
    globalThis.expiredArchiveMessage = elements.deletedCutoffList.children[0].textContent;
  `, context);

  assert.equal(vm.runInContext("undoButtonText", context), "Undo Delete");
  assert.equal(vm.runInContext("expiredArchiveMessage", context), "No cutoff data is available to undo.");
});

test("deleted cutoff employee cards can be restored to their original cutoff", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "cutoff-a",
      name: "February 2026",
      startDate: "2026-02-01",
      endDate: "2026-02-15",
      completedAt: null,
    }];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord({ name: "Jordan Lee", position: "" }, "cutoff-a"),
    ];
    window.confirm = () => true;
    persist = async (next) => { database = next; };
    showToast = () => {};
  `, context);

  await vm.runInContext('deleteTrackerEmployeeRecord("cutoff-a", "Jordan Lee")', context);
  assert.equal(vm.runInContext("database.employeeCutoffRecords.length", context), 0);
  assert.equal(vm.runInContext("database.deletedCutoffEntries.length", context), 1);
  await vm.runInContext(
    "restoreDeletedCutoffEntry(database.deletedCutoffEntries[0].id)",
    context,
  );
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].employeeName", context), "Jordan Lee");
  assert.equal(vm.runInContext("database.deletedCutoffEntries.length", context), 0);
});

test("clearing Notify Through unchecks notification in the saved cutoff record", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-15", completedAt: null,
    }];
    const record = createEmployeeCutoffRecord(
      { name: "Jordan Lee", department: "Engineering" },
      "tracker-current",
    );
    record.notificationSent = true;
    record.notifyThrough = "Messenger";
    database.employeeCutoffRecords = [record];
    currentUserProfile = { name: "HR User", initials: "HU" };
    persist = async (next) => { database = next; };
    const notifyThrough = document.createElement("input");
    notifyThrough.type = "text";
    notifyThrough.value = "";
    notifyThrough.dataset.trackerField = "notifyThrough";
    notifyThrough.dataset.trackerCutoffId = "tracker-current";
    notifyThrough.dataset.trackerEmployee = "Jordan Lee";
    globalThis.notifyThroughField = notifyThrough;
  `, context);

  await vm.runInContext("saveTrackerField(notifyThroughField)", context);

  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].notifyThrough", context), "");
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].notificationSent", context), false);
});

test("unchecking RTW clears both RTW and received leave form dates", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-15", completedAt: null,
    }];
    const record = createEmployeeCutoffRecord(
      { name: "Jordan Lee", department: "Engineering" },
      "tracker-current",
    );
    record.attendanceEntries = [{
      id: "sick-one", type: "sick", date: "2026-02-02", btwSubmitted: true,
    }];
    record.checks.btw = true;
    record.rtwDate = "2026-02-03";
    record.receivedLeaveFormDate = "2026-02-03";
    database.employeeCutoffRecords = [record];
    currentUserProfile = { name: "HR User", initials: "HU" };
    persist = async (next) => { database = next; };
    const rtw = document.createElement("input");
    rtw.type = "checkbox";
    rtw.checked = false;
    rtw.dataset.trackerField = "check";
    rtw.dataset.checkName = "btw";
    rtw.dataset.trackerCutoffId = "tracker-current";
    rtw.dataset.trackerEmployee = "Jordan Lee";
    globalThis.rtwField = rtw;
  `, context);

  await vm.runInContext("saveTrackerField(rtwField)", context);

  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].rtwDate", context), "");
  assert.equal(vm.runInContext("database.employeeCutoffRecords[0].receivedLeaveFormDate", context), "");
});

test("notification checkbox is disabled and follows the notify-through value", () => {
  const context = createContext();
  vm.runInContext(`
    const entry = createEmployeeCutoffRecord(
      { name: "Jordan Lee", department: "Engineering" },
      "tracker-current",
    );
    entry.attendanceEntries = [{ id: "sick", type: "sick", date: "2026-02-01" }];
    entry.checks.btw = true;
    entry.attendanceEntries[0].btwSubmitted = true;
    entry.notifyThrough = "Messenger";
    const fields = renderTrackerNotificationFields(
      entry,
      { id: "tracker-current" },
      false,
    );
    globalThis.notificationInput = fields.children[0].children[0];
  `, context);

  assert.equal(vm.runInContext("notificationInput.checked", context), true);
  assert.equal(vm.runInContext("notificationInput.disabled", context), true);
});

test("department cards open editing and expose a delete icon without an Edit button", () => {
  const context = createContext();
  context.Element = Element;
  vm.runInContext(`
    database = createEmptyDatabase();
    database.departments = ["Engineering"];
    renderDepartmentList();
    const card = elements.departmentList.children[0];
    const deleteButton = card.children[1].children[0];
    globalThis.departmentCard = card;
    globalThis.departmentDeleteButton = deleteButton;
  `, context);

  assert.match(vm.runInContext("departmentDeleteButton.className", context), /department-delete/);
  assert.doesNotMatch(vm.runInContext("departmentDeleteButton.className", context), /danger/);
  assert.equal(vm.runInContext("departmentDeleteButton.attributes['aria-label']", context), "Delete department Engineering");
  assert.equal(vm.runInContext("departmentCard.children[1].children.length", context), 1);
  vm.runInContext("departmentCard.handlers.click({ target: departmentCard })", context);
  assert.equal(vm.runInContext("elements.departmentEditorPanel.hidden", context), false);
  assert.equal(vm.runInContext("elements.departmentName.value", context), "Engineering");
});

test("My OT calendar is expanded by default below the cutoff snapshot", () => {
  const popupHtml = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  const snapshotIndex = popupHtml.indexOf('id="hrCutoffDashboardCards"');
  const calendarIndex = popupHtml.indexOf('class="settings-section hr-schedule-calendar-details"');
  const requestsIndex = popupHtml.indexOf("<h3>Overtime &amp; Schedule Requests</h3>", calendarIndex);
  const calendarMarkup = popupHtml.slice(calendarIndex, requestsIndex);

  assert.ok(snapshotIndex >= 0 && calendarIndex > snapshotIndex && requestsIndex > calendarIndex);
  assert.match(calendarMarkup, /<details class="settings-section hr-schedule-calendar-details" open>/);
  assert.match(calendarMarkup, /<summary><h3 id="hrScheduleCalendarTitle">OT &amp; Schedule Calendar<\/h3><\/summary>/);
  assert.doesNotMatch(popupHtml, /hrScheduleCalendarDialog|openHrScheduleCalendarButton/);
});

test("clicking the selected My OT card again closes its editor panel", () => {
  const context = createContext();
  context.Element = Element;
  vm.runInContext(`
    globalThis.editorOpened = 0;
    globalThis.editorClosed = 0;
    elements.hrScheduleEditorPanel.hidden = true;
    editHrRecord = (type, id) => {
      globalThis.editorOpened += 1;
      elements.hrScheduleEditorPanel.hidden = false;
      elements.hrScheduleRecordType.value = type;
      elements.hrScheduleId.value = id;
    };
    closeHrScheduleEditor = () => {
      globalThis.editorClosed += 1;
      elements.hrScheduleEditorPanel.hidden = true;
      elements.hrScheduleId.value = "";
    };
    const card = document.createElement("article");
    makeHrScheduleCardClickable(card, "overtime", { id: "ot-a", date: "2026-02-05" });
    card.handlers.click({ target: card });
    card.handlers.click({ target: card });
  `, context);

  assert.equal(vm.runInContext("editorOpened", context), 1);
  assert.equal(vm.runInContext("editorClosed", context), 1);
  assert.equal(vm.runInContext("elements.hrScheduleEditorPanel.hidden", context), true);
});

test("sick dates are collapsed by default and use an accessible compact delete control", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffCycles = [{
      id: "tracker-current", name: "February 2026",
      startDate: "2026-02-01", endDate: "2026-02-28",
    }];
    database.employeeCutoffRecords = [{
      ...createEmployeeCutoffRecord(database.clientEmployees[0], "tracker-current"),
      sickDates: ["2026-02-12"],
    }];
    selectedTrackerCutoffId = "tracker-current";
    renderCutoffTracker();
  `, context);

  const details = vm.runInContext("elements.trackerEmployeeList.children[0].querySelector('.tracker-sick-details')", context);
  const deleteButton = details.querySelector(".tracker-delete-sick-date");
  assert.equal(details.open, false);
  assert.equal(deleteButton.textContent, "\u00d7");
  assert.equal(deleteButton.attributes["aria-label"], "Delete sick date 2026-02-12");
});

test("cutoff tracker preserves explicit cycles and does not populate cycles from payroll dates", () => {
  const context = createContext();
  const savedCycle = {
    id: "tracker-custom",
    name: "Saved custom cycle",
    startDate: "2026-12-01",
    endDate: "2026-12-15",
  };
  const generatedCycle = {
    id: "tracker-2026-12-16-2026-12-31",
    name: "Dec 16 – Dec 31, 2026",
    startDate: "2026-12-16",
    endDate: "2026-12-31",
    completedAt: null,
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffCycles = ${JSON.stringify([savedCycle, generatedCycle])};
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.employeeCutoffRecords = [
      createEmployeeCutoffRecord(database.clientEmployees[0], "${generatedCycle.id}"),
    ];
    database.payrollCutoffs = [
      { id: "period-2026-12-01", name: "December 1–15, 2026", startDate: "2026-12-01", endDate: "2026-12-15" },
      { id: "period-2026-12-16", name: "December 16–31, 2026", startDate: "2026-12-16", endDate: "2026-12-31" },
    ];
    removeEmptyGeneratedTrackerCycles(database);
  `, context);

  assert.equal(vm.runInContext("database.cutoffCycles.length", context), 1);
  assert.equal(vm.runInContext("database.cutoffCycles[0].name", context), savedCycle.name);
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.cutoffCycles.map((cycle) => cycle.startDate))", context)),
    ["2026-12-01"],
  );
  assert.equal(vm.runInContext("database.employeeCutoffRecords.length", context), 0);
});

test("generated cutoff periods include February month-end for leap and non-leap years", () => {
  const context = createContext();
  vm.runInContext(`
    globalThis.leapFebruary = generateCutoffPeriods([15, 30], "2028-02-01", "2028-02-29");
    globalThis.commonFebruary = generateCutoffPeriods([15, 30], "2027-02-01", "2027-02-28");
  `, context);

  assert.equal(vm.runInContext("leapFebruary[1].endDate", context), "2028-02-29");
  assert.equal(vm.runInContext("leapFebruary[1].name", context), "February 16–29, 2028");
  assert.equal(vm.runInContext("commonFebruary[1].endDate", context), "2027-02-28");
  assert.equal(vm.runInContext("commonFebruary[1].name", context), "February 16–28, 2027");
});

test("changing cutoff days preserves existing task and OT cutoff snapshots", () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "completed"),
    completedAt: "2026-12-10T12:00:00.000Z",
    cutoffId: "period-2026-12-01",
    cutoffName: "1-15 Dec 2026",
    creditedToPayroll: true,
    payrollCreditCutoffId: "period-2026-12-01",
    payrollCreditCutoffName: "1-15 Dec 2026",
  };
  const oldCutoff = {
    id: "period-2026-12-01",
    name: "1-15 Dec 2026",
    startDate: "2026-12-01",
    endDate: "2026-12-15",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.cutoffOccurrenceDays = [15, 30];
    database.payrollCutoffs = ${JSON.stringify([oldCutoff])};
    database.tasks = ${JSON.stringify([task])};
    const next = structuredClone(database);
    next.cutoffOccurrenceDays = [10, 20];
    refreshCutoffSchedule(next, new Date("2026-12-10T12:00:00"));
    globalThis.refreshedDatabase = next;
  `, context);

  assert.equal(vm.runInContext("refreshedDatabase.tasks[0].cutoffId", context), oldCutoff.id);
  assert.equal(vm.runInContext("refreshedDatabase.tasks[0].cutoffName", context), oldCutoff.name);
  assert.equal(vm.runInContext("refreshedDatabase.tasks[0].payrollCreditCutoffId", context), oldCutoff.id);
  assert.equal(vm.runInContext("refreshedDatabase.tasks[0].payrollCreditCutoffName", context), oldCutoff.name);
  assert.ok(vm.runInContext(
    "refreshedDatabase.cutoffHistory.some((cutoff) => cutoff.id === 'period-2026-12-01' && cutoff.name === '1-15 Dec 2026')",
    context,
  ));
  assert.ok(vm.runInContext(
    "!refreshedDatabase.payrollCutoffs.some((cutoff) => cutoff.id === 'period-2026-12-01' && cutoff.name === '1-15 Dec 2026')",
    context,
  ));
});

test("saving a task with a historical cutoff displays the original and requires a current cutoff", async () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "in progress"),
    employeeName: "Jordan Lee",
    department: "Engineering",
    cutoffId: "old-cutoff",
    cutoffName: "1-15 Dec 2026",
    handoffToId: "hr-a",
    handoffToName: "Alex HR",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffHistory = [{
      id: "old-cutoff",
      name: "1-15 Dec 2026",
      startDate: "2026-12-01",
      endDate: "2026-12-15",
    }];
    database.tasks = ${JSON.stringify([task])};
    elements.taskId.value = "task-a";
    elements.taskEmployeeName.value = "Jordan Lee";
    elements.taskDepartment.value = "Engineering";
    elements.taskStatus.value = "in progress";
    elements.taskAssignee.value = "hr-a";
    selectCutoffReference(elements.taskCutoff, "old-cutoff", "1-15 Dec 2026");
  `, context);

  assert.equal(vm.runInContext("elements.taskCutoff.value", context), "unavailable:old-cutoff");
  assert.equal(
    vm.runInContext("elements.taskCutoff.options.at(-1).text", context),
    "1-15 Dec 2026 (no longer generated)",
  );
  await assert.rejects(
    vm.runInContext("saveTask()", context),
    /original payroll cutoff is no longer generated/,
  );
  assert.equal(vm.runInContext("database.tasks[0].cutoffId", context), "old-cutoff");
});

test("task imports can retain historical cutoff assignments", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.departments = ["Engineering"];
    database.cutoffHistory = [{
      id: "old-cutoff",
      name: "1-15 Dec 2026",
      startDate: "2026-12-01",
      endDate: "2026-12-15",
    }];
    const values = ["", "Client Employee", "Jordan Lee", "Engineering", "In Progress", "1-15 Dec 2026"];
    const row = { getCell: (index) => ({ value: values[index - 1] ?? null }) };
    const columns = new Map([
      ["id", 1],
      ["taskType", 2],
      ["employeeName", 3],
      ["department", 4],
      ["status", 5],
      ["cutoffName", 6],
    ]);
    globalThis.importedTask = parseTaskExcelRow(row, columns, getCurrentUser());
  `, context);

  assert.equal(vm.runInContext("importedTask.cutoffId", context), "old-cutoff");
  assert.equal(vm.runInContext("importedTask.cutoffName", context), "1-15 Dec 2026");
});

test("saving a task with a missing HR assignee displays the missing reference and requires reassignment", async () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "in progress"),
    employeeName: "Jordan Lee",
    department: "Engineering",
    cutoffId: "current-cutoff",
    cutoffName: "Current Period",
    handoffToId: "deleted-hr",
    handoffToName: "Former HR",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.payrollCutoffs = [{
      id: "current-cutoff",
      name: "Current Period",
      startDate: "2026-12-01",
      endDate: "2026-12-15",
    }];
    database.tasks = ${JSON.stringify([task])};
    elements.taskId.value = "task-a";
    elements.taskEmployeeName.value = "Jordan Lee";
    elements.taskDepartment.value = "Engineering";
    elements.taskStatus.value = "in progress";
    elements.taskCutoff.value = "current-cutoff";
    renderTaskAssigneeOptions("");
  `, context);

  assert.equal(vm.runInContext("elements.taskAssignee.value", context), "unavailable:deleted-hr");
  assert.equal(
    vm.runInContext("elements.taskAssignee.options.at(-1).text", context),
    "Former HR (not configured)",
  );
  await assert.rejects(
    vm.runInContext("saveTask()", context),
    /assigned HR employee no longer exists/,
  );
  vm.runInContext(`
    database.tasks[0].handoffToId = null;
    elements.taskAssignee.value = "";
    renderTaskAssigneeOptions("");
  `, context);
  assert.equal(vm.runInContext("elements.taskAssignee.value", context), "unavailable:name:Former HR");
});

test("ad hoc task imports accept missing department and cutoff without adding a roster employee", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.departments = ["Engineering"];
    const values = ["", "Ad Hoc", "Payroll follow-up", "", "For Review", ""];
    const row = { getCell: (index) => ({ value: values[index - 1] ?? null }) };
    const columns = new Map([
      ["id", 1],
      ["taskType", 2],
      ["employeeName", 3],
      ["department", 4],
      ["status", 5],
      ["cutoffName", 6],
    ]);
    globalThis.importedAdHocTask = parseTaskExcelRow(row, columns, getCurrentUser());
  `, context);

  assert.equal(vm.runInContext("importedAdHocTask.isAdHoc", context), true);
  assert.equal(vm.runInContext("importedAdHocTask.department", context), "");
  assert.equal(vm.runInContext("importedAdHocTask.cutoffId", context), null);
  assert.equal(vm.runInContext("importedAdHocTask.handoffToId", context), "hr-a");
  assert.equal(vm.runInContext("database.clientEmployees.length", context), 0);
});

test("selecting a saved employee locks the name and department until the selection is cleared", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Housekeeping" }];
    elements.taskEmployeeName.value = " jordan lee ";
    handleTaskEmployeeInput();
  `, context);

  assert.equal(vm.runInContext("elements.taskEmployeeName.value", context), "Jordan Lee");
  assert.equal(vm.runInContext("elements.taskEmployeeName.readOnly", context), true);
  assert.equal(vm.runInContext("elements.clearTaskEmployeeButton.hidden", context), false);
  assert.equal(vm.runInContext("elements.taskDepartment.value", context), "Housekeeping");
  assert.equal(vm.runInContext("elements.taskDepartment.disabled", context), true);

  vm.runInContext("clearTaskEmployeeSelection()", context);
  assert.equal(vm.runInContext("elements.taskEmployeeName.value", context), "");
  assert.equal(vm.runInContext("elements.taskEmployeeName.readOnly", context), false);
  assert.equal(vm.runInContext("elements.taskDepartment.value", context), "");
  assert.equal(vm.runInContext("elements.taskDepartment.disabled", context), true);
});

test("typing in the employee field filters suggestions and selecting one fills its department", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering" },
      { name: "Joan Smith", department: "Housekeeping" },
      { name: "Taylor Nguyen", department: "Engineering" },
    ];
    elements.taskEmployeeName.value = "jo";
    handleTaskEmployeeInput();
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify([...elements.clientEmployeeSuggestions.children].map((option) => option.textContent).sort())",
      context,
    )),
    ["Joan Smith", "Jordan Lee"],
  );
  assert.equal(vm.runInContext("elements.clientEmployeeSuggestions.hidden", context), false);
  assert.equal(vm.runInContext('elements.taskEmployeeName.attributes["aria-expanded"]', context), "true");

  vm.runInContext(`
    elements.clientEmployeeSuggestions.children
      .find((option) => option.textContent === "Jordan Lee")
      .handlers.click();
  `, context);
  assert.equal(vm.runInContext("elements.taskEmployeeName.value", context), "Jordan Lee");
  assert.equal(vm.runInContext("elements.taskDepartment.value", context), "Engineering");
  assert.equal(vm.runInContext("elements.clientEmployeeSuggestions.hidden", context), true);
});

test("client employee management can search names and filter by department", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.departments = ["Engineering", "Housekeeping"];
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering" },
      { name: "Jordan Kim", department: "Housekeeping" },
      { name: "Taylor Nguyen", department: "Housekeeping" },
    ];
    renderDepartmentOptions();
    renderClientEmployeeList();
    elements.clientEmployeeSearch.value = "jordan";
    elements.clientEmployeeSearch.handlers.input();
    elements.clientEmployeeDepartmentFilter.value = "Housekeeping";
    elements.clientEmployeeDepartmentFilter.handlers.change();
  `, context);

  assert.equal(vm.runInContext("elements.clientEmployeeList.children.length", context), 1);
  assert.equal(
    vm.runInContext("elements.clientEmployeeList.children[0].children[0].children[0].textContent", context),
    "Jordan Kim",
  );
  vm.runInContext('elements.clientEmployeeSearch.value = "nobody"; elements.clientEmployeeSearch.handlers.input()', context);
  assert.equal(vm.runInContext("elements.clientEmployeeList.children[0].textContent", context), "No client employees match these filters.");
  const html = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  assert.match(html, /id="clientEmployeeSearch" type="search"/);
  assert.match(html, /id="clientEmployeeDepartmentFilter"/);
});

test("client employee cards group department and position and show separation details only when separated", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering", position: "Clerk", hiredDate: "2020-01-01" },
      { name: "Taylor Nguyen", department: "Housekeeping", position: "Associate" },
    ];
    database.resignedEmployees = [{
      employeeName: "Taylor Nguyen",
      resignedDate: "2026-04-01",
    }];
    elements.clientEmployeeExcludeSeparated.checked = false;
    renderClientEmployeeList();
    const jordanMain = elements.clientEmployeeList.children[0].children[0];
    const taylorMain = elements.clientEmployeeList.children[1].children[0];
    globalThis.workDetails = jordanMain.children.find(
      (child) => child.className.includes("client-employee-work-details"),
    );
    globalThis.jordanSeparationDetails = jordanMain.children.find(
      (child) => child.className.includes("client-employee-separation-details"),
    );
    globalThis.taylorSeparationDetails = taylorMain.children.find(
      (child) => child.className.includes("client-employee-separation-details"),
    );
    elements.clientEmployeeOriginalName.value = "Jordan Lee";
    renderClientEmployeeList();
    globalThis.unseparatedEditorSectionHidden = elements.clientEmployeeSeparationSection.hidden;
    elements.clientEmployeeOriginalName.value = "Taylor Nguyen";
    renderClientEmployeeList();
    globalThis.separatedEditorSectionVisible = !elements.clientEmployeeSeparationSection.hidden;
  `, context);

  assert.match(vm.runInContext("workDetails.textContent", context), /Department: Engineering/);
  assert.match(vm.runInContext("workDetails.textContent", context), /Position: Clerk/);
  assert.equal(vm.runInContext("jordanSeparationDetails", context), undefined);
  assert.match(vm.runInContext("taylorSeparationDetails.textContent", context), /Effective Date: 2026-04-01/);
  assert.equal(vm.runInContext("unseparatedEditorSectionHidden", context), true);
  assert.equal(vm.runInContext("separatedEditorSectionVisible", context), true);
});

test("client employee management edits roster entries but blocks deleting employees used by tasks", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.tasks = [{ id: "task-a", employeeName: "Jordan Lee", department: "Engineering" }];
    persist = async (next) => { database = next; };
    window.confirm = () => true;
    elements.clientEmployeeOriginalName.value = "Jordan Lee";
    elements.clientEmployeeName.value = "Jordan Smith";
    elements.clientEmployeeDepartment.value = "Housekeeping";
  `, context);

  await vm.runInContext("saveClientEmployee()", context);
  assert.equal(vm.runInContext("database.clientEmployees[0].name", context), "Jordan Smith");
  assert.equal(vm.runInContext("database.clientEmployees[0].department", context), "Housekeeping");
  assert.equal(vm.runInContext("database.tasks[0].employeeName", context), "Jordan Smith");
  assert.equal(vm.runInContext("database.tasks[0].department", context), "Engineering");

  await assert.rejects(
    vm.runInContext('deleteClientEmployee("Jordan Smith")', context),
    /used by task or cutoff records and cannot be deleted/,
  );
  assert.equal(vm.runInContext("database.clientEmployees.length", context), 1);
  assert.equal(vm.runInContext("database.tasks[0].employeeName", context), "Jordan Smith");
});

test("client employees referenced by cutoff snapshots cannot be deleted", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.cutoffCycles = [{
      id: "tracker-a", name: "February", startDate: "2026-02-01", endDate: "2026-02-15",
    }];
    database.employeeCutoffRecords = [createEmployeeCutoffRecord(database.clientEmployees[0], "tracker-a")];
    database.departments = ["Engineering"];
    window.confirm = () => true;
  `, context);

  await assert.rejects(
    vm.runInContext('deleteClientEmployee("Jordan Lee")', context),
    /used by task or cutoff records and cannot be deleted/,
  );
});

test("deletion is blocked for HR employees and dated shifts in use", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.tasks = [{
      ...${JSON.stringify(createTask("task-a", "to do"))},
      handoffToId: "hr-a",
      handoffToName: "Alex HR",
      handoffShiftId: "shift-a",
    }];
    database.departments = ["Engineering"];
    database.shiftTemplates = [{ id: "template-a", startTime: "09:00", endTime: "18:00" }];
    database.shifts = [{
      id: "shift-a",
      employeeId: "hr-a",
      templateId: "template-a",
      startAt: "2026-12-29T09:00:00.000Z",
      endAt: "2026-12-29T18:00:00.000Z",
      overtimeEndAt: null,
    }];
    persist = async (next) => { database = next; };
    window.confirm = () => true;
  `, context);

  await assert.rejects(vm.runInContext('deleteEmployee("hr-a")', context), /cannot be deleted/);
  await assert.rejects(vm.runInContext('deleteShift("shift-a")', context), /referenced by a task/);
  assert.equal(vm.runInContext("database.employees.length", context), 1);
  assert.equal(vm.runInContext("database.departments.length", context), 1);
  assert.equal(vm.runInContext("database.shifts.length", context), 1);
  assert.equal(vm.runInContext("database.shiftTemplates.length", context), 1);
});

test("HR employees referenced by personal OT or schedule logs cannot be deleted", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [
      { id: "hr-a", firstName: "Alex", lastName: "HR" },
      { id: "hr-b", firstName: "Jordan", lastName: "HR" },
    ];
    database.currentUserId = "hr-a";
    database.hrOvertimeLogs = [{
      id: "ot-a", employeeId: "hr-b", employeeName: "Jordan HR",
      date: "2026-02-14", hours: 2, note: "", updatedAt: "2026-02-14T10:00:00.000Z",
    }];
  `, context);

  await assert.rejects(vm.runInContext("deleteEmployee('hr-b')", context), /HR log and cannot be deleted/);
});

test("renaming an HR employee preserves name-only task history references for deletion checks", async () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "to do"),
    updatedBy: "Alex HR",
    statusHistory: [{ status: "to do", changedBy: "Alex HR", changedAt: "2026-12-28T09:00:00Z" }],
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.tasks = ${JSON.stringify([task])};
    persist = async (next) => { database = next; };
    elements.employeeId.value = "hr-a";
    elements.employeeFirstName.value = "Alexandra";
    elements.employeeLastName.value = "HR";
  `, context);

  await vm.runInContext("saveEmployee()", context);
  assert.equal(vm.runInContext("database.tasks[0].statusHistory[0].changedBy", context), "Alexandra HR");
  await assert.rejects(
    vm.runInContext('deleteEmployee("hr-a")', context),
    /cannot be deleted/,
  );
});

test("clicking a client employee opens the edit form", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    elements.clientEmployeeEditorPanel.hidden = true;
    renderClientEmployeeList();
    elements.clientEmployeeList.children[0].children[0].handlers.click();
  `, context);

  assert.equal(vm.runInContext("elements.clientEmployeeName.value", context), "Jordan Lee");
  assert.equal(vm.runInContext("elements.clientEmployeeDepartment.value", context), "Engineering");
  assert.equal(vm.runInContext("elements.clientEmployeeFormHeading.textContent", context), "Edit Client Employee");
  assert.equal(vm.runInContext("elements.saveClientEmployeeButton.textContent", context), "Save Changes");
  assert.equal(vm.runInContext("elements.clientEmployeeEditorPanel.hidden", context), false);
  assert.ok(vm.runInContext("elements.clientEmployeeWorkspace.className.includes('has-task-editor')", context));

  vm.runInContext("elements.clientEmployeeList.children[0].children[0].handlers.click()", context);
  assert.equal(vm.runInContext("elements.clientEmployeeEditorPanel.hidden", context), true);
  assert.ok(!vm.runInContext("elements.clientEmployeeWorkspace.className.includes('has-task-editor')", context));

  vm.runInContext(`
    elements.clientEmployeeList.children[0].children[0].handlers.click();
    elements.closeClientEmployeeEditorButton.handlers.click();
  `, context);
  assert.equal(vm.runInContext("elements.clientEmployeeEditorPanel.hidden", context), true);
});

test("Add Client Employee opens a blank editor drawer", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    elements.taskEditorPanel.hidden = true;
    elements.clientEmployeeEditorPanel.hidden = true;
    elements.addClientEmployeeButton.handlers.click();
  `, context);

  assert.equal(vm.runInContext("elements.clientEmployeeEditorPanel.hidden", context), false);
  assert.equal(vm.runInContext("elements.clientEmployeeFormHeading.textContent", context), "Add Client Employee");
  assert.equal(vm.runInContext("elements.clientEmployeeName.value", context), "");
  assert.equal(vm.runInContext("elements.clientEmployeeOriginalName.value", context), "");
  const css = fs.readFileSync(path.join(__dirname, "..", "popup.css"), "utf8");
  assert.match(css, /\.client-employee-form\s*\{\s*align-items:\s*start;/);
});

test("selecting another employee autosaves the current task and keeps it in edit mode", async () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "completed"),
    employeeName: "Jordan Lee",
    department: "Engineering",
    cutoffId: "cutoff-a",
    cutoffName: "Current Cutoff",
    completedAt: "2026-12-20T12:00:00.000Z",
    completedById: "hr-a",
    completedByName: "Alex HR",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering" },
      { name: "Taylor Nguyen", department: "Housekeeping" },
    ];
    database.payrollCutoffs = [
      { id: "cutoff-a", name: "Current Cutoff", startDate: "2026-12-16", endDate: "2026-12-31" },
    ];
    database.tasks = ${JSON.stringify([task])};
    elements.taskId.value = "task-a";
    elements.taskEmployeeName.value = "Jordan Lee";
    elements.taskDepartment.value = "Engineering";
    elements.taskStatus.value = "completed";
    elements.taskCutoff.value = "cutoff-a";
    elements.taskAssignee.value = "hr-a";
    elements.taskNotes.value = "Unsaved task notes";
    persist = async (next) => { database = next; };
    editTask = (savedTask) => { globalThis.keptEditingTask = savedTask.id; };
    showToast = (message) => { globalThis.lastToast = message; };
    runSafely = (action) => { globalThis.autoSavePromise = action(); };
  `, context);

  vm.runInContext('selectClientEmployee("Taylor Nguyen")', context);
  await context.autoSavePromise;
  assert.equal(vm.runInContext("database.tasks[0].employeeName", context), "Taylor Nguyen");
  assert.equal(vm.runInContext("database.tasks[0].department", context), "Housekeeping");
  assert.equal(vm.runInContext("database.tasks[0].notes", context), "Unsaved task notes");
  assert.equal(vm.runInContext("database.tasks[0].completedAt", context), task.completedAt);
  assert.equal(vm.runInContext("database.tasks[0].completedByName", context), "Alex HR");
  assert.equal(context.keptEditingTask, "task-a");
  assert.equal(context.lastToast, "Task updated automatically.");
});

test("ad hoc task exports include type and assigned HR employee", async () => {
  exportedTasksWorksheet = null;
  exportedClientEmployeesWorksheet = null;
  const context = createContext();
  const adHoc = {
    ...createTask("task-abc123", "to do"),
    isAdHoc: true,
    employeeName: "Payroll audit",
    department: "",
    handoffToName: "Alex HR",
    handoffToId: "hr-a",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.tasks = ${JSON.stringify([adHoc])};
    elements.assignedToMeFilter.checked = false;
    elements.taskCutoffFilter.value = "";
    elements.taskStatusFilter.value = "";
    downloadWorkbook = () => {};
  `, context);

  await vm.runInContext("exportTasks()", context);
  const headers = exportedTasksWorksheet.columns.map((column) => column.header);
  const row = exportedTasksWorksheet.rows[0];
  assert.equal(row[headers.indexOf("Task Type")], "Ad Hoc");
  assert.equal(row[headers.indexOf("Employee / Task Name")], "Payroll audit");
  assert.equal(row[headers.indexOf("Assigned To")], "Alex HR");
});

test("ad hoc dashboard cards show the Ad Hoc badge without an identifier", () => {
  const context = createContext();
  const task = {
    ...createTask("task-abc123xyz", "to do"),
    isAdHoc: true,
    employeeName: "Payroll follow-up",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.tasks = ${JSON.stringify([task])};
    elements.assignedToMeFilter.checked = false;
    elements.taskCutoffFilter.value = "";
    elements.taskStatusFilter.value = "";
    elements.taskDepartmentFilter.value = "";
    renderTasks();
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.taskList.children[0].children[0].children[1].children.map((badge) => badge.textContent))",
      context,
    )),
    ["Ad Hoc", "To Do"],
  );
  assert.equal(vm.runInContext("elements.taskList.children[0].children.length", context), 2);
  assert.equal(vm.runInContext("elements.taskList.children[0].children[1].children.length", context), 2);
});

test("main navigation exposes the workflow sections without HR employee management", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");

  assert.match(html, /class="header-client-row"[\s\S]*?id="clientTitle"[\s\S]*?id="trackerCutoffSelect"[\s\S]*?id="completeCutoffCheckbox"/);
  assert.doesNotMatch(html, /id="completeCutoffButton"/);
  assert.match(html, /data-panel="cutoffTrackerPanel"[^>]*>Cutoff Tracker \(Home\)/);
  assert.match(html, /data-panel="myHrLogPanel"[^>]*>My OT &amp; Schedule/);
  assert.match(html, /data-panel="resignedEmployeesPanel"[^>]*>Resigned Employee Clearance/);
  assert.match(html, /data-panel="handoffReportsPanel"[^>]*>Handoff &amp; Reports/);
  assert.match(html, /data-panel="clientEmployeesPanel"[^>]*>Roster &amp; Cutoffs/);
  assert.match(html, /data-panel="settingsPanel"[^>]*>Settings/);
  assert.doesNotMatch(html, /data-panel="folderConfigPanel"|id="folderConfigPanel"|activeFolderIndicator|openFolderConfigButton/);
  assert.match(html, /id="settingsPanel"[^>]*>[\s\S]*?id="folderSelection"[\s\S]*?id="chooseFolderButton"/);
  assert.doesNotMatch(html, /id="setupGuide"|id="cutoffOccurrenceDays"|id="overtimeSettingsForm"|id="departmentForm"|id="shiftTemplateForm"/);
  assert.doesNotMatch(html, /id="trackerCutoffName"|Cutoff Name \(Optional\)/);
  assert.doesNotMatch(html, /data-panel="employeesPanel"|id="employeesPanel"/);
  assert.match(html, /id="currentUserName"/);
  assert.match(html, /id="currentUserInitials"/);
  assert.match(html, /id="defaultReminderHours"/);
  assert.match(html, /id="defaultCutoffStartDay"/);
  assert.match(html, /id="daysPerCutoff"/);
  assert.match(html, /id="clientEmployeePosition"/);
  assert.match(html, /id="resignedEmployeeNameSuggestions"/);
  assert.match(html, /id="clearResignedEmployeeNameButton"/);
  assert.match(html, /title="Choose a name from this client's employee roster\. Add missing employees in Roster &amp; Cutoffs\."/);
  assert.match(html, /id="departmentForm"/);
  assert.match(html, /id="departmentList"/);
  assert.doesNotMatch(html, /id="handoffReportFormat"|id="otReportTemplate"/);
});

test("calendar view changes save the last selected view", async () => {
  const context = createContext();
  context.calendarViewValues = new Map();
  assert.equal(vm.runInContext("calendarView", context), "week");
  vm.runInContext(`
    database = createEmptyDatabase();
    calendarDate = new Date(2026, 11, 28);
    openStorageDatabase = async () => ({
      transaction() {
        const transaction = {
          objectStore() {
            return {
              get(key) {
                const request = {};
                Promise.resolve().then(() => {
                  request.result = calendarViewValues.get(key);
                  request.onsuccess();
                  transaction.oncomplete();
                });
                return request;
              },
              put(value, key) {
                Promise.resolve().then(() => {
                  calendarViewValues.set(key, value);
                  transaction.oncomplete();
                });
              },
            };
          },
        };
        return transaction;
      },
      close() {},
    });
  `, context);

  assert.equal(await vm.runInContext("readSavedCalendarView()", context), "week");
  await vm.runInContext('setCalendarView("month")', context);
  assert.equal(await vm.runInContext("readSavedCalendarView()", context), "month");
  assert.equal(vm.runInContext("calendarView", context), "month");
});

test("roster-only import can add and rename client employees without an HR user", async () => {
  const context = createContext();
  class ImportWorkbook {
    constructor() {
      this.xlsx = { load: async () => {} };
      this.worksheets = [];
    }

    getWorksheet(name) {
      return name === "Client Employees" ? this.clientEmployeesWorksheet : null;
    }
  }
  function row(values) {
    return {
      eachCell(callback) {
        values.forEach((value, index) => {
          if (value !== undefined) callback({ value }, index + 1);
        });
      },
      getCell(columnNumber) {
        return { value: values[columnNumber - 1] ?? null };
      },
    };
  }
  const workbook = new ImportWorkbook();
  workbook.clientEmployeesWorksheet = {
    rowCount: 3,
    getRow(rowNumber) {
      return [
        row(["Employee Name", "Department", "Original Name"]),
        row(["Jordan Smith", "Housekeeping", "Jordan Lee"]),
        row(["Taylor Nguyen", "Engineering", ""]),
      ][rowNumber - 1];
    },
  };
  context.ExcelJS = { Workbook: class { constructor() { return workbook; } } };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.tasks = [{ id: "task-a", employeeName: "Jordan Lee" }];
    persist = async (next) => { database = next; };
    elements.taskImportFile.value = "roster.xlsx";
  `, context);

  await vm.runInContext("importTasks({ arrayBuffer: async () => new ArrayBuffer(0) })", context);
  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.clientEmployees)", context)),
    [
      { name: "Jordan Smith", department: "Housekeeping" },
      { name: "Taylor Nguyen", department: "Engineering", position: "" },
    ],
  );
  assert.equal(vm.runInContext("database.tasks[0].employeeName", context), "Jordan Smith");
  assert.equal(vm.runInContext("database.currentUserId", context), null);
});

test("Client Employees panel exports and imports a standalone roster workbook", async () => {
  exportedClientEmployeesWorksheet = null;
  const exportContext = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [
      { name: "Jordan Lee", department: "Engineering", position: "Front Desk Agent" },
      { name: "Taylor Nguyen", department: "Housekeeping", position: "Guest Services Agent" },
    ];
    downloadWorkbook = (buffer, filename) => { globalThis.rosterFilename = filename; };
    showToast = () => {};
  `, exportContext);
  await vm.runInContext("exportClientEmployees()", exportContext);
  assert.equal(vm.runInContext("rosterFilename", exportContext), "client-employees.xlsx");
  assert.deepEqual(
    JSON.parse(JSON.stringify(exportedClientEmployeesWorksheet.rows)),
    [
      ["Jordan Lee", "Engineering", "Front Desk Agent", "Jordan Lee"],
      ["Taylor Nguyen", "Housekeeping", "Guest Services Agent", "Taylor Nguyen"],
    ],
  );

  const importContext = createContext();
  class ImportWorkbook {
    constructor() {
      this.xlsx = { load: async () => {} };
      this.worksheets = [];
    }

    getWorksheet(name) {
      return name === "Client Employees" ? this.clientEmployeesWorksheet : null;
    }
  }
  function makeRow(values) {
    return {
      eachCell(callback) {
        values.forEach((value, index) => {
          if (value !== undefined) callback({ value }, index + 1);
        });
      },
      getCell(columnNumber) {
        return { value: values[columnNumber - 1] ?? null };
      },
    };
  }
  const workbook = new ImportWorkbook();
  workbook.clientEmployeesWorksheet = {
    rowCount: 3,
    getRow(rowNumber) {
      return [
        makeRow(["Employee Name", "Department", "Position", "Original Name"]),
        makeRow(["Jordan Smith", "Housekeeping", "Front Desk Agent", "Jordan Lee"]),
        makeRow(["Casey Park", "Banquets", "Server", ""]),
      ][rowNumber - 1];
    },
  };
  importContext.ExcelJS = { Workbook: class { constructor() { return workbook; } } };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    persist = async (next) => { database = next; };
    showToast = () => {};
  `, importContext);
  await vm.runInContext(
    "importClientEmployees({ arrayBuffer: async () => new ArrayBuffer(0) })",
    importContext,
  );

  assert.deepEqual(
    JSON.parse(vm.runInContext("JSON.stringify(database.clientEmployees)", importContext)),
    [
      { name: "Jordan Smith", department: "Housekeeping", position: "Front Desk Agent" },
      { name: "Casey Park", department: "Banquets", position: "Server" },
    ],
  );
  assert.equal(vm.runInContext('database.departments.includes("Banquets")', importContext), true);
  assert.equal(vm.runInContext("elements.clientEmployeeImportFile.value", importContext), "");
});

test("month and week calendar drops update date, shift time, and overtime duration", async () => {
  const context = createContext();
  const startAt = new Date(2026, 11, 28, 9).toISOString();
  const endAt = new Date(2026, 11, 28, 18).toISOString();
  const overtimeEndAt = new Date(2026, 11, 28, 19).toISOString();
  const shift = {
    ...createTask("shift-a", "to do"),
    employeeId: "hr-a",
    templateId: "template-day",
    templateLabel: "9:00 AM – 6:00 PM",
    startAt,
    endAt,
    overtimeEndAt,
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.shiftTemplates = [
      { id: "template-day", startTime: "09:00", endTime: "18:00" },
      { id: "template-evening", startTime: "12:00", endTime: "21:00" },
    ];
    database.shifts = ${JSON.stringify([shift])};
    calendarDate = new Date(2026, 11, 28);
    calendarView = "week";
    persist = async (next) => { database = next; };
    renderShiftCalendar();
  `, context);

  const grid = vm.runInContext("elements.shiftCalendarGrid", context);
  vm.runInContext('setCalendarView("month")', context);
  assert.equal(grid.querySelectorAll(".calendar-shift-card")[0].dataset.shiftColor, "0");
  const dateOnlyTarget = grid.querySelectorAll(".calendar-drop-target").find((target) => (
    target.dataset.calendarDate === "2026-12-29"
  ));
  assert.ok(dateOnlyTarget, "month view should expose date-only drop targets");
  assert.equal(dateOnlyTarget.dataset.calendarTemplateId, undefined);
  vm.runInContext("handleShiftDrop", context)({
    target: dateOnlyTarget,
    dataTransfer: { getData: () => "shift-a" },
    preventDefault() {},
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(vm.runInContext("toLocalDateInput(new Date(database.shifts[0].startAt))", context), "2026-12-29");
  assert.equal(vm.runInContext("localTimeValue(new Date(database.shifts[0].startAt))", context), "09:00");

  vm.runInContext('setCalendarView("week")', context);
  const dateTimeLane = grid.querySelectorAll(".calendar-drop-target").find((lane) => (
    lane.dataset.calendarDate === "2026-12-30"
      && lane.dataset.calendarTemplateId === "template-evening"
  ));
  assert.ok(dateTimeLane, "week view should expose a drop target for each date and shift time");
  assert.equal(dateTimeLane.dataset.shiftColor, "1");
  assert.equal(grid.querySelectorAll(".calendar-shift-card")[0].draggable, true);
  assert.equal(grid.querySelectorAll(".calendar-shift-card")[0].dataset.shiftColor, "0");

  const event = {
    target: dateTimeLane,
    dataTransfer: { getData: () => "shift-a" },
    preventDefault() {},
  };
  vm.runInContext("handleShiftDrop", context)(event);
  await new Promise((resolve) => setImmediate(resolve));
  const movedShift = vm.runInContext("database.shifts[0]", context);
  assert.equal(vm.runInContext("toLocalDateInput(new Date(database.shifts[0].startAt))", context), "2026-12-30");
  assert.equal(vm.runInContext("localTimeValue(new Date(database.shifts[0].startAt))", context), "12:00");
  assert.equal(vm.runInContext("localTimeValue(new Date(database.shifts[0].endAt))", context), "21:00");
  assert.equal(vm.runInContext("localTimeValue(new Date(database.shifts[0].overtimeEndAt))", context), "22:00");
  assert.equal(movedShift.templateId, "template-evening");
});

test("task dashboard cards open Edit Task with audit details outside the card", () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "in progress"),
    employeeName: "Alexandria Employee With A Very Long Name",
    department: "Engineering",
    cutoffId: "cutoff-a",
    cutoffName: "1-15 Dec 2026",
    statusHistory: [
      { status: "to do", changedBy: "Alex HR", changedAt: "2026-12-27T09:00:00Z" },
      { status: "in progress", changedBy: "Jamie HR", changedAt: "2026-12-28T09:00:00Z" },
    ],
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.payrollCutoffs = [
      { id: "cutoff-a", name: "1-15 Dec 2026", startDate: "2026-12-01", endDate: "2026-12-15" },
    ];
    database.tasks = ${JSON.stringify([task])};
    elements.assignedToMeFilter.checked = false;
    elements.taskEditorPanel.hidden = true;
    renderTasks();
  `, context);

  const card = vm.runInContext("elements.taskList.children[0]", context);
  const cardElements = [card, ...card.querySelectorAll()];
  const cardText = cardElements.map((element) => element.textContent).join(" ");
  const employeeNameElement = cardElements.find((element) => element.textContent === task.employeeName);
  assert.equal(card.attributes.role, "button");
  assert.equal(employeeNameElement.title, task.employeeName);
  assert.ok(cardText.includes("Engineering"));
  assert.ok(cardText.includes("1-15 Dec 2026"));
  assert.ok(!cardText.includes("Department:"));
  assert.ok(!cardText.includes("Task cutoff:"));
  assert.ok(!cardText.includes("More details"));
  card.handlers.click();

  assert.equal(vm.runInContext("elements.taskFormHeading.textContent", context), "Edit Task");
  assert.equal(vm.runInContext("elements.taskEditorPanel.hidden", context), false);
  assert.ok(vm.runInContext("elements.taskWorkspace.className.includes('has-task-editor')", context));
  assert.ok(vm.runInContext("elements.taskList.children[0].className.includes('is-selected')", context));
  assert.deepEqual(cardText.includes("Status history:"), false);
  const html = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "popup.css"), "utf8");
  assert.match(html, /<aside id="taskEditorPanel"[^>]*hidden/);
  assert.doesNotMatch(html, /<details id="taskEditorPanel"/);
  assert.match(html, /<details id="taskFiltersDetails"[^>]*>[\s\S]*?<\/details>\s*<section class="task-reports"/);
  assert.match(css, /\.task-workspace > \.task-filters\s*\{\s*grid-column:\s*1\s*\/\s*-1/s);
  assert.match(css, /\.task-workspace\.has-task-editor\s*\{\s*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /\.task-filters\s*\{[^}]*position:\s*sticky/s);
  assert.equal(vm.runInContext("elements.taskAuditDetails.hidden", context), false);
  assert.equal(vm.runInContext("elements.taskAuditDetails.open", context), false);
  const auditText = vm.runInContext(
    "elements.taskAuditContent.children.map((element) => [element.textContent, ...element.querySelectorAll().map((child) => child.textContent)].join(' ')).join(' ')",
    context,
  );
  assert.ok(auditText.includes("Last updated"));
  assert.ok(auditText.includes("To Do by Alex HR"));
  assert.ok(auditText.includes("In Progress by Jamie HR"));

  card.handlers.click();
  assert.equal(vm.runInContext("elements.taskEditorPanel.hidden", context), true);
  assert.ok(!vm.runInContext("elements.taskList.children[0].className.includes('is-selected')", context));
  card.handlers.click();
  assert.equal(vm.runInContext("elements.taskEditorPanel.hidden", context), false);

  vm.runInContext("elements.closeTaskEditorButton.handlers.click()", context);
  assert.equal(vm.runInContext("elements.taskEditorPanel.hidden", context), true);
  assert.equal(vm.runInContext("elements.taskWorkspace.className.includes('has-task-editor')", context), false);
  assert.match(css, /\.task-workspace\.has-task-editor #taskList,\s*\.task-workspace\.has-task-editor #clientEmployeeList,\s*\.task-workspace\.has-task-editor #employeeList\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
});

test("shift dialog closes from its close button or backdrop, but not from inside the dialog", () => {
  const context = createContext();
  const html = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  assert.match(html, /id="closeShiftDialogButton"[^>]*aria-label="Close Shift Dialog"/);

  vm.runInContext(`
    elements.shiftDialog.open = true;
    elements.shiftId.value = "shift-a";
    elements.shiftDialog.getBoundingClientRect = () => ({ left: 10, right: 210, top: 10, bottom: 210 });
    elements.shiftDialog.handlers.click({ target: elements.shiftForm, clientX: 50, clientY: 50 });
    elements.shiftDialog.handlers.click({ target: elements.shiftDialog, clientX: 20, clientY: 20 });
  `, context);
  assert.equal(vm.runInContext("elements.shiftDialog.open", context), true);

  vm.runInContext(`
    elements.shiftDialog.handlers.click({ target: elements.shiftDialog, clientX: 5, clientY: 5 });
  `, context);
  assert.equal(vm.runInContext("elements.shiftDialog.open", context), false);
  assert.equal(vm.runInContext("elements.shiftId.value", context), "");

  vm.runInContext(`
    elements.shiftDialog.open = true;
    elements.shiftId.value = "shift-b";
    elements.closeShiftDialogButton.handlers.click();
  `, context);
  assert.equal(vm.runInContext("elements.shiftDialog.open", context), false);
  assert.equal(vm.runInContext("elements.shiftId.value", context), "");
});

test("employee roster lists show task and shift usage references", () => {
  const context = createContext();
  const task = {
    ...createTask("task-a", "in progress"),
    employeeName: "Jordan Lee",
    department: "Engineering",
    cutoffId: "cutoff-a",
    cutoffName: "1-15 Dec 2026",
    payrollCreditCutoffId: "cutoff-a",
    handoffToId: "hr-a",
    handoffToName: "Alex HR",
  };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.currentUserId = "hr-a";
    database.clientEmployees = [{ name: "Jordan Lee", department: "Engineering" }];
    database.departments = ["Engineering"];
    database.payrollCutoffs = [{
      id: "cutoff-a",
      name: "1-15 Dec 2026",
      startDate: "2026-12-01",
      endDate: "2026-12-15",
    }];
    database.shiftTemplates = [{ id: "template-a", startTime: "09:00", endTime: "18:00" }];
    database.tasks = ${JSON.stringify([task])};
    database.shifts = [{
      id: "shift-a",
      employeeId: "hr-a",
      templateId: "template-a",
      startAt: "2026-12-29T09:00:00+08:00",
      endAt: "2026-12-29T18:00:00+08:00",
      overtimeEndAt: null,
    }];
    renderEmployeeList();
    renderClientEmployeeList();
  `, context);

  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.employeeList.children[0].querySelectorAll('.record-usage-details').map((details) => details.children[0].textContent))",
      context,
    )),
    ["Tasks assigned to this HR employee (1)", "Dated shifts for this HR employee (1)"],
  );
  assert.equal(
    vm.runInContext("elements.clientEmployeeList.children[0].children[2].children[0].textContent", context),
    "Tasks for this client employee (1)",
  );
});

test("Add Task opens a blank task editor drawer", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    elements.taskEditorPanel.hidden = true;
    elements.taskId.value = "existing-task";
    elements.addTaskButton.handlers.click();
  `, context);

  assert.equal(vm.runInContext("elements.taskFormHeading.textContent", context), "Add Task");
  assert.equal(vm.runInContext("elements.taskId.value", context), "");
  assert.equal(vm.runInContext("elements.taskEditorPanel.hidden", context), false);
  const html = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "popup.css"), "utf8");
  assert.match(html, /<div class="task-dashboard-heading">[\s\S]*?id="addTaskButton"[\s\S]*?<\/div>\s*<p id="userRequiredMessage"/);
  assert.match(html, /id="payrollTaskCount"/);
  assert.match(html, /id="adHocTaskCount"/);
  const taskFilters = html.match(/<details id="taskFiltersDetails"[\s\S]*?<\/details>/)?.[0] || "";
  assert.doesNotMatch(taskFilters, /id="addTaskButton"/);
  assert.match(css, /\.task-dashboard-heading\s*\{[^}]*justify-content:\s*space-between/s);
});

test("task filter preferences restore and persist the unchecked assigned-by-default filter", async () => {
  const context = createContext();
  assert.equal(vm.runInContext("elements.assignedToMeFilter.checked", context), false);
  vm.runInContext(`
    database = createEmptyDatabase();
    database.departments = ["Engineering"];
    elements.taskCutoffFilter.options = [{ value: "" }, { value: "cutoff-a" }];
    elements.taskDepartmentFilter.options = [{ value: "" }, { value: "Engineering" }];
    savedTaskFilterState = {
      cutoff: "cutoff-a",
      status: "in progress",
      department: "Engineering",
      assignedToMe: true,
      filtersOpen: true,
    };
    restoreTaskFilterState();
  `, context);

  assert.equal(vm.runInContext("elements.assignedToMeFilter.checked", context), true);
  assert.equal(vm.runInContext("elements.taskFiltersDetails.open", context), true);
  assert.equal(vm.runInContext("elements.taskCutoffFilter.value", context), "cutoff-a");
  assert.equal(vm.runInContext("elements.taskStatusFilter.value", context), "in progress");
  assert.equal(vm.runInContext("elements.taskDepartmentFilter.value", context), "Engineering");
  const html = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  assert.match(html, /<input id="assignedToMeFilter" type="checkbox">/);
  assert.match(html, /<details id="taskFiltersDetails" class="task-filters">/);

  let persistedState;
  vm.runInContext(`
    openStorageDatabase = async () => ({
      transaction() {
        const transaction = {
          objectStore() {
            return {
              put(value, key) {
                globalThis.persistedFilterKey = key;
                globalThis.persistedState = value;
              },
            };
          },
          set oncomplete(callback) { callback(); },
        };
        return transaction;
      },
      close() {},
    });
    elements.taskFiltersDetails.open = false;
    elements.assignedToMeFilter.checked = false;
  `, context);
  await vm.runInContext("saveTaskFilterState()", context);
  persistedState = context.persistedState;
  assert.equal(context.persistedFilterKey, "taskFilterState");
  assert.deepEqual(JSON.parse(JSON.stringify(persistedState)), {
    cutoff: "cutoff-a",
    status: "in progress",
    department: "Engineering",
    assignedToMe: false,
    filtersOpen: false,
  });
});

test("Assigned to Me filters the dashboard to the current HR user's tasks", () => {
  const context = createContext();
  const assigned = { ...createTask("mine", "in progress"), handoffToId: "hr-a" };
  const other = { ...createTask("theirs", "to do"), handoffToId: "hr-b" };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [
      { id: "hr-a", firstName: "Alex", lastName: "HR" },
      { id: "hr-b", firstName: "Jamie", lastName: "HR" },
    ];
    database.currentUserId = "hr-a";
    database.tasks = ${JSON.stringify([assigned, other])};
    elements.assignedToMeFilter.checked = true;
    renderTasks();
  `, context);

  assert.equal(vm.runInContext("elements.taskList.children.length", context), 1);
  assert.equal(
    vm.runInContext("elements.taskList.children[0].attributes['aria-label']", context),
    "Edit Task For mine",
  );
});

test("client employee info icon toggles its guidance and for-review tasks show OT fields", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    elements.clientEmployeeHelpButton.handlers.click();
    elements.taskStatus.value = "to do";
    renderOvertimeFields();
    const todoOvertimeHidden = elements.overtimeFields.hidden;
    elements.taskStatus.value = "for review";
    renderOvertimeFields();
  `, context);

  assert.equal(
    vm.runInContext('elements.clientEmployeeHelp.className.split(/\\s+/).includes("is-open")', context),
    true,
  );
  assert.equal(vm.runInContext('elements.clientEmployeeHelpButton.attributes["aria-expanded"]', context), "true");
  const html = fs.readFileSync(path.join(__dirname, "..", "popup.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "popup.css"), "utf8");
  assert.match(html, /id="clientEmployeeHelp" class="employee-help-tooltip" role="tooltip"/);
  assert.match(css, /\.employee-help-tooltip\s*\{[^}]*position:\s*absolute/s);
  assert.match(css, /\.employee-help-tooltip\s*\{[^}]*display:\s*none/s);
  assert.equal(vm.runInContext("todoOvertimeHidden", context), true);
  assert.equal(vm.runInContext("elements.overtimeFields.hidden", context), false);
  vm.runInContext("elements.clientEmployeeHelpButton.handlers.click()", context);
  assert.equal(
    vm.runInContext('elements.clientEmployeeHelp.className.split(/\\s+/).includes("is-open")', context),
    false,
  );
  assert.equal(vm.runInContext('elements.clientEmployeeHelpButton.attributes["aria-expanded"]', context), "false");
});

test("task dashboard department filter uses configured departments", () => {
  const context = createContext();
  const engineeringTask = { ...createTask("engineering", "to do"), department: "Engineering" };
  const housekeepingTask = { ...createTask("housekeeping", "to do"), department: "Housekeeping" };
  vm.runInContext(`
    database = createEmptyDatabase();
    database.departments = ["Engineering", "Housekeeping"];
    database.tasks = ${JSON.stringify([engineeringTask, housekeepingTask])};
    elements.assignedToMeFilter.checked = false;
    renderDepartmentOptions();
    elements.taskDepartmentFilter.value = "Engineering";
    renderTasks();
  `, context);

  assert.equal(vm.runInContext("elements.taskDepartmentFilter.options.length", context), 3);
  assert.equal(vm.runInContext("elements.taskList.children.length", context), 1);
  assert.equal(vm.runInContext("elements.taskList.children[0].attributes['aria-label']", context), "Edit Task For engineering");
  vm.runInContext(`
    elements.taskDepartmentFilter.value = "Housekeeping";
    renderTasks();
  `, context);
  assert.equal(vm.runInContext("elements.taskList.children.length", context), 1);
  assert.equal(vm.runInContext("elements.taskList.children[0].attributes['aria-label']", context), "Edit Task For housekeeping");
});

test("task dashboard shows filtered payroll and ad hoc counts separately", () => {
  const context = createContext();
  const tasks = [
    { ...createTask("payroll-engineering", "to do"), department: "Engineering", cutoffId: "cutoff-a" },
    { ...createTask("payroll-housekeeping", "to do"), department: "Housekeeping", cutoffId: "cutoff-a" },
    { ...createTask("adhoc-engineering", "to do"), isAdHoc: true, department: "Engineering", cutoffId: "cutoff-a" },
    { ...createTask("adhoc-next-period", "to do"), isAdHoc: true, department: "Engineering", cutoffId: "cutoff-b" },
  ];
  vm.runInContext(`
    database = createEmptyDatabase();
    database.tasks = ${JSON.stringify(tasks)};
    elements.assignedToMeFilter.checked = false;
    elements.taskDepartmentFilter.value = "Engineering";
    elements.taskCutoffFilter.value = "cutoff-a";
    renderTasks();
  `, context);

  assert.equal(vm.runInContext("elements.payrollTaskCount.textContent", context), "Payroll Tasks: 1");
  assert.equal(vm.runInContext("elements.adHocTaskCount.textContent", context), "Ad Hoc Tasks: 1");
  assert.equal(vm.runInContext("elements.taskList.children.length", context), 2);
});

test("saving or moving a dated shift rejects a removed allowed shift time", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.shiftTemplates = [];
    database.shifts = [{
      id: "shift-a",
      employeeId: "hr-a",
      templateId: "removed-template",
      templateLabel: "9:00 AM – 6:00 PM",
      startAt: "2026-12-28T09:00:00.000Z",
      endAt: "2026-12-28T18:00:00.000Z",
      overtimeEndAt: null,
    }];
    elements.shiftId.value = "shift-a";
    elements.shiftEmployee.value = "hr-a";
    elements.shiftTemplate.value = "retained:shift-a";
    persist = async (next) => { database = next; };
  `, context);

  await assert.rejects(
    vm.runInContext("saveShift()", context),
    /allowed shift time no longer exists/,
  );
  await assert.rejects(
    vm.runInContext('moveShift("shift-a", "2026-12-29", null)', context),
    /allowed shift time no longer exists/,
  );
});

test("shift editor accepts OT hours and retains legacy overtime end timestamps", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [{ id: "hr-a", firstName: "Alex", lastName: "HR" }];
    database.shiftTemplates = [{ id: "template-day", startTime: "09:00", endTime: "18:00" }];
    persist = async (next) => { database = next; };
    elements.shiftEmployee.value = "hr-a";
    elements.shiftDate.value = "2026-12-28";
    elements.shiftTemplate.value = "template-day";
    elements.shiftOvertimeHours.value = "1.5";
  `, context);

  await vm.runInContext("saveShift()", context);
  assert.equal(vm.runInContext("localTimeValue(new Date(database.shifts[0].overtimeEndAt))", context), "19:30");

  vm.runInContext(`
    editShift(database.shifts[0]);
  `, context);
  assert.equal(vm.runInContext("elements.shiftOvertimeHours.value", context), "1.5");
  vm.runInContext('elements.shiftOvertimeHours.value = "0"', context);
  await assert.rejects(vm.runInContext("saveShift()", context), /positive number of overtime hours/);
  vm.runInContext('elements.shiftOvertimeHours.value = "1.5"', context);
  await vm.runInContext("saveShift()", context);
  assert.equal(vm.runInContext("localTimeValue(new Date(database.shifts[0].overtimeEndAt))", context), "19:30");
});
