import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "사용법 · todo",
}

const STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: "할 일 추가",
    body: (
      <>
        맨 위 입력창에 할 일을 쓰고 <Kbd>Enter</Kbd>를 누르면 목록 맨 위에
        추가됩니다. 다른 필터를 보고 있었다면 자동으로 &lsquo;전체&rsquo;로
        돌아갑니다.
      </>
    ),
  },
  {
    title: "완료 표시",
    body: (
      <>
        항목 왼쪽 체크박스를 누르면 완료로 바뀌고 완료 시각이 기록됩니다. 다시
        누르면 진행 중으로 돌아갑니다.
      </>
    ),
  },
  {
    title: "내용 수정",
    body: (
      <>
        할 일 글자를 더블클릭하면 수정할 수 있습니다. <Kbd>Enter</Kbd>나 입력창
        밖을 누르면 저장되고, <Kbd>Esc</Kbd>를 누르면 취소됩니다. 내용을 모두
        지우면 원래 내용이 유지됩니다.
      </>
    ),
  },
  {
    title: "삭제",
    body: <>항목 오른쪽 휴지통 버튼을 누르면 바로 삭제됩니다.</>,
  },
  {
    title: "필터",
    body: (
      <>
        &lsquo;전체&rsquo;, &lsquo;진행중&rsquo;, &lsquo;완료&rsquo; 탭으로
        보이는 항목을 고를 수 있습니다. 탭 위에는 전체·완료·남은 개수가
        표시됩니다.
      </>
    ),
  },
  {
    title: "진행 상태 아이콘",
    body: (
      <>
        진행 중인 항목에는 내용에 맞는 아이콘이 붙습니다. 예를 들어
        &lsquo;점심&rsquo;이 들어가면 🍽️, &lsquo;회의&rsquo;는 📞,
        &lsquo;운동&rsquo;은 🏃가 표시되고, 맞는 키워드가 없으면 ⏳이
        표시됩니다.
      </>
    ),
  },
  {
    title: "저장",
    body: (
      <>
        할 일은 이 브라우저(localStorage)에 자동 저장되어 새로고침해도
        유지됩니다. 다른 브라우저나 기기와는 공유되지 않습니다.
      </>
    ),
  },
]

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
      {children}
    </kbd>
  )
}

export default function GuidePage() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-6 p-6 pt-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">사용법</h1>
        <p className="text-muted-foreground">
          &lsquo;오늘의 할일&rsquo; 앱의 기능을 순서대로 안내합니다.
        </p>
      </div>
      <ol className="flex flex-col gap-3">
        {STEPS.map(({ title, body }, i) => (
          <li key={title} className="flex gap-3 rounded-xl border bg-card p-4">
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              aria-hidden
            >
              {i + 1}
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {body}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <Button asChild variant="outline" className="self-start">
        <Link href="/">
          <ArrowLeftIcon data-icon="inline-start" />할 일 목록으로
        </Link>
      </Button>
    </main>
  )
}
