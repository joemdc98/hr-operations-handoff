# CutoffPulse

## Welcome

Use this extension to track cutoff processing and help the next HR representative see what still needs attention. The selected folder name identifies the active client; choose a different folder to switch client data.

Your records are saved in a file named `hr-shift-handoff.json` inside a folder you choose. The extension does not require a OneDrive sign-in.

## Pages Available Right Now

The available sections are **Cutoff Tracker**, **My OT & Schedule**, **Separation Records**, **Handoff & Reports**, **Employees & Cutoffs**, and **Settings**. The client name, active cutoff selector, completion checkbox, and navigation remain visible as you switch sections. Task Dashboard and Dated Shifts remain hidden; their existing saved data is retained. Folder selection and switching are managed in **Settings**.

## First-Time Setup

### Install the Extension

An IT or support person may need to install the extension once for you:

1. Open Google Chrome and go to `chrome://extensions`. In Microsoft Edge, go to `edge://extensions`.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose the extension folder (the folder containing `manifest.json`).
4. Select the extension icon to open **CutoffPulse**.

### Choose Where Records Are Saved

1. In **Settings**, select **Choose Folder**. On first setup, Settings opens so you can select the database folder.
2. Allow the browser to read and write files in that folder.
3. The extension creates `hr-shift-handoff.json` there if it does not already exist.

The browser remembers the folder. If access expires, return to **Settings** and choose the folder again. Use the same control to switch to a different client folder; its name becomes the client name.

### Set Your Current User

1. Open **Settings**.
2. Enter your first and last name, initials, the default follow-up reminder hours, and cutoff date preferences.
3. Select **Save Settings**. Your profile is saved locally in this browser and is used to identify checklist updates and handoff reports.

The client name is not entered manually; it comes from the selected folder name.

## Everyday Use

Task tracking and task-based overtime are part of the temporarily hidden **Task Dashboard**. Their existing records remain saved; use the six available sections for the current HR workflow.

### Track Client Employees by Cutoff

Open **Cutoff Tracker** and choose a cutoff cycle. The tracker uses two columns at standard widths. Each employee card shows Sick, Leave, and Absent days (including date ranges) plus OT hours. **Completed** is on the top row beside the employee name. Clicking a card expands its Attendance and Overtime sections. Use **Sort Employees** to order by most recently updated, employee name ascending/descending, or department ascending/descending. In the attendance form, select **+ End date** to enter a multi-day range; OT entries remain single-date. New leave entries are identified as **Vacation Leave** or **Emergency Leave**; older generic Leave entries remain as **Other Leave**. Duplicate or overlapping entries of the same type are rejected; same-date OT additions append their hours and notes. Use the pencil action to edit an entry or **×** to delete it. Attendance controls include one **RTW submitted** checkbox for all sick entries. The notification and **Notify through** fields appear whenever that RTW checkbox is shown. After RTW is checked, the editable RTW Date and Received Date of Leave Form appear below it; the RTW date autosaves, and the received-form date defaults to it. Unchecking RTW clears both dates. After RTW is submitted, **Notify through** is required before completion; the disabled Notification checkbox automatically follows whether that field has a value. Pending RTW also blocks completion. Use the status filter, name search, and department filter to find employees; **Clear Filters** resets tracker filters.

Open the collapsed **Export Absence Data** section to export an Excel attendance-monitoring sheet. Choose **Active Cutoff** for the entire selected cutoff or **Date Range** to include matching absences across cutoff history; the latter uses its own From/To fields. Status, employee search, and department filters apply to both modes. OT is excluded; dates, unique attendance days, and reasons are combined per employee, and multi-day attendance is clipped to the chosen range. Exported dates use a full month/day/year format. The Shift Schedule column is included but left blank because client employee shift schedules are not stored in employee records.

Use **Mark All Visible as Completed** to mark employees currently shown after filters/search complete. DTR is checked automatically. Employees with incomplete RTW or notification details are skipped and reported.

