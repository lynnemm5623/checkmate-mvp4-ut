import * as React from "react"
import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/store"
import { dateText, sameWeek, shiftText } from "@/data"

// 모든 점검 항목이 함께 쓰는 상세 화면. 수정할 근무 기록이 있는 항목에만 버튼이 나온다.
export function ItemScreen() {
  const { state, checklist, back, openEdit } = useStore()
  const [blocked, setBlocked] = React.useState(false)
  const item = checklist.find((i) => i.id === state.item)!
  const { record } = item
  const need = item.status === "need"
  const missing = record && (record.end ? "출근시간" : "퇴근시간")

  return (
    <>
      <AppBar title={`${item.title} 확인`} onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <div>
          <StatusBadge status={item.status} />
          <h2 className="mt-2 text-xl leading-snug font-bold">
            {!record ? item.desc : need ? `${missing}이 기록되지 않았어요` : "근무 기록이 모두 입력됐어요"}
          </h2>
          {record && need && <p className="mt-1 text-sm text-muted-foreground">이날 일한 시간이 예상 급여에서 빠져 있어요.</p>}
        </div>

        <Card>
          <CardContent>
            <h3 className="text-base font-semibold">{record ? "근무 기록" : "확인한 내용"}</h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              {item.rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-muted-foreground">{k}</dt>
                  <dd className={`text-right font-medium tabular-nums ${v === "미등록" ? "text-attention-foreground" : ""}`}>{v}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        {record && (
          <Card>
            <CardContent>
              <h3 className="text-base font-semibold">같은 주 근무 기록</h3>
              <ul className="mt-1 divide-y">
                {sameWeek(state.records, record).map((r) => (
                  <li key={r.key} className="flex justify-between gap-3 py-2.5 text-sm last:pb-0">
                    <span className="text-muted-foreground">{dateText(r.date)}</span>
                    <span className="font-medium tabular-nums">{shiftText(r)}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </Body>
      {record && (
        <BottomBar>
          {blocked && need && (
            <p role="alert" className="mb-3 flex gap-1 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {missing}을 입력해야 확인할 수 있어요.
            </p>
          )}
          <Button size="lg" variant={need ? "default" : "outline"} className="w-full" onClick={openEdit}>
            수정하기
          </Button>
          {need && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button size="lg" variant="outline" onClick={() => setBlocked(true)}>
                문제없음 확인
              </Button>
              <Button size="lg" variant="outline" onClick={back}>
                나중에 확인
              </Button>
            </div>
          )}
        </BottomBar>
      )}
    </>
  )
}
