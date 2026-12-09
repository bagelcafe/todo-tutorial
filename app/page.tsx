import Link from "next/link"
import { CircleHelpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { TodayLabel, TodoApp } from "@/components/todo-app"

export default function Page() {
  return (
    <div className="min-h-svh bg-gradient-to-b from-primary/5 via-background to-background">
      <main className="mx-auto flex w-full max-w-lg flex-col gap-6 px-5 pt-14 pb-16 sm:pt-20">
        <header className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <TodayLabel />
            <h1 className="text-3xl font-bold tracking-tight">오늘의 할일</h1>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/guide">
              <CircleHelpIcon data-icon="inline-start" />
              사용법
            </Link>
          </Button>
        </header>
        <TodoApp />
      </main>
    </div>
  )
}
