import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  Descriptions,
  InputNumber,
  Layout,
  Modal,
  Select,
  Space,
  Table,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import { getErrorMessage } from '@/common/http'
import { ForbiddenView } from '@/common/components/Screens'
import { useLoginSession } from '@/features/auth/public'
import {
  useAdminAccommodationDetail,
  useAdminAccommodations,
  useHideReview,
  useUpdateListingStatus,
} from '@/features/admin/hooks/useAdmin'
import type {
  AdminAccommodationSummaryResponse,
  ListingStatus,
  ListingStatusAction,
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

/** 관리자 화면: 숙소 검수(목록·상세·상태 변경)와 리뷰 숨김 */
export function AdminPage() {
  const { member } = useLoginSession()
  if (member?.role !== 'ADMIN') return <ForbiddenView />

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Content style={{ padding: 24 }}>
        <Space orientation="vertical" size="large" style={{ width: '100%' }}>
          <Typography.Title level={3}>관리자</Typography.Title>
          <AccommodationReviewCard />
          <ReviewHideCard />
        </Space>
      </Layout.Content>
    </Layout>
  )
}

function AccommodationReviewCard() {
  const [status, setStatus] = useState<ListingStatus>('PENDING')
  const [page, setPage] = useState(0)
  const [detailId, setDetailId] = useState<number | null>(null)
  const list = useAdminAccommodations(status, page, PAGE_SIZE)
  const changeStatus = useUpdateListingStatus()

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
    { title: '등록일', dataIndex: 'createdAt' },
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
              onClick={() => changeStatus.mutate({ id: row.id, action })}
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
        <Select
          value={status}
          options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
          onChange={(value) => {
            setStatus(value)
            setPage(0)
          }}
          style={{ width: 160 }}
        />
        {changeStatus.isError && (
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
    </Card>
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
            ]}
          />
        </Space>
      )}
    </Modal>
  )
}

function ReviewHideCard() {
  const [reviewId, setReviewId] = useState<number | null>(null)
  const hideReview = useHideReview()

  return (
    <Card title="리뷰 숨김">
      <Space orientation="vertical" style={{ width: '100%' }}>
        <Space>
          <InputNumber
            min={1}
            placeholder="리뷰 ID"
            value={reviewId}
            onChange={setReviewId}
          />
          <Button
            danger
            disabled={reviewId === null}
            loading={hideReview.isPending}
            onClick={() => reviewId !== null && hideReview.mutate(reviewId)}
          >
            숨김
          </Button>
        </Space>
        {hideReview.isError && (
          <Alert type="error" title={getErrorMessage(hideReview.error)} />
        )}
        {hideReview.isSuccess && (
          <Alert
            type="success"
            title={`리뷰 ${hideReview.data.reviewId}번 → ${hideReview.data.status}`}
          />
        )}
      </Space>
    </Card>
  )
}
