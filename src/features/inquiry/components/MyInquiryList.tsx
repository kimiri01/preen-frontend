import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import { formatDateTime } from '@/common/utils/format'
import { useLoginSession } from '@/features/auth/public'
import { useMyInquiries } from '@/features/inquiry/hooks/useMyInquiries'
import './my-inquiry-list.css'

const PAGE_SIZE = 20

const statusLabels = {
  PENDING: '답변 대기',
  ANSWERED: '답변 완료',
}

export function MyInquiryList() {
  const { member } = useLoginSession()
  const [page, setPage] = useState(0)
  const query = useMyInquiries(page, PAGE_SIZE)

  const result = query.data
  const inquiries = result?.content ?? []

  if (member?.role !== 'GUEST') {
    return <p role="alert">문의 목록 조회 권한이 없습니다.</p>
  }

  return (
    <div className="my-inquiry-list">
      <div className="my-inquiry-toolbar">
        <span>전체 {result?.totalElements ?? 0}건</span>

        <Link className="btn btn-small" to="/inquiries/new">
          문의 작성
        </Link>
      </div>

      <AsyncView
        isPending={query.isPending}
        isError={query.isError}
        error={query.error}
        onRetry={() => void query.refetch()}
        isEmpty={inquiries.length === 0}
        empty={
          <div className="my-inquiry-empty">
            <p>
              {page === 0
                ? '작성한 문의가 없습니다.'
                : '해당 페이지에 문의가 없습니다.'}
            </p>

            {page === 0 ? (
              <Link className="btn btn-small" to="/inquiries/new">
                문의 작성하기
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-small"
                onClick={() => setPage(0)}
              >
                첫 페이지로 이동
              </button>
            )}
          </div>
        }
      >
        <ul className="my-inquiry-items">
          {inquiries.map((inquiry) => (
            <li key={inquiry.inquiryId} className="my-inquiry-item">
              <div className="my-inquiry-info">
                <span className="my-inquiry-number">
                  문의 번호 {inquiry.inquiryId}
                </span>

                <h3>{inquiry.title}</h3>

                <time dateTime={inquiry.createdAt}>
                  {formatDateTime(inquiry.createdAt)}
                </time>
              </div>

              <span
                className={`my-inquiry-status ${
                  inquiry.status === 'ANSWERED' ? 'is-answered' : 'is-pending'
                }`}
              >
                {statusLabels[inquiry.status]}
              </span>
            </li>
          ))}
        </ul>

        {result && result.totalPages > 1 && (
          <nav className="my-inquiry-pagination" aria-label="문의 목록 페이지">
            <button
              type="button"
              disabled={page === 0 || query.isFetching}
              onClick={() => setPage((previous) => Math.max(previous - 1, 0))}
            >
              이전
            </button>

            <span>
              {result.page + 1} / {result.totalPages}
            </span>

            <button
              type="button"
              disabled={!result.hasNext || query.isFetching}
              onClick={() => setPage((previous) => previous + 1)}
            >
              다음
            </button>
          </nav>
        )}
      </AsyncView>
    </div>
  )
}
