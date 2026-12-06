export interface AdminCategory {
  id: string
  slug: string
  name: string
  imageUrl: string | null
  parentId: string | null
  productsCount: number
  childrenCount: number
}

export interface AdminCategoryNode extends AdminCategory {
  children: AdminCategory[]
}
