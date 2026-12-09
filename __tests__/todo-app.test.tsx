import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { TodoApp } from "@/components/todo-app"

function setup() {
  const user = userEvent.setup()
  const utils = render(<TodoApp />)
  const input = screen.getByRole("textbox", { name: "새 할 일" })
  const addTodo = async (text: string) => {
    await user.type(input, `${text}{Enter}`)
  }
  const itemTexts = () =>
    screen
      .getAllByRole("listitem")
      .map((li) => within(li).getByTitle("더블클릭하여 수정").textContent)
  return { user, input, addTodo, itemTexts, ...utils }
}

describe("TodoApp", () => {
  it('1. "장보기"를 입력하고 Enter를 누르면 목록 맨 위에 추가된다', async () => {
    const { input, addTodo, itemTexts } = setup()

    await addTodo("청소하기")
    await addTodo("장보기")

    expect(itemTexts()[0]).toBe("장보기")
    expect(itemTexts()).toEqual(["장보기", "청소하기"])
    expect(input).toHaveValue("")
  })

  it('2. "장보기"의 체크박스를 클릭하면 완료로 표시되고 취소선이 그어진다', async () => {
    const { user, addTodo } = setup()
    await addTodo("장보기")

    const checkbox = screen.getByRole("checkbox", { name: "장보기 완료" })
    expect(checkbox).not.toBeChecked()
    expect(screen.getByText("장보기")).not.toHaveClass("line-through")

    await user.click(checkbox)

    expect(checkbox).toBeChecked()
    expect(screen.getByText("장보기")).toHaveClass("line-through")
  })

  it("3. 항목을 하나 더 추가하고 삭제 버튼을 누르면 그 항목만 사라진다", async () => {
    const { user, addTodo, itemTexts } = setup()
    await addTodo("장보기")
    await addTodo("운동하기")

    await user.click(screen.getByRole("button", { name: "운동하기 삭제" }))

    expect(screen.queryByText("운동하기")).not.toBeInTheDocument()
    expect(itemTexts()).toEqual(["장보기"])
  })

  it('4. "장보기"를 더블클릭해 "우유 사기"로 고치면 그 자리에서 텍스트가 바뀐다', async () => {
    const { user, addTodo, itemTexts } = setup()
    await addTodo("청소하기")
    await addTodo("장보기")
    await addTodo("운동하기")
    expect(itemTexts()).toEqual(["운동하기", "장보기", "청소하기"])

    await user.dblClick(screen.getByText("장보기"))
    const editInput = screen.getByRole("textbox", { name: "할 일 수정" })
    await user.clear(editInput)
    await user.type(editInput, "우유 사기{Enter}")

    expect(
      screen.queryByRole("textbox", { name: "할 일 수정" })
    ).not.toBeInTheDocument()
    expect(screen.queryByText("장보기")).not.toBeInTheDocument()
    expect(itemTexts()).toEqual(["운동하기", "우유 사기", "청소하기"])
  })

  it("5. 페이지를 새로고침해도 목록과 완료 표시가 그대로 남아 있다", async () => {
    const { user, addTodo, unmount } = setup()
    await addTodo("청소하기")
    await addTodo("장보기")
    await user.click(screen.getByRole("checkbox", { name: "장보기 완료" }))

    // 새로고침: 화면을 완전히 내렸다가 다시 그린다 (localStorage만 남음)
    unmount()
    render(<TodoApp />)

    const items = screen.getAllByRole("listitem")
    expect(
      items.map((li) => within(li).getByTitle("더블클릭하여 수정").textContent)
    ).toEqual(["장보기", "청소하기"])
    expect(
      within(items[0]).getByRole("checkbox", { name: "장보기 완료" })
    ).toBeChecked()
    expect(within(items[0]).getByText("장보기")).toHaveClass("line-through")
    expect(
      within(items[1]).getByRole("checkbox", { name: "청소하기 완료" })
    ).not.toBeChecked()
  })
})

describe("TodoApp 화면 개선", () => {
  it("6. 입력 후 '추가' 버튼을 누르면 Enter와 같이 추가되고, 빈 입력이면 버튼이 비활성이다", async () => {
    const { user, input, itemTexts } = setup()
    const addButton = screen.getByRole("button", { name: "추가" })

    expect(addButton).toBeDisabled()
    await user.type(input, "   ")
    expect(addButton).toBeDisabled()

    await user.clear(input)
    await user.type(input, "  장보기  ")
    expect(addButton).toBeEnabled()
    await user.click(addButton)

    expect(itemTexts()).toEqual(["장보기"])
    expect(input).toHaveValue("")
    expect(addButton).toBeDisabled()
  })

  it("7. '완료' 필터에서 '추가' 버튼으로 추가해도 '전체' 필터로 돌아간다", async () => {
    const { user, input, addTodo, itemTexts } = setup()
    await addTodo("청소하기")
    await user.click(screen.getByRole("checkbox", { name: "청소하기 완료" }))
    await user.click(screen.getByRole("tab", { name: "완료" }))

    await user.type(input, "장보기")
    await user.click(screen.getByRole("button", { name: "추가" }))

    expect(screen.getByRole("tab", { name: "전체" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
    expect(itemTexts()).toEqual(["장보기", "청소하기"])
  })

  it("8. 할 일이 없으면 진행률을 숨기고, 완료할수록 진행률이 올라가며 모두 끝내면 축하 문구가 보인다", async () => {
    const { user, addTodo } = setup()
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
    expect(screen.getByText("아직 할 일이 없어요")).toBeInTheDocument()

    await addTodo("청소하기")
    await addTodo("장보기")
    await addTodo("운동하기")
    const bar = screen.getByRole("progressbar", { name: "완료율" })
    expect(bar).toHaveAttribute("aria-valuenow", "0")
    expect(screen.getByText("0%")).toBeInTheDocument()

    await user.click(screen.getByRole("checkbox", { name: "장보기 완료" }))
    // 1/3 = 33.3% → 반올림
    expect(bar).toHaveAttribute("aria-valuenow", "33")
    expect(screen.getByText("33%")).toBeInTheDocument()
    expect(screen.queryByText(/모두 끝냈어요/)).not.toBeInTheDocument()

    await user.click(screen.getByRole("checkbox", { name: "청소하기 완료" }))
    await user.click(screen.getByRole("checkbox", { name: "운동하기 완료" }))
    expect(bar).toHaveAttribute("aria-valuenow", "100")
    expect(screen.getByText(/모두 끝냈어요/)).toBeInTheDocument()

    await user.click(screen.getByRole("checkbox", { name: "운동하기 완료" }))
    expect(bar).toHaveAttribute("aria-valuenow", "67")
    expect(screen.queryByText(/모두 끝냈어요/)).not.toBeInTheDocument()
  })

  it("9. 필터 탭에 개수가 표시되고, 탭 이름은 개수 없이 그대로 읽힌다", async () => {
    const { user, addTodo } = setup()
    await addTodo("청소하기")
    await addTodo("장보기")
    await user.click(screen.getByRole("checkbox", { name: "장보기 완료" }))

    expect(screen.getByRole("tab", { name: "전체" })).toHaveTextContent(
      /^전체2$/
    )
    expect(screen.getByRole("tab", { name: "진행중" })).toHaveTextContent(
      /^진행중1$/
    )
    expect(screen.getByRole("tab", { name: "완료" })).toHaveTextContent(
      /^완료1$/
    )
  })

  it("10. 필터를 바꾸거나 체크 해제·삭제해도 탭 개수는 전체 목록 기준으로 갱신된다", async () => {
    const { user, addTodo } = setup()
    const tab = (name: string) => screen.getByRole("tab", { name })
    await addTodo("청소하기")
    await addTodo("장보기")
    await addTodo("운동하기")
    await user.click(screen.getByRole("checkbox", { name: "장보기 완료" }))
    await user.click(screen.getByRole("checkbox", { name: "운동하기 완료" }))

    await user.click(tab("완료"))
    expect(tab("전체")).toHaveTextContent(/^전체3$/)
    expect(tab("진행중")).toHaveTextContent(/^진행중1$/)
    expect(tab("완료")).toHaveTextContent(/^완료2$/)

    await user.click(screen.getByRole("checkbox", { name: "장보기 완료" }))
    expect(tab("진행중")).toHaveTextContent(/^진행중2$/)
    expect(tab("완료")).toHaveTextContent(/^완료1$/)

    await user.click(screen.getByRole("button", { name: "운동하기 삭제" }))
    expect(tab("전체")).toHaveTextContent(/^전체2$/)
    expect(tab("완료")).toHaveTextContent(/^완료0$/)
  })

  it("11. 마지막 할 일을 삭제하면 진행률이 사라지고 빈 상태 안내가 다시 보인다", async () => {
    const { user, addTodo } = setup()
    await addTodo("장보기")
    expect(screen.getByRole("progressbar")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "장보기 삭제" }))

    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument()
    expect(screen.getByText("아직 할 일이 없어요")).toBeInTheDocument()
  })

  it("12. 남은 미완료 항목을 삭제해 모두 완료 상태가 되면 100%와 축하 문구가 보인다", async () => {
    const { user, addTodo } = setup()
    await addTodo("청소하기")
    await addTodo("장보기")
    await user.click(screen.getByRole("checkbox", { name: "장보기 완료" }))
    expect(screen.queryByText(/모두 끝냈어요/)).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "청소하기 삭제" }))

    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100"
    )
    expect(screen.getByText(/모두 끝냈어요/)).toBeInTheDocument()
  })
})
