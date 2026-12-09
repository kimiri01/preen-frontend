import { useEffect, useState } from 'react'

export interface StayDetailTab {
  /** 이동할 섹션의 id */
  id: string
  label: string
}

/**
 * 숙소 상세의 섹션 바로가기 탭.
 * 누르면 해당 섹션으로 스크롤하고, 스크롤 위치에 따라 지금 보고 있는 탭에 밑줄을 친다.
 */
export function StayDetailTabs({ tabs }: { tabs: StayDetailTab[] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id)

  // 화면 위쪽 영역에 들어온 섹션을 "지금 보는 섹션"으로 표시한다.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible) setActiveId(visible.target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    tabs.forEach(({ id }) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => observer.disconnect()
  }, [tabs])

  const moveTo = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActiveId(id)
  }

  return (
    <nav className="stay-detail-tabs" aria-label="숙소 정보 바로가기">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-current={tab.id === activeId ? 'true' : undefined}
          onClick={() => moveTo(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
