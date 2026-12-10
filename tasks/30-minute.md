# Feature: filter tickets by priority

Support staff need to narrow the ticket list by priority.

Add a priority selector with **All priorities**, **Low**, **Medium** and **High**.
Selecting a priority should show only matching tickets across the full result set,
not just the currently displayed page. Selecting All priorities should clear the filter.

Priority must work together with the existing status filter and pagination. Changing
either filter should return to the first page, and the total count should reflect the
matching tickets. Existing status filtering and navigation should keep working.
The API should reject priority values outside the supported choices.

Use your coding agent as you normally would. You may ask questions and make explicit,
reasonable assumptions. Briefly explain important decisions and agent handoffs;
continuous narration is not required.

Verify the behavior and add appropriate tests. At the end, demonstrate the result,
explain your changes, and identify unfinished work or limitations.

Priority URL persistence is **not required** in this version. Authentication, cloud
deployment, visual redesign and unrelated refactoring are out of scope.
