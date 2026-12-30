import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { CheckStatus } from "@/data"

// 색은 확인 필요에만, 체크 아이콘은 사용자가 직접 처리한 확인 완료에만 쓴다
export function StatusBadge({ status }: { status: CheckStatus }) {
  if (status === "need") return <Badge variant="attention">확인 필요</Badge>
  if (status === "clear") return <Badge variant="secondary">이상 없음</Badge>
  return (
    <Badge variant="secondary">
      <Check /> 확인 완료
    </Badge>
  )
}
