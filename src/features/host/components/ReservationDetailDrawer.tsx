import { Descriptions, Drawer, Tag } from 'antd'
import { AsyncView } from '@/common/components/StatusViews'
import { nightsBetween } from '@/common/utils/date'
import { formatDateTime, formatShortDate } from '@/common/utils/format'
import { hostErrorMessages } from '@/features/host/errorMessages'
import { useHostReservation } from '@/features/host/hooks/useHostQueries'
import {
  REFUND_STATUS_TAG,
  RESERVATION_STATUS_TAG,
} from '@/features/host/utils/stay'

const won = (value: number) => `${Math.round(value).toLocaleString('ko-KR')}원`

/** 예약 목록에서 고른 예약의 상세 (게스트 연락처·요금 내역) */
export function ReservationDetailDrawer({
  reservationNo,
  onClose,
}: {
  reservationNo: string | null
  onClose: () => void
}) {
  const query = useHostReservation(reservationNo)
  const detail = query.data

  return (
    <Drawer
      open={reservationNo !== null}
      onClose={onClose}
      title="예약 상세"
      size={480}
    >
      <AsyncView
        isPending={query.isPending}
        isError={query.isError}
        error={query.error}
        errorMessages={hostErrorMessages}
        onRetry={() => void query.refetch()}
      >
        {detail && (
          <>
            <Descriptions
              column={1}
              bordered
              size="small"
              items={[
                { label: '예약번호', children: detail.reservationNo },
                {
                  label: '상태',
                  children: (
                    <Tag
                      color={RESERVATION_STATUS_TAG[detail.status].color}
                      variant="filled"
                    >
                      {RESERVATION_STATUS_TAG[detail.status].label}
                    </Tag>
                  ),
                },
                { label: '숙소', children: detail.accommodationName },
                { label: '객실', children: detail.roomName },
                {
                  label: '일정',
                  children: `${formatShortDate(detail.checkIn)} – ${formatShortDate(detail.checkOut)} · ${nightsBetween(detail.checkIn, detail.checkOut)}박`,
                },
                { label: '인원', children: `${detail.guestCount}명` },
                { label: '예약자', children: detail.guestName },
                { label: '연락처', children: detail.guestPhone },
                {
                  label: '예약일시',
                  children: formatDateTime(detail.createdAt),
                },
                ...(detail.cancelledAt
                  ? [
                      {
                        label: '취소일시',
                        children: formatDateTime(detail.cancelledAt),
                      },
                    ]
                  : []),
              ]}
            />

            <h4 className="host-v2-section-title">요금 내역</h4>
            <Descriptions
              column={1}
              size="small"
              items={[
                ...detail.priceItems.map((item, index) => ({
                  key: index,
                  label: item.name,
                  children: won(item.amount),
                })),
                {
                  key: 'total',
                  label: <strong>결제 금액</strong>,
                  children: <strong>{won(detail.totalPrice)}</strong>,
                },
              ]}
            />

            {detail.refund && (
              <>
                <h4 className="host-v2-section-title">환불</h4>
                <Descriptions
                  column={1}
                  size="small"
                  items={[
                    {
                      label: '환불 금액',
                      children: won(detail.refund.refundAmount),
                    },
                    {
                      label: '위약금',
                      children: won(detail.refund.penaltyAmount),
                    },
                    {
                      label: '상태',
                      children: (
                        <Tag
                          color={REFUND_STATUS_TAG[detail.refund.status].color}
                          variant="filled"
                        >
                          {REFUND_STATUS_TAG[detail.refund.status].label}
                        </Tag>
                      ),
                    },
                    ...(detail.refund.refundedAt
                      ? [
                          {
                            label: '환불일시',
                            children: formatDateTime(detail.refund.refundedAt),
                          },
                        ]
                      : []),
                  ]}
                />
              </>
            )}
          </>
        )}
      </AsyncView>
    </Drawer>
  )
}
