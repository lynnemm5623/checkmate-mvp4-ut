import * as React from "react"
import { INITIAL_RECORDS, buildChecklist, taskResult, type CheckId, type CheckItem, type Shift, type WorkRecord } from "@/data"

export type Screen = "home" | "salary" | "pay" | "check" | "item" | "edit"

interface AppState {
  stack: Screen[]
  records: WorkRecord[] // 새로고침하면 초기 상태로 돌아간다
  item: CheckId
  drafts: Record<string, Shift> // 저장하지 않은 입력값. 화면을 나갔다 와도 유지
}

const initial: AppState = { stack: ["home"], records: INITIAL_RECORDS, item: "attendance", drafts: {} }

// 확인 필요 항목을 위에 두고, 해결된 뒤에도 순서를 바꾸지 않는다
const ORDER = buildChecklist(INITIAL_RECORDS)
  .sort((a, b) => Number(b.status === "need") - Number(a.status === "need"))
  .map((i) => i.id)

export interface ToastData {
  msg: string
  action?: { label: string; onClick: () => void }
}

interface Store {
  state: AppState
  screen: Screen
  checklist: CheckItem[]
  back: () => void
  goHome: () => void
  openSalary: () => void // 하단 급여 탭
  openPay: () => void // 예상 급여 상세
  openCheck: () => void
  openItem: (id: CheckId) => void
  openEdit: () => void
  patchDraft: (record: WorkRecord, patch: Partial<Shift>) => void
  saveRecord: (key: string, shift: Shift, message?: string) => void
  toast: (msg: string) => void
  dismissToast: () => void
  toastData: ToastData | null
}

const Ctx = React.createContext<Store | null>(null)

const pop = (s: AppState): AppState => (s.stack.length > 1 ? { ...s, stack: s.stack.slice(0, -1) } : s)
const push = (screen: Screen) => (s: AppState): AppState => ({ ...s, stack: [...s.stack, screen] })
const toCheck = (stack: Screen[]) => stack.slice(0, stack.indexOf("check") + 1)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState(initial)
  const [toastData, setToast] = React.useState<ToastData | null>(null)
  const timer = React.useRef(0)
  const screen = state.stack[state.stack.length - 1]

  // 휴대폰의 뒤로가기로 페이지를 벗어나지 않도록 앱 안에서 처리
  React.useEffect(() => {
    const guard = () => {
      try {
        history.pushState({ ut: true }, "")
      } catch {
        // 기록 조작이 막힌 환경에서는 화면 안의 뒤로가기만 사용
      }
    }
    const onPop = () => {
      setState(pop)
      guard()
    }
    guard()
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  // 진행자·분석 도구용 기록: 화면마다 주소의 # 뒤가 바뀐다.
  // 체크리스트는 미확정이면 #check, 다른 시간으로 확정하면 #check-1, 과업에 성공하면 #check-2
  const result = screen === "check" ? taskResult(state.records) : null
  React.useEffect(() => {
    const name = result ? (result === "success" ? "check-2" : "check-1") : screen === "item" ? `item-${state.item}` : screen
    try {
      history.replaceState({ ut: true }, "", `#${name}`)
    } catch {
      // 주소를 바꿀 수 없는 환경에서는 아래 기록만 사용
    }
    const w = window as unknown as { __ut?: { path: string[]; completedAt: string | null } }
    const log = (w.__ut ??= { path: [], completedAt: null })
    if (log.path[log.path.length - 1] !== name) log.path.push(name)
    if (result === "success") log.completedAt ??= new Date().toISOString()
  }, [screen, state.item, result])

  const checklist = React.useMemo(() => {
    const rank = (i: CheckItem) => (ORDER.includes(i.id) ? ORDER.indexOf(i.id) : ORDER.length)
    return buildChecklist(state.records).sort((a, b) => rank(a) - rank(b))
  }, [state.records])

  const toast = (msg: string) => {
    setToast({ msg })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2600)
  }

  const store: Store = {
    state,
    screen,
    checklist,
    back: () => setState(pop),
    goHome: () => setState((s) => ({ ...s, stack: ["home"] })),
    openSalary: () => setState((s) => ({ ...s, stack: ["home", "salary"] })),
    openPay: () => setState(push("pay")),
    openCheck: () => setState(push("check")),
    openItem: (item) => setState((s) => push("item")({ ...s, item })),
    openEdit: () => setState(push("edit")),
    patchDraft: (r, patch) =>
      setState((s) => {
        const base = s.drafts[r.key] ?? { start: r.start, end: r.end, overnight: r.overnight }
        return { ...s, drafts: { ...s.drafts, [r.key]: { ...base, ...patch } } }
      }),
    saveRecord: (key, shift, message = "근무 기록이 수정됐어요.") => {
      setState((s) => {
        const { [key]: _, ...drafts } = s.drafts
        return {
          ...s,
          drafts,
          records: s.records.map((r) => (r.key === key ? { ...r, ...shift, edited: true } : r)),
          stack: toCheck(s.stack),
        }
      })
      toast(message)
    },
    toastData,
    toast,
    dismissToast: () => {
      window.clearTimeout(timer.current)
      setToast(null)
    },
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore() {
  const s = React.useContext(Ctx)
  if (!s) throw new Error("StoreProvider 필요")
  return s
}
