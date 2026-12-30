import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { AppBar, Body, BottomBar, FrameContext } from "@/components/shell"
import { ShiftFields } from "@/components/shift-fields"
import { useStore } from "@/store"
import { dateText, editBase, hoursText, isUnconfirmed, paidMinutes, plannedTimes, sameShift, shiftText, validateRecord } from "@/data"

export function EditScreen() {
  const { state, checklist, back, patchDraft, saveRecord } = useStore()
  const frame = React.useContext(FrameContext)
  const [submitted, setSubmitted] = React.useState(false)
  const [asking, setAsking] = React.useState(false)
  const record = checklist.find((i) => i.id === state.item)!.record!
  const shift = state.drafts[record.key] ?? editBase(record)
  const planned = isUnconfirmed(record) ? plannedTimes(record.date) : null // 미확정 기록에만 예정 시간을 불러온다

  // 누락은 저장을 눌렀을 때, 시각 순서 오류는 둘 다 입력한 즉시 알린다
  const invalid = validateRecord(shift, record.breakMin)
  const error = submitted || (shift.start && shift.end) ? invalid : null

  const save = () => {
    setSubmitted(true)
    if (invalid) return
    // 예정 시간 그대로면 바로 저장하지 않고 확정할지 묻는다
    if (planned && sameShift(shift, planned)) setAsking(true)
    else saveRecord(record.key, shift, "edit")
  }

  return (
    <>
      <AppBar title="근무 기록 수정" onBack={back} />
      <Body className="space-y-4 bg-neutral-50 pt-4">
        <Card>
          <CardContent>
            <p className="text-xs text-muted-foreground">근무 날짜</p>
            <h2 className="mt-0.5 text-xl font-bold">{dateText(record.date)}</h2>
            {planned && <p className="mt-1 text-sm text-muted-foreground">예정된 근무시간을 불러왔어요.</p>}
            <div className="mt-4">
              <ShiftFields target={dateText(record.date)} shift={shift} error={error} onChange={(p) => patchDraft(record, p)} />
            </div>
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

      <Sheet open={asking} onOpenChange={setAsking}>
        <SheetContent container={frame}>
          <SheetHeader className="pr-12">
            <SheetTitle>예정된 근무시간과 같아요</SheetTitle>
            <SheetDescription className="tabular-nums">
              {dateText(record.date)} {shiftText(shift)}
              <br />
              이 시간으로 확정할까요?
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-2 p-5 pt-2 pb-7">
            <Button size="lg" onClick={() => saveRecord(record.key, shift, "confirm")}>
              이 시간으로 확정
            </Button>
            <Button size="lg" variant="outline" onClick={() => setAsking(false)}>
              시간 수정하기
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
