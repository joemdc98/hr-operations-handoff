# HR Operations Handoff

## Welcome

Use this extension to track cutoff processing and help the next HR representative see what still needs attention. The selected folder name identifies the active client; choose a different folder to switch client data.

Your records are saved in a file named `hr-shift-handoff.json` inside a folder you choose. The extension does not require a OneDrive sign-in.

## Pages Available Right Now

The available sections are **Cutoff Tracker**, **My OT & Schedule**, **Resigned Employee Clearance**, **Handoff & Reports**, **Roster & Cutoffs**, and **Settings**. The client name, active cutoff selector, and completion checkbox stay together in the top header as you switch sections. Task Dashboard and Dated Shifts remain hidden; their existing saved data is retained. Folder selection and switching are managed in **Settings**.

## First-Time Setup

### Install the Extension

An IT or support person may need to install the extension once for you:

1. Open Google Chrome and go to `chrome://extensions`. In Microsoft Edge, go to `edge://extensions`.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose the extension folder (the folder containing `manifest.json`).
4. Select the extension icon to open **HR Operations Handoff**.

### Choose Where Records Are Saved

1. In **Settings**, select **Choose Folder**. On first setup, Settings opens so you can select the database folder.
2. Allow the browser to read and write files in that folder.
3. The extension creates `hr-shift-handoff.json` there if it does not already exist.

The browser remembers the folder. If access expires, return to **Settings** and choose the folder again. Use the same control to switch to a different client folder; its name becomes the client name.

### Set Your Current User

1. Open **Settings**.
2. Enter your name, initials, the default follow-up reminder hours, and cutoff date preferences.
3. Select **Save Settings**. Your profile is saved locally in this browser and is used to identify checklist updates and handoff reports.

The client name is not entered manually; it comes from the selected folder name.

## Everyday Use

Task tracking and task-based overtime are part of the temporarily hidden **Task Dashboard**. Their existing records remain saved; use the six available sections for the current HR workflow.

### Track Client Employees by Cutoff

Open **Cutoff Tracker** and choose a cutoff cycle. Check **Absent**, **Leave**, **DTR**, and **OT** when each item has been processed in the external tool. Add each sick date within the selected cutoff's date range; this enables the **Back to Work (BTW)** checkbox. Expand **Sick dates** to add or remove a date. Mark an employee completed to automatically check DTR; if sick dates are present, complete BTW first. Absent, Leave, and OT do not affect the completion count. Add a short note for the next HR representative, or check **Needs Attention / Blocked**. Updates show the last-updated time and Current User. The **Needs Attention / Blocked** filter shows only records with that checkbox checked. Use the name search and department filter to find employees quickly.

Use **Mark All Visible as Completed** to mark employees currently shown after filters/search complete. DTR is checked automatically. Sick employees whose BTW checkbox is unchecked are skipped and reported.

Use **Reset Selected Cutoff** to clear the selected cutoff's checklist flags, sick dates, completion states, attention flags, and handoff notes while keeping employee names and roster details. Confirm the prompt to reset; completed cutoffs must be reopened first.

Use **Delete Selected Cutoff** to permanently remove that cutoff and its employee checklist records. Confirmation explains that rendered OT entries are retained but detached from the deleted cutoff, and schedule items are kept.

Use the filter to show incomplete employees, items needing attention, or employees with a sick date and a BTW form to track. Each update is saved in the selected local-folder database and shows its last-updated time.

To start another cutoff, open **Roster & Cutoffs**, choose a start date, and select **New Cutoff**. The active cutoff selector lists only created tracker cycles; payroll date ranges do not create tracker cycles automatically. The default 15-day setting keeps the familiar 1st–15th and 16th–month-end ranges; other durations calculate from the selected start date and stop at month-end. The end date remains editable. The label is generated from the date range. In **Settings**, choose whether new cutoff forms default to the 1st or 16th and set days per cutoff. Active roster names and positions are copied, but employees tracked as resigned are excluded; checklist items, sick dates, notes, and completion status start clear. Existing cutoff cycles are kept.

When processing is finished, check **Mark as Completed** in the top header. The checkbox reflects the selected cutoff and updates when you switch cutoffs. Review the cutoff range, employee completion, OT total, and pending schedule follow-ups in the confirmation summary, then confirm. The cutoff remains viewable with a **Completed / Read-Only** badge; checklist fields, notes, and schedule items for that cutoff cannot be edited. Uncheck **Mark as Completed** to reopen the cutoff for editing.