Use **Reset Selected Cutoff** to clear the selected cutoff's checklist flags, attendance entries, notification and leave-form details, completion states, attention flags, and handoff notes while keeping employee names and details. Confirm the prompt to reset; completed cutoffs must be reopened first.

In **Employees & Cutoffs**, use **Delete Selected Cutoff** to remove a cutoff and its employee checklist records, or **Delete** on a tracker card to remove just that employee's entry from the selected cutoff. Both are available to undo for 30 days from **Recently Deleted Cutoff Data**. Restoring a deleted cutoff also restores its associated OT entries; schedule items are kept. Restoring a single tracker card puts it back in its original cutoff without changing the client employee record.

Use the filter to show incomplete employees, records whose **Needs Attention / Blocked** checkbox is selected, or employees with sick attendance entries and an RTW form to track. The Needs Attention filter is independent of pending RTW. Each update is saved in the selected local-folder database and shows its last-updated time.

In **Employees & Cutoffs**, client employee records include an optional Hired Date. Separated status and Effective Date are managed by creating a record in **Separation Records**, not by editing the employee record. To start another cutoff, choose a start date and select **New Cutoff**. The active cutoff selector lists only created tracker cycles; payroll date ranges do not create tracker cycles automatically. The default 15-day setting keeps the familiar 1st–15th and 16th–month-end ranges; other durations calculate from the selected start date and stop at month-end. The end date remains editable. The label is generated from the date range. In **Settings**, choose whether new cutoff forms default to the 1st or 16th and set days per cutoff. Active employee names and positions are copied, but employees with separation records are excluded; checklist items, attendance entries, notes, and completion status start clear. Existing cutoff cycles are kept.

When processing is finished, check **Mark as Completed** in the top header. The checkbox reflects the selected cutoff and updates when you switch cutoffs. Review the cutoff range, employee completion, OT total, and pending OT/schedule follow-ups in the confirmation summary, then confirm. The cutoff remains viewable with a **Completed / Read-Only** badge; checklist fields, notes, and schedule items for that cutoff cannot be edited. Uncheck **Mark as Completed** to reopen the cutoff for editing.

Open **Handoff & Reports** to review the selected cutoff dashboard and client-employee handoff, select **Generate Handoff** to refresh it, and select **Copy to Clipboard** to share it. The dashboard and report include employees with attendance entries, employees with no DTR yet, cutoff progress, and separation-clearance/final-pay metrics. Notification follow-up is required after RTW is submitted. The completion pie chart splits current-cutoff employees into completed and remaining counts. Clearance Pending and Final Pay Pending appear together in a separation metrics section. The handoff does not include My OT or schedule requests. **Shift Handoff Preview** is collapsed by default. Reports use Teams-friendly headings and indented multiline notes, and identify the selected folder as the client and the Current User as author.

In **Settings**, open the collapsed **Quick User Guide — Start Here** for short steps on preparing and closing a cutoff, recording a separation, and managing My OT & Schedule. Use **Export Active Cutoff** to download a JSON snapshot of the selected cutoff's employee checklist, OT entries, and schedule items dated within that cutoff. **Import Active Cutoff** accepts a snapshot for the same folder and cutoff dates, asks you to confirm, and replaces only those records; other cutoffs and legacy HR logs are kept.

### Track Your HR OT and Requests

Open **My OT & Schedule** after setting Current User in **Settings**. **My Cutoff Snapshot** prioritizes pending requests, then current and next shifts, followed by OT usage and days off. The **OT & Schedule Calendar** appears expanded below the snapshot by default. **Add Request** and card edits open the form in a right-side panel; clicking the selected card again closes the panel. The default request is **Post-Shift Overtime**; OT dates are restricted to the selected cutoff, while schedule requests can use any date outside completed cutoffs. Read-only records from completed cutoffs and legacy records are omitted from the list, calendar, and snapshot. Request cards sort newest first and can be filtered by date range; the range defaults to the current cutoff. Pending OT requests use the same overdue follow-up reminders as pending schedule requests. Moving an approved request back to Pending resets its reminder timer. Adding a request with an existing date and type displays an error and opens the existing request in edit mode.

