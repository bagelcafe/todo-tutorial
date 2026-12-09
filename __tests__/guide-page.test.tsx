import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import GuidePage from "@/app/guide/page"
import HomePage from "@/app/page"

describe("사용법 페이지", () => {
  it("제목과 기능 안내 항목을 순서대로 보여 준다", () => {
    render(<GuidePage />)

    expect(
      screen.getByRole("heading", { level: 1, name: "사용법" })
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((h) => h.textContent)
    ).toEqual([
      "할 일 추가",
      "완료 표시",
      "내용 수정",
      "삭제",
      "필터",
      "진행 상태 아이콘",
      "저장",
    ])
  })

  it("수정 항목에 Enter·Esc 사용법을 안내한다", () => {
    render(<GuidePage />)

    const edit = screen
      .getByRole("heading", { name: "내용 수정" })
      .closest("li")!
    expect(within(edit).getByText("더블클릭", { exact: false })).toBeInTheDocument()
    expect(within(edit).getByText("Enter")).toBeInTheDocument()
    expect(within(edit).getByText("Esc")).toBeInTheDocument()
  })

  it("할 일 목록으로 돌아가는 링크가 '/'를 가리킨다", () => {
    render(<GuidePage />)

    expect(
      screen.getByRole("link", { name: "할 일 목록으로" })
    ).toHaveAttribute("href", "/")
  })

  it("홈 화면에 사용법 페이지로 가는 링크가 있다", () => {
    render(<HomePage />)

    expect(screen.getByRole("link", { name: "사용법" })).toHaveAttribute(
      "href",
      "/guide"
    )
  })
})
