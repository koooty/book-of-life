import { avatarOptions } from '../game/avatars'
import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  UserRound
} from 'lucide-react'
import { db } from '../db/database'
import type { Profile } from '../types/profile'
import '../styles/character.css'


interface Props {
  profile?: Profile
  onComplete: () => void
  onCancel?: () => void
}

export default function CharacterCreation({
  profile,
  onComplete,
  onCancel,
}: Props) {
  const [name, setName] = useState(profile?.name ?? '')
  const [job, setJob] = useState(profile?.job ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [avatar, setAvatar] = useState(profile?.avatar ?? 0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const selectedAvatar = avatarOptions[avatar] ?? avatarOptions[0]

  const changeAvatar = (direction: number) => {
    setAvatar(current =>
      (current + direction + avatarOptions.length)
      % avatarOptions.length
    )
  }

  const saveProfile = async () => {
    if (!name.trim() || saving) return

    setSaving(true)
    setError('')

    try {
      const now = new Date().toISOString()

      await db.profiles.put({
        id: 'player',
        name: name.trim(),
        job: job.trim(),
        bio: bio.trim(),
        avatar,
        createdAt: profile?.createdAt ?? now,
        updatedAt: now,
      })

      onComplete()
    } catch {
      setError('保存に失敗しました。もう一度お試しください。')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="character-creation">

      <div className="creation-heading">
        <Sparkles size={30} />
        <p className="eyebrow">
          CHARACTER CREATION
        </p>
        <h1>
          {profile ? '主人公の編集' : '主人公の誕生'}
        </h1>
        <p>
          {profile
            ? '自分だけの主人公を彩ろう。'
            : 'あなたの物語を始めよう。'}
        </p>
      </div>

      <div className="creation-stage">
        <div className="creation-glow" />
        <div className="creation-shadow" />

        <img
          src={`${import.meta.env.BASE_URL}avatars/adventurer.svg`}
          alt={selectedAvatar.name}
          className="creation-avatar"
          style={{ filter: selectedAvatar.filter }}
        />
      </div>

      <div className="avatar-selector">
        <button
          aria-label="前のアバター"
          onClick={() => changeAvatar(-1)}
        >
          <ChevronLeft />
        </button>

        <div>
          <p className="eyebrow">AVATAR</p>
          <strong>{selectedAvatar.name}</strong>
          <p className="avatar-count">
            {avatar + 1} / {avatarOptions.length}
          </p>
        </div>

        <button
          aria-label="次のアバター"
          onClick={() => changeAvatar(1)}
        >
          <ChevronRight />
        </button>
      </div>

      <div className="creation-form">

        <label htmlFor="player-name">
          <UserRound size={17} />
          主人公の名前
          <span className="required">必須</span>
        </label>

        <input
          id="player-name"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="名前を入力"
          maxLength={20}
        />

        <label htmlFor="player-job">
          職業・肩書き
        </label>

        <input
          id="player-job"
          value={job}
          onChange={e => setJob(e.target.value)}
          placeholder="学生、料理人、冒険者など"
          maxLength={40}
        />

        <label htmlFor="player-bio">
          自己紹介
        </label>

        <textarea
          id="player-bio"
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="自分はどんな主人公だろう？"
          rows={4}
          maxLength={500}
        />

      </div>

      <div className="character-preview">
        <p className="eyebrow">YOUR CHARACTER</p>
        <h2>{name.trim() || '名無しの冒険者'}</h2>
        <p>{job.trim() || '駆け出しの冒険者'}</p>
      </div>

      {error && (
        <p role="alert" className="creation-error">
          {error}
        </p>
      )}

      <button
        className="gold-button full-width"
        disabled={!name.trim() || saving}
        onClick={saveProfile}
      >
        <Sparkles size={19} />
        {saving
          ? '保存中...'
          : profile
            ? '変更を保存する'
            : '人生の書をつくる'}
      </button>

      {onCancel && (
        <button
          className="creation-cancel"
          onClick={onCancel}
          disabled={saving}
        >
          戻る
        </button>
      )}

      <p className="privacy-note">
        あなたの記録は、この端末内に保存されます。
      </p>

    </div>
  )
}
