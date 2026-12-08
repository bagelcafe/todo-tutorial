"use client"

import { useRef, useState } from "react"
import { CalendarDaysIcon, CheckCircle2Icon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTodos, type Todo } from "@/hooks/use-todos"
import { cn } from "@/lib/utils"

type Filter = "all" | "active" | "completed"

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "active", label: "진행중" },
  { value: "completed", label: "완료" },
]

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
})

function formatDate(ts: number) {
  return dateFormat.format(new Date(ts))
}

// 할 일 문장에서 키워드로 활동을 추정해 어울리는 이모지와 애니메이션을 고른다.
// 위에 있는 규칙이 먼저 적용된다.
const ACTIVITIES: {
  pattern: RegExp
  icon: string
  anim: string
  label: string
}[] = [
  {
    pattern: /회식|식사|점심|저녁|아침|밥|먹|커피|술|맛집|요리/,
    icon: "🍽️",
    anim: "todo-anim-bounce",
    label: "맛있게 진행 중",
  },
  {
    pattern: /회의|미팅|전화|통화|연락|면담/,
    icon: "📞",
    anim: "todo-anim-shake",
    label: "연락 중",
  },
  {
    pattern: /코딩|개발|실습|프로그래|배포|버그|코드|구현/,
    icon: "💻",
    anim: "todo-anim-bounce",
    label: "만드는 중",
  },
  {
    pattern: /공부|학습|강의|독서|읽|책|시험|과제|복습/,
    icon: "📚",
    anim: "todo-anim-pulse",
    label: "공부하는 중",
  },
  {
    pattern: /청소|빨래|정리|설거지|세탁/,
    icon: "🧹",
    anim: "todo-anim-sweep",
    label: "치우는 중",
  },
  {
    pattern: /운동|헬스|러닝|달리기|조깅|요가|산책/,
    icon: "🏃",
    anim: "todo-anim-run",
    label: "움직이는 중",
  },
  {
    pattern: /장보기|쇼핑|구매|주문|마트|사기|사오/,
    icon: "🛒",
    anim: "todo-anim-bounce",
    label: "장 보는 중",
  },
  {
    pattern: /병원|진료|약|OPD|검진|치과/,
    icon: "🏥",
    anim: "todo-anim-pulse",
    label: "챙기는 중",
  },
  {
    pattern: /가기|가야|이동|방문|출근|퇴근|출장|여행|지베|도착|운전/,
    icon: "🚶",
    anim: "todo-anim-walk",
    label: "이동 중",
  },
]

function pickActivity(text: string) {
  return (
    ACTIVITIES.find((a) => a.pattern.test(text)) ?? {
      icon: "⏳",
      anim: "todo-anim-flip",
      label: "진행 중",
    }
  )
}

function Working({ text }: { text: string }) {
  const { icon, anim, label } = pickActivity(text)
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
      <span
        className={cn("inline-block text-3xl leading-none", anim)}
        aria-hidden
      >
        {icon}
      </span>
      {label}
      <span className="inline-flex gap-px" aria-hidden>
        <span className="todo-dot">.</span>
        <span className="todo-dot">.</span>
        <span className="todo-dot">.</span>
      </span>
    </span>
  )
}

export function TodoApp() {
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo } = useTodos()
  const [draft, setDraft] = useState("")
  const [filter, setFilter] = useState<Filter>("all")

  const visibleTodos = todos.filter((todo) =>
    filter === "all"
      ? true
      : filter === "active"
        ? !todo.completed
        : todo.completed
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중 Enter는 무시 (중복 추가 방지)
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return
    const text = draft.trim()
    if (!text) return
    addTodo(text)
    setDraft("")
    // 새 항목이 필터에 가려지지 않도록 전체 보기로 돌아간다
    setFilter("all")
  }

  return (
    <div className="flex flex-col gap-4">
      <Input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="할 일을 입력하고 Enter"
        aria-label="새 할 일"
        autoFocus
      />
      {todos.length === 0 ? (
        <p className="py-10 text-center text-base text-muted-foreground">
          아직 할 일이 없어요. 위에 입력하고 Enter를 눌러 추가해 보세요.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            전체 {todos.length}개 · 완료{" "}
            {todos.filter((t) => t.completed).length}개 · 남은 일{" "}
            {todos.filter((t) => !t.completed).length}개
          </p>
          <Tabs
            value={filter}
            onValueChange={(value) => setFilter(value as Filter)}
            className="gap-4"
          >
            <TabsList aria-label="필터" className="w-full">
              {FILTERS.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {/* 탭마다 같은 목록을 필터만 바꿔 보여 주므로 현재 탭의 패널 하나만 쓴다 */}
            <TabsContent value={filter}>
              {visibleTodos.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  해당하는 할 일이 없습니다
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {visibleTodos.map((todo) => (
                    <TodoItem
                      key={todo.id}
                      todo={todo}
                      onToggle={() => toggleTodo(todo.id)}
                      onDelete={() => deleteTodo(todo.id)}
                      onEdit={(text) => editTodo(todo.id, text)}
                    />
                  ))}
                </ul>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  )
}

function TodoItem({
  todo,
  onToggle,
  onDelete,
  onEdit,
}: {
  todo: Todo
  onToggle: () => void
  onDelete: () => void
  onEdit: (text: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(todo.text)
  // 편집 종료 후 언마운트 시 발생하는 blur가 다시 저장하지 않도록 막는다
  const editingRef = useRef(false)

  const startEdit = () => {
    setValue(todo.text)
    editingRef.current = true
    setEditing(true)
  }

  const finish = () => {
    editingRef.current = false
    setEditing(false)
  }

  const commit = () => {
    if (!editingRef.current) return
    const text = value.trim()
    // 빈 값이면 원래 텍스트 유지
    if (text && text !== todo.text) onEdit(text)
    finish()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === "Enter") commit()
    if (e.key === "Escape") finish()
  }

  return (
    <li
      className={cn(
        "group flex items-start gap-3 rounded-xl border p-4 transition-colors",
        todo.completed
          ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40"
          : "border-border bg-card hover:border-ring/50"
      )}
    >
      <Checkbox
        checked={todo.completed}
        onCheckedChange={onToggle}
        aria-label={`${todo.text} 완료`}
        className="mt-1 size-5 data-checked:border-emerald-600 data-checked:bg-emerald-600 dark:data-checked:bg-emerald-600"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {editing ? (
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={commit}
            aria-label="할 일 수정"
            autoFocus
            className="h-9 text-base"
          />
        ) : (
          <span
            onDoubleClick={startEdit}
            title="더블클릭하여 수정"
            className={cn(
              "cursor-text text-lg leading-snug font-medium break-all select-none",
              todo.completed &&
                "text-emerald-700 line-through decoration-emerald-400 dark:text-emerald-400"
            )}
          >
            {todo.text}
          </span>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
          {todo.createdAt && (
            <span className="inline-flex items-center gap-1">
              <CalendarDaysIcon className="size-4" />
              등록 {formatDate(todo.createdAt)}
            </span>
          )}
          {!todo.completed && <Working text={todo.text} />}
          {todo.completed && todo.completedAt && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2Icon className="size-4" />
              완료 {formatDate(todo.completedAt)}
            </span>
          )}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onDelete}
        aria-label={`${todo.text} 삭제`}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2Icon className="size-5" />
      </Button>
    </li>
  )
}
