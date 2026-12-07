import { useState } from 'react'
import { Alert, Button, Card, InputNumber, Space } from 'antd'
import { getErrorMessage } from '@/common/http'
import { useHideReview } from '@/features/admin/hooks/useAdmin'

/** 리뷰 관리: 리뷰 ID로 숨김 */
export function AdminReviewsPage() {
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
