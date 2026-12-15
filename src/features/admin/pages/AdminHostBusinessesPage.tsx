import { useState } from 'react'
import { Alert, Button, Card, Input, Modal, Space, Table, Tabs } from 'antd'
import type { TableColumnsType } from 'antd'
import { getErrorMessage } from '@/common/http'
import { formatDateTime } from '@/common/utils/format'
import {
  useAdminBusinesses,
  useUpdateBusinessReview,
} from '@/features/admin/hooks/useAdmin'
import type {
  AdminBusinessResponse,
  BusinessApprovalStatus,
} from '@/features/admin/types'

const STATUS_TABS: { key: BusinessApprovalStatus; label: string }[] = [
  { key: 'PENDING', label: '심사 대기' },
  { key: 'APPROVED', label: '승인' },
  { key: 'REJECTED', label: '반려' },
]

const PAGE_SIZE = 10

/** 반려 사유 최대 글자 수 (서버 @Size(max = 500)) */
const REJECT_REASON_MAX_LENGTH = 500

/** 반려 사유 입력 창을 띄운 신청 */
interface RejectTarget {
  id: number
  businessName: string
}

/** 사업자 심사: 상태별 신청 목록, 승인·반려. 결과는 신청자에게 메일로 간다. */
export function AdminHostBusinessesPage() {
  const [status, setStatus] = useState<BusinessApprovalStatus>('PENDING')
  const [page, setPage] = useState(0)
  const [rejectTarget, setRejectTarget] = useState<RejectTarget | null>(null)
  const list = useAdminBusinesses(status, page, PAGE_SIZE)
  const review = useUpdateBusinessReview()
  // 반려 오류는 사유 입력 팝업 안에서만 보여 준다.
  const isRejectError = review.isError && review.variables?.action === 'reject'

  /** 반려 사유 팝업을 연다. 이전 승인·반려의 오류·성공 표시는 지운다. */
  const openRejectModal = (target: RejectTarget) => {
    review.reset()
    setRejectTarget(target)
  }

  /** 반려 사유 팝업을 닫고, 팝업에서 난 오류를 지운다. */
  const closeRejectModal = () => {
    review.reset()
    setRejectTarget(null)
  }

  const columns: TableColumnsType<AdminBusinessResponse> = [
    { title: 'ID', render: (_, row) => row.business.id },
    { title: '회원 ID', dataIndex: 'hostUserId' },
    { title: '상호', render: (_, row) => row.business.businessName },
    {
      title: '사업자등록번호',
      render: (_, row) => row.business.businessRegistrationNo,
    },
    {
      title: '신청일',
      render: (_, row) => formatDateTime(row.business.createdAt),
    },
    {
      title: '심사일',
      render: (_, row) =>
        row.business.reviewedAt ? formatDateTime(row.business.reviewedAt) : '-',
    },
    {
      title: '반려 사유',
      render: (_, row) => row.business.rejectReason ?? '-',
    },
    {
      title: '관리',
      render: (_, row) => {
        const isPending = row.business.approvalStatus === 'PENDING'
        const isThisRowBusy =
          review.isPending && review.variables?.id === row.business.id
        return (
          <Space wrap>
            <Button
              size="small"
              type="primary"
              disabled={!isPending}
              loading={isThisRowBusy && review.variables?.action === 'approve'}
              onClick={() => {
                review.reset()
                review.mutate({ id: row.business.id, action: 'approve' })
              }}
            >
              승인
            </Button>
            <Button
              size="small"
              danger
              disabled={!isPending}
              onClick={() =>
                openRejectModal({
                  id: row.business.id,
                  businessName: row.business.businessName,
                })
              }
            >
              반려
            </Button>
          </Space>
        )
      },
    },
  ]

  return (
    <Card title="사업자 심사">
      <Space orientation="vertical" style={{ width: '100%' }}>
        <Tabs
          activeKey={status}
          items={STATUS_TABS}
          onChange={(key) => {
            setStatus(key as BusinessApprovalStatus)
            setPage(0)
          }}
        />
        {review.isError && !isRejectError && (
          <Alert type="error" title={getErrorMessage(review.error)} />
        )}
        {review.isSuccess && (
          <Alert
            type="success"
            title={`${review.data.business.businessName} → ${review.data.business.approvalStatus === 'APPROVED' ? '승인' : '반려'}. 신청자에게 결과 메일을 보냈어요.`}
          />
        )}
        {list.isError && (
          <Alert type="error" title={getErrorMessage(list.error)} />
        )}
        <Table
          rowKey={(row) => row.business.id}
          columns={columns}
          dataSource={list.data?.content ?? []}
          loading={list.isLoading}
          locale={{ emptyText: '신청이 없어요.' }}
          pagination={{
            current: page + 1,
            pageSize: PAGE_SIZE,
            total: list.data?.totalElements ?? 0,
            onChange: (next) => setPage(next - 1),
          }}
        />
      </Space>
      {rejectTarget && (
        <RejectReasonModal
          target={rejectTarget}
          pending={review.isPending}
          error={isRejectError ? getErrorMessage(review.error) : null}
          onSubmit={(reason) =>
            review.mutate(
              { id: rejectTarget.id, action: 'reject', reason },
              { onSuccess: () => setRejectTarget(null) },
            )
          }
          onClose={closeRejectModal}
        />
      )}
    </Card>
  )
}

/**
 * 반려 사유 입력 창. 사유는 신청자의 사업자 등록 화면과 반려 메일에 그대로 보이므로 비워 둘 수 없다.
 * 신청마다 새로 그려서(조건부 렌더링) 이전에 쓰던 사유가 남지 않는다.
 */
function RejectReasonModal({
  target,
  pending,
  error,
  onSubmit,
  onClose,
}: {
  target: RejectTarget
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
      title={`사업자 반려: ${target.businessName}`}
      okText="반려"
      cancelText="취소"
      okButtonProps={{ danger: true, disabled: trimmed.length === 0 }}
      confirmLoading={pending}
      onOk={() => onSubmit(trimmed)}
      onCancel={onClose}
    >
      <p>반려 사유는 신청자의 사업자 등록 화면과 반려 메일에 그대로 보여요.</p>
      <Input.TextArea
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        maxLength={REJECT_REASON_MAX_LENGTH}
        showCount
        autoSize={{ minRows: 4 }}
        placeholder="반려 사유를 입력하세요"
        aria-label="반려 사유"
      />
      {error && <Alert type="error" title={error} style={{ marginTop: 12 }} />}
    </Modal>
  )
}
