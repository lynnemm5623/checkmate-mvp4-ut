import { ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { AppBar, Body } from "@/components/shell"
import { CardButton } from "@/components/card-button"
import { StatusBadge } from "@/components/status-badge"
import { useStore } from "@/store"
import { PERIOD_TEXT } from "@/data"

export function CheckScreen() {
  const { checklist, back, openItem } = useStore()
  const total = checklist.length
  const done = checklist.filter((i) => i.status === "done").length
  const percent = Math.round((done / total) * 100)

  return (
    <>
      <AppBar title="급여 사전점검" onBack={back} />
      <Body className="bg-neutral-50 pt-4">
        <h2 className="text-xl leading-snug font-bold">급여 지급 전 확인해 주세요</h2>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">급여 산정 기간 {PERIOD_TEXT}</p>

        <Card className="mt-4">
          <CardContent>
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">점검 진행률</span>
              <span className="font-semibold tabular-nums">{percent}%</span>
            </div>
            <Progress value={percent} aria-label="점검 진행률" className="mt-2" />
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center" aria-live="polite">
              {[
                ["전체", total],
                ["확인 완료", done],
                ["확인 필요", total - done],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-muted py-3">
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{v}개</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <h3 className="mt-6 mb-2 px-1 text-sm font-semibold">점검 항목</h3>
        <ul className="space-y-2">
          {checklist.map((i) => (
            <li key={i.id}>
              <CardButton
                onClick={() => openItem(i.id)}
                className={i.status === "need" ? "border-attention/40 bg-attention-soft py-4 group-active:bg-attention-soft" : "py-4"}
              >
                <CardContent className="flex items-center gap-2 pr-4">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold">{i.title}</span>
                      <StatusBadge status={i.status} />
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground tabular-nums">{i.desc}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </CardContent>
              </CardButton>
            </li>
          ))}
        </ul>
      </Body>
    </>
  )
}
