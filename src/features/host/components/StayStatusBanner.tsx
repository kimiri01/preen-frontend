import { Alert } from 'antd'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  useHostAccommodation,
  useHostAccommodations,
} from '@/features/host/hooks/useHostQueries'
import { useStayParam } from '@/features/host/hooks/useStayParam'

/**
 * 숙소별 메뉴(객실·요금·예약)의 페이지 머리 아래에 보여 줄 공개 상태 안내.
 * 공개 중(LISTED)이면 아무것도 보여 주지 않는다. 반려·정지면 관리자가 남긴 사유도 보여 준다.
 */
export function StayStatusBanner() {
  const stayId = useStayParam()
  // 레이아웃이 이미 받아 둔 내 숙소 목록 캐시를 쓰므로 요청이 추가되지 않는다
  const { data: stays } = useHostAccommodations()
  const stay = stays?.find((s) => s.id === stayId)
  // 사유는 숙소 상세에만 있어서 반려·정지일 때만 상세를 읽는다 (객실·요금 화면은 이미 받아 둔 캐시를 쓴다)
  const hasReason =
    stay?.listingStatus === 'REJECTED' || stay?.listingStatus === 'SUSPENDED'
  const { data: detail } = useHostAccommodation(
    hasReason && stay ? stay.id : null,
  )
  const reason = hasReason ? detail?.statusReason : null
  if (!stay) return null

  const editLink = (label: string) => (
    <Link to={`/host/stays/${stay.id}/edit`} className="host-v2-banner-link">
      {label} <ArrowRight size={14} />
    </Link>
  )

  switch (stay.listingStatus) {
    case 'DRAFT':
      return (
        <Alert
          type="info"
          showIcon
          title="작성 중인 숙소예요. 판매 중 객실과 환불 규정을 등록한 뒤 심사를 요청하세요."
          action={editLink(
            stay.readyToList ? '심사 요청하기' : '준비 상태 보기',
          )}
        />
      )
    case 'PENDING':
      return (
        <Alert
          type="warning"
          showIcon
          title="심사 중이라 게스트 검색에 노출되지 않아요. 승인되면 바로 판매가 시작돼요."
        />
      )
    case 'REJECTED':
      return (
        <Alert
          type="error"
          showIcon
          title="반려된 숙소입니다. 숙소 정보를 수정한 뒤 재심사를 요청하세요."
          description={reason ? `반려 사유: ${reason}` : undefined}
          action={editLink('수정 후 재심사')}
        />
      )
    case 'HIDDEN':
      return (
        <Alert
          type="info"
          showIcon
          title="숨김 상태라 게스트 검색에 노출되지 않아요."
          action={editLink('다시 공개하기')}
        />
      )
    case 'SUSPENDED':
      return (
        <Alert
          type="error"
          showIcon
          title="관리자가 판매를 정지한 숙소예요. 정지가 풀리면 숨김 상태로 돌아가고, 확인 후 다시 공개할 수 있어요."
          description={reason ? `정지 사유: ${reason}` : undefined}
        />
      )
    default:
      return null
  }
}
