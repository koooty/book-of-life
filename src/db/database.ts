import Dexie, { type Table } from 'dexie'
import type { Profile } from '../types/profile'
import type { LifeRecord } from '../types/record'
import type {
  Collection,
  CollectionItem
} from '../types/collection'
import { defaultCollections } from '../game/collections'

class LifeDatabase extends Dexie {
  profiles!: Table<Profile, string>
  records!: Table<LifeRecord, string>
  collections!: Table<Collection, string>
  collectionItems!: Table<CollectionItem, string>

  constructor() {
    super('BookOfLifeDatabase')

    this.version(1).stores({
      profiles: 'id, createdAt, updatedAt',
    })

    this.version(2).stores({
      profiles: 'id, createdAt, updatedAt',
      records:
        'id, experienceId, type, category, createdAt, updatedAt',
    })

    this.version(3).stores({
      profiles: 'id, createdAt, updatedAt',
      records:
        'id, experienceId, type, category, createdAt, updatedAt',
      collections:
        'id, name, createdAt, updatedAt',
      collectionItems:
        'id, experienceId, collectionId, createdAt, updatedAt',
    }).upgrade(async transaction => {
      const now = new Date().toISOString()

      await transaction.table('collections').bulkPut(
        defaultCollections.map(collection => ({
          ...collection,
          isDefault: true,
          createdAt: now,
          updatedAt: now,
        }))
      )
    })

    this.on('populate', async transaction => {
      const now = new Date().toISOString()

      await transaction.table('collections').bulkPut(
        defaultCollections.map(collection => ({
          ...collection,
          isDefault: true,
          createdAt: now,
          updatedAt: now,
        }))
      )
    })
  }
}

export const db = new LifeDatabase()