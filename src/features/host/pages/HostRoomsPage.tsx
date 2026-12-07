import { useState } from 'react'
import {
  Alert,
  Button,
  Segmented,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd'
import type { TableColumnsType } from 'antd'
import { Pencil, Plus, Zap } from 'lucide-react'
import { NotFoundView } from '@/common/components/Screens'
import { QueryPage } from '@/common/components/QueryPage'
import { getErrorMessage } from '@/common/http'
import { HostPageHeader } from '@/features/host/components/HostPageHeader'
import { RoomFormModal } from '@/features/host/components/RoomFormModal'
import { StayStatusBanner } from '@/features/host/components/StayStatusBanner'
import { hostErrorMessages } from '@/features/host/errorMessages'
import {
  useHostAccommodation,
  useUpdateRoomStatus,
} from '@/features/host/hooks/useHostQueries'
import { useStayParam } from '@/features/host/hooks/useStayParam'
import type {
  HostAccommodationDetail,
  RoomResponse,
} from '@/features/host/types'
import { ROOM_STATUS_TAG, formatStayCode } from '@/features/host/utils/stay'

type Filter = 'ALL' | 'ACTIVE' | 'INACTIVE'

export function HostRoomsPage() {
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
      {(stay) => <RoomsView stay={stay} />}
    </QueryPage>
  )
}

function RoomsView({ stay }: { stay: HostAccommodationDetail }) {
  const [filter, setFilter] = useState<Filter>('ALL')
  // undefined: 닫힘, null: 새 객실, RoomResponse: 수정
  const [editing, setEditing] = useState<RoomResponse | null | undefined>()

  const statusChange = useUpdateRoomStatus(stay.id)

  const activeCount = stay.rooms.filter(
    (room) => room.status === 'ACTIVE',
  ).length
  const isLastActiveOfListed =
    stay.listingStatus === 'LISTED' && activeCount <= 1
  const rooms =
    filter === 'ALL'
      ? stay.rooms
      : stay.rooms.filter((room) => room.status === filter)

  const columns: TableColumnsType<RoomResponse> = [
    {
      title: '객실명',
      dataIndex: 'name',
      render: (name: string, room) => (
        <div className="host-v2-cell-main">
          {room.imageUrls[0] && (
            <img
              src={room.imageUrls[0]}
              alt=""
              className="host-v2-room-thumb"
            />
          )}
          <strong>{name}</strong>
        </div>
      ),
    },
    {
      title: '기준·최대 인원',
      render: (_, room) => `${room.capacity} / ${room.maxCapacity}인`,
    },
    {
      title: '기본 요금 (1박)',
      dataIndex: 'nightlyPrice',
      render: (price: number) => `${price.toLocaleString('ko-KR')}원`,
    },
    {
      title: '인원 추가 (1인·1박)',
      dataIndex: 'extraPersonFee',
      render: (fee: number) => `${fee.toLocaleString('ko-KR')}원`,
    },
    {
      title: '판매 상태',
      dataIndex: 'status',
      render: (status: RoomResponse['status'], room) => {
        // 공개 중 숙소의 마지막 판매 객실은 서버가 LAST_ACTIVE_ROOM으로 막으므로 미리 비활성화한다
        const locked = isLastActiveOfListed && status === 'ACTIVE'
        const pending =
          statusChange.isPending && statusChange.variables.roomId === room.id
        return (
          <Space size={8}>
            <Tooltip
              title={
                locked
                  ? '공개 중인 숙소의 마지막 판매 객실은 중지할 수 없어요. 숙소를 먼저 숨겨 주세요.'
                  : undefined
              }
            >
              <Switch
                size="small"
                checked={status === 'ACTIVE'}
                loading={pending}
                disabled={locked || (statusChange.isPending && !pending)}
                aria-label={`${room.name} 판매 ${status === 'ACTIVE' ? '중지' : '시작'}`}
                onChange={(checked) =>
                  statusChange.mutate({
                    roomId: room.id,
                    status: checked ? 'ACTIVE' : 'INACTIVE',
                  })
                }
              />
            </Tooltip>
            <Tag color={ROOM_STATUS_TAG[status].color} variant="filled">
              {ROOM_STATUS_TAG[status].label}
            </Tag>
          </Space>
        )
      },
    },
    {
      title: '관리',
      align: 'right',
      render: (_, room) => (
        <Button icon={<Pencil size={14} />} onClick={() => setEditing(room)}>
          수정
        </Button>
      ),
    },
  ]

  return (
    <div className="host-v2-page">
      <HostPageHeader
        crumbs={[
          { label: '내 숙소', to: '/host/stays' },
          { label: stay.name, to: `/host/stays/${stay.id}/edit` },
          { label: '객실' },
        ]}
        title="객실"
        description={`${stay.name} · ${formatStayCode(stay.id)} 숙소에 등록된 객실이에요.`}
        extra={
          <Button
            color="default"
            variant="solid"
            icon={<Plus size={16} />}
            onClick={() => setEditing(null)}
          >
            객실 추가
          </Button>
        }
      />
      <StayStatusBanner />

      <Segmented<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'ALL', label: `전체 ${stay.rooms.length}` },
          { value: 'ACTIVE', label: `판매 중 ${activeCount}` },
          {
            value: 'INACTIVE',
            label: `판매 중지 ${stay.rooms.length - activeCount}`,
          },
        ]}
      />

      {statusChange.isError && (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(statusChange.error, hostErrorMessages)}
        />
      )}
      {statusChange.isSuccess && (
        <Alert
          type="success"
          showIcon
          title={`${statusChange.data.name} 객실이 ${ROOM_STATUS_TAG[statusChange.data.status].label} 상태로 바뀌었어요.`}
        />
      )}

      <Table<RoomResponse>
        rowKey="id"
        columns={columns}
        dataSource={rooms}
        pagination={false}
        locale={{ emptyText: '등록된 객실이 없어요. 객실을 추가해 주세요.' }}
      />

      <p className="host-v2-note">
        <Zap size={16} />
        객실 추가·수정과 판매 켜기·끄기는 심사 없이 바로 반영돼요.
        숙소명·주소처럼 숙소 정보는 숙소 정보 수정에서 바꿔요.
      </p>

      <RoomFormModal
        open={editing !== undefined}
        accommodationId={stay.id}
        room={editing ?? null}
        onClose={() => setEditing(undefined)}
      />
    </div>
  )
}
