# Todo Tutorial

[Claude Code Playbook](https://docs.claude-hunt.com) 강의에서 작은 할 일 앱을 직접 만들어 보며 Claude Code 쓰는 법을 배우는 연습용 저장소입니다.

## 관련 링크

- 강의 본문: https://docs.claude-hunt.com
- 수강생 결과물 공유: https://claude-hunt.com

## 기술 스택

- Next.js 16 (App Router, Turbopack)
- React 19
- Tailwind CSS v4
- shadcn/ui (radix-maia 스타일, taupe 베이스)
- TypeScript / ESLint / Prettier
- 패키지 매니저: bun 1.3.6

## 시작하기

### 1. 필요한 도구

| 도구    | 버전      | 확인 명령       |
| ------- | --------- | --------------- |
| Git     | 제한 없음 | `git --version` |
| Node.js | 20.9 이상 | `node -v`       |
| bun     | 1.3.6     | `bun --version` |

`bun dev`는 내부에서 `next dev`를 Node.js로 실행합니다. bun만 설치하고 Node.js가 없거나 20.9보다 낮으면 개발 서버가 뜨지 않습니다.

bun이 없다면 설치합니다. 설치 후 새 터미널을 열어야 `bun` 명령을 찾습니다.

```bash
# macOS / Linux
curl -fsSL https://bun.sh/install | bash -s "bun-v1.3.6"
```

```powershell
# Windows (PowerShell)
iex "& {$(irm https://bun.sh/install.ps1)} -Version 1.3.6"
```

### 2. 저장소 받기

```bash
git clone https://github.com/bagelcafe/todo-tutorial.git
cd todo-tutorial
```

### 3. 의존성 설치

```bash
bun install
```

`bun.lock`에 고정된 버전이 그대로 설치됩니다.

### 4. 개발 서버 실행

```bash
bun dev
```

터미널에 `Ready`가 뜨면 브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다. '오늘의 할일' 화면이 보이면 준비가 끝난 것입니다. 서버는 `Ctrl+C`로 멈춥니다.

3000번 포트를 이미 다른 프로그램이 쓰고 있으면 Next.js가 다음 빈 포트(3001 등)로 띄웁니다. 터미널에 찍힌 주소를 여세요.

### 자주 쓰는 스크립트

```bash
bun run test       # 테스트 한 번 실행 (Vitest)
bun run test:watch # 파일이 바뀔 때마다 테스트 재실행
bun run lint       # ESLint
bun run typecheck  # tsc --noEmit
bun run format     # Prettier 포맷팅
bun run build      # 프로덕션 빌드
bun run start      # 빌드 결과 실행 (build 후에 실행)
```

## 레슨별 시작 브랜치

레슨마다 시작 시점의 코드를 `lesson/<레슨 이름>` 브랜치로 제공합니다. 레슨 본문이 안내하는 브랜치로 바꾼 뒤 따라가세요.

```shell
git checkout lesson/claude-md
```

## 컴포넌트 추가

shadcn/ui 컴포넌트는 다음과 같이 추가합니다.

```bash
bunx --bun shadcn@latest add button
```

`components/ui` 디렉토리에 컴포넌트가 추가됩니다.

## 컴포넌트 사용

```tsx
import { Button } from "@/components/ui/button";
```
