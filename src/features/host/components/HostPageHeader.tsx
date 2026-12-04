import type { ReactNode } from 'react'
import { Breadcrumb } from 'antd'
import { Link } from 'react-router-dom'

type Crumb = { label: string; to?: string }

/** 경로 표시 + 제목·설명 + 오른쪽 주요 버튼 (V2 시안의 "제목 줄") */
export function HostPageHeader({
  crumbs,
  title,
  description,
  extra,
}: {
  crumbs?: Crumb[]
  title: ReactNode
  description?: ReactNode
  extra?: ReactNode
}) {
  return (
    <header className="host-v2-page-header">
      {crumbs && crumbs.length > 0 && (
        <Breadcrumb
          separator="›"
          items={crumbs.map((crumb) => ({
            title: crumb.to ? (
              <Link to={crumb.to}>{crumb.label}</Link>
            ) : (
              crumb.label
            ),
          }))}
        />
      )}
      <div className="host-v2-title-row">
        <div>
          <h2 className="host-v2-title">{title}</h2>
          {description && <p className="host-v2-description">{description}</p>}
        </div>
        {extra && <div className="host-v2-title-extra">{extra}</div>}
      </div>
    </header>
  )
}

/** 폼 섹션 제목. 예) 01 숙소 기본 정보 */
export function HostSectionTitle({
  no,
  title,
  extra,
}: {
  no: string
  title: string
  extra?: ReactNode
}) {
  return (
    <span className="host-v2-section-head">
      <span className="host-v2-section-no">{no}</span>
      {title}
      {extra}
    </span>
  )
}
