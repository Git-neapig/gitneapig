import type { ReferenceCommandKey } from "../content";
import type { LocalizedText } from "../index";

// Commands shown in the command dictionary, with the command lines each card lists.
export type DictionaryEntry = { command: string; description: LocalizedText };
const t = (ko: string, en: string, ja: string) => ({ ko, en, ja });
const e = (command: string, description: LocalizedText): DictionaryEntry => ({
  command,
  description,
});

export const commandDictionary: Partial<
  Record<ReferenceCommandKey, readonly DictionaryEntry[]>
> = {
  add: [
    e(
      "git add 파일명",
      t("특정 파일 스테이징", "Stage a specific file", "特定のファイルをステージ"),
    ),
    e(
      "git add .",
      t(
        "현재 디렉토리의 변경 사항 스테이징",
        "Stage changes in the current directory",
        "現在のディレクトリの変更をステージ",
      ),
    ),
  ],
  branch: [
    e(
      "git branch",
      t("로컬 브랜치 목록 확인", "List local branches", "ローカルブランチ一覧を確認"),
    ),
    e(
      "git branch -a",
      t(
        "로컬 + 원격 브랜치 확인",
        "List local and remote branches",
        "ローカル + リモートのブランチを確認",
      ),
    ),
    e(
      "git branch -vv",
      t(
        "브랜치별 원격 추적 상태 확인",
        "Show each branch's remote tracking status",
        "ブランチごとのリモート追跡状態を確認",
      ),
    ),
    e(
      "git branch -d 브랜치명",
      t("로컬 브랜치 삭제", "Delete a local branch", "ローカルブランチを削除"),
    ),
    e(
      "git branch -D 브랜치명",
      t(
        "병합 여부와 관계없이 로컬 브랜치 강제 삭제",
        "Force-delete a local branch whether or not it is merged",
        "マージの有無に関係なくローカルブランチを強制削除",
      ),
    ),
  ],
  checkout: [
    e(
      "git checkout 브랜치명",
      t("기존 브랜치로 이동", "Move to an existing branch", "既存のブランチへ移動"),
    ),
    e(
      "git checkout -b 브랜치명",
      t(
        "새 브랜치 생성 후 이동",
        "Create a new branch and move to it",
        "新しいブランチを作成して移動",
      ),
    ),
  ],
  commit: [
    e('git commit -m "메시지"', t("커밋 생성", "Create a commit", "コミットを作成")),
    e(
      "git commit --amend",
      t(
        "가장 최근 커밋 수정",
        "Amend the most recent commit",
        "直前のコミットを修正",
      ),
    ),
  ],
  diff: [
    e(
      "git diff",
      t(
        "커밋하지 않은 변경 내용 확인",
        "Show changes that are not committed",
        "コミットしていない変更内容を確認",
      ),
    ),
    e(
      "git diff --staged",
      t(
        "스테이징한(커밋할) 변경 내용 확인",
        "Show staged changes (what will be committed)",
        "ステージした(コミットする)変更内容を確認",
      ),
    ),
  ],
  fetch: [
    e(
      "git fetch origin",
      t(
        "원격 저장소의 최신 정보 가져오기",
        "Get the latest information from the remote repository",
        "リモートリポジトリの最新情報を取得",
      ),
    ),
  ],
  log: [
    e(
      "git log --oneline",
      t(
        "커밋 기록 간단히 확인",
        "Show the commit history briefly",
        "コミット履歴を簡単に確認",
      ),
    ),
    e(
      "git log --oneline --graph --all",
      t(
        "전체 브랜치의 커밋 그래프 확인",
        "Show the commit graph of all branches",
        "全ブランチのコミットグラフを確認",
      ),
    ),
  ],
  merge: [
    e(
      "git merge 브랜치명",
      t(
        "지정한 브랜치를 현재 브랜치에 병합",
        "Merge the given branch into the current branch",
        "指定したブランチを現在のブランチにマージ",
      ),
    ),
  ],
  pull: [
    e(
      "git pull origin main",
      t(
        "원격 main 브랜치 내용을 현재 브랜치에 가져오기",
        "Bring the remote main branch into the current branch",
        "リモートのmainブランチの内容を現在のブランチに取り込む",
      ),
    ),
    e(
      "git pull",
      t(
        "현재 브랜치에 설정된 원격 브랜치 내용 가져오기",
        "Bring in the remote branch set for the current branch",
        "現在のブランチに設定されたリモートブランチの内容を取り込む",
      ),
    ),
  ],
  push: [
    e("git push", t("현재 브랜치 Push", "Push the current branch", "現在のブランチをPush")),
    e(
      "git push origin 브랜치명",
      t("특정 브랜치 Push", "Push a specific branch", "特定のブランチをPush"),
    ),
    e(
      "git push -u origin 브랜치명",
      t(
        "원격 브랜치 생성 및 추적 설정",
        "Create the remote branch and set up tracking",
        "リモートブランチの作成と追跡設定",
      ),
    ),
    e(
      "git push --force-with-lease",
      t(
        "원격 변경 사항을 확인하며 강제 Push",
        "Force-push while checking for remote changes",
        "リモートの変更を確認しながら強制Push",
      ),
    ),
  ],
  reset: [
    e(
      "git reset --soft HEAD~1",
      t(
        "마지막 커밋 취소, 변경 내용 유지 및 스테이징",
        "Undo the last commit, keep the changes staged",
        "最後のコミットを取り消し、変更を保持してステージ",
      ),
    ),
    e(
      "git reset --mixed HEAD~1",
      t(
        "마지막 커밋 취소, 변경 내용 유지 및 스테이징 해제",
        "Undo the last commit, keep the changes unstaged",
        "最後のコミットを取り消し、変更を保持してステージ解除",
      ),
    ),
  ],
  restore: [
    e(
      "git restore 파일명",
      t(
        "스테이징하지 않은 파일 변경 취소",
        "Discard unstaged changes in a file",
        "ステージしていないファイルの変更を取り消し",
      ),
    ),
    e(
      "git restore .",
      t(
        "모든 스테이징하지 않은 변경 취소",
        "Discard all unstaged changes",
        "ステージしていない変更をすべて取り消し",
      ),
    ),
    e(
      "git restore --staged 파일명",
      t("스테이징 취소", "Unstage a file", "ステージを取り消し"),
    ),
  ],
  revert: [
    e(
      "git revert 커밋ID",
      t(
        "기존 커밋을 되돌리는 새로운 커밋 생성",
        "Create a new commit that undoes an existing commit",
        "既存のコミットを打ち消す新しいコミットを作成",
      ),
    ),
  ],
  stash: [
    e(
      "git stash",
      t("변경 사항 임시 보관", "Set changes aside temporarily", "変更を一時保管"),
    ),
    e(
      "git stash pop",
      t(
        "임시 보관한 변경 사항 복원 및 목록에서 제거",
        "Restore stashed changes and remove them from the list",
        "一時保管した変更を復元し一覧から削除",
      ),
    ),
    e(
      "git stash list",
      t("임시 보관 목록 확인", "List stashed changes", "一時保管の一覧を確認"),
    ),
  ],
  status: [
    e(
      "git status",
      t(
        "현재 변경 사항과 스테이징 상태 확인",
        "Check current changes and what is staged",
        "現在の変更とステージ状態を確認",
      ),
    ),
  ],
  switch: [
    e(
      "git switch main",
      t("main 브랜치로 이동", "Move to the main branch", "mainブランチへ移動"),
    ),
    e(
      "git switch -c feat/login",
      t(
        "새 브랜치 생성 후 이동",
        "Create a new branch and move to it",
        "新しいブランチを作成して移動",
      ),
    ),
    e(
      "git switch 브랜치명",
      t("기존 브랜치로 이동", "Move to an existing branch", "既存のブランチへ移動"),
    ),
  ],
};

export function dictionaryEntries(key: string): readonly DictionaryEntry[] {
  return commandDictionary[key as ReferenceCommandKey] ?? [];
}
