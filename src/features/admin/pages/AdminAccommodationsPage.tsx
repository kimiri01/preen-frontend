import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Collapse,
  Descriptions,
  Image,
  Input,
  Modal,
  Space,
  Table,
  Tabs,
} from 'antd'
import type { TableColumnsType } from 'antd'
import { getErrorMessage } from '@/common/http'
import { formatDateTime } from '@/common/utils/format'
import {
  useAccommodationStatusHistory,
  useAdminAccommodationDetail,
  useAdminAccommodations,
  useUpdateListingStatus,
} from '@/features/admin/hooks/useAdmin'
import type {
  AccommodationStatusHistoryResponse,
  AdminAccommodationSummaryResponse,
  ListingStatus,
  ListingStatusAction,
  StatusChangedByType,
} from '@/features/admin/types'

const STATUS_OPTIONS: ListingStatus[] = [
  'PENDING',
  'LISTED',
  'HIDDEN',
  'REJECTED',
  'SUSPENDED',
  'DRAFT',
]

const ACTIONS: {
  action: ListingStatusAction
  label: string
  allowed: ListingStatus[]
}[] = [
  { action: 'approve', label: '승인', allowed: ['PENDING'] },
  { action: 'reject', label: '반려', allowed: ['PENDING'] },
  { action: 'suspend', label: '정지', allowed: ['LISTED', 'HIDDEN'] },
  { action: 'unsuspend', label: '정지 해제', allowed: ['SUSPENDED'] },
]

const PAGE_SIZE = 10

/** 이력에서 상태를 바꾼 주체 표시 */
const CHANGED_BY_LABELS: Record<StatusChangedByType, string> = {
  HOST: '호스트',
  ADMIN: '관리자',
  SYSTEM: '시스템',
}

/** 사유를 꼭 받아야 하는 상태 변경. 사유는 호스트 화면에 그대로 보인다. */
const REASON_REQUIRED_ACTIONS: ListingStatusAction[] = ['reject', 'suspend']

/** 반려·정지 사유 최대 글자 수 (서버 @Size(max = 500)) */
const STATUS_REASON_MAX_LENGTH = 500

/** 사유 입력 창을 띄운 숙소와 상태 변경 */
interface ReasonTarget {
  id: number
  name: string
  action: ListingStatusAction
  label: string
}

