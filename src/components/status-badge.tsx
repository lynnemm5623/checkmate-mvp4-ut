import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { CheckItem } from "@/data"

// 색은 확인 필요 상태에만 쓴다
export function StatusBadge({ status }: { status: CheckItem["status"] }) {
  return status === "need" ? (
    <Badge variant="attention">확인 필요</Badge>
  ) : (
    <Badge variant="secondary">
      <Check /> 확인 완료
    </Badge>
  )
}
