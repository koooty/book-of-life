
import Dexie, { type Table } from 'dexie'
import type { Profile } from '../types/profile'
import type { LifeRecord } from '../types/record'

class LifeDatabase extends Dexie {
  profiles!: Table<Profile, string>
  records!: Table<LifeRecord, string>

  constructor() {
    super('BookOfLifeDatabase')

    this.version(1).stores({
      profiles: 'id, createdAt, updatedAt',
    })

    this.version(2).stores({
      profiles: 'id, createdAt, updatedAt',
      records: 'id, experienceId, type, category, createdAt, updatedAt',
    })
  }
}

export const db = new LifeDatabase()
