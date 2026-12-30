import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/store"
import { dateText, dayOf, plannedTimes, recentSameDay, shiftText, type CheckItem, type WorkRecord } from "@/data"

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

// 예정 근무일정과 비교해 실제 근무시간을 확정하는 상세
function RecordDetail({ item, record }: { item: CheckItem; record: WorkRecord }) {
  const { state, back, openEdit, saveRecord } = useStore()
  const need = item.status === "need"
  const planned = plannedTimes(record.date)
  const recent = recentSameDay(state.records, record)

  return (
    <>
      <AppBar title="근무시간 확인" onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <div>
          <StatusBadge status={item.status} />
          <h2 className="mt-2 text-xl leading-snug font-bold">{need ? "실제 근무시간을 확인해 주세요" : "실제 근무시간이 확정됐어요"}</h2>
          {need && <p className="mt-1 text-sm text-muted-foreground">예정된 시간과 실제로 일한 시간이 같았나요?</p>}
        </div>

        <Card>
          <CardContent>
            <h3 className="text-base font-semibold">예정 근무일정</h3>
            <Rows rows={item.rows} />
            <Separator className="my-4" />
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">근무 기록 상태</dt>
                <dd>{need ? <Badge variant="attention">미확정</Badge> : <Badge variant="secondary">확정</Badge>}</dd>
              </div>
              {!need && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">실제 근무시간</dt>
                  <dd className="font-medium tabular-nums">{shiftText(record)}</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>

        {/* 참고용 기록. 누를 수 없고 근무시간 입력에 영향을 주지 않는다 */}
        {need && recent.length > 0 && (
          <Card>
            <CardContent>
              <h3 className="text-base font-semibold">최근 {dayOf(record.date)}요일 근무 기록</h3>
              <ul className="mt-1 divide-y">
                {recent.map((r) => (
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

      <BottomBar>
        {need ? (
          // 두 선택지는 같은 스타일로 두어 어느 쪽도 유도하지 않는다
          <div className="grid gap-2">
            {planned && (
              <Button size="lg" variant="outline" onClick={() => saveRecord(record.key, planned, "근무시간이 확정됐어요.")}>
                예정대로 근무했어요
              </Button>
            )}
            <Button size="lg" variant="outline" onClick={openEdit}>
              다르게 근무했어요
            </Button>
            <Button variant="ghost" className="h-11 text-muted-foreground" onClick={back}>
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