/** 숙소 검수: 상태별 목록, 상세 보기, 승인·반려·정지·정지 해제 */
export function AdminAccommodationsPage() {
  const [status, setStatus] = useState<ListingStatus>('PENDING')
  const [page, setPage] = useState(0)
  const [detailId, setDetailId] = useState<number | null>(null)
  const [reasonTarget, setReasonTarget] = useState<ReasonTarget | null>(null)
  const list = useAdminAccommodations(status, page, PAGE_SIZE)
  const changeStatus = useUpdateListingStatus()
  // 반려·정지 오류는 사유 입력 팝업 안에서만 보여 준다.
  const isReasonActionError =
    changeStatus.isError &&
    changeStatus.variables !== undefined &&
    REASON_REQUIRED_ACTIONS.includes(changeStatus.variables.action)

  /** 사유 입력 팝업을 연다. 이전 상태 변경의 오류·성공 표시는 지운다. */
  const openReasonModal = (target: ReasonTarget) => {
    changeStatus.reset()
    setReasonTarget(target)
  }

  /** 사유 입력 팝업을 닫고, 팝업에서 난 오류를 지운다. */
  const closeReasonModal = () => {
    changeStatus.reset()
    setReasonTarget(null)
  }

  const columns: TableColumnsType<AdminAccommodationSummaryResponse> = [
    { title: 'ID', dataIndex: 'id' },
    { title: '숙소명', dataIndex: 'name' },
    { title: '사업자', dataIndex: 'businessName' },
    { title: '지역', dataIndex: 'regionName' },
    { title: '카테고리', dataIndex: 'categoryName' },
    { title: '상태', dataIndex: 'listingStatus' },
    { title: '객실 수', dataIndex: 'roomCount' },
    {
      title: '환불 정책',
      dataIndex: 'hasRefundPolicy',
      render: (value: boolean) => (value ? '있음' : '없음'),
    },
    {
      title: '등록일',
      dataIndex: 'createdAt',
      render: (value: string) => formatDateTime(value),
    },
    {
      title: '관리',
      render: (_, row) => (
        <Space wrap>
          <Button size="small" onClick={() => setDetailId(row.id)}>
            상세
          </Button>
          {ACTIONS.map(({ action, label, allowed }) => (
            <Button
              key={action}
              size="small"
              danger={action === 'reject' || action === 'suspend'}
              disabled={!allowed.includes(row.listingStatus)}
              loading={
                changeStatus.isPending &&
                changeStatus.variables?.id === row.id &&
                changeStatus.variables.action === action
              }
              onClick={() =>
                REASON_REQUIRED_ACTIONS.includes(action)
                  ? openReasonModal({
                      id: row.id,
                      name: row.name,
                      action,
                      label,
                    })
                  : changeStatus.mutate({ id: row.id, action })
              }
            >
              {label}
            </Button>
          ))}
        </Space>
      ),
    },
  ]

  return (
    <Card title="숙소 검수">
      <Space orientation="vertical" style={{ width: '100%' }}>
        <Tabs
          activeKey={status}
          items={STATUS_OPTIONS.map((value) => ({ key: value, label: value }))}
          onChange={(key) => {
            setStatus(key as ListingStatus)
            setPage(0)
          }}
        />
        {changeStatus.isError && !isReasonActionError && (
          <Alert type="error" title={getErrorMessage(changeStatus.error)} />
        )}
        {changeStatus.isSuccess && (
          <Alert
            type="success"
            title={`숙소 ${changeStatus.data.accommodationId}번 → ${changeStatus.data.listingStatus}`}
          />
        )}
        {list.isError && (
          <Alert type="error" title={getErrorMessage(list.error)} />
        )}
        <Table
          rowKey="id"
          columns={columns}
          dataSource={list.data?.content ?? []}
          loading={list.isLoading}
          pagination={{
            current: page + 1,
            pageSize: PAGE_SIZE,
            total: list.data?.totalElements ?? 0,
            onChange: (next) => setPage(next - 1),
          }}
        />
      </Space>
      <AccommodationDetailModal
        id={detailId}
        onClose={() => setDetailId(null)}
      />
      {reasonTarget && (
        <StatusReasonModal
          target={reasonTarget}
          pending={changeStatus.isPending}
          error={
            isReasonActionError ? getErrorMessage(changeStatus.error) : null
          }
          onSubmit={(reason) =>
            changeStatus.mutate(
              { id: reasonTarget.id, action: reasonTarget.action, reason },
              { onSuccess: () => setReasonTarget(null) },
            )
          }
          onClose={closeReasonModal}
        />
      )}
    </Card>
  )
}

/**
 * 반려·정지 사유 입력 창. 사유는 호스트에게 그대로 보이므로 비워 둘 수 없다.
 * 숙소마다 새로 그려서(조건부 렌더링) 이전에 쓰던 사유가 남지 않는다.
 */
function StatusReasonModal({
  target,
  pending,
  error,
  onSubmit,
  onClose,
}: {
  target: ReasonTarget
  pending: boolean
  error: string | null
  onSubmit: (reason: string) => void
  onClose: () => void
}) {
  const [reason, setReason] = useState('')
  const trimmed = reason.trim()

  return (
    <Modal
      open
      title={`숙소 ${target.label}: ${target.name}`}
      okText={target.label}
      cancelText="취소"
      okButtonProps={{ danger: true, disabled: trimmed.length === 0 }}
      confirmLoading={pending}
      onOk={() => onSubmit(trimmed)}
      onCancel={onClose}
    >
      <p>{target.label} 사유는 호스트의 숙소 관리 화면에 그대로 보여요.</p>
      <Input.TextArea
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={STATUS_REASON_MAX_LENGTH}
        showCount
        autoSize={{ minRows: 4 }}
        placeholder={`${target.label} 사유를 입력하세요`}
        aria-label={`${target.label} 사유`}
      />
      {error && <Alert type="error" title={error} style={{ marginTop: 12 }} />}
    </Modal>
  )
}

