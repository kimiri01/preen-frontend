import { useNavigate } from 'react-router-dom'
import {
  accommodationListPath,
  useRegions,
} from '@/features/accommodation/public'

/** 추천 여행지 카드. 버튼을 누르면 그 지역으로 숙소 검색 화면을 연다. */
export function RegionSection() {
  const navigate = useNavigate()
  const regions = useRegions()

  // 지역 코드가 있는 시·도(제주, 강원)는 지역 ID로 찾는다.
  const searchRegion = (regionCode: string) => {
    const region = regions.data?.find((item) => item.code === regionCode)
    navigate(accommodationListPath({ regionId: region?.id }))
  }

  // 지역 코드가 없는 곳(경주, 양평)은 숙소 이름 검색어로 찾는다.
  const searchKeyword = (keyword: string) => {
    navigate(accommodationListPath({ keyword }))
  }

  return (
    <section>
      <h2>어디로 떠나볼까요?</h2>
      <div className="grid-four regions">
        <article>
          <img
            loading="lazy"
            src="/images/generated.png"
            alt="제주 추천 숙소"
          />
          <div>
            <h3>제주</h3>
            <button type="button" onClick={() => searchRegion('JEJU')}>
              숙소 보기 →
            </button>
          </div>
        </article>
        <article>
          <img
            loading="lazy"
            src="/images/generated-1.png"
            alt="강릉 추천 숙소"
          />
          <div>
            <h3>강릉</h3>
            <button type="button" onClick={() => searchRegion('GANGWON')}>
              숙소 보기 →
            </button>
          </div>
        </article>
        <article>
          <img
            loading="lazy"
            src="/images/generated-2.png"
            alt="경주 추천 숙소"
          />
          <div>
            <h3>경주</h3>
            <button type="button" onClick={() => searchKeyword('경주')}>
              숙소 보기 →
            </button>
          </div>
        </article>
        <article>
          <img
            loading="lazy"
            src="/images/generated-3.png"
            alt="양평 추천 숙소"
          />
          <div>
            <h3>양평</h3>
            <button type="button" onClick={() => searchKeyword('양평')}>
              숙소 보기 →
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}
