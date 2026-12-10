import { http } from '@/common/http'

export const withdrawalApi = {
  withdraw: (password: string) =>
    http.post<void>('/api/auth/withdraw', { password }, { auth: true }),
}
