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

  replaceChildren(...children) {
    this.children = children;
    this.options = children;
  }

  add(child) {
    this.children.push(child);
    this.options.push(child);
  }

  querySelectorAll(selector) {
    const descendants = this.children.flatMap((child) => [child, ...child.querySelectorAll()]);
    if (!selector) return descendants;
    if (selector.startsWith(".")) {
      return descendants.filter((element) => element.className.split(/\s+/).includes(selector.slice(1)));
    }
    if (selector === "[data-calendar-date]") {
      return descendants.filter((element) => Boolean(element.dataset.calendarDate));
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
    return worksheet;
  }
}

let exportedTasksWorksheet;
let exportedClientEmployeesWorksheet;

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

  assert.equal(vm.runInContext("database.version", context), 8);
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.cutoffHistory)", context)), []);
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

  assert.equal(vm.runInContext("database.version", context), 8);
  assert.equal(vm.runInContext("database.tasks[0].handoffToId", context), "deleted-hr");
  assert.equal(vm.runInContext("database.shifts[0].templateId", context), "deleted-template");
  assert.deepEqual(JSON.parse(vm.runInContext("JSON.stringify(database.cutoffHistory)", context)), []);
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
    /used by task records and cannot be deleted/,
  );
  assert.equal(vm.runInContext("database.clientEmployees.length", context), 1);
  assert.equal(vm.runInContext("database.tasks[0].employeeName", context), "Jordan Smith");
});

test("deletion is blocked for HR employees, departments, dated shifts, and shift times in use", async () => {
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
  await assert.rejects(vm.runInContext('deleteDepartment("Engineering")', context), /used by tasks/);
  await assert.rejects(vm.runInContext('deleteShift("shift-a")', context), /referenced by a task/);
  await assert.rejects(vm.runInContext('deleteShiftTemplate("template-a")', context), /used by dated shifts/);
  assert.equal(vm.runInContext("database.employees.length", context), 1);
  assert.equal(vm.runInContext("database.departments.length", context), 1);
  assert.equal(vm.runInContext("database.shifts.length", context), 1);
  assert.equal(vm.runInContext("database.shiftTemplates.length", context), 1);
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

test("current HR user can be set from an HR employee card", async () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [
      { id: "hr-a", firstName: "Alex", lastName: "HR" },
      { id: "hr-b", firstName: "Jamie", lastName: "HR" },
    ];
    database.currentUserId = "hr-a";
    writeDatabaseFile = async () => {};
    renderApplication = () => {};
    elements.status.textContent = "Database ready in winford";
    renderEmployeeList();
  `, context);

  const actions = vm.runInContext("elements.employeeList.children[1].children[1]", context);
  assert.equal(actions.children[0].textContent, "Set as Current User");
  await vm.runInContext('setCurrentUser("hr-b")', context);
  assert.equal(vm.runInContext("database.currentUserId", context), "hr-b");
  assert.equal(vm.runInContext("elements.status.textContent", context), "Jamie HR");
});

test("HR employee management searches names and opens a matching editor drawer", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    database.employees = [
      { id: "hr-a", firstName: "Alex", lastName: "HR" },
      { id: "hr-b", firstName: "Jamie", lastName: "HR" },
      { id: "hr-c", firstName: "Alexandra", lastName: "Nguyen" },
    ];
    elements.employeeEditorPanel.hidden = true;
    elements.employeeSearch.value = "alex";
    renderEmployeeList();
  `, context);

  assert.equal(vm.runInContext("elements.employeeList.children.length", context), 2);
  assert.equal(
    vm.runInContext("elements.employeeList.children[0].children[0].children[0].textContent", context),
    "Alex HR",
  );
  vm.runInContext("elements.employeeList.children[0].children[0].handlers.click()", context);
  assert.equal(vm.runInContext("elements.employeeEditorPanel.hidden", context), false);
  assert.equal(vm.runInContext("elements.employeeFormHeading.textContent", context), "Edit HR Employee");
  assert.equal(vm.runInContext("elements.employeeFirstName.value", context), "Alex");
  assert.equal(vm.runInContext("elements.employeeLastName.value", context), "HR");
  assert.ok(vm.runInContext("elements.employeeWorkspace.className.includes('has-task-editor')", context));

  vm.runInContext("elements.employeeList.children[0].children[0].handlers.click()", context);
  assert.equal(vm.runInContext("elements.employeeEditorPanel.hidden", context), true);
  assert.ok(!vm.runInContext("elements.employeeWorkspace.className.includes('has-task-editor')", context));
});

test("Add HR Employee opens a blank editor drawer and the close button dismisses it", () => {
  const context = createContext();
  vm.runInContext(`
    database = createEmptyDatabase();
    elements.taskEditorPanel.hidden = true;
    elements.clientEmployeeEditorPanel.hidden = true;
    elements.employeeEditorPanel.hidden = true;
    elements.addEmployeeButton.handlers.click();
  `, context);

  assert.equal(vm.runInContext("elements.employeeEditorPanel.hidden", context), false);
  assert.equal(vm.runInContext("elements.employeeFormHeading.textContent", context), "Add HR Employee");
  assert.equal(vm.runInContext("elements.employeeFirstName.value", context), "");
  assert.equal(vm.runInContext("elements.employeeLastName.value", context), "");
  vm.runInContext("elements.closeEmployeeEditorButton.handlers.click()", context);
  assert.equal(vm.runInContext("elements.employeeEditorPanel.hidden", context), true);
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
      { name: "Taylor Nguyen", department: "Engineering" },
    ],
  );
  assert.equal(vm.runInContext("database.tasks[0].employeeName", context), "Jordan Smith");
  assert.equal(vm.runInContext("database.currentUserId", context), null);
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

test("management lists show task, shift, cutoff, and department usage references", () => {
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
    renderDepartmentList();
    renderCutoffList();
    renderShiftTemplateList();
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
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.departmentList.children[0].querySelectorAll('.record-usage-details').map((details) => details.children[0].textContent))",
      context,
    )),
    ["Tasks in this department (1)", "Client employees in this department (1)"],
  );
  assert.deepEqual(
    JSON.parse(vm.runInContext(
      "JSON.stringify(elements.cutoffList.children[1].querySelectorAll('.record-usage-details').map((details) => details.children[0].textContent))",
      context,
    )),
    ["Tasks using this cutoff (1)", "OT credits using this cutoff (1)"],
  );
  assert.equal(
    vm.runInContext("elements.shiftTemplateList.children[0].children[1].children[0].textContent", context),
    "Dated shifts using this time (1)",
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
