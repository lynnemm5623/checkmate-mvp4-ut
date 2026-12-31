import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/store"
import { cn } from "@/lib/utils"
import { dateText, shiftText, timeDiffs, type CheckItem, type Shift, type WorkRecord } from "@/data"

export function ItemScreen() {
  const { state, checklist } = useStore()
  const item = checklist.find((i) => i.id === state.item)!
  return item.record ? <RecordDetail item={item} record={item.record} /> : <BasisDetail item={item} />
}

function Rows({ rows }: { rows: CheckItem["rows"] }) {
  return (
    <dl className="mt-3 space-y-2.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <dt className="shrink-0 text-muted-foreground">{k}</dt>
          <dd className="text-right font-medium tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

// 확인 근거만 보여주는 읽기 전용 상세
function BasisDetail({ item }: { item: CheckItem }) {
  const { back } = useStore()
  return (
    <>
      <AppBar title={`${item.title} 확인`} onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <div>
          <StatusBadge status={item.status} />
          <h2 className="mt-2 text-xl leading-snug font-bold">{item.desc}</h2>
        </div>
        <Card>
          <CardContent>
            <h3 className="text-base font-semibold">확인한 내용</h3>
            <Rows rows={item.rows} />
          </CardContent>
        </Card>
      </Body>
    </>
  )
}

function TimeBox({ label, shift, className }: { label: string; shift: Shift; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-2 rounded-lg border px-3 py-3", className)}>
      <dt className="text-xs tracking-tight text-muted-foreground">{label}</dt>
      <dd className="shrink-0 text-base font-semibold tabular-nums">{shiftText(shift)}</dd>
    </div>
  )
}

// 예정 근무시간과 자동 감지된 출퇴근시간을 비교하는 상세
function RecordDetail({ item, record }: { item: CheckItem; record: WorkRecord }) {
  const { back, openEdit } = useStore()
  const need = item.status === "need"
  const diffs = need && record.detected ? timeDiffs(record.planned, record.detected) : []

  return (
    <>
      <AppBar title="실제 근무 기록 확인" onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <div>
          <StatusBadge status={item.status} />
          <h2 className="mt-2 text-xl leading-snug font-bold">{need ? "예정과 다른 출퇴근 기록이 있어요." : "실제 근무시간이 확정됐어요"}</h2>
          {need && <p className="mt-1 text-sm text-muted-foreground">실제로 일한 시간과 같은지 확인해 주세요.</p>}
        </div>

        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">근무 날짜</p>
            <h3 className="mt-0.5 text-base font-semibold">{dateText(record.date)}</h3>
            <dl className="mt-4 space-y-2">
              <TimeBox label="예정 근무시간" shift={record.planned} className="border-transparent bg-muted" />
              {record.detected && <TimeBox label="자동 감지된 출퇴근시간" shift={record.detected} />}
              {!need && <TimeBox label="확정한 실제 근무시간" shift={record} className="border-foreground" />}
            </dl>
            {diffs.length > 0 && (
              <ul className="mt-4 space-y-1.5 text-sm font-medium text-attention-foreground">
                {diffs.map((d) => (
                  <li key={d} className="flex gap-1.5">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    {d}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </Body>

      <BottomBar>
        {need ? (
          <div className="grid gap-2">
            <Button size="lg" onClick={openEdit}>
              근무시간 확인하기
            </Button>
            <Button size="lg" variant="outline" onClick={back}>
              나중에 확인
            </Button>
          </div>
        ) : (
          <Button size="lg" variant="outline" className="w-full" onClick={openEdit}>
            수정하기
          </Button>
        )}
      </BottomBar>
    </>
  )
}
