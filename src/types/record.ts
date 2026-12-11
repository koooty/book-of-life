
export type RecordType = 'achievement' | 'skill'

export interface LifeRecord {
  id: string
  experienceId: string
  type: RecordType
  name: string
  category: string
  date: string
  description: string
  level: number
  createdAt: string
  updatedAt: string
}
