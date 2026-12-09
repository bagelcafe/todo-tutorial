import Link from "next/link"
import { CircleHelpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { TodoApp } from "@/components/todo-app"

export default function Page() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-6 p-6 pt-16">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-3xl font-bold tracking-tight">오늘의 할일</h1>
        <Button asChild variant="ghost" size="sm">
          <Link href="/guide">
            <CircleHelpIcon data-icon="inline-start" />
            사용법
          </Link>
        </Button>
      </div>
      <TodoApp />
    </main>
  )
}
