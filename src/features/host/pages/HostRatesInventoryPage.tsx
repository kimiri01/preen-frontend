import { useEffect, useState } from 'react'
import { Alert, Button, Select, Space } from 'antd'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PencilLine,
  SquareCheck,
} from 'lucide-react'
import { NotFoundView } from '@/common/components/Screens'
import { QueryPage } from '@/common/components/QueryPage'
import { EmptyState } from '@/common/components/StatusViews'
import { getErrorMessage } from '@/common/http'
import { monthRange, shiftMonth, todayKst } from '@/common/utils/date'
import { HostPageHeader } from '@/features/host/components/HostPageHeader'
import { InventoryEditModal } from '@/features/host/components/InventoryEditModal'
import type { InventoryRange } from '@/features/host/components/InventoryEditModal'
import { RateCalendar } from '@/features/host/components/RateCalendar'
import { RateDayPanel } from '@/features/host/components/RateDayPanel'
import { StayStatusBanner } from '@/features/host/components/StayStatusBanner'
import { hostErrorMessages } from '@/features/host/errorMessages'
import {
  useHostAccommodation,
  useRoomInventories,
} from '@/features/host/hooks/useHostQueries'
import { useStayParam } from '@/features/host/hooks/useStayParam'
import type { HostAccommodationDetail } from '@/features/host/types'