Open **Handoff & Reports** to review the live shift summary, select **Generate Handoff** to refresh it, and select **Copy to Clipboard** to share it. Generated reports use simple Teams-friendly headings and bullets and include resigned-employee clearance/final-pay statuses and notes. The report identifies the selected folder as the client and shows the Current User as its author.

In **Settings**, use **Export Active Cutoff** to download a JSON snapshot of the selected cutoff's employee checklist, OT entries, and schedule items dated within that cutoff. **Import Active Cutoff** accepts a snapshot for the same folder and cutoff dates, asks you to confirm, and replaces only those records; other cutoffs and legacy HR logs are kept. Legacy OT or schedule entries appear with a **Delete** action and a confirmation prompt.

### Track Your HR OT and Requests

Open **My OT & Schedule** after setting Current User in **Settings**. Add rendered OT using its date, hours, and an optional short note; an active cutoff is not required. Entries are associated with the cutoff containing their date when one exists, otherwise they remain unassigned to a cutoff. The week calendar and list show OT across cutoff cycles. Repeated entries for the same date merge into one entry. Entries can be edited or deleted unless their date belongs to a completed cutoff.

Select **Preview OT Report** to open the active cutoff's fixed Teams-friendly rendered OT report in a pop-up. The optional **OT Earnings Estimate** is collapsed until opened; it uses editable hours, rate, rate unit, and multiplier inputs, and does not change OT entries or payroll. These inputs are remembered in this browser. Select **Clear all fields** to erase them.

Older OT and schedule-request records are preserved unchanged and shown as **Legacy** entries. They are read-only and are not included in the active cutoff's OT total.

Add a schedule item with its date, shift label (required for **Shift**), request type, and status. New items use the default reminder from **Settings**; existing items keep their own reminder. The timer starts from the schedule date if no follow-up has been marked; select **Mark Followed Up** on an overdue item to restart the timer. An overdue manager follow-up opens a persistent reminder toast; close it with its **X**. You can have only one request of each type per date; edit the existing request instead of adding a duplicate. Switch between Week and Month calendar views; Edit and Delete actions are available from the list and calendar entries. The separate Dated Shifts page is still hidden.

**Dated Shifts** and its calendar are hidden temporarily. Existing shift records remain saved.

### Track Resigned Employee Clearance

Open **Resigned Employee Clearance** to track clearance (Pending, In Progress, or Cleared) and final pay (Pending, Computed, or Released). Search the employee-name suggestions drawn from the client roster and select a valid name; the selected name becomes read-only, and **Clear** lets you replace it. The field tooltip explains how to add a missing name in **Roster & Cutoffs**. Add notes for the next HR representative. Records and their updated timestamps are saved in the selected client folder; use Edit or Delete on a record to maintain the list.

## Manage the Roster

Open **Roster & Cutoffs** to search client employees by name or filter by department. Use **Import Excel** and **Export Excel** in the page header to manage a roster workbook. Departments in imported employee rows are added to Settings if they do not already exist. Select **Add Client Employee** or an employee card to edit the roster, including the employee's position. The editor opens in the right-hand panel beside the employee list. In **Settings**, add, edit, or delete departments; a department cannot be deleted while client employees or tasks still use it.

Client employees and cutoff cycles are saved in the selected folder. The Task Dashboard is hidden temporarily.

## Import and Export Excel Files

The roster import/export uses `.xlsx` workbooks with a **Client Employees** sheet. The extension also understands task workbooks, but task import and export are hidden with the Task Dashboard.

- Use **Import Excel** and **Export Excel** in **Roster & Cutoffs** for a standalone roster workbook.
- The roster workbook supports an optional **Position** column, which is also shown in Cutoff Tracker and copied into new cutoffs.
- Task workbook import and export are part of the temporarily hidden Task Dashboard. Existing task workbooks and task records are not deleted.
- When task import is available again, keep **Task ID** when updating a task. Leave it blank to add a new task.
- To rename a client employee in the workbook, keep their **Original Name** unchanged. Leave **Original Name** blank for a new employee.
- Import adds or updates employees; it does not delete employees omitted from the workbook.

The roster workbook contains an **Instructions** sheet.

## Keep Your Records Safe

- Make a backup copy of `hr-shift-handoff.json` regularly.
- Do not rename or delete the file while using the extension.
- The extension does not automatically sync or combine simultaneous edits. Avoid having multiple people edit the same data file at the same time.
- Each browser profile may need to be given access to the chosen folder separately.

## About

Developed by **Joem De La Cruz** with assistance from **GitHub Copilot**.
