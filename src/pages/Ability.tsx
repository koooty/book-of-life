
import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Swords, Trophy, Plus, Pencil,
  Trash2, X, Search, Save, Star
} from 'lucide-react'
import { db } from '../db/database'
import type {
  LifeRecord,
  RecordType
} from '../types/record'
import '../styles/ability.css'

const levelLabels = [
  '評価なし',
  '学習中・挑戦中',
  '調べながらできる',
  '一人でできる',
  '応用できる',
  '人に教えられる',
]

interface Props {
  initialTab?: RecordType
}

export default function Ability({
  initialTab = 'skill'
}: Props) {
  const [tab, setTab] = useState<RecordType>(initialTab)
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LifeRecord | null>(null)

  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [date, setDate] = useState('')
  const [description, setDescription] = useState('')
  const [level, setLevel] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const records = useLiveQuery(
    () => db.records.toArray(),
    []
  )

  const skills = (records ?? []).filter(
    r => r.type === 'skill'
  )

  const achievements = (records ?? []).filter(
    r => r.type === 'achievement'
  )

  const filtered = (records ?? [])
    .filter(r => r.type === tab)
    .filter(r => {
      const keyword = search.toLowerCase().trim()

      return [
        r.name,
        r.category,
        r.description
      ].some(value =>
        value.toLowerCase().includes(keyword)
      )
    })
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    )

  const isSkill = tab === 'skill'
  const label = isSkill ? 'スキル' : '功績'

  function openForm(record?: LifeRecord) {
    setEditing(record ?? null)
    setName(record?.name ?? '')
    setCategory(record?.category ?? '')
    setDate(record?.date ?? '')
    setDescription(record?.description ?? '')
    setLevel(record?.level ?? 0)
    setError('')
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    setError('')
  }

  async function saveRecord() {
    if (!name.trim() || saving) return

    setSaving(true)
    setError('')

    try {
      const now = new Date().toISOString()

      await db.records.put({
        id: editing?.id ?? crypto.randomUUID(),
        experienceId:
          editing?.experienceId ?? crypto.randomUUID(),
        type: tab,
        name: name.trim(),
        category: category.trim() || 'その他',
        date: date.trim(),
        description: description.trim(),
        level: isSkill ? level : 0,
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

  async function deleteRecord(record: LifeRecord) {
    const confirmed = window.confirm(
      `「${record.name}」を削除しますか？`
    )

    if (!confirmed) return

    try {
      await db.records.delete(record.id)
    } catch {
      window.alert('削除に失敗しました。')
    }
  }

  return (
    <section className="book-page ability-page">

      <p className="chapter">CHAPTER I</p>
      <h1>能力と功績</h1>
      <p className="subtitle">
        これまでに身につけた力
      </p>
      <div className="book-divider">◇</div>

      <div className="ability-tabs">
        <button
          className={isSkill ? 'selected' : ''}
          disabled={formOpen}
          onClick={() => {
            setTab('skill')
            setSearch('')
          }}
        >
          <Swords size={20} />
          スキル
          <span>{skills.length}</span>
        </button>

        <button
          className={!isSkill ? 'selected' : ''}
          disabled={formOpen}
          onClick={() => {
            setTab('achievement')
            setSearch('')
          }}
        >
          <Trophy size={20} />
          功績
          <span>{achievements.length}</span>
        </button>
      </div>

      <div className="ability-toolbar">
        <div className="record-search">
          <Search size={18} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`${label}を検索`}
            aria-label={`${label}を検索`}
          />
        </div>

        <button
          className="ink-button"
          onClick={() => openForm()}
          disabled={formOpen}
        >
          <Plus size={18} />
          追加
        </button>
      </div>

      {formOpen && (
        <div className="record-form">

          <div className="record-form-header">
            <h2>
              {editing ? `${label}を編集` : `${label}を登録`}
            </h2>

            <button
              className="record-icon-button"
              aria-label="閉じる"
              disabled={saving}
              onClick={closeForm}
            >
              <X size={21} />
            </button>
          </div>

          <label htmlFor="record-name">
            {label}名（必須）
          </label>

          <input
            id="record-name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={
              isSkill
                ? '例：料理、Python、自転車'
                : '例：資格取得、初めての一人旅'
            }
            maxLength={80}
          />

          <label htmlFor="record-category">
            カテゴリ
          </label>

          <input
            id="record-category"
            value={category}
            onChange={e => setCategory(e.target.value)}
            placeholder="例：生活、勉強、スポーツ"
            maxLength={40}
          />

          <label htmlFor="record-date">
            {isSkill ? '習得時期' : '達成時期'}
          </label>

          <input
            id="record-date"
            value={date}
            onChange={e => setDate(e.target.value)}
            placeholder="例：2026年12月、高校時代"
            maxLength={50}
          />

          {isSkill && (
            <>
              <label>習熟度（自己評価）</label>

              <div className="skill-level-selector">
                {[0, 1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    className={
                      level === n ? 'selected' : ''
                    }
                    aria-pressed={level === n}
                    aria-label={`${n}：${levelLabels[n]}`}
                    onClick={() => setLevel(n)}
                  >
                    {n === 0 ? '―' : n}
                  </button>
                ))}
              </div>

              <p className="level-description">
                {levelLabels[level]}
              </p>
            </>
          )}

          <label htmlFor="record-description">
            詳細・思い出
          </label>

          <textarea
            id="record-description"
            rows={5}
            value={description}
            onChange={e =>
              setDescription(e.target.value)
            }
            placeholder={
              isSkill
                ? '具体的に何ができる？'
                : 'どんな経験だった？何を学んだ？'
            }
            maxLength={2000}
          />

          {error && (
            <p role="alert" className="record-error">
              {error}
            </p>
          )}

          <button
            className="ink-button save-record"
            onClick={saveRecord}
            disabled={!name.trim() || saving}
          >
            <Save size={18} />
            {saving ? '保存中...' : '記録を保存する'}
          </button>
        </div>
      )}

      {records === undefined ? (
        <p className="record-empty">
          記録を読み込んでいます...
        </p>
      ) : filtered.length === 0 && !formOpen ? (
        <div className="empty-record-card">
          {isSkill
            ? <Swords size={42} strokeWidth={1.3} />
            : <Trophy size={42} strokeWidth={1.3} />
          }

          <h2>
            {search
              ? '該当する記録がありません'
              : `まだ${label}はありません`}
          </h2>

          <p>
            {search
              ? '別のキーワードで探してみよう。'
              : isSkill
                ? '小さなことでも、できることはあなたの力。'
                : 'あなたが成し遂げたことを残そう。'}
          </p>

          {!search && (
            <button
              className="paper-button"
              onClick={() => openForm()}
            >
              最初の{label}を登録する
            </button>
          )}
        </div>
      ) : (
        <div className="record-list">
          {filtered.map(record => (
            <article
              key={record.id}
              className="life-record-card"
            >
              <div className="life-record-header">
                <div className="record-emblem">
                  {isSkill ? <Swords /> : <Trophy />}
                </div>

                <div className="record-name">
                  <span className="record-category">
                    {record.category}
                  </span>
                  <h2>{record.name}</h2>
                </div>

                <button
                  className="record-icon-button"
                  aria-label={`${record.name}を編集`}
                  disabled={formOpen}
                  onClick={() => openForm(record)}
                >
                  <Pencil size={17} />
                </button>

                <button
                  className="record-icon-button"
                  aria-label={`${record.name}を削除`}
                  disabled={formOpen}
                  onClick={() => deleteRecord(record)}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              {isSkill && record.level > 0 && (
                <div className="record-rating">
                  <div className="record-stars">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star
                        key={n}
                        size={16}
                        fill={
                          n <= record.level
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                    ))}
                  </div>

                  <span>
                    {levelLabels[record.level]}
                  </span>
                </div>
              )}

              {record.date && (
                <p className="record-date">
                  {isSkill ? '習得：' : '達成：'}
                  {record.date}
                </p>
              )}

              {record.description && (
                <p className="record-description">
                  {record.description}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <p className="ability-footer">
        一つひとつの経験が、あなたをつくっている。
      </p>
    </section>
  )
}
