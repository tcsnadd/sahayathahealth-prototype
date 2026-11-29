# Prototype Quality Instructions

Apply this checklist to every prototype in this repository. Before calling a prototype complete, inspect the changed code and evaluate each category below against the actual requirements and user journeys. Use the repository's existing tools and tests; do not add tooling unless the task needs it.

## Required review categories

1. **Code quality**
   - Follow existing patterns and keep changes focused.
   - Run the available formatter, linter, type checker, build, and tests that apply. If a check is unavailable, say so instead of implying it passed.
   - Inspect the final diff for unrelated edits, unsafe defaults, dead code, and errors that are hidden or converted into success-shaped results.

2. **Security and privacy**
   - Check for committed secrets, unsafe input-to-output handling, inappropriate data collection or persistence, and unexpected network or permission use.
   - Run the dependency audit appropriate to the project's package manager.
   - Verify user-facing privacy and safety claims against runtime behavior. Record security checks that were not performed; a clean dependency audit is not a complete security review.

3. **Efficiency**
   - Check for avoidable work, oversized assets or dependencies, and unnecessarily expensive runtime paths.
   - Measure startup, load, or interaction performance when the requirements set a measurable target. Do not assign a performance score without measurements and a stated method.

4. **Testing**
   - Map requirements to automated tests and run the narrowest relevant test command.
   - Exercise important success paths, user-input boundaries, error/fallback paths, and reset/cleanup behavior.
   - Identify manual-only and untested behavior; do not treat a passing happy path as complete coverage.

5. **Accessibility**
   - Check semantic structure, accessible names and instructions, keyboard operation, visible focus, status/error announcements, responsive layout, and color contrast.
   - Run an existing automated accessibility check when available and manually verify keyboard and screen-reader-sensitive flows. Report checks that could not be run.

6. **Problem-statement alignment**
   - Trace each requested user, workflow, and acceptance criterion to implementation and verification evidence.
   - Check that the prototype's scope, copy, sample data, and limitations are clear and do not imply capabilities or authoritative results it does not have.

## Reporting

For each category, report **verified**, **partially verified**, **not verified**, or **not applicable**, with the command, test, or code evidence and any gaps. Never invent or infer a numeric score from a checklist. Numeric scores are appropriate only when the evaluator, rubric, inputs, and reproducible measurement are known and documented. A passing test suite or dependency audit alone does not establish a perfect score.
