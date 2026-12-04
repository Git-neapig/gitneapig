import type {
  LessonCommandExample,
  LessonDefinition,
  LessonSection,
  LessonStage,
  LocalizedText,
} from "@gitneapig/shared";
import {
  applyRemoteCommit,
  createRepository,
  mergePlayground,
  modifyWorkingFile,
  seedCommand,
  seedCommit,
} from "@gitneapig/simulator";
export const t = (ko: string, en: string, ja: string): LocalizedText => ({
  ko,
  en,
  ja,
});
const stage = (
  type: LessonStage["type"],
  title: LocalizedText,
  body: LocalizedText | null,
  extra: Partial<LessonStage> = {},
): LessonStage => ({ type, title, ...(body ? { body } : {}), ...extra });
const basic = createRepository(
  { "README.md": "# Our project\n", "app.txt": "Welcome\n" },
  true,
);
const staging = modifyWorkingFile(
  modifyWorkingFile(
    basic,
    "README.md",
    "# Our project\nInstallation instructions\n",
  ),
  "notes.txt",
  "Unfinished ideas\n",
);
const mergeState = mergePlayground();
const remote = seedCommit(
  basic,
  "README.md",
  "# Our project\nReady to share\n",
  "Prepare release",
);

const lines = (...rows: string[]): string => rows.join("\n");
const same = (value: string): LocalizedText => t(value, value, value);
const why = (
  title: LocalizedText,
  purpose: LocalizedText,
  skipped: LocalizedText,
  team: LocalizedText,
): LessonSection => ({
  title,
  body: t(
    lines(
      `• 목적: ${purpose.ko}`,
      `• 생략하면: ${skipped.ko}`,
      `• 협업에서 중요한 이유: ${team.ko}`,
    ),
    lines(
      `• Purpose: ${purpose.en}`,
      `• If skipped: ${skipped.en}`,
      `• Why it matters in a team: ${team.en}`,
    ),
    lines(
      `• 目的：${purpose.ja}`,
      `• 省略すると：${skipped.ja}`,
      `• 協業で重要な理由：${team.ja}`,
    ),
  ),
});
const teamFiles = {
  "README.md": "# Team project\n",
  "apps/backend/src/main.ts": "bootstrap();\n",
  "apps/backend/prisma/schema.prisma": "model User {\n  id Int @id\n}\n",
};
// Lesson 1 starts on an already-pushed feature branch while teammates have
// merged two commits into origin/main that this clone has not fetched yet.
const teamStart = applyRemoteCommit(
  applyRemoteCommit(
    seedCommand(
      seedCommit(
        seedCommand(createRepository(teamFiles, true), "git switch -c feat/login"),
        "apps/frontend/src/login.tsx",
        "export function Login() {}\n",
        "feat: draft login form",
      ),
      "git push -u origin feat/login",
    ),
    {
      remoteName: "origin",
      branchName: "main",
      message: "feat: add signup API",
      snapshot: {
        ...teamFiles,
        "apps/backend/src/auth/signup.ts": "export function signup() {}\n",
      },
    },
  ),
  {
    remoteName: "origin",
    branchName: "main",
    message: "fix: add email to user schema",
    snapshot: {
      ...teamFiles,
      "apps/backend/src/auth/signup.ts": "export function signup() {}\n",
      "apps/backend/prisma/schema.prisma":
        "model User {\n  id    Int    @id\n  email String @unique\n}\n",
    },
  },
);
const teamTip = teamStart.remotes[0].branches.find((b) => b.name === "main")!
  .commitId!;
const reviewCommitMessage = "chore: 최종 코드 점검 및 수정";
// Lesson 1 practice starts after the update: main is already at the team's
// latest commit and two files are changed, so learners branch, commit and push.
const practiceStart = modifyWorkingFile(
  modifyWorkingFile(
    seedCommand(
      seedCommand(seedCommand(teamStart, "git fetch origin"), "git switch main"),
      "git pull origin main",
    ),
    "apps/backend/src/main.ts",
    "bootstrap({ logger: true });\n",
  ),
  "docs/new-guide.md",
  "# New guide\n",
);
const practiceSteps: LessonCommandExample[] = [
  {
    command: lines("git status", "git branch"),
    explanation: t(
      "1. 현재 상태 확인\n수정된 파일과 현재 브랜치(main)를 확인합니다.",
      "1. Check the current state\nSee the changed files and your current branch (main).",
      "1. 現在の状態を確認\n修正されたファイルと現在のブランチ（main）を確認します。",
    ),
  },
  {
    command: "git switch -c feat/final-review",
    explanation: t(
      "2. 브랜치 변경\n최신 main에서 feat/final-review를 만들고 이동합니다. 수정한 파일은 그대로 따라옵니다.",
      "2. Switch branches\nCreate feat/final-review from the latest main and switch to it. Your changed files come along.",
      "2. ブランチを変更\n最新のmainからfeat/final-reviewを作って移動します。修正したファイルはそのまま付いてきます。",
    ),
  },
  {
    command: "git add .",
    explanation: t(
      "3. 파일 추가\n수정한 파일과 새 파일을 모두 스테이징합니다.",
      "3. Add files\nStage both the changed file and the new file.",
      "3. ファイルを追加\n修正したファイルと新しいファイルをすべてステージします。",
    ),
  },
  {
    command: `git commit -m "${reviewCommitMessage}"`,
    explanation: t(
      "4. 커밋\n스테이징한 변경을 메시지와 함께 기록합니다.",
      "4. Commit\nRecord the staged changes with a message.",
      "4. コミット\nステージした変更をメッセージと一緒に記録します。",
    ),
  },
  {
    command: "git push -u origin HEAD",
    explanation: t(
      "5. 푸시\n현재 브랜치를 origin에 올리고 추적 관계를 설정합니다.",
      "5. Push\nUpload the current branch to origin and set up tracking.",
      "5. プッシュ\n現在のブランチをoriginに上げ、追跡関係を設定します。",
    ),
  },
];

