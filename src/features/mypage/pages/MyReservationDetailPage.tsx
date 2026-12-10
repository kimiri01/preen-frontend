import { useParams } from 'react-router-dom'
import { formatFullDate } from '@/common/utils/format'
import { MyPageMenu } from '@/features/mypage/components/MyPageMenu'
import {
  MyReservationDetail,
  useReservation,
} from '@/features/reservation/public'
import '@/features/mypage/mypage.css'

/** 마이페이지 "예약 내역"의 예약 상세. 제목은 위에, 왼쪽 메뉴와 예약 상세는 아래에 보여 준다. */
export function MyReservationDetailPage() {
  const params = useParams()
  const id = Number(params.id)
  const valid = Number.isInteger(id) && id > 0
  // 본문(MyReservationDetail)과 같은 query라 요청은 한 번만 간다
  const { data: reservation } = useReservation(valid ? id : undefined)
  const isCompleted = reservation?.status === 'COMPLETED'

  return (
    <main className="mypage">
      <div className="mypage-heading">
        <h2>{isCompleted ? '이용 완료 예약 상세' : '예약 상세'}</h2>
        {reservation && (
          <p className="muted">
            {isCompleted
              ? '본인이 이용 완료한 예약에서만 숙소에 어울리는 한 곡을 남길 수 있어요.'
              : `예약번호 ${reservation.reservationNo} · ${formatFullDate(reservation.createdAt)} 예약`}
          </p>
        )}
      </div>

      <div className="mypage-layout">
        <MyPageMenu active="reservations" />

        <section className="mypage-content">
          <MyReservationDetail />
        </section>
      </div>
    </main>
  )
}
