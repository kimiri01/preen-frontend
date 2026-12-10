import { useNavigate } from 'react-router-dom'
import {
  accommodationListPath,
  useCategories,
} from '@/features/accommodation/public'

/** 조건별 추천 카드. 버튼을 누르면 그 카테고리로 숙소 검색 화면을 연다. */
export function CurationSection() {
  const navigate = useNavigate()
  const categories = useCategories()

  const searchCategory = (categoryCode: string) => {
    const category = categories.data?.find((item) => item.code === categoryCode)
    navigate(accommodationListPath({ categoryId: category?.id }))
  }

  return (
    <section>
      <h2>필요한 조건부터 골라보세요</h2>
      <div className="curations">
        <article>
          <img loading="lazy" src="/images/generated.png" alt="" />
          <div>
            <h3>독채로 사용하는 숙소</h3>
            <small>다른 투숙객과 공간을 나누지 않는 숙소</small>
            <button
              type="button"
              onClick={() => searchCategory('PRIVATE_HOUSE')}
            >
              숙소 확인 →
            </button>
          </div>
        </article>
        <article>
          <img loading="lazy" src="/images/generated-1.png" alt="" />
          <div>
            <h3>프라이빗 풀이 있는 객실</h3>
            <small>객실에서 바로 수영할 수 있는 숙소</small>
            <button type="button" onClick={() => searchCategory('POOL_VILLA')}>
              숙소 확인 →
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}
