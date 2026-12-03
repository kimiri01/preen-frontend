import { Link, useNavigate } from 'react-router-dom'
import { AsyncView } from '@/common/components/StatusViews'
import {
  AccommodationCard,
  accommodationDetailPath,
  useFavoriteBinding,
} from '@/features/accommodation/public'
import { useMyFavorites } from '@/features/favorite/public'
import { MyPageMenu } from '@/features/mypage/components/MyPageMenu'
import '@/features/mypage/mypage.css'

/** 마이페이지 "찜한 숙소" (헤더의 "찜"도 이 화면으로 옵니다). 하트를 누르면 찜이 해제되고 목록에서 빠집니다. */
export function MyFavoritesPage() {
  const query = useMyFavorites()
  const favorites = useFavoriteBinding()
  const navigate = useNavigate()
  const accommodations = query.data ?? []

  return (
    <main className="mypage">
      <div className="mypage-heading">
        <h2>찜한 숙소</h2>
        <p className="muted">
          마음에 드는 숙소를 모아 두고 다시 확인해 보세요.
        </p>
      </div>

      <div className="mypage-layout">
        <MyPageMenu active="favorites" />

        <section className="mypage-content">
          <AsyncView
            isPending={query.isPending}
            isError={query.isError}
            error={query.error}
            onRetry={() => void query.refetch()}
            isEmpty={accommodations.length === 0}
            empty={
              <div className="mypage-trip-empty">
                <p>
                  아직 찜한 숙소가 없어요. 관심 있는 숙소의 하트를 눌러 찜해
                  주세요.
                </p>
                <Link className="btn btn-small" to="/accommodations">
                  숙소 둘러보기
                </Link>
              </div>
            }
          >
            <div className="stay-grid">
              {accommodations.map((accommodation) => (
                <AccommodationCard
                  key={accommodation.id}
                  accommodation={accommodation}
                  isFavorite={favorites.isFavorite(accommodation.id)}
                  onToggleFavorite={favorites.toggle}
                  onView={(id) => void navigate(accommodationDetailPath(id))}
                />
              ))}
            </div>
          </AsyncView>
        </section>
      </div>
    </main>
  )
}