const shortDate = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}`
const monthLabel = (month: string) =>
  `${month.slice(0, 4)}년 ${Number(month.slice(5, 7))}월`

export function HostRatesInventoryPage() {
  const stayId = useStayParam()
  const query = useHostAccommodation(stayId)

  if (stayId === null) return <NotFoundView />
  return (
    <QueryPage
      query={query}
      errorMessages={hostErrorMessages}
      frame={(content) => content}
      notFound={<NotFoundView title="숙소를 찾을 수 없습니다" />}
    >
      {(stay) => <RatesView key={stay.id} stay={stay} />}
    </QueryPage>
  )
}

function RatesView({ stay }: { stay: HostAccommodationDetail }) {
  const today = todayKst()
  const thisMonth = today.slice(0, 7)
  const [month, setMonth] = useState(thisMonth)
  const { first, last } = monthRange(month)

  // 판매 중인 객실을 먼저 보여 준다
  const [roomId, setRoomId] = useState(
    () =>
      (stay.rooms.find((room) => room.status === 'ACTIVE') ?? stay.rooms[0])
        ?.id,
  )
  const room =
    stay.rooms.find((item) => item.id === roomId) ?? stay.rooms[0] ?? null

  const [selection, setSelection] = useState<InventoryRange | null>(null)
  const [dragging, setDragging] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const [result] = useRoomInventories(room ? [room.id] : [], first, last)
  const inventories = result?.data

  // 드래그는 달력 밖에서 마우스를 떼도 끝나야 한다
  useEffect(() => {
    if (!dragging) return
    const stop = () => setDragging(false)
    window.addEventListener('mouseup', stop)
    return () => window.removeEventListener('mouseup', stop)
  }, [dragging])

  const changeRoom = (nextId: number) => {
    setRoomId(nextId)
    setSelection(null)
  }
  const changeMonth = (nextMonth: string) => {
    setMonth(nextMonth)
    setSelection(null)
  }

  const pressDate = (date: string) => {
    if (!room || date < today) return
    setSelection({ roomId: room.id, startDate: date, endDate: date })
    setDragging(true)
  }
  const enterDate = (date: string) => {
    if (!dragging || !selection || date < today) return
    setSelection({ ...selection, endDate: date })
  }

  // 드래그 방향과 상관없이 앞 날짜가 시작일
  const range = selection && {
    roomId: selection.roomId,
    startDate:
      selection.startDate <= selection.endDate
        ? selection.startDate
        : selection.endDate,
    endDate:
      selection.startDate <= selection.endDate
        ? selection.endDate
        : selection.startDate,
  }
  const isSelected = (date: string) =>
    range !== null && date >= range.startDate && date <= range.endDate
  const rangeInventories =
    range && inventories
      ? inventories.filter(
          (item) =>
            item.stayDate >= range.startDate && item.stayDate <= range.endDate,
        )
      : []

  return (
    <div className="host-v2-page">
      <HostPageHeader
        crumbs={[
          { label: '내 숙소', to: '/host/stays' },
          { label: stay.name, to: `/host/stays/${stay.id}/edit` },
          { label: '요금 및 재고' },
        ]}
        title="요금 및 재고"
        description="객실을 고르고 날짜를 눌러 판매 요금과 남은 객실 수를 바꾸세요. 드래그하면 연속된 날짜에 한 번에 적용돼요."
        extra={
          <Button
            color="default"
            variant="solid"
            icon={<PencilLine size={16} />}
            disabled={stay.rooms.length === 0}
            onClick={() => setModalOpen(true)}
          >
            기간 일괄 수정
          </Button>
        }
      />
      <StayStatusBanner />

      {!room ? (
        <EmptyState
          title="등록된 객실이 없어요"
          description="객실 메뉴에서 먼저 객실을 추가해 주세요."
        />
      ) : (
        <>
          <div className="host-v2-toolbar">
            <Select
              className="host-v2-rate-room-select"
              value={room.id}
              onChange={changeRoom}
              options={stay.rooms.map((item) => ({
                value: item.id,
                label:
                  item.status === 'INACTIVE'
                    ? `${item.name} (판매 중지)`
                    : item.name,
              }))}
            />
            <Space.Compact>
              <Button
                icon={<ChevronLeft size={16} />}
                aria-label="이전 달"
                onClick={() => changeMonth(shiftMonth(month, -1))}
              />
              <Button
                icon={<CalendarDays size={15} />}
                onClick={() => changeMonth(thisMonth)}
              >
                {monthLabel(month)}
              </Button>
              <Button
                icon={<ChevronRight size={16} />}
                aria-label="다음 달"
                onClick={() => changeMonth(shiftMonth(month, 1))}
              />
            </Space.Compact>
            {range && range.startDate !== range.endDate && (
              <span className="host-v2-selection">
                <SquareCheck size={15} />
                {shortDate(range.startDate)} – {shortDate(range.endDate)} 선택됨
              </span>
            )}
          </div>

          {result?.isError && (
            <Alert
              type="error"
              showIcon
              title={getErrorMessage(result.error, hostErrorMessages)}
            />
          )}

          <div className="host-v2-rate-layout">
            <RateCalendar
              month={month}
              room={room}
              inventories={inventories}
              loading={result?.isPending ?? false}
              today={today}
              isSelected={isSelected}
              onPressDate={pressDate}
              onEnterDate={enterDate}
            />
            {range ? (
              <RateDayPanel
                // 고른 날짜가 바뀌거나 재고를 처음 받아 오면 입력값을 새로 채운다
                key={`${range.roomId}:${range.startDate}:${range.endDate}:${inventories ? 'loaded' : 'pending'}`}
                room={room}
                range={range}
                inventories={rangeInventories}
              />
            ) : (
              <aside className="host-v2-rate-panel is-empty">
                <CalendarDays size={22} />
                <p>
                  달력에서 날짜를 누르면
                  <br />
                  요금과 객실 수를 바꿀 수 있어요.
                </p>
              </aside>
            )}
          </div>

          <div className="host-v2-legend">
            <span>
              <i className="is-selected" />
              선택한 날짜
            </span>
            <span className="is-ok">잔여 N실 = 판매 가능</span>
            <span className="is-danger">마감 = 남은 수량 0 또는 판매 마감</span>
          </div>
        </>
      )}

      <div className="host-v2-rate-note">
        <strong>저장 전 최신 재고를 확인합니다</strong>
        <p>
          기존 예약보다 낮은 총 객실 수는 저장할 수 없어요. 바꾼 요금과 재고는
          게스트의 객실 선택 화면에 바로 반영돼요.
        </p>
      </div>

      <InventoryEditModal
        open={modalOpen}
        rooms={stay.rooms}
        range={
          range ??
          (room && { roomId: room.id, startDate: today, endDate: today })
        }
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}
