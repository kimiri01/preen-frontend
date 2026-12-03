import { http } from '@/common/http'

export const withdrawalApi = {
  withdraw: () =>
    http.delete<void>('/api/auth/me', {
      auth: true,
    }),
}