Older logged OT entries remain available in the shared calendar and can be edited through the unified form. Select **Preview OT Report** to open the active cutoff's fixed Teams-friendly OT report in a pop-up. The optional **OT Earnings Estimate** is collapsed until opened; it uses editable hours, rate, rate unit, and multiplier inputs, and does not change OT entries or payroll. These inputs are remembered in this browser. Select **Clear all fields** to erase them.

Older HR overtime logs and schedule requests are preserved in the database but are not displayed on **My OT & Schedule** because they are read-only. They are not included in the active cutoff's OT total.

Add a schedule item with its date, shift label (required for **Shift**), request type, and status. New items use the default reminder from **Settings**; existing items keep their own reminder. The timer starts from the schedule date if no follow-up has been marked; select **Mark Followed Up** on an overdue item to restart the timer. An overdue OT or schedule follow-up opens a persistent reminder toast; close it with its **X**. Schedule requests of each type are limited to one per date; edit the existing request instead of adding a duplicate. Edit and Delete actions are available from the shared calendar and list.

**Dated Shifts** and its calendar are hidden temporarily. Existing shift records remain saved.

### Track Employee Separation Records

Open **Separation Records** to track Type of Separation, replacement, effective date (last day), clearance, and remarks for any separation. Separation types default to Withdrew, Absorbed, Resigned, RTA (Return to Agency), AWOL (Absent Without Official Leave), and Terminated; use **Manage Separation Types** to add, edit, or delete options. The effective date defaults to 30 days from today. **Export Separation Data** creates an Excel sheet with Name, Position, Department, Hiring Date, Effective Date, Type of Separation, Remarks/Reason, Clearance Status, and Replacement; exported dates use `1-Apr-26` format. Search or filter the three-column separation cards by employee, remarks, replacement, or type; adding a record or selecting a card opens its form in a right-side panel, and the card list becomes one column while editing. Records and their updated timestamps are saved in the selected client folder.

## Manage Employees

Open **Employees & Cutoffs** to search client employees by name or filter by department. **Exclude Separated** is checked by default. Use **Import Excel**, **Export Excel**, and **Add Client Employee** in the **Client Employees** header to manage employee records. Departments in imported employee rows are added to Settings if they do not already exist. Employee cards group Department and Position together; only separated employees show the Separation section and Effective Date. Select a card to edit the employee. The editor opens in the right-hand panel beside the employee list. Separation status and Effective Date are read-only and come from a record in **Separation Records**. In **Settings**, add, edit, or delete departments; click a department card to edit it in the right-side panel, or use its monochrome delete icon to remove it. Departments display in three columns by default and the list becomes one column while editing. A department cannot be deleted while client employees or tasks still use it.

Client employees and cutoff cycles are saved in the selected folder. The Task Dashboard is hidden temporarily.

## Import and Export Excel Files

The employee import/export uses `.xlsx` workbooks with a **Client Employees** sheet. The extension also understands task workbooks, but task import and export are hidden with the Task Dashboard.

- Use **Import Excel** and **Export Excel** in **Employees & Cutoffs** for a standalone employee workbook.
- The employee workbook supports an optional **Position** column, which is also shown in Cutoff Tracker and copied into new cutoffs.
- Task workbook import and export are part of the temporarily hidden Task Dashboard. Existing task workbooks and task records are not deleted.
- When task import is available again, keep **Task ID** when updating a task. Leave it blank to add a new task.
- To rename a client employee in the workbook, keep their **Original Name** unchanged. Leave **Original Name** blank for a new employee.
- Import adds or updates employees; it does not delete employees omitted from the workbook.

The employee workbook contains an **Instructions** sheet.

## Keep Your Records Safe

- Make a backup copy of `hr-shift-handoff.json` regularly.
- Do not rename or delete the file while using the extension.
- The extension does not automatically sync or combine simultaneous edits. Avoid having multiple people edit the same data file at the same time.
- Each browser profile may need to be given access to the chosen folder separately.

## About

Developed by **Joem De La Cruz** with assistance from **GitHub Copilot**.
