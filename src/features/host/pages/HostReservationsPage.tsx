import { useState } from 'react'
import { Alert, Button, Input, Segmented, Table, Tag } from 'antd'
import type { TableColumnsType } from 'antd'
import { NotFoundView } from '@/common/components/Screens'
import { getErrorMessage } from '@/common/http'
import { nightsBetween } from '@/common/utils/date'
import { formatShortDate } from '@/common/utils/format'
import { HostPageHeader } from '@/features/host/components/HostPageHeader'
import { ReservationDetailDrawer } from '@/features/host/components/ReservationDetailDrawer'
import { StayStatusBanner } from '@/features/host/components/StayStatusBanner'
import { hostErrorMessages } from '@/features/host/errorMessages'
import {
  useHostAccommodations,
  useHostReservations,
} from '@/features/host/hooks/useHostQueries'
import { useStayParam } from '@/features/host/hooks/useStayParam'
import type {
  HostReservationStatus,
  HostReservationSummary,
} from '@/features/host/types'
import { RESERVATION_STATUS_TAG } from '@/features/host/utils/stay'

const PAGE_SIZE = 20
type StatusFilter = 'ALL' | HostReservationStatus

export function HostReservationsPage() {
  const stayId = useStayParam()
  if (stayId === null) return <NotFoundView />
  // 숙소를 바꾸면 필터·페이지를 처음부터 다시 시작한다
  return <ReservationsView key={stayId} stayId={stayId} />
}

function ReservationsView({ stayId }: { stayId: number }) {
  const stays = useHostAccommodations()
  const stayName = stays.data?.find((stay) => stay.id === stayId)?.name

  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(0)
  const [openedId, setOpenedId] = useState<number | null>(null)

  const query = useHostReservations({
    accommodationId: stayId,
    status: status === 'ALL' ? undefined : status,
    from: from || undefined,
    to: to || undefined,
    page,
    size: PAGE_SIZE,
  })

  // 필터가 바뀌면 첫 페이지부터 다시 본다
  const changeFilter = (apply: () => void) => {
    apply()
    setPage(0)
  }

  const columns: TableColumnsType<HostReservationSummary> = [
    {
      title: '예약자',
      render: (_, item) => (
        <div className="host-v2-cell-stack">
          <strong>{item.guestName}</strong>
          <small>{item.reservationNo}</small>
        </div>
      ),
    },
    { title: '객실', dataIndex: 'roomName' },
    {
      title: '체크인',
      dataIndex: 'checkIn',
      render: (date: string) => formatShortDate(date),
    },
    {
      title: '체크아웃',
      render: (_, item) =>
        `${formatShortDate(item.checkOut)} · ${nightsBetween(item.checkIn, item.checkOut)}박`,
    },
    {
      title: '인원',
      dataIndex: 'guestCount',
      render: (count: number) => `${count}명`,
    },
    {
      title: '결제 금액',
      dataIndex: 'totalPrice',
      align: 'right',
      render: (price: number) =>
        `${Math.round(price).toLocaleString('ko-KR')}원`,
    },
    {
      title: '상태',
      dataIndex: 'status',
      render: (value: HostReservationStatus) => (
        <Tag color={RESERVATION_STATUS_TAG[value].color} variant="filled">
          {RESERVATION_STATUS_TAG[value].label}
        </Tag>
      ),
    },
  ]

  return (
    <div className="host-v2-page">
      <HostPageHeader
        crumbs={[
          { label: '내 숙소', to: '/host/stays' },
          ...(stayName
            ? [{ label: stayName, to: `/host/stays/${stayId}/edit` }]
            : []),
          { label: '예약 관리' },
        ]}
        title="예약 관리"
        description={`${stayName ?? '이 숙소'}로 들어온 예약을 확인하세요. 행을 누르면 상세를 볼 수 있어요.`}
      />
      <StayStatusBanner />

      <div className="host-v2-toolbar">
        <Segmented<StatusFilter>
          value={status}
          onChange={(value) => changeFilter(() => setStatus(value))}
          options={[
            { value: 'ALL', label: '전체' },
            ...(
              Object.keys(RESERVATION_STATUS_TAG) as HostReservationStatus[]
            ).map((value) => ({
              value,
              label: RESERVATION_STATUS_TAG[value].label,
            })),
          ]}
        />
        <div className="host-v2-date-filter">
          <span>체크인</span>
          <Input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) =>
              changeFilter(() => setFrom(event.target.value))
            }
            aria-label="체크인 시작일"
          />
          <span>~</span>
          <Input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => changeFilter(() => setTo(event.target.value))}
            aria-label="체크인 종료일"
          />
        </div>
      </div>

      {query.isError && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(query.error, hostErrorMessages)}
          action={<Button type="link" size="small" onClick={() => void query.refetch()}>다시 시도</Button>}
        />
      )}

      <Table<HostReservationSummary>
        rowKey="id"
        columns={columns}
        dataSource={query.data?.content ?? []}
        loading={query.isFetching}
        onRow={(item) => ({
          onClick: () => setOpenedId(item.id),
          className: 'host-v2-clickable-row',
        })}
        pagination={{
          current: page + 1,
          pageSize: PAGE_SIZE,
          total: query.data?.totalElements ?? 0,
          showSizeChanger: false,
          onChange: (next) => setPage(next - 1),
        }}
        locale={{ emptyText: '조건에 맞는 예약이 없어요.' }}
      />

      <ReservationDetailDrawer
        reservationId={openedId}
        onClose={() => setOpenedId(null)}
      />
    </div>
  )
}
