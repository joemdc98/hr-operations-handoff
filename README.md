# HR Operations Handoff

## Welcome

Use this extension to record HR tasks, track shifts, and help the next HR representative see what still needs attention. The client name can be changed in **Settings**, so the same extension can be used for different clients.

Your records are saved in a file named `hr-shift-handoff.json` inside a folder you choose. The extension does not require a OneDrive sign-in.

## First-Time Setup

### Install the Extension

An IT or support person may need to install the extension once for you:

1. Open Google Chrome and go to `chrome://extensions`. In Microsoft Edge, go to `edge://extensions`.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose the extension folder (the folder containing `manifest.json`).
4. Select the extension icon to open **HR Operations Handoff**.

### Choose Where Records Are Saved

1. When asked, choose a folder for the HR records.
2. Allow the browser to read and write files in that folder.
3. The extension creates `hr-shift-handoff.json` there if it does not already exist.

The browser remembers the folder. If access expires, choose the folder again. You can choose another folder later from **Settings**.

### Add HR Employees

1. Open **HR Employees** and select **Add HR Employee**.
2. Enter the employee's first and last name, then save.
3. On the appropriate employee card, select **Set as Current User**. This tells the extension who is entering and updating tasks on this browser.

The HR Employees page has a name search. Select **Add HR Employee** or an employee card to open the editor. Close it with the X button or select the same card again.

### Review Settings

In **Settings**:

- Set the client name shown in the extension.
- Check the departments, allowed shift times, and payroll cutoff days.
- The default cutoff days, 15 and 30, create periods for days 1–15 and day 16 through the end of the month.

Changing cutoff days will not change cutoffs already saved on tasks. If an old cutoff is no longer part of the schedule, it will still be shown; choose a current cutoff before saving an edited task.

## Everyday Use

### Add or Update a Task

1. Open **Task Dashboard** and select **Add Task**. To update a task, select its card.
2. For a regular task, choose a saved client employee. Their default department is filled in for you.
3. Choose a status, payroll cutoff, and HR employee responsible for the task. New tasks are assigned to the current HR user by default. **For Review** tasks can be assigned to a reviewer; a scheduled shift is not required.
4. Add notes if needed and save.

The dashboard has filters for cutoff, status, department, and **Assigned to Me**. The Payroll Tasks and Ad Hoc Tasks counts update when you change the filters. Select a task card to open its details; the editor shows the last update and status history.

The same name, department, and cutoff combination cannot be saved on more than one task. Open the existing task to update it instead.

### Add an Ad Hoc Task

Turn on **Ad Hoc Task** in the task editor to enter a task name that is not a client employee. Department and cutoff are optional. Ad hoc tasks are marked with an **Ad Hoc** badge on the dashboard.

### Record Overtime

Overtime details are available for tasks that are **In Progress**, **For Review**, or **Completed**. Enter the OT hours, rate, and multiplier. The extension calculates the amount. If overtime was credited to payroll, mark it as credited and select the cutoff used.

You can set the hours-per-workday and workdays-per-month values in **Settings**. These are used when converting daily or monthly rates to an hourly rate.

### Track Dated Shifts

Open **Dated Shifts** to add or view employee shifts. Set the allowed shift times in **Settings** first. The calendar opens in Week view; use the Month and Week buttons to change views. You can move a shift by dragging it to another date or time. Enter overtime as the number of hours worked beyond the planned shift end.

## Manage Employees

### Client Employees

Open **Client Employees** to search by name or filter by department. Select **Add Client Employee** or a card to open the editor beside the employee cards. Close the editor with the X button or select the same card again.

Each client employee needs a department. When adding a regular task, choosing a saved employee fills in that employee's department. Use **Clear** in the task editor to search for a different employee.

You cannot delete a client employee while a task refers to them. The same protection applies to HR employees, departments, dated shifts, and allowed shift times that are in use.

### HR Employees

HR employee names can be searched. Select a card to edit the employee. Cards also show **Set as Current User** when appropriate. An HR employee cannot be deleted while they are the current user or are referenced by a task or dated shift.

## Import and Export Excel Files

The extension uses `.xlsx` workbooks with a **Tasks** sheet, a **Client Employees** sheet, or both.

- Select **Export Excel** in the Task Dashboard's **Filters and Actions** section. The export follows the current dashboard filters. Use **Exclude Completed Tasks from Export** to leave completed tasks out.
- Select **Import Excel** to add or update tasks and client employees. The current HR user must be set before importing tasks. A roster-only workbook does not require it.
- Keep **Task ID** when updating a task. Leave it blank to add a new task.
- To rename a client employee in the workbook, keep their **Original Name** unchanged. Leave **Original Name** blank for a new employee.
- Import adds or updates employees; it does not delete employees omitted from the workbook.

If no tasks match the export filters, the extension downloads a workbook template that still includes the client employee list. The workbook contains an **Instructions** sheet.

## Keep Your Records Safe

- Make a backup copy of `hr-shift-handoff.json` regularly.
- Do not rename or delete the file while using the extension.
- The extension does not automatically sync or combine simultaneous edits. Avoid having multiple people edit the same data file at the same time.
- Each browser profile may need to be given access to the chosen folder separately.

## About

Developed by **Joem De La Cruz** with assistance from **GitHub Copilot**.

## Future Enhancements

- **Resigned Employee Clearance and Final Pay Tracking:** Track employee clearance and final pay status.
- **Daily Employee Attendance Tracking:** Track employee attendance per day (e.g. Leave, Back to work, Absent).
- **Service Charge Distribution:** Track and distribute service charges to the client employees.
- **Shift Handoff Report:** Show the incoming HR representative completed and pending items for their shift.
- **Cutoff Summary Reports:** Summarize HR activity and client-employee tasks and attendance by payroll cutoff, with expandable task details and the HR representative who worked on each item.
