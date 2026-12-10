export const inquiryKeys = {
  all: ['inquiry'] as const,

  lists: (userId: number) => [...inquiryKeys.all, 'list', userId] as const,

  list: (userId: number, page: number, size: number) =>
    [...inquiryKeys.lists(userId), page, size] as const,
}
