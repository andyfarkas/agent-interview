# Feature: shareable priority filtering

Support staff need to narrow the ticket list by priority and share that view with colleagues.

Add a priority selector with **All priorities**, **Low**, **Medium** and **High**.
Selecting a priority should show only matching tickets across the full result set,
not just the currently displayed page. Selecting All priorities should clear the filter.

Priority must work together with the existing status filter and pagination. Changing
either filter should return to the first page, and the total count should reflect the
matching tickets. Existing status filtering and navigation should keep working.
The API should reject priority values outside the supported choices.

Preserve the selected priority in the page URL. Refreshing or opening a shared link
should restore the selection. Browser back and forward should restore the corresponding
filter selections, and existing URL parameters should not be lost when filters change.

Use your coding agent as you normally would. You may ask questions and make explicit,
reasonable assumptions. Briefly explain important decisions and agent handoffs;
continuous narration is not required.

Verify the behavior and add appropriate tests. At the end, demonstrate the result,
explain your changes, and identify unfinished work or limitations.

Authentication, cloud deployment, visual redesign and unrelated refactoring are out of scope.
