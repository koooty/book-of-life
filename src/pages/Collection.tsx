import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Plus, Search, ArrowLeft, Heart,
  Star, Pencil, Trash2, X, Save
} from 'lucide-react'
import { db } from '../db/database'
import CollectionIcon from '../components/CollectionIcon'
import type { CollectionItem } from '../types/collection'
import '../styles/collection.css'

export default function Collection() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<CollectionItem | null>(null)

  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [description, setDescription] = useState('')
  const [rating, setRating] = useState(0)
  const [favorite, setFavorite] = useState(false)
  const [tags, setTags] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const collections = useLiveQuery(
    () => db.collections.toArray(),
    []
  )

  const items = useLiveQuery(
    () => db.collectionItems.toArray(),
    []
  )

  const selected = collections?.find(
    collection => collection.id === selectedId
  )

  const collectionItems = (items ?? []).filter(
    item => item.collectionId === selectedId
  )

  const filtered = collectionItems
    .filter(item => {
      const keyword = search.trim().toLowerCase()

      return [
        item.name,
        item.description,
        ...item.tags
      ].some(value =>
        value.toLowerCase().includes(keyword)
      )
    })
    .filter(item => !favoriteOnly || item.favorite)
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    )

  function openCollection(id: string) {
    setSelectedId(id)
    setSearch('')
    setFavoriteOnly(false)
    setFormOpen(false)
  }

  function openForm(item?: CollectionItem) {
    setEditing(item ?? null)
    setName(item?.name ?? '')
    setDate(item?.date ?? '')
    setDescription(item?.description ?? '')
    setRating(item?.rating ?? 0)
    setFavorite(item?.favorite ?? false)
    setTags(item?.tags.join(', ') ?? '')
    setError('')
    setFormOpen(true)
  }

  function closeForm() {
    setEditing(null)
    setFormOpen(false)
    setError('')
  }

  async function saveItem() {
    if (!name.trim() || !selectedId || saving) return

    setSaving(true)
    setError('')

    try {
      const now = new Date().toISOString()

      await db.collectionItems.put({
        id: editing?.id ?? crypto.randomUUID(),
        experienceId:
          editing?.experienceId ?? crypto.randomUUID(),
        collectionId: selectedId,
        name: name.trim(),
        date: date.trim(),
        description: description.trim(),
        rating,
        favorite,
        tags: tags
          .split(/[,、]/)
          .map(tag => tag.trim())
          .filter(Boolean),
        imageId: editing?.imageId,
        customFields: editing?.customFields ?? {},
        createdAt: editing?.createdAt ?? now,
        updatedAt: now,
      })

      closeForm()
    } catch {
      setError('保存に失敗しました。')
    } finally {
      setSaving(false)
    }
  }

  async function toggleFavorite(item: CollectionItem) {
    try {
      await db.collectionItems.update(item.id, {
        favorite: !item.favorite,
        updatedAt: new Date().toISOString(),
      })
    } catch {
      window.alert('更新に失敗しました。')
    }
  }

  async function deleteItem(item: CollectionItem) {
    if (!window.confirm(`「${item.name}」を削除しますか？`)) {
      return
    }

    try {
      await db.collectionItems.delete(item.id)
    } catch {
      window.alert('削除に失敗しました。')
    }
  }

  if (!collections || !items) {
    return (
      <section className="book-page">
        <p>人生図鑑を読み込んでいます...</p>
      </section>
    )
  }

  // 図鑑一覧画面
  if (!selected) {
    return (
      <section className="book-page collection-page">
        <p className="chapter">CHAPTER II</p>
        <h1>人生図鑑</h1>
        <p className="subtitle">
          あなたの人生を彩る経験たち
        </p>

        <div className="book-divider">◇</div>

        <div className="collection-summary">
          <p>LIFE COLLECTION</p>
          <strong>{items.length}</strong>
          <span>集めてきた人生の経験</span>
        </div>

        <div className="life-collection-grid">
          {collections.map(collection => {

            const count = items.filter(
              item => item.collectionId === collection.id
            ).length

            return (
              <button
                key={collection.id}
                className="life-collection-card"
                onClick={() => openCollection(collection.id)}
              >
                <div
                  className="collection-emblem"
                  style={{ color: collection.color }}
                >
                  <CollectionIcon
                    icon={collection.icon}
                    size={34}
                    strokeWidth={1.5}
                   />
                </div>

                <h2>{collection.name}図鑑</h2>

                <p>{collection.description}</p>

                <div className="collection-count">
                  <strong>{count}</strong>
                  <span> 件</span>
                </div>
              </button>
            )
          })}
        </div>

        <p className="ability-footer">
          何気ない経験も、あなたの人生の宝物。
        </p>
      </section>
    )
  }



  // 図鑑詳細画面
  return (
    <section className="book-page collection-page">

      <button
        className="collection-back"
        disabled={formOpen}
        onClick={() => setSelectedId(null)}
      >
        <ArrowLeft size={18} />
        図鑑一覧へ
      </button>

      <div className="collection-heading">
        <CollectionIcon
          icon={selected.icon}
          size={48}
          strokeWidth={1.4}
          color={selected.color}
        />

        <h1>{selected.name}図鑑</h1>
        <p className="subtitle">{selected.description}</p>
        <p className="collection-total">
          COLLECTION：{collectionItems.length}
        </p>
      </div>

      <div className="book-divider">◇</div>

      <div className="ability-toolbar">
        <div className="record-search">
          <Search size={18} />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="図鑑内を検索"
            aria-label="図鑑内を検索"
          />
        </div>

        <button
          className={`favorite-filter ${favoriteOnly ? 'selected' : ''}`}
          aria-label="お気に入りのみ表示"
          aria-pressed={favoriteOnly}
          onClick={() => setFavoriteOnly(!favoriteOnly)}
        >
          <Heart
            size={21}
            fill={favoriteOnly ? 'currentColor' : 'none'}
          />
        </button>

        <button
          className="ink-button"
          disabled={formOpen}
          onClick={() => openForm()}
        >
          <Plus size={18} />
          追加
        </button>
      </div>

      {formOpen && (
        <div className="record-form">

          <div className="record-form-header">
            <h2>{editing ? '記録を編集' : '新しい経験を記録'}</h2>

            <button
              className="record-icon-button"
              aria-label="閉じる"
              disabled={saving}
              onClick={closeForm}
            >
              <X size={21} />
            </button>
          </div>

          <label htmlFor="collection-name">名称（必須）</label>

          <input
            id="collection-name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={`${selected.name}の名前`}
            maxLength={100}
          />

          <label htmlFor="collection-date">経験した時期</label>

          <input
            id="collection-date"
            value={date}
            onChange={e => setDate(e.target.value)}
            placeholder="例：2026年12月、高校時代"
            maxLength={50}
          />

          <label>お気に入り度・満足度（任意）</label>

          <div className="collection-rating-selector">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                aria-label={`${n}つ星`}
                aria-pressed={rating === n}
                onClick={() => setRating(rating === n ? 0 : n)}
              >
                <Star
                  size={29}
                  fill={n <= rating ? 'currentColor' : 'none'}
                />
              </button>
            ))}
          </div>

          <label htmlFor="collection-description">
            感想・思い出
          </label>

          <textarea
            id="collection-description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="どんな経験だった？"
            rows={5}
            maxLength={2000}
          />

          <label htmlFor="collection-tags">タグ</label>

          <input
            id="collection-tags"
            value={tags}
            onChange={e => setTags(e.target.value)}
            placeholder="お気に入り、初挑戦、思い出"
            maxLength={200}
          />

          <p className="tag-hint">
            タグはカンマまたは読点で区切れます。
          </p>

          <button
            className={`favorite-toggle ${favorite ? 'selected' : ''}`}
            aria-pressed={favorite}
            onClick={() => setFavorite(!favorite)}
          >
            <Heart
              size={20}
              fill={favorite ? 'currentColor' : 'none'}
            />
            {favorite ? 'お気に入り登録済み' : 'お気に入りに登録'}
          </button>

          {error && (
            <p role="alert" className="record-error">{error}</p>
          )}

          <button
            className="ink-button save-record"
            disabled={!name.trim() || saving}
            onClick={saveItem}
          >
            <Save size={18} />
            {saving ? '保存中...' : '図鑑に記録する'}
          </button>
        </div>
      )}

      {filtered.length === 0 && !formOpen ? (
        <div className="empty-record-card">
          <CollectionIcon
            icon={selected.icon}
            size={44}
            strokeWidth={1.3}
          />

          <h2>
            {search || favoriteOnly
              ? '該当する記録がありません'
              : 'まだ白紙の図鑑です'}
          </h2>

          <p>
            あなたの経験で、この図鑑を彩っていこう。
          </p>

          {!search && !favoriteOnly && (
            <button
              className="paper-button"
              onClick={() => openForm()}
            >
              最初の経験を登録する
            </button>
          )}
        </div>
      ) : (
        <div className="record-list">

          {filtered.map(item => (
            <article
              key={item.id}
              className="life-record-card collection-item-card"
            >
              <div className="life-record-header">

                <div
                  className="record-emblem"
                  style={{ color: selected.color }}
                >
                  <CollectionIcon icon={selected.icon} />
                </div>

                <div className="record-name">
                  <span className="record-category">
                    {selected.name}
                  </span>
                  <h2>{item.name}</h2>
                </div>

                <button
                  className={`record-icon-button ${item.favorite ? 'is-favorite' : ''}`}
                  aria-label={`${item.name}のお気に入り切り替え`}
                  aria-pressed={item.favorite}
                  disabled={formOpen}
                  onClick={() => toggleFavorite(item)}
                >
                  <Heart
                    size={18}
                    fill={item.favorite ? 'currentColor' : 'none'}
                  />
                </button>

                <button
                  className="record-icon-button"
                  aria-label={`${item.name}を編集`}
                  disabled={formOpen}
                  onClick={() => openForm(item)}
                >
                  <Pencil size={17} />
                </button>

                <button
                  className="record-icon-button"
                  aria-label={`${item.name}を削除`}
                  disabled={formOpen}
                  onClick={() => deleteItem(item)}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              {item.rating > 0 && (
                <div className="record-rating">
                  <div className="record-stars">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star
                        key={n}
                        size={17}
                        fill={n <= item.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                </div>
              )}

              {item.date && (
                <p className="record-date">{item.date}</p>
              )}

              {item.description && (
                <p className="record-description">
                  {item.description}
                </p>
              )}

              {item.tags.length > 0 && (
                <div className="collection-tags">
                  {item.tags.map((tag, index) => (
                    <span key={`${tag}-${index}`}>#{tag}</span>
                  ))}
                </div>
              )}

            </article>
          ))}

        </div>
      )}

      <p className="ability-footer">
        人生のすべてが、経験値になる。
      </p>
    </section>
  )
}