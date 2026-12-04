import type { Page } from "@playwright/test";

// Lesson 1 practice: main is already up to date and two files are changed, so
// the learner only branches, stages, commits and pushes.
export async function completeTeamWorkflow(page: Page) {
  const input = page.getByRole("textbox", {
    name: "Git command",
    exact: true,
  });
  for (const command of [
    "git status",
    "git branch",
    "git switch -c feat/final-review",
    "git add .",
    'git commit -m "chore: 최종 코드 점검 및 수정"',
    "git push -u origin HEAD",
  ]) {
    await input.fill(command);
    await input.press("Enter");
  }
}