function AccommodationDetailModal({
  id,
  onClose,
}: {
  id: number | null
  onClose: () => void
}) {
  const detail = useAdminAccommodationDetail(id)
  const data = detail.data

  return (
    <Modal
      open={id !== null}
      title={`숙소 상세 #${id ?? ''}`}
      onCancel={onClose}
      footer={null}
      width={800}
      loading={detail.isLoading}
    >
      {detail.isError && (
        <Alert type="error" title={getErrorMessage(detail.error)} />
      )}
      {data && (
        <Space orientation="vertical" style={{ width: '100%' }}>
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="숙소명">{data.name}</Descriptions.Item>
            <Descriptions.Item label="상태">
              {data.listingStatus}
            </Descriptions.Item>
            {data.statusReason && (
              <Descriptions.Item label="반려·정지 사유">
                {data.statusReason}
              </Descriptions.Item>
            )}
            <Descriptions.Item label="사업자명">
              {data.business?.businessName}
            </Descriptions.Item>
            <Descriptions.Item label="사업자등록번호">
              {data.business?.businessRegistrationNo}
            </Descriptions.Item>
            <Descriptions.Item label="주소">{data.address}</Descriptions.Item>
            <Descriptions.Item label="지역 / 카테고리">
              {data.regionName} / {data.categoryName}
            </Descriptions.Item>
            <Descriptions.Item label="체크인 / 체크아웃">
              {data.checkInTime} / {data.checkOutTime}
            </Descriptions.Item>
            <Descriptions.Item label="편의시설">
              {data.amenities?.map((a) => a.name).join(', ')}
            </Descriptions.Item>
            <Descriptions.Item label="환불 정책">
              {data.refundPolicy ? '있음' : '없음'}
            </Descriptions.Item>
            <Descriptions.Item label="설명">
              {data.description}
            </Descriptions.Item>
            <Descriptions.Item label="숙소 사진">
              <PhotoList urls={data.imageUrls} alt={data.name} size={96} />
            </Descriptions.Item>
          </Descriptions>
          <Table
            rowKey="id"
            size="small"
            pagination={false}
            dataSource={data.rooms ?? []}
            columns={[
              { title: '객실명', dataIndex: 'name' },
              { title: '기준 인원', dataIndex: 'capacity' },
              { title: '최대 인원', dataIndex: 'maxCapacity' },
              { title: '1박 요금', dataIndex: 'nightlyPrice' },
              { title: '상태', dataIndex: 'status' },
              {
                title: '사진',
                render: (_, room) => (
                  <PhotoList urls={room.imageUrls} alt={room.name} size={48} />
                ),
              },
            ]}
          />
          <Collapse
            items={[
              {
                key: 'status-history',
                label: '상태 변경 이력',
                children: <StatusHistoryTable id={data.id} />,
              },
            ]}
          />
        </Space>
      )}
    </Modal>
  )
}

/** 검수용 사진 목록. 누르면 크게 보고 넘겨 볼 수 있다. */
function PhotoList({
  urls,
  alt,
  size,
}: {
  urls: string[] | undefined
  alt: string
  size: number
}) {
  if (!urls || urls.length === 0) return <span>사진 없음</span>
  return (
    <Image.PreviewGroup>
      <Space wrap>
        {urls.map((url, index) => (
          <Image
            key={url}
            src={url}
            alt={`${alt} 사진 ${index + 1}`}
            width={size}
            height={size}
            style={{ objectFit: 'cover' }}
          />
        ))}
      </Space>
    </Image.PreviewGroup>
  )
}

/**
 * 숙소 상태 변경 이력 (최근 것부터).
 * Collapse가 펼쳐질 때 처음 그려지므로, 펼쳤을 때만 이력을 불러온다.
 */
function StatusHistoryTable({ id }: { id: number }) {
  const history = useAccommodationStatusHistory(id)

  if (history.isError) {
    return <Alert type="error" title={getErrorMessage(history.error)} />
  }
  return (
    <Table<AccommodationStatusHistoryResponse>
      rowKey="id"
      size="small"
      pagination={false}
      loading={history.isLoading}
      dataSource={history.data ?? []}
      locale={{ emptyText: '상태 변경 이력이 없어요.' }}
      columns={[
        {
          title: '시각',
          dataIndex: 'createdAt',
          render: (value: string) => formatDateTime(value),
        },
        {
          title: '변경',
          render: (_, row) => `${row.previousStatus ?? '-'} → ${row.newStatus}`,
        },
        {
          title: '변경한 사람',
          render: (_, row) =>
            row.changedBy === null
              ? CHANGED_BY_LABELS[row.changedByType]
              : `${CHANGED_BY_LABELS[row.changedByType]} #${row.changedBy}`,
        },
        {
          title: '사유',
          dataIndex: 'reason',
          render: (value: string | null) => value ?? '-',
        },
      ]}
    />
  )
}
