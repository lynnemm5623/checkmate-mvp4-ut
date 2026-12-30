import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AppBar, Body, BottomBar } from "@/components/shell"
import { ShiftFields } from "@/components/shift-fields"
import { useStore } from "@/store"
import { dateText, hoursText, paidMinutes, validateRecord } from "@/data"

export function EditScreen() {
  const { state, checklist, back, patchDraft, saveRecord } = useStore()
  const [submitted, setSubmitted] = React.useState(false)
  const record = checklist.find((i) => i.id === state.item)!.record!
  const shift = state.drafts[record.key] ?? { start: record.start, end: record.end, overnight: record.overnight }

  // 누락은 저장을 눌렀을 때, 시각 순서 오류는 둘 다 입력한 즉시 알린다
  const invalid = validateRecord(shift, record.breakMin)
  const error = submitted || (shift.start && shift.end) ? invalid : null

  const save = () => {
    setSubmitted(true)
    if (!invalid) saveRecord(record.key, shift, "edit")
  }

  return (
    <>
      <AppBar title="근무 기록 수정" onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">근무 날짜</p>
            <h2 className="mt-0.5 mb-4 text-xl font-bold">{dateText(record.date)}</h2>
            <ShiftFields target={dateText(record.date)} shift={shift} error={error} onChange={(p) => patchDraft(record, p)} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <dl className="space-y-2.5 text-sm" aria-live="polite">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">휴게시간</dt>
                <dd className="font-medium">{record.breakMin === null ? "미등록" : hoursText(record.breakMin)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-muted-foreground">총 근무시간 (휴게시간 제외)</dt>
                <dd className="text-base font-semibold tabular-nums">{invalid ? "-" : hoursText(paidMinutes(shift, record.breakMin))}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </Body>
      <BottomBar>
        <Button size="lg" className="w-full" onClick={save}>
          수정 내용 저장
        </Button>
      </BottomBar>
    </>
  )
}