export const lessons: LessonDefinition[] = [
  {
    id: "lesson-1",
    slug: "git-repository",
    order: 1,
    title: t(
      "팀 작업 흐름: 최신화부터 push까지",
      "Team workflow: from sync to push",
      "チーム作業の流れ：最新化からpushまで",
    ),
    summary: t(
      "최신 main을 받아 작업 브랜치를 만들고, 변경을 커밋해 push합니다.",
      "Get the latest main, create a work branch, then commit and push your changes.",
      "最新のmainを取り込み、作業ブランチを作って変更をコミットしpushします。",
    ),
    difficulty: "BEGINNER",
    guestAccessible: true,
    xpReward: 100,
    stages: [
      stage(
        "SITUATION",
        t(
          "새 작업 전, 팀의 최신 코드부터",
          "Before new work, start from the team's latest code",
          "新しい作業の前に、チームの最新コードから",
        ),
        t(
          "나는 이 변경사항이 반영된 상태에서 로그인 기능을 수정하고 프로젝트 전체 코드를 점검해야 합니다. 이번 레슨에서는 현재 작업 상태 확인부터 원격 저장소에 push하기까지, 실제 팀 작업 흐름 전체를 따라갑니다.",
          "You need to update the login feature and review the whole project with those changes included. In this lesson you follow the full team workflow, from checking your current state to pushing to the remote repository.",
          "あなたはこれらの変更を反映した状態で、ログイン機能を修正し、プロジェクト全体のコードを点検する必要があります。このレッスンでは、現在の作業状態の確認からリモートリポジトリへのpushまで、実際のチーム作業の流れ全体をたどります。",
        ),
        {
          visualization: {
            type: "TEAM_CONVERSATION",
            messages: [
              {
                id: "l1-m1",
                speakerName: "Milo",
                avatarKey: "cream",
                message: t(
                  "(팀원 A) 회원가입 API 구현해서 main에 병합했어요!",
                  "(Teammate A) I implemented the sign-up API and merged it into main!",
                  "（メンバーA）会員登録APIを実装してmainにマージしました！",
                ),
              },
              {
                id: "l1-m2",
                speakerName: "Nori",
                avatarKey: "grey-white",
                message: t(
                  "(팀원 B) DB 스키마도 수정해서 main에 올렸어요. User에 email이 추가됐어요.",
                  "(Teammate B) I updated the DB schema in main too. User now has an email field.",
                  "（メンバーB）DBスキーマも修正してmainに反映しました。Userにemailが追加されています。",
                ),
              },
              {
                id: "l1-m3",
                speakerName: "Pip",
                avatarKey: "primary",
                message: t(
                  "최신 main을 받아서 새 브랜치에서 로그인 수정과 최종 점검 부탁해요.",
                  "Please get the latest main and do the login fix and final review on a new branch.",
                  "最新のmainを取り込んで、新しいブランチでログイン修正と最終点検をお願いします。",
                ),
              },
            ],
          },
          sections: [
            {
              title: t(
                "전체 작업 흐름",
                "The whole workflow",
                "作業の流れ全体",
              ),
              body: t(
                "아래 순서를 하나씩 배워 갑니다. 각 단계의 이유는 다음 '이유' 단계에서, 필요한 개념은 '개념' 단계에서 설명합니다.",
                "You will learn these steps one by one. The next stage explains why each step matters, and the Concept stage covers the ideas behind them.",
                "次の順番を一つずつ学びます。各段階の理由は次の「理由」で、必要な概念は「概念」で説明します。",
              ),
              diagram: t(
                lines(
                  "준비   [1 상태 확인] → [2 fetch] → [3 main 최신화] → [4 브랜치 생성]",
                  "작업   (파일 수정) → [5 변경 확인] → [6 add] → [7 스테이징 확인]",
                  "공유   [8 commit] → [9 push]",
                ),
                lines(
                  "Prepare   [1 Check state] → [2 fetch] → [3 Update main] → [4 Create branch]",
                  "Work      (Edit files) → [5 Review changes] → [6 add] → [7 Review staged]",
                  "Share     [8 commit] → [9 push]",
                ),
                lines(
                  "準備   [1 状態確認] → [2 fetch] → [3 main最新化] → [4 ブランチ作成]",
                  "作業   (ファイル修正) → [5 変更確認] → [6 add] → [7 ステージ確認]",
                  "共有   [8 commit] → [9 push]",
                ),
              ),
            },
          ],
        },
      ),
      stage(
        "WHY",
        t(
          "단계마다 이유가 있어요",
          "Every step has a reason",
          "どの段階にも理由があります",
        ),
        t(
          "명령어를 외우기 전에, 각 작업이 왜 필요한지 먼저 이해해 봅시다. 단계마다 목적, 생략했을 때 생기는 문제, 협업에서 중요한 이유를 정리했습니다.",
          "Before memorizing commands, understand why each step is needed. Each item covers its purpose, what goes wrong if you skip it, and why it matters in a team.",
          "コマンドを覚える前に、各作業がなぜ必要かを理解しましょう。目的、省略したときの問題、協業で重要な理由をまとめました。",
        ),
        {
          sections: [
            {
              title: t(
                "0. 왜 최신 main에서 시작할까?",
                "0. Why start from the latest main?",
                "0. なぜ最新のmainから始めるのか",
              ),
              body: t(
                lines(
                  "• 오래된 코드에서 시작: 팀원의 변경이 빠져 병합할 때 충돌과 중복이 생김",
                  "• 최신 main에서 시작: 팀의 변경 위에서 작업해 리뷰와 병합이 수월함",
                ),
                lines(
                  "• Starting from old code: teammates' changes are missing, causing conflicts and duplicate work at merge time",
                  "• Starting from the latest main: you build on the team's changes, so review and merge go smoothly",
                ),
                lines(
                  "• 古いコードから開始：メンバーの変更が抜け、マージ時に競合や重複が起きる",
                  "• 最新のmainから開始：チームの変更の上で作業でき、レビューとマージが楽になる",
                ),
              ),
            },
            why(
              t(
                "1. 현재 작업 상태를 먼저 확인하기",
                "1. Check your current state first",
                "1. まず現在の作業状態を確認する",
              ),
              t(
                "지금 어느 브랜치에 있는지, 저장하지 않은 수정이 있는지 파악합니다.",
                "Find out which branch you are on and whether you have unsaved changes.",
                "今どのブランチにいるか、保存していない修正があるかを把握します。",
              ),
              t(
                "엉뚱한 브랜치에서 작업을 시작하거나, 끝나지 않은 수정이 다음 작업에 섞여 들어갑니다.",
                "You may start work on the wrong branch, or unfinished edits may leak into the next task.",
                "違うブランチで作業を始めたり、終わっていない修正が次の作業に混ざったりします。",
              ),
              t(
                "내 상태를 정확히 알아야 팀원의 변경을 안전하게 받아들일 수 있습니다.",
                "Knowing your own state is what lets you take in teammates' changes safely.",
                "自分の状態を正確に知ってこそ、メンバーの変更を安全に取り込めます。",
              ),
            ),
            why(
              t(
                "2. 기존 수정사항 보호하기",
                "2. Protect existing changes",
                "2. 既存の修正を守る",
              ),
              t(
                "커밋하지 않은 수정이 브랜치 이동이나 pull 과정에서 덮어써지거나 다른 작업에 섞이지 않게 합니다.",
                "Keep uncommitted edits from being overwritten or mixed into other work while switching branches or pulling.",
                "コミットしていない修正が、ブランチ移動やpullの途中で上書きされたり、他の作業に混ざったりしないようにします。",
              ),
              t(
                "Git이 브랜치 이동이나 pull을 거부하거나, 수정이 새 브랜치로 따라와 엉뚱한 커밋에 포함됩니다.",
                "Git may refuse to switch or pull, or your edits may follow you to the new branch and end up in the wrong commit.",
                "Gitがブランチ移動やpullを拒否したり、修正が新しいブランチについて来て違うコミットに入ったりします。",
              ),
              t(
                "한 브랜치에는 한 가지 목적의 변경만 있어야 리뷰어가 이해할 수 있습니다. 이 실습은 깨끗한 상태에서 시작하지만, 실무에서는 진행 중인 수정을 먼저 커밋해 두거나 나중에 배울 stash로 보관한 뒤 이동하세요.",
                "A branch should hold changes for one purpose so reviewers can follow it. This exercise starts clean, but in real work commit in-progress edits first, or set them aside with stash, which you will learn later.",
                "1つのブランチには1つの目的の変更だけを入れると、レビュアーが理解できます。この実習はきれいな状態から始まりますが、実務では作業中の修正を先にコミットするか、後で学ぶstashで退避してから移動しましょう。",
              ),
            ),
            why(
              t(
                "3. 원격 저장소의 최신 변경 가져오기",
                "3. Get the latest changes from the remote",
                "3. リモートの最新変更を取り込む",
              ),
              t(
                "팀원이 GitHub에 올린 새 커밋을 내 컴퓨터로 받아옵니다. 로컬과 원격 저장소는 자동으로 동기화되지 않기 때문입니다.",
                "Bring the commits teammates pushed to GitHub onto your computer. Local and remote repositories do not sync automatically.",
                "メンバーがGitHubに上げた新しいコミットを自分のPCに取り込みます。ローカルとリモートは自動では同期されないからです。",
              ),
              t(
                "팀원 A의 회원가입 API와 팀원 B의 스키마 변경이 빠진 오래된 코드로 작업하게 됩니다.",
                "You end up working on old code that lacks Teammate A's sign-up API and Teammate B's schema change.",
                "メンバーAの会員登録APIとメンバーBのスキーマ変更が抜けた古いコードで作業することになります。",
              ),
              t(
                "다른 사람의 작업 위에서 시작해야 같은 문제를 두 번 풀거나 서로 다른 버전을 만드는 일을 막을 수 있습니다.",
                "Building on others' work prevents solving the same problem twice or creating diverging versions.",
                "他の人の作業の上から始めることで、同じ問題を二度解いたり、違うバージョンを作ったりするのを防げます。",
              ),
            ),
            why(
              t(
                "4. 최신 main을 기준으로 작업 브랜치 만들기",
                "4. Create a work branch from the latest main",
                "4. 最新のmainを基準に作業ブランチを作る",
              ),
              t(
                "팀이 합의한 최신 코드(main)를 출발점으로, 내 작업을 위한 공간을 따로 만듭니다.",
                "Use the team's agreed latest code (main) as the starting point and create a separate space for your work.",
                "チームで合意した最新コード（main）を出発点に、自分の作業用の空間を別に作ります。",
              ),
              t(
                "오래된 main이나 다른 기능 브랜치(feat/login)에서 갈라져, 관계없는 커밋이 섞이거나 병합할 때 충돌이 커집니다.",
                "Branching from an old main or another feature branch (feat/login) mixes in unrelated commits and makes merge conflicts worse.",
                "古いmainや別の機能ブランチ（feat/login）から分岐すると、関係ないコミットが混ざったり、マージ時の競合が大きくなったりします。",
              ),
              t(
                "main은 모두가 공유하는 기준선이라 직접 수정하지 않습니다. 작업은 브랜치에서 하고 리뷰를 거쳐 main에 합칩니다.",
                "main is the shared baseline, so nobody edits it directly. Work happens on branches and is merged into main after review.",
                "mainは全員が共有する基準なので直接修正しません。作業はブランチで行い、レビューを経てmainに統合します。",
              ),
            ),
            why(
              t(
                "5. 수정사항을 확인하고 스테이징하기",
                "5. Review and stage your changes",
                "5. 修正を確認してステージする",
              ),
              t(
                "무엇이 바뀌었는지 눈으로 확인하고, 다음 커밋에 넣을 변경만 고릅니다.",
                "See exactly what changed and choose only the changes that belong in the next commit.",
                "何が変わったかを目で確認し、次のコミットに入れる変更だけを選びます。",
              ),
              t(
                "디버그 코드, 실수로 바뀐 파일, 비밀값 같은 내용이 커밋에 들어갈 수 있습니다.",
                "Debug code, accidentally changed files or secrets can slip into the commit.",
                "デバッグコード、誤って変わったファイル、秘密情報などがコミットに入る恐れがあります。",
              ),
              t(
                "내가 올린 커밋은 팀 모두가 받게 되므로, 올리기 전에 내용을 확인하는 것이 기본입니다.",
                "Everyone on the team receives your commits, so checking them before sharing is basic courtesy.",
                "自分のコミットはチーム全員が受け取るので、上げる前に内容を確認するのが基本です。",
              ),
            ),
            why(
              t(
                "6. 커밋으로 변경 이력 기록하기",
                "6. Record the change as a commit",
                "6. コミットで変更履歴を記録する",
              ),
              t(
                "확인한 변경을 '무엇을 왜 바꿨는지' 설명하는 메시지와 함께 하나의 스냅샷으로 저장합니다.",
                "Save the reviewed changes as one snapshot with a message explaining what changed and why.",
                "確認した変更を、何をなぜ変えたかを説明するメッセージと一緒に1つのスナップショットとして保存します。",
              ),
              t(
                "변경이 내 파일에만 남아 되돌리거나 추적할 수 없고, 팀과 공유할 단위도 생기지 않습니다.",
                "The change only lives in your files: you cannot undo or trace it, and there is nothing to share with the team.",
                "変更が自分のファイルにしか残らず、戻したり追跡したりできず、チームと共有する単位もできません。",
              ),
              t(
                "커밋 메시지는 리뷰어와 미래의 팀원이 변경 이유를 이해하는 설명서입니다.",
                "Commit messages are the guide reviewers and future teammates use to understand why something changed.",
                "コミットメッセージは、レビュアーや将来のメンバーが変更理由を理解するための説明書です。",
              ),
            ),
            why(
              t(
                "7. push로 작업 내용 공유하기",
                "7. Share your work with push",
                "7. pushで作業内容を共有する",
              ),
              t(
                "내 로컬 커밋을 원격 저장소에 올려 팀이 볼 수 있게 합니다.",
                "Upload your local commits to the remote repository so the team can see them.",
                "ローカルのコミットをリモートリポジトリに上げ、チームが見られるようにします。",
              ),
              t(
                "커밋이 내 컴퓨터에만 있어 아무도 리뷰할 수 없고, 컴퓨터가 고장 나면 작업이 사라집니다.",
                "Your commits exist only on your computer: nobody can review them, and they are lost if the machine fails.",
                "コミットが自分のPCにしかなく、誰もレビューできず、PCが故障すると作業が消えます。",
              ),
              t(
                "push해야 Pull Request를 열고 리뷰와 병합을 진행할 수 있습니다.",
                "Only after pushing can you open a Pull Request and move on to review and merge.",
                "pushして初めてPull Requestを開き、レビューとマージに進めます。",
              ),
            ),
          ],
        },
      ),
      stage(
        "CONCEPT",
        t(
          "이 흐름에 필요한 네 가지 개념",
          "Four concepts behind this workflow",
          "この流れに必要な4つの概念",
        ),
        t(
          "0번의 실습 시작 시점 저장소 그래프를 기준으로 네 가지 개념을 차례로 살펴봅시다.",
          "Use the repository graph at the start of the exercise (item 0) as the reference for the four concepts.",
          "0番の実習開始時のリポジトリのグラフを基準に、4つの概念を順に見ていきましょう。",
        ),
        {
          sections: [
            {
              title: t(
                "0. 실습 시작 시점의 저장소",
                "0. The repository at the start",
                "0. 実習開始時のリポジトリ",
              ),
              body: t(
                lines(
                  "이 그래프는 실습을 시작할 때의 저장소입니다. main은 이미 팀원 A·B의 커밋이 들어간 최신 커밋(c4)에 있고, apps/backend/src/main.ts 수정과 docs/new-guide.md 추가가 된 상태입니다.",
                ),
                lines(
                  "This graph is the repository at the start of the exercise. main is already at the latest commit (c4) with Teammate A and B's work, and apps/backend/src/main.ts is edited and docs/new-guide.md is added.",
                ),
                lines(
                  "このグラフは実習開始時のリポジトリです。mainはすでにメンバーA・Bのコミットを含む最新のコミット（c4）にあり、apps/backend/src/main.tsの修正とdocs/new-guide.mdの追加が済んだ状態です。",
                ),
              ),
              graph: practiceStart,
            },
            {
              title: t(
                "① 로컬 저장소와 원격 저장소",
                "① Local and remote repositories",
                "① ローカルリポジトリとリモートリポジトリ",
              ),
              body: t(
                lines(
                  "로컬 저장소(Local Repository)는 내 컴퓨터에 있는 Git 저장소이고, 원격 저장소(Remote Repository)는 GitHub처럼 팀이 함께 쓰는 서버의 저장소입니다. 나는 내 컴퓨터에서 작업하고, GitHub는 팀의 작업을 모으는 공용 저장소 역할을 합니다.",
                  "",
                  "두 저장소는 자동으로 동기화되지 않습니다. 팀원이 GitHub에 push해도 내 컴퓨터는 그대로이고, 내가 커밋해도 GitHub는 알지 못합니다. 그래서 명령으로 직접 주고받습니다.",
                  "• push: 내 로컬 커밋을 원격 저장소에 올립니다.",
                ),
                lines(
                  "A local repository is the Git repository on your computer. A remote repository is a repository on a server the team shares, such as GitHub. You work on your computer, and GitHub acts as the shared place that collects the team's work.",
                  "",
                  "The two do not sync automatically. When a teammate pushes to GitHub your computer does not change, and when you commit GitHub does not know. You exchange changes explicitly with commands.",
                  "• push: uploads your local commits to the remote repository.",
                ),
                lines(
                  "ローカルリポジトリ（Local Repository）は自分のPCにあるGitリポジトリで、リモートリポジトリ（Remote Repository）はGitHubのようにチームで共有するサーバー上のリポジトリです。自分はPCで作業し、GitHubはチームの作業を集める共有の場所の役割をします。",
                  "",
                  "2つのリポジトリは自動では同期されません。メンバーがGitHubにpushしても自分のPCはそのままで、自分がコミットしてもGitHubは知りません。そのためコマンドで明示的にやり取りします。",
                  "• push：ローカルのコミットをリモートリポジトリに上げます。",
                ),
              ),
              diagram: t(
                lines(
                  "My computer (local)",
                  "  feat/final-review ── c5        내가 만든 커밋",
                  "        │",
                  "        │ push",
                  "        ▼",
                  "GitHub (origin)",
                  "  feat/final-review ── c5        팀원도 볼 수 있음",
                ),
                lines(
                  "My computer (local)",
                  "  feat/final-review ── c5        your commit",
                  "        │",
                  "        │ push",
                  "        ▼",
                  "GitHub (origin)",
                  "  feat/final-review ── c5        teammates can see it",
                ),
                lines(
                  "My computer (local)",
                  "  feat/final-review ── c5        自分のコミット",
                  "        │",
                  "        │ push",
                  "        ▼",
                  "GitHub (origin)",
                  "  feat/final-review ── c5        メンバーも見られる",
                ),
              ),
            },
            {
              title: t("② 브랜치", "② Branches", "② ブランチ"),
              body: t(
                lines(
                  "브랜치(branch)는 독립된 작업 줄기입니다. main은 검토가 끝난 코드만 모이는 팀의 기준 브랜치이고, 작업 브랜치는 기능 하나를 위해 main에서 갈라져 나온 나만의 작업 공간입니다.",
                  "",
                  "Git 내부에서 브랜치는 '특정 커밋을 가리키는 이름표(포인터)'일 뿐입니다. 새 브랜치를 만들어도 파일이 복사되지 않고, 같은 커밋에 이름표가 하나 더 붙습니다. 커밋하면 현재 브랜치의 이름표만 새 커밋으로 이동합니다.",
                  "",
                  "브랜치 이름 앞에는 작업 종류를 붙입니다.",
                  "• feat/ 새 기능 (예: feat/login)",
                  "• fix/ 버그 수정 (예: fix/signup-error)",
                  "• refactor/ 동작은 그대로 두고 코드 구조 개선",
                  "• chore/ 설정, 빌드, 점검 같은 기타 작업",
                  "• docs/ 문서 작업",
                ),
                lines(
                  "A branch is an independent line of work. main is the team's baseline that only receives reviewed code, and a work branch is your own space that splits off from main for one feature.",
                  "",
                  "Inside Git, a branch is just a label (a pointer) to a commit. Creating a branch copies no files; it adds another label to the same commit. When you commit, only the current branch's label moves to the new commit.",
                  "",
                  "Branch names start with the kind of work:",
                  "• feat/ new feature (e.g. feat/login)",
                  "• fix/ bug fix (e.g. fix/signup-error)",
                  "• refactor/ restructure code without changing behavior",
                  "• chore/ settings, builds, reviews and other upkeep",
                  "• docs/ documentation",
                ),
                lines(
                  "ブランチ（branch）は独立した作業の流れです。mainはレビュー済みのコードだけが集まるチームの基準ブランチで、作業ブランチは1つの機能のためにmainから分かれた自分だけの作業空間です。",
                  "",
                  "Gitの内部では、ブランチは「特定のコミットを指す名札（ポインタ）」にすぎません。新しいブランチを作ってもファイルはコピーされず、同じコミットに名札が1つ増えるだけです。コミットすると、現在のブランチの名札だけが新しいコミットへ移動します。",
                  "",
                  "ブランチ名の先頭には作業の種類を付けます。",
                  "• feat/ 新機能（例：feat/login）",
                  "• fix/ バグ修正（例：fix/signup-error）",
                  "• refactor/ 動作は変えずにコード構造を改善",
                  "• chore/ 設定、ビルド、点検などのその他の作業",
                  "• docs/ ドキュメント作業",
                ),
              ),
              diagram: t(
                lines(
                  "생성 전",
                  "  c1 ── c3 ── c4",
                  "              ↑ main ← HEAD",
                  "",
                  "git switch -c feat/final-review 직후",
                  "  c1 ── c3 ── c4",
                  "              ↑ main, feat/final-review ← HEAD",
                  "",
                  "커밋 후",
                  "  c1 ── c3 ── c4 ── c5",
                  "              ↑      ↑ feat/final-review ← HEAD",
                  "             main",
                ),
                lines(
                  "Before",
                  "  c1 ── c3 ── c4",
                  "              ↑ main ← HEAD",
                  "",
                  "Right after git switch -c feat/final-review",
                  "  c1 ── c3 ── c4",
                  "              ↑ main, feat/final-review ← HEAD",
                  "",
                  "After a commit",
                  "  c1 ── c3 ── c4 ── c5",
                  "              ↑      ↑ feat/final-review ← HEAD",
                  "             main",
                ),
                lines(
                  "作成前",
                  "  c1 ── c3 ── c4",
                  "              ↑ main ← HEAD",
                  "",
                  "git switch -c feat/final-review の直後",
                  "  c1 ── c3 ── c4",
                  "              ↑ main, feat/final-review ← HEAD",
                  "",
                  "コミット後",
                  "  c1 ── c3 ── c4 ── c5",
                  "              ↑      ↑ feat/final-review ← HEAD",
                  "             main",
                ),
              ),
            },
            {
              title: t(
                "③ 작업 디렉터리, 스테이징 영역, 커밋",
                "③ Working directory, staging area and commits",
                "③ 作業ディレクトリ、ステージングエリア、コミット",
              ),
              body: t(
                lines(
                  "Git은 변경을 세 공간으로 나눠 다룹니다.",
                  "• 작업 디렉터리(Working Directory): 지금 편집하고 있는 실제 파일",
                  "• 스테이징 영역(Staging Area): 다음 커밋에 넣기로 고른 변경을 모아 두는 대기 공간",
                  "• 저장소(Repository): 커밋으로 확정된 변경 이력",
                  "",
                  "git add는 작업 디렉터리의 변경을 스테이징 영역으로 옮기고, git commit은 스테이징 영역에 있는 내용만 저장소에 기록합니다. 파일을 수정했어도 add하지 않은 변경은 커밋에 들어가지 않습니다.",
                ),
                lines(
                  "Git handles changes in three places.",
                  "• Working Directory: the actual files you are editing",
                  "• Staging Area: a waiting area for the changes you chose for the next commit",
                  "• Repository: the history confirmed by commits",
                  "",
                  "git add moves changes from the working directory to the staging area, and git commit records only what is in the staging area. Edits you did not add are not part of the commit.",
                ),
                lines(
                  "Gitは変更を3つの場所に分けて扱います。",
                  "• 作業ディレクトリ（Working Directory）：今編集している実際のファイル",
                  "• ステージングエリア（Staging Area）：次のコミットに入れると決めた変更を集めておく待機場所",
                  "• リポジトリ（Repository）：コミットで確定した変更履歴",
                  "",
                  "git addは作業ディレクトリの変更をステージングエリアに移し、git commitはステージングエリアにある内容だけをリポジトリに記録します。ファイルを修正してもaddしていない変更はコミットに入りません。",
                ),
              ),
              diagram: t(
                lines(
                  "(파일 수정)",
                  "[Working Directory]   편집 중인 파일",
                  "        │ git add",
                  "        ▼",
                  "[Staging Area]        다음 커밋 후보",
                  "        │ git commit",
                  "        ▼",
                  "[Repository]          확정된 이력",
                ),
                lines(
                  "(edit files)",
                  "[Working Directory]   files being edited",
                  "        │ git add",
                  "        ▼",
                  "[Staging Area]        next commit candidates",
                  "        │ git commit",
                  "        ▼",
                  "[Repository]          confirmed history",
                ),
                lines(
                  "（ファイル修正）",
                  "[Working Directory]   編集中のファイル",
                  "        │ git add",
                  "        ▼",
                  "[Staging Area]        次のコミット候補",
                  "        │ git commit",
                  "        ▼",
                  "[Repository]          確定した履歴",
                ),
              ),
            },
            {
              title: t(
                "④ 커밋 메시지와 push",
                "④ Commit messages and push",
                "④ コミットメッセージとpush",
              ),
              body: t(
                lines(
                  "커밋(commit)은 변경을 확정해 이력에 남기는 스냅샷이고, 커밋 메시지는 '무엇을 왜 바꿨는지' 팀에 알려 주는 설명입니다. 메시지 앞에 타입을 붙이면 이력을 훑어보기 쉽습니다.",
                  "• feat: 새 기능  • fix: 버그 수정  • refactor: 구조 개선",
                  "• chore: 설정·점검 등 기타 작업  • docs: 문서  • test: 테스트",
                  "예) chore: 최종 코드 점검 및 수정",
                  "",
                  "HEAD는 '내가 지금 서 있는 위치'를 가리키는 표시로, 보통 현재 브랜치를 가리킵니다. 그래서 git push -u origin HEAD는 '현재 브랜치를 같은 이름으로 origin에 올려라'라는 뜻입니다.",
                  "",
                  "push는 로컬 커밋을 원격 저장소에 올리는 명령입니다. 처음 push할 때 -u(--set-upstream)를 붙이면 원격에 같은 이름의 브랜치가 만들어지고, 내 브랜치와 원격 브랜치가 추적 관계(upstream)로 연결됩니다.",
                ),
                lines(
                  "A commit is a snapshot that confirms changes into history, and its message tells the team what changed and why. Prefixing the message with a type makes history easy to scan.",
                  "• feat: new feature  • fix: bug fix  • refactor: restructuring",
                  "• chore: settings, reviews and other upkeep  • docs: documentation  • test: tests",
                  "e.g. chore: 최종 코드 점검 및 수정 (final code review and fixes)",
                  "",
                  "HEAD marks where you are standing now and usually points to the current branch. So git push -u origin HEAD means: push the current branch to origin under the same name.",
                  "",
                  "push uploads local commits to the remote repository. On the first push, -u (--set-upstream) creates a branch with the same name on the remote and links your branch to it as its upstream.",
                ),
                lines(
                  "コミット（commit）は変更を確定して履歴に残すスナップショットで、コミットメッセージは何をなぜ変えたかをチームに伝える説明です。メッセージの先頭に種類を付けると履歴が見やすくなります。",
                  "• feat：新機能  • fix：バグ修正  • refactor：構造の改善",
                  "• chore：設定・点検などその他の作業  • docs：ドキュメント  • test：テスト",
                  "例）chore: 최종 코드 점검 및 수정（最終コード点検と修正）",
                  "",
                  "HEADは「今自分が立っている位置」を示す印で、通常は現在のブランチを指します。そのためgit push -u origin HEADは「現在のブランチを同じ名前でoriginに上げる」という意味になります。",
                  "",
                  "pushはローカルのコミットをリモートリポジトリに上げるコマンドです。最初のpushで-u（--set-upstream）を付けると、リモートに同じ名前のブランチが作られ、自分のブランチとリモートブランチが追跡関係（upstream）でつながります。",
                ),
              ),
              diagram: t(
                lines(
                  "git push -u origin HEAD",
                  "  HEAD → feat/final-review ──push──▶ origin/feat/final-review",
                  "  + upstream: feat/final-review ⇄ origin/feat/final-review",
                ),
                lines(
                  "git push -u origin HEAD",
                  "  HEAD → feat/final-review ──push──▶ origin/feat/final-review",
                  "  + upstream: feat/final-review ⇄ origin/feat/final-review",
                ),
                lines(
                  "git push -u origin HEAD",
                  "  HEAD → feat/final-review ──push──▶ origin/feat/final-review",
                  "  + upstream: feat/final-review ⇄ origin/feat/final-review",
                ),
              ),
            },
          ],
        },
      ),
      stage(
        "COMMAND",
        t(
          "현재 상태 확인부터 push까지",
          "From checking your state to push",
          "状態確認からpushまで",
        ),
        t(
          "실습에서 입력하는 순서 그대로입니다. 파일 2개가 이미 수정된 상태에서 시작합니다.",
          "This is the exact order you type in the exercise. You start with two files already changed.",
          "実習で入力する順番そのままです。2つのファイルがすでに修正された状態から始まります。",
        ),
        {
          commandExamples: practiceSteps,
          commandLayout: "BLOCK",
          sections: [
            {
              title: t(
                "git status 결과 읽기",
                "Reading git status output",
                "git statusの結果を読む",
              ),
              body: t(
                lines(
                  "① On branch: 지금 작업 중인 브랜치입니다.",
                  "② Your branch is up to date with ...: 추적 중인 원격 브랜치와 커밋이 같다는 뜻입니다. 내 커밋이 더 있으면 'ahead of ... by N commits'(push 필요)로 표시됩니다.",
                  "③ Changes not staged for commit: 수정했지만 아직 add하지 않은 파일입니다. modified는 수정, deleted는 삭제를 뜻합니다.",
                  "④ Untracked files: Git이 아직 한 번도 추적하지 않은 새 파일입니다. add해야 관리가 시작됩니다.",
                  "",
                  "add한 파일은 'Changes to be committed' 아래로 옮겨지며, 새 파일은 new file로 표시됩니다.",
                ),
                lines(
                  "① On branch: the branch you are working on.",
                  "② Your branch is up to date with ...: your branch and the tracked remote branch point to the same commit. If you have extra commits it says 'ahead of ... by N commits' (push needed).",
                  "③ Changes not staged for commit: files you changed but have not added yet. modified means edited, deleted means removed.",
                  "④ Untracked files: new files Git has never tracked. Git starts managing them once you add them.",
                  "",
                  "Added files move under 'Changes to be committed', and new files are shown as new file.",
                ),
                lines(
                  "① On branch：今作業しているブランチです。",
                  "② Your branch is up to date with ...：追跡しているリモートブランチとコミットが同じという意味です。自分のコミットが多ければ 'ahead of ... by N commits'（pushが必要）と表示されます。",
                  "③ Changes not staged for commit：修正したがまだaddしていないファイルです。modifiedは修正、deletedは削除を意味します。",
                  "④ Untracked files：Gitがまだ一度も追跡していない新しいファイルです。addすると管理が始まります。",
                  "",
                  "addしたファイルは 'Changes to be committed' の下に移り、新しいファイルは new file と表示されます。",
                ),
              ),
              diagram: same(
                lines(
                  "① On branch feat/final-review",
                  "② Your branch is up to date with 'origin/feat/final-review'.",
                  "",
                  "③ Changes not staged for commit:",
                  "     modified:   apps/backend/src/main.ts",
                  "",
                  "④ Untracked files:",
                  "     docs/new-guide.md",
                ),
              ),
            },
          ],
        },
      ),
      stage(
        "PRACTICE",
        t(
          "최신 main에서 feat/final-review를 만들고 커밋을 push하기",
          "Create feat/final-review from the latest main, then commit and push",
          "最新のmainからfeat/final-reviewを作り、コミットしてpushする",
        ),
        t(
          lines(
            "main은 이미 최신 상태이고, 파일 2개(apps/backend/src/main.ts 수정, docs/new-guide.md 추가)가 수정된 채로 시작합니다.",
            "현재 상태 확인 (git status, git branch) → 브랜치 변경 (feat/final-review) → 파일 추가 (git add .) → 커밋 (메시지: chore: 최종 코드 점검 및 수정) → 푸시 (git push -u origin HEAD)",
          ),
          lines(
            "main is already up to date, and you start with two changed files (apps/backend/src/main.ts edited, docs/new-guide.md added).",
            "Check your state (git status, git branch) → Switch branches (feat/final-review) → Add files (git add .) → Commit (message: chore: 최종 코드 점검 및 수정) → Push (git push -u origin HEAD)",
          ),
          lines(
            "mainはすでに最新で、2つのファイル（apps/backend/src/main.tsを修正、docs/new-guide.mdを追加）が変更された状態で始まります。",
            "現在の状態を確認 (git status, git branch) → ブランチを変更 (feat/final-review) → ファイルを追加 (git add .) → コミット (メッセージ: chore: 최종 코드 점검 및 수정) → プッシュ (git push -u origin HEAD)",
          ),
        ),
      ),
      stage(
        "RESULT",
        t(
          "파일이 이력이 되었습니다",
          "Your file now has a history",
          "ファイルに履歴ができました",
        ),
        t(
          "새 커밋이 HEAD와 main에 연결되었습니다. 다음에는 여러 변경 중 무엇을 기록할지 직접 선택합니다.",
          "Your new commit is referenced by HEAD and main. Next, choose which changes belong together in a commit.",
          "新しいコミットをHEADとmainが指しています。次は、複数の変更から記録する内容を選びます。",
        ),
      ),
    ],
    practice: {
      goal: t(
        "최신 main에서 feat/final-review를 만들고 커밋을 push하기",
        "Create feat/final-review from the latest main, then commit and push",
        "最新のmainからfeat/final-reviewを作り、コミットしてpushする",
      ),
      initialState: practiceStart,
      successConditions: [
        { type: "CURRENT_BRANCH", branchName: "feat/final-review" },
        { type: "COMMIT_REACHABLE", commitId: teamTip, branchName: "main" },
        {
          type: "COMMIT_REACHABLE",
          commitId: teamTip,
          branchName: "feat/final-review",
        },
        {
          type: "COMMIT_EXISTS",
          messageEquals: reviewCommitMessage,
          containsPath: "docs/new-guide.md",
          branchName: "feat/final-review",
        },
        {
          type: "REMOTE_SYNCED",
          remoteName: "origin",
          branchName: "feat/final-review",
        },
        {
          type: "BRANCH_UPSTREAM",
          branchName: "feat/final-review",
          remoteName: "origin",
          remoteBranchName: "feat/final-review",
        },
      ],
      relevantCommandKeys: ["status", "branch", "switch", "add", "commit", "push"],
      solution: practiceSteps,
    },
  },
  {
    id: "lesson-2",
    slug: "staging-commit",
    order: 2,
    title: t(
      "작업 폴더 · 스테이징 · 커밋",
      "Working Directory · Staging · Commit",
      "作業フォルダ・ステージ・コミット",
    ),
    summary: t(
      "수정 내용과 다음 커밋에 담을 내용을 구분합니다.",
      "Separate working changes from your next commit.",
      "作業中の変更と次のコミットに含める内容を分けます。",
    ),
    difficulty: "BEGINNER",
    guestAccessible: true,
    xpReward: 140,
    stages: [
      stage(
        "SITUATION",
        t(
          "완성된 문서, 미완성 메모",
          "Finished docs, unfinished notes",
          "完成した文書、未完成のメモ",
        ),
        t(
          "README 안내는 완성했지만 notes.txt는 초안입니다. 모든 파일을 한꺼번에 기록하면 미완성 작업도 함께 남습니다.",
          "Your README instructions are ready, but notes.txt is still a draft. Recording everything would include unfinished work.",
          "READMEの案内は完成しましたが、notes.txtはまだ下書きです。すべてを記録すると未完成の作業も含まれます。",
        ),
        {
          visualization: {
            type: "TEAM_CONVERSATION",
            messages: [
              {
                id: "l2-m1",
                speakerName: "Milo",
                avatarKey: "cream",
                message: t(
                  "README 설치 안내는 검토가 끝났어요. notes.txt 초안도 같이 공유하나요?",
                  "The README setup guide is reviewed. Should we share the notes.txt draft too?",
                  "READMEの手順は確認済みです。notes.txtの下書きも共有しますか？",
                ),
              },
              {
                id: "l2-m2",
                speakerName: "Pip",
                avatarKey: "primary",
                message: t(
                  "아직 메모는 미완성이에요. 이번에는 README 수정만 스테이징할게요.",
                  "The notes are unfinished. I’ll stage only the README modification this time.",
                  "メモはまだ未完成です。今回はREADMEの修正だけをステージします。",
                ),
              },
            ],
          },
        },
      ),
      stage(
        "WHY",
        t(
          "한 커밋에는 한 가지 의도",
          "One purpose per commit",
          "1つのコミットに1つの目的",
        ),
        t(
          "작고 일관된 커밋은 검토와 문제 추적을 쉽게 합니다. 작업 폴더에서 수정한 내용을 전부 커밋할 필요는 없습니다.",
          "Small, coherent commits are easier to review and troubleshoot. You do not have to commit every working change.",
          "小さく一貫したコミットはレビューと原因調査を容易にします。作業中の変更をすべてコミットする必要はありません。",
        ),
        {
          visualization: {
            type: "COMPARISON",
            left: t(
              "모든 변경을 함께 선택: 완성된 문서에 초안이 섞임",
              "Stage everything: unfinished notes join completed documentation",
              "すべてを選択：完成した文書に下書きが混ざる",
            ),
            right: t(
              "파일별 선택: README만 준비하고 메모는 작업 폴더에 유지",
              "Select by path: prepare only README and keep notes in the working directory",
              "ファイルを選択：READMEだけを準備し、メモは作業フォルダに残す",
            ),
          },
        },
      ),
      stage(
        "CONCEPT",
        t("세 공간의 차이", "Three different spaces", "3つの場所の違い"),
        t(
          "작업 폴더는 지금 편집 중인 내용입니다. 스테이징 영역은 다음 커밋의 준비본입니다. 커밋은 스테이징 영역을 기록합니다. add 이후 파일을 다시 수정하면 두 내용은 달라집니다.",
          "The working directory contains your current edits. The staging area prepares the next snapshot. Commit records the staging area. Editing a file after add makes working and staged content different.",
          "作業フォルダには現在の編集内容があります。ステージは次のスナップショットの準備場所です。コミットはステージを記録します。add後に編集すると作業内容とステージ内容は異なります。",
        ),
        {
          visualization: { type: "GIT_GRAPH", state: staging },
          guideNote: t(
            "add는 준비본만 바꾸므로 새 커밋 노드는 생기지 않습니다. 스테이징과 이력을 구분하세요.",
            "add changes the prepared snapshot, so it creates no commit node; distinguish staging from history.",
            "addは準備内容だけを変え、新しいコミットは作りません。ステージと履歴を区別しましょう。",
          ),
        },
      ),
      stage(
        "COMMAND",
        t("선택하고 비교하기", "Select and compare", "選択して比較する"),
        t(
          "특정 파일 경로를 사용하면 다른 파일은 그대로 둡니다. git add .은 현재 범위의 모든 변경을 선택하므로 실행 전에 상태를 확인하세요.",
          "A specific path leaves other files untouched. git add . stages all changes in scope, so inspect the state first.",
          "ファイルを指定すると他のファイルはそのままです。git add .は範囲内の変更をすべて選ぶため、先に状態を確認しましょう。",
        ),
        {
          commandExamples: [
            {
              command: "git add <path>",
              example: "git add README.md",
              explanation: t(
                "완성된 문서만 선택합니다.",
                "Select only the completed documentation.",
                "完成した文書だけを選びます。",
              ),
            },
            {
              command: "git diff [--staged]",
              example: "git diff --staged",
              explanation: t(
                "커밋에 포함될 변경을 비교합니다.",
                "Inspect what the commit will contain.",
                "コミットに含まれる変更を確認します。",
              ),
            },
            {
              command: 'git commit -m "<message>"',
              example: 'git commit -m "Document setup"',
              explanation: t(
                "후속 개념: 선택한 변경을 기록하는 명령입니다. 이번 실습은 README 수정만 스테이징하면 완료되므로 실행하지 않습니다.",
                "Next concept: record selected changes. Do not run this in the exercise; it ends when only the README modification is staged.",
                "次の概念：選んだ変更を記録します。今回の実習はREADMEの修正だけをステージすると完了するため、実行しません。",
              ),
            },
          ],
        },
      ),
      stage(
        "PRACTICE",
        t("문서를 준비하세요", "Prepare the documentation", "文書を準備する"),
        t(
          "README.md의 수정만 스테이징하세요. notes.txt는 제외하고 README를 삭제하지 마세요. 커밋 전 선택이 목표이며 올바르게 스테이징하면 결과 화면으로 이동합니다.",
          "Stage only the README.md modification. Leave notes.txt out and do not delete README. Selecting changes before a commit is the goal; correct staging opens the result.",
          "README.mdの修正だけをステージしてください。notes.txtは含めず、READMEを削除しないでください。コミット前の選択が目標で、正しくステージすると結果へ進みます。",
        ),
      ),
      stage(
        "RESULT",
        t(
          "선택권은 여러분에게",
          "You choose what to record",
          "記録する内容は自分で選ぶ",
        ),
        t(
          "스테이징된 내용만 다음 커밋에 포함됩니다. add 이후 편집했다면 다시 add할 때까지 그 수정은 커밋에 포함되지 않습니다.",
          "Only staged content goes into the next commit. Edits made after add stay out until you stage them again.",
          "次のコミットに入るのはステージした内容だけです。add後の編集は再びステージするまで含まれません。",
        ),
      ),
    ],
    practice: {
      goal: t(
        "README.md 수정만 스테이징하고 메모는 제외하기",
        "Stage only the README.md modification; leave notes out",
        "README.mdの修正だけをステージし、メモは含めない",
      ),
      initialState: staging,
      successConditions: [
        {
          type: "STAGED_FILES",
          files: [{ path: "README.md", status: "modified" }],
        },
      ],
      relevantCommandKeys: ["status", "diff", "add", "commit"],
    },
  },
  {
    id: "lesson-3",
    slug: "branch",
    order: 3,
    title: t("브랜치", "Branch", "ブランチ"),
    summary: t(
      "안정적인 작업과 새 기능 작업을 분리합니다.",
      "Separate stable work from a new feature.",
      "安定した作業と新機能の作業を分けます。",
    ),
    difficulty: "BEGINNER",
    guestAccessible: true,
    xpReward: 180,
    stages: [
      stage(
        "SITUATION",
        t(
          "새 로그인 기능을 맡았습니다",
          "A new login feature",
          "新しいログイン機能の担当に",
        ),
        t(
          "팀은 main의 안정적인 버전을 사용 중입니다. 아직 실험 중인 로그인 기능을 바로 main에 기록해도 될까요?",
          "The team is using the stable version on main. Should an experimental login feature go directly into main?",
          "チームはmainの安定版を使用中です。実験中のログイン機能を直接mainに記録してよいでしょうか？",
        ),
        {
          visualization: {
            type: "TEAM_CONVERSATION",
            messages: [
              {
                id: "l3-m1",
                speakerName: "Milo",
                avatarKey: "cream",
                message: t(
                  "main은 팀이 사용 중이에요. 로그인 기능은 어디에서 작업할까요?",
                  "The team is using main. Where should we develop the login feature?",
                  "チームはmainを使っています。ログイン機能はどこで開発しましょうか？",
                ),
              },
              {
                id: "l3-m2",
                speakerName: "Pip",
                avatarKey: "primary",
                message: t(
                  "feature/login을 만들고 이동해서 main과 작업 흐름을 분리할게요.",
                  "I’ll create and switch to feature/login to separate this work from main.",
                  "feature/loginを作って切り替え、mainと作業の流れを分けます。",
                ),
              },
            ],
          },
        },
      ),
      stage(
        "WHY",
        t("동시에 작업하기", "Work in parallel", "並行して作業する"),
        t(
          "브랜치를 사용하면 안정된 기준점을 유지하며 별도로 작업할 수 있습니다. 브랜치는 폴더 복사본이 아니라 커밋을 가리키는 이름입니다.",
          "Branches let you work independently while keeping a stable baseline. A branch is a name pointing to a commit, not a copied folder.",
          "ブランチを使うと安定した基準を保ちながら別に作業できます。ブランチはコピーしたフォルダではなく、コミットを指す名前です。",
        ),
        {
          visualization: {
            type: "COMPARISON",
            left: t(
              "main에서 실험: 안정된 작업과 미완성 기능이 같은 이력에 섞임",
              "Experiment on main: stable work and unfinished features share one history",
              "mainで実験：安定した作業と未完成の機能が同じ履歴に混ざる",
            ),
            right: t(
              "기능 브랜치: main의 기준점을 유지하며 별도 이력을 작성",
              "Feature branch: keep the main baseline while developing a separate history",
              "機能ブランチ：mainの基準を保ちながら別の履歴で開発",
            ),
          },
        },
      ),
      stage(
        "CONCEPT",
        t(
          "HEAD와 브랜치 포인터",
          "HEAD and branch pointers",
          "HEADとブランチのポインタ",
        ),
        t(
          "새 브랜치는 현재 커밋에서 시작합니다. 브랜치를 전환하면 HEAD의 대상과 파일 내용이 바뀝니다. 새 커밋은 현재 브랜치만 앞으로 이동시킵니다.",
          "A new branch starts at the current commit. Switching changes the branch HEAD follows and the files you see. A new commit advances only the current branch.",
          "新しいブランチは現在のコミットから始まります。切り替えるとHEADの対象とファイル内容が変わります。新しいコミットが進めるのは現在のブランチだけです。",
        ),
        {
          visualization: { type: "GIT_GRAPH", state: basic },
          guideNote: t(
            "브랜치를 만들기만 하면 HEAD는 그대로입니다. switch로 현재 브랜치를 바꾸세요.",
            "creating a branch leaves HEAD where it is; switch changes the current branch.",
            "ブランチを作るだけではHEADは変わりません。switchで現在のブランチを切り替えます。",
          ),
        },
      ),
      stage(
        "COMMAND",
        t("만들기와 이동하기", "Create and switch", "作成と切り替え"),
        t(
          "branch는 만들기만 하고 switch는 이동합니다. switch -c는 두 동작을 함께 합니다. checkout -b도 이 실습에서 동일한 결과를 만듭니다.",
          "branch only creates; switch changes your current branch. switch -c does both. checkout -b produces the same result in this exercise.",
          "branchは作成だけ、switchは切り替えです。switch -cは両方を行います。この実習ではcheckout -bも同じ結果になります。",
        ),
        {
          commandExamples: [
            {
              command: "git branch <name>",
              example: "git branch feature/login",
              explanation: t(
                "현재 위치에서 브랜치를 만듭니다.",
                "Create a branch at the current position.",
                "現在の位置でブランチを作ります。",
              ),
            },
            {
              command: "git switch <branch>",
              example: "git switch feature/login",
              explanation: t(
                "생성한 브랜치로 이동합니다.",
                "Switch to the new branch.",
                "作成したブランチに切り替えます。",
              ),
            },
            {
              command: "git switch -c <new-branch>",
              example: "git switch -c feature/login",
              explanation: t(
                "한 번에 생성하고 이동합니다.",
                "Create and switch in one command.",
                "1回で作成して切り替えます。",
              ),
              comparisonNote: t(
                "위의 두 명령 대신 사용합니다.",
                "Use instead of the two commands above.",
                "上の2つのコマンドの代わりに使います。",
              ),
            },
          ],
        },
      ),
      stage(
        "PRACTICE",
        t(
          "기능 브랜치로 이동",
          "Move to your feature branch",
          "機能ブランチへ移動",
        ),
        t(
          "feature/login 브랜치를 만들고 그 브랜치로 이동하세요. 어떤 지원 명령 조합을 사용해도 됩니다.",
          "Create feature/login and switch to it. Any supported command combination is valid.",
          "feature/loginを作り、そのブランチに切り替えてください。対応するコマンドの組み合わせならどれでも構いません。",
        ),
      ),
      stage(
        "RESULT",
        t(
          "독립된 작업 공간",
          "An independent line of work",
          "独立した作業の流れ",
        ),
        t(
          "이제 새 커밋은 feature/login을 움직이고 main은 기존 위치에 남습니다. 완성된 작업을 통합하는 방법을 다음에 배웁니다.",
          "New commits now move feature/login while main stays where it was. Next, learn how to integrate completed work.",
          "新しいコミットはfeature/loginを進め、mainは元の位置に残ります。次は完成した作業の統合を学びます。",
        ),
      ),
    ],
    practice: {
      goal: t(
        "feature/login으로 이동하기",
        "Switch to feature/login",
        "feature/loginに切り替える",
      ),
      initialState: basic,
      successConditions: [
        { type: "CURRENT_BRANCH", branchName: "feature/login" },
        { type: "BRANCH_EXISTS", branchName: "feature/login" },
      ],
      relevantCommandKeys: ["branch", "switch", "checkout", "log"],
    },
  },
  {
    id: "lesson-4",
    slug: "merge",
    order: 4,
    title: t("병합", "Merge", "マージ"),
    summary: t(
      "두 작업 흐름을 통합하고 충돌의 의미를 이해합니다.",
      "Integrate two lines of work and understand conflicts.",
      "2つの作業を統合し、競合の意味を理解します。",
    ),
    difficulty: "INTERMEDIATE",
    guestAccessible: false,
    xpReward: 220,
    stages: [
      stage(
        "SITUATION",
        t(
          "각자 끝낸 작업을 합치려면",
          "Bring completed work together",
          "完成した作業をまとめるには",
        ),
        t(
          "로그인 기능을 만드는 동안 팀원이 main의 문서를 개선했습니다. 두 브랜치는 서로 다른 새 커밋을 갖습니다.",
          "While you built login, a teammate improved documentation on main. Both branches now have new commits.",
          "ログインを作る間にチームメンバーがmainの文書を改善しました。両方のブランチに新しいコミットがあります。",
        ),
        {
          visualization: {
            type: "TEAM_CONVERSATION",
            messages: [
              {
                id: "l4-m1",
                speakerName: "Milo",
                avatarKey: "cream",
                message: t(
                  "main의 문서 개선을 마쳤어요. 로그인 기능도 준비됐나요?",
                  "The documentation update on main is ready. Is login ready too?",
                  "mainの文書改善が終わりました。ログイン機能も準備できましたか？",
                ),
              },
              {
                id: "l4-m2",
                speakerName: "Pip",
                avatarKey: "primary",
                message: t(
                  "네, feature/login의 완성된 작업을 main으로 병합할게요.",
                  "Yes. I’ll merge the completed work from feature/login into main.",
                  "はい。feature/loginの完成した作業をmainへマージします。",
                ),
              },
            ],
          },
        },
      ),
      stage(
        "WHY",
        t(
          "복사보다 이력 통합",
          "Integrate history, not just files",
          "ファイルだけでなく履歴を統合",
        ),
        t(
          "파일만 복사하면 어느 작업에서 온 변경인지 연결이 끊깁니다. merge는 두 이력의 관계를 유지하며 내용을 통합합니다.",
          "Copying files loses the relationship to the work that produced them. Merge combines content while preserving both histories.",
          "ファイルのコピーだけでは変更の由来との関係が失われます。mergeは両方の履歴を保ちながら内容を統合します。",
        ),
        {
          visualization: {
            type: "COMPARISON",
            left: t(
              "파일 복사: 결과만 옮기고 두 작업의 이력 관계는 연결하지 못함",
              "Copy files: transfer content without connecting the two histories",
              "ファイルのコピー：内容は移るが2つの履歴はつながらない",
            ),
            right: t(
              "병합: 공통 조상을 기준으로 두 이력을 연결하고 변경을 통합",
              "Merge: connect both histories and integrate changes from their common ancestor",
              "マージ：共通祖先を基準に2つの履歴をつなぎ変更を統合",
            ),
          },
        },
      ),
      stage(
        "CONCEPT",
        t(
          "공통 조상에서 비교하기",
          "Compare from a common ancestor",
          "共通の祖先から比較する",
        ),
        t(
          "분기된 이력은 공통 조상·현재 브랜치·상대 브랜치를 비교하는 3-way merge로 합칩니다. 같은 부분을 다르게 바꾸면 충돌이 생깁니다. 한쪽 이력이 다른 쪽에 포함되면 fast-forward로 포인터만 이동할 수 있습니다.",
          "Diverging histories use a three-way merge of the common ancestor and both branch tips. Conflicting edits to the same region need a decision. If one history includes the other, a fast-forward can simply move the pointer.",
          "分岐した履歴は共通祖先と両ブランチの先端を比較する3-way mergeで統合します。同じ箇所への異なる変更は判断が必要です。一方の履歴が他方を含む場合、fast-forwardでポインタだけを進められます。",
        ),
        {
          visualization: { type: "GIT_GRAPH", state: mergeState },
          guideNote: t(
            "main에서 병합하면 main이 이동하고 feature/login은 기존 위치에 남습니다.",
            "merging on main moves main while feature/login stays at its existing tip.",
            "mainでマージするとmainが進み、feature/loginは元の先端に残ります。",
          ),
        },
      ),
      stage(
        "COMMAND",
        t(
          "받아들일 브랜치에서 병합",
          "Merge from the receiving branch",
          "受け入れるブランチでマージ",
        ),
        t(
          "merge는 현재 브랜치를 바꿉니다. 먼저 목적지로 이동하세요. 충돌이 있으면 파일을 수정하고 add한 뒤 commit하여 병합을 끝냅니다.",
          "Merge updates the current branch. Switch to the destination first. If a conflict occurs, edit the file, add it, and commit to finish the merge.",
          "mergeは現在のブランチを更新します。先に統合先へ切り替えましょう。競合時はファイルを編集し、addしてからcommitで完了します。",
        ),
        {
          commandExamples: [
            {
              command: "git switch <branch>",
              example: "git switch main",
              explanation: t(
                "통합 대상인 main으로 이동합니다.",
                "Switch to main, the receiving branch.",
                "統合先のmainに切り替えます。",
              ),
            },
            {
              command: "git merge <branch>",
              example: "git merge feature/login",
              explanation: t(
                "기능 이력을 main에 통합합니다.",
                "Integrate feature history into main.",
                "機能の履歴をmainに統合します。",
              ),
            },
          ],
        },
      ),
      stage(
        "PRACTICE",
        t(
          "두 이력을 연결하세요",
          "Connect both histories",
          "2つの履歴をつなぐ",
        ),
        t(
          "main에서 feature/login을 병합하세요. 이 프로젝트는 서로 다른 파일을 수정했으므로 자동으로 통합할 수 있습니다.",
          "Merge feature/login into main. These changes affect different files, so they can be integrated automatically.",
          "mainでfeature/loginをマージしてください。異なるファイルを変更したので自動で統合できます。",
        ),
      ),
      stage(
        "RESULT",
        t("부모가 둘인 커밋", "A commit with two parents", "親が2つのコミット"),
        t(
          "병합 커밋은 두 브랜치의 이전 끝점을 부모로 갖습니다. Graph에서 두 이력이 연결되었는지 확인하세요.",
          "The merge commit has both previous branch tips as parents. Inspect how the histories connect in Graph.",
          "マージコミットは両ブランチの以前の先端を親に持ちます。Graphで履歴の接続を確認しましょう。",
        ),
      ),
    ],
    practice: {
      goal: t(
        "main에 기능 병합하기",
        "Merge the feature into main",
        "mainに機能をマージ",
      ),
      initialState: mergeState,
      successConditions: [
        { type: "CURRENT_BRANCH", branchName: "main" },
        { type: "MERGE_COMPLETED" },
        {
          type: "COMMIT_REACHABLE",
          commitId: mergeState.branches.find(
            (branch) => branch.name === "feature/login",
          )!.commitId!,
          branchName: "main",
        },
      ],
      relevantCommandKeys: ["status", "switch", "merge", "log"],
    },
  },
  {
    id: "lesson-5",
    slug: "remote",
    order: 5,
    title: t(
      "원격 · Fetch · Pull · Push",
      "Remote · Fetch · Pull · Push",
      "リモート・Fetch・Pull・Push",
    ),
    summary: t(
      "로컬 이력과 팀의 원격 이력을 동기화합니다.",
      "Synchronize local history with the team remote.",
      "ローカル履歴とチームのリモート履歴を同期します。",
    ),
    difficulty: "INTERMEDIATE",
    guestAccessible: false,
    xpReward: 260,
    stages: [
      stage(
        "SITUATION",
        t(
          "커밋했는데 팀원에게 안 보여요",
          "A commit your teammate cannot see",
          "コミットがチームに見えない",
        ),
        t(
          "로컬 커밋은 내 저장소에만 있습니다. 팀이 사용하는 원격 저장소에 공유해야 다른 사람이 가져갈 수 있습니다.",
          "A local commit exists only in your repository. Publish it to the team remote so others can fetch it.",
          "ローカルのコミットは自分のリポジトリにだけ存在します。チームのリモートに共有すると他の人が取得できます。",
        ),
        {
          visualization: {
            type: "TEAM_CONVERSATION",
            messages: [
              {
                id: "l5-m1",
                speakerName: "Milo",
                avatarKey: "cream",
                message: t(
                  "릴리스 커밋을 원격에서 찾을 수 없어요. 아직 로컬에 있나요?",
                  "I cannot find the release commit on the remote. Is it still local?",
                  "リモートでリリースのコミットが見つかりません。まだローカルですか？",
                ),
              },
              {
                id: "l5-m2",
                speakerName: "Pip",
                avatarKey: "primary",
                message: t(
                  "네, 로컬 main에 기록했어요. 이제 origin으로 보내 공유할게요.",
                  "Yes, it is committed on local main. I’ll publish it to origin now.",
                  "はい、ローカルmainに記録しました。これからoriginに送って共有します。",
                ),
              },
            ],
          },
        },
      ),
      stage(
        "WHY",
        t("서로 다른 저장소", "Separate repositories", "別々のリポジトリ"),
        t(
          "원격 저장소는 실시간으로 자동 동기화되지 않습니다. 가져오기와 보내기를 명시적으로 수행해야 합니다. 먼저 원격의 변경을 이해하면 팀 작업을 덮어쓰는 실수를 줄입니다.",
          "Repositories do not automatically synchronize in real time. Fetching and pushing are explicit operations. Understanding remote changes first helps avoid overwriting team work.",
          "リポジトリはリアルタイムに自動同期しません。取得と送信を明示的に行います。先にリモート変更を理解するとチームの作業を上書きするミスを減らせます。",
        ),
        {
          visualization: {
            type: "COMPARISON",
            left: t(
              "로컬 커밋만 생성: 팀원의 저장소에는 아직 없음",
              "Commit locally: the teammate’s repository does not have it yet",
              "ローカルでコミット：チームのリポジトリにはまだない",
            ),
            right: t(
              "원격에 push: 공유 저장소에 게시해 팀원이 fetch할 수 있음",
              "Push to the remote: publish so teammates can fetch the commit",
              "リモートにpush：共有先に公開するとチームがfetchできる",
            ),
          },
        },
      ),
      stage(
        "CONCEPT",
        t(
          "origin/main은 관찰한 위치",
          "origin/main is your last observation",
          "origin/mainは最後に観測した位置",
        ),
        t(
          "fetch는 원격 커밋과 추적 포인터를 갱신하지만 현재 파일은 바꾸지 않습니다. pull은 fetch 후 현재 브랜치에 통합합니다. push는 로컬 커밋을 보냅니다. upstream은 기본 원격·브랜치를 지정합니다.",
          "Fetch updates remote objects and tracking pointers without changing working files. Pull fetches and integrates into your current branch. Push sends local commits. An upstream specifies the default remote and branch.",
          "fetchはファイルを変えずにリモートのコミットと追跡ポインタを更新します。pullは取得後に現在のブランチへ統合します。pushはローカルコミットを送ります。upstreamは既定のリモートとブランチです。",
        ),
        {
          visualization: { type: "GIT_GRAPH", state: remote },
          guideNote: t(
            "로컬 main과 origin/main의 차이를 보세요. 공유 전에는 로컬 커밋이 한 개 앞서 있습니다.",
            "compare local main with origin/main; before publishing, local main is one commit ahead.",
            "ローカルmainとorigin/mainを比べましょう。共有前はローカルが1コミット先にあります。",
          ),
        },
      ),
      stage(
        "COMMAND",
        t("방향을 구분하세요", "Know the direction", "方向を区別する"),
        t(
          "이 명령들은 상황에 따라 선택하며 모두 순서대로 실행하는 지시가 아닙니다. fetch는 가져오기, pull은 가져온 이력의 통합, push는 공유에 사용합니다. 원격이 앞서면 이력을 통합한 뒤 push하세요. -u는 upstream을 설정합니다.",
          "Choose these commands for the situation; this is not a required sequence. Fetch retrieves history, pull fetches and integrates it, and push publishes it. Integrate remote work before pushing if it is ahead. -u sets upstream.",
          "これらは状況に合わせて選ぶコマンドで、すべてを順番に実行する指示ではありません。fetchは取得、pullは取得と統合、pushは共有です。リモートが先に進んでいる場合は統合後にpushしましょう。-uはupstreamを設定します。",
        ),
        {
          commandExamples: [
            {
              command: "git fetch <remote>",
              example: "git fetch origin",
              explanation: t(
                "원격의 최신 이력을 관찰합니다.",
                "Observe the latest remote history.",
                "最新のリモート履歴を取得します。",
              ),
            },
            {
              command: "git pull <remote> <branch>",
              example: "git pull origin main",
              explanation: t(
                "원격 main을 현재 브랜치에 통합합니다.",
                "Integrate remote main into the current branch.",
                "リモートmainを現在のブランチに統合します。",
              ),
            },
            {
              command: "git push [-u] <remote> <branch>",
              example: "git push -u origin main",
              explanation: t(
                "로컬 main을 공유하고 upstream을 설정합니다.",
                "Publish local main and set its upstream.",
                "ローカルmainを共有しupstreamを設定します。",
              ),
            },
          ],
        },
      ),
      stage(
        "PRACTICE",
        t(
          "준비한 릴리스를 공유",
          "Share the prepared release",
          "準備したリリースを共有",
        ),
        t(
          "로컬 main에는 아직 원격에 없는 커밋이 있습니다. origin의 main과 로컬 main이 같은 끝점을 가리키도록 공유하세요.",
          "Local main has a commit that is not on the remote. Publish it so local main and origin main point to the same tip.",
          "ローカルmainにはリモートにないコミットがあります。ローカルとoriginのmainが同じ先端を指すよう共有しましょう。",
        ),
      ),
      stage(
        "RESULT",
        t(
          "팀에 전달된 이력",
          "History shared with your team",
          "チームに共有された履歴",
        ),
        t(
          "로컬과 원격이 같은 커밋을 가리킵니다. 이제 퀘스트에서 브랜치·커밋·병합·원격을 함께 사용해 보세요.",
          "Local and remote now point to the same commit. Apply branches, commits, merges, and remotes together in Quests.",
          "ローカルとリモートが同じコミットを指しています。クエストでブランチ・コミット・マージ・リモートを組み合わせましょう。",
        ),
      ),
    ],
    practice: {
      goal: t(
        "origin/main과 동기화하기",
        "Synchronize with origin/main",
        "origin/mainと同期",
      ),
      initialState: remote,
      successConditions: [
        { type: "REMOTE_SYNCED", remoteName: "origin", branchName: "main" },
      ],
      relevantCommandKeys: ["fetch", "pull", "push", "log"],
    },
  },
];

// Valid sample sequences, not an exhaustive list of accepted Git workflows.
const solutionIndexes = [[0, 1, 2], [0], [0, 1], [0, 1], [2]];
for (const lesson of lessons) {
  if (lesson.practice.solution) continue;
  const examples = lesson.stages.find(
    (item) => item.type === "COMMAND",
  )!.commandExamples!;
  lesson.practice.solution = solutionIndexes[lesson.order - 1].map((index) => ({
    ...examples[index],
    command: examples[index].example ?? examples[index].command,
  }));
}
