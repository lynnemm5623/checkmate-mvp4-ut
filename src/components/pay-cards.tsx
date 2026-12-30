import { ChevronRight, ClipboardCheck, Wallet, type LucideIcon } from "lucide-react"
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CardButton } from "@/components/card-button"
import { useStore } from "@/store"
import { PERIOD, calcPay, won } from "@/data"

// 홈과 급여 탭이 함께 쓰는 카드. 두 곳의 내용과 이동할 화면이 항상 같다.

function LinkHeader({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <CardHeader className="flex-row items-center justify-between">
      <CardTitle className="flex items-center gap-2 text-base">
        <Icon className="size-4" /> {title}
      </CardTitle>
      <ChevronRight className="size-4 text-muted-foreground" />
    </CardHeader>
  )
}

export function PayCard() {
  const { state, openPay } = useStore()
  return (
    <CardButton onClick={openPay}>
      <LinkHeader icon={Wallet} title={`${PERIOD.from.getMonth() + 1}월 예상 급여`} />
      <CardContent>
        <p className="text-3xl font-bold tracking-tight tabular-nums">{won(calcPay(state.records).total)}</p>
        <p className="mt-1 text-sm text-muted-foreground">등록된 근무 기록을 기준으로 계산했어요.</p>
      </CardContent>
    </CardButton>
  )
}

// 점검이 필요한 기록이 있는지는 카드에서 미리 알려주지 않는다
export function CheckCard() {
  const { openCheck } = useStore()
  return (
    <CardButton onClick={openCheck}>
      <LinkHeader icon={ClipboardCheck} title="급여 사전점검" />
      <CardContent>
        <p className="text-sm text-muted-foreground">근로조건과 근무 기록을 점검해요.</p>
      </CardContent>
    </CardButton>
  )
}
