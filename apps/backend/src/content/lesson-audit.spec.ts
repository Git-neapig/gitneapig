import {
  evaluateConditions,
  executeCommand,
  modifyWorkingFile,
} from "@gitneapig/simulator";
import { lessons } from "./lessons";

// Lesson 1 practice starts with main up to date and two files changed.
const teamWorkflow = [
  "git status",
  "git branch",
  "git switch -c feat/final-review",
  "git add .",
  'git commit -m "chore: 최종 코드 점검 및 수정"',
  "git push -u origin HEAD",
];
const solutions = [
  teamWorkflow,
  ["git add README.md", "git diff --staged"],
  ["git branch feature/login", "git switch feature/login"],
  ["git switch main", "git merge feature/login"],
  ["git push -u origin main"],
];
function run(
  index: number,
  commands: string[],
  state = lessons[index].practice.initialState,
) {
  for (const command of commands) {
    const result = executeCommand(state, command);
    expect(result.success).toBe(true);
    state = result.nextState;
  }
  return evaluateConditions(state, lessons[index].practice.successConditions);
}

describe("Learn content audit: approved corrections", () => {
  test.each(lessons.map((lesson, index) => [lesson.slug, index] as const))(
    "%s has a working sample and does not pass initially",
    (_, index) => {
      expect(
        evaluateConditions(
          lessons[index].practice.initialState,
          lessons[index].practice.successConditions,
        ),
      ).toBe(false);
      expect(run(index, solutions[index])).toBe(true);
      expect(lessons[index].practice.solution?.length).toBeGreaterThan(0);
      expect(
        run(
          index,
          lessons[index].practice.solution!.flatMap((step) =>
            step.command.split("\n"),
          ),
        ),
      ).toBe(true);
    },
  );
  test("branch accepts switch -c and checkout -b, not creation alone", () => {
    expect(run(2, ["git switch -c feature/login"])).toBe(true);
    expect(run(2, ["git checkout -b feature/login"])).toBe(true);
    expect(run(2, ["git branch feature/login"])).toBe(false);
  });
  test("remote accepts explicit and upstream-setting push", () => {
    expect(run(4, ["git push origin main"])).toBe(true);
  });
  test("lesson 1 command and practice stages list the same workflow", () => {
    const commandStage = lessons[0].stages.find(
      (item) => item.type === "COMMAND",
    )!.commandExamples!;
    expect(commandStage.flatMap((step) => step.command.split("\n"))).toEqual(
      teamWorkflow,
    );
    expect(lessons[0].practice.solution).toEqual(commandStage);
  });
  test("AUDIT-01: branching from the old feature branch cannot pass", () => {
    expect(
      run(0, [
        "git switch feat/login",
        "git switch -c feat/final-review",
        "git add .",
        'git commit -m "chore: 최종 코드 점검 및 수정"',
        "git push -u origin HEAD",
      ]),
    ).toBe(false);
  });
  test("AUDIT-01: pushing without -u or without the new file cannot pass", () => {
    const prefix = ["git switch -c feat/final-review"];
    expect(
      run(0, [
        ...prefix,
        "git add .",
        'git commit -m "chore: 최종 코드 점검 및 수정"',
        "git push origin feat/final-review",
      ]),
    ).toBe(false);
    expect(
      run(0, [
        ...prefix,
        "git add apps/backend/src/main.ts",
        'git commit -m "chore: 최종 코드 점검 및 수정"',
        "git push -u origin HEAD",
      ]),
    ).toBe(false);
  });
  test("AUDIT-02: draft notes and README deletion cannot pass", () => {
    expect(run(1, ["git add ."])).toBe(false);
    expect(
      run(1, ["git add README.md", 'git commit -m "Document setup"']),
    ).toBe(false);
    const state = modifyWorkingFile(
      lessons[1].practice.initialState,
      "README.md",
      null,
    );
    expect(run(1, ["git add README.md"], state)).toBe(false);
  });
  test("AUDIT-04: merging an unrelated branch cannot pass", () => {
    let state = lessons[3].practice.initialState;
    state = executeCommand(state, "git switch -c unrelated").nextState;
    state = modifyWorkingFile(state, "other.txt", "unrelated work");
    for (const command of [
      "git add other.txt",
      'git commit -m "Other work"',
      "git switch main",
    ])
      state = executeCommand(state, command).nextState;
    state = modifyWorkingFile(state, "main.txt", "main work");
    expect(
      run(
        3,
        [
          "git add main.txt",
          'git commit -m "Main work"',
          "git merge unrelated",
        ],
        state,
      ),
    ).toBe(false);
  });
});
