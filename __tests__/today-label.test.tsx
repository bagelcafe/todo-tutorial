import { render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import { TodayLabel } from "@/components/todo-app"

describe("TodayLabel", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("브라우저의 현재 날짜를 '월 일 요일' 형식으로 보여 준다", () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date(2026, 11, 9, 10, 0))

    render(<TodayLabel />)

    expect(screen.getByText("12월 9일 수요일")).toBeInTheDocument()
  })
  it("서버 렌더에서는 날짜를 출력하지 않는다 (빌드 시점 날짜가 박히지 않도록)", () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    vi.setSystemTime(new Date(2026, 11, 9, 10, 0))

    const html = renderToString(<TodayLabel />)

    expect(html).not.toMatch(/12월|9일|수요일/)
  })
})
