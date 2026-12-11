
import Dexie, { type Table } from 'dexie'
import type { Profile } from '../types/profile'

class LifeDatabase extends Dexie {
  profiles!: Table<Profile, string>

  constructor() {
    super('BookOfLifeDatabase')

    this.version(1).stores({
      profiles: 'id, createdAt, updatedAt',
    })
  }
}

export const db = new LifeDatabase()
