import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db/database'
import CharacterCreation from './pages/CharacterCreation'
import { avatarOptions } from './game/avatars'
import Ability from './pages/Ability'
import type { RecordType } from './types/record'
import { useState } from 'react'
import {
  BookOpen, UserRound, Swords, LibraryBig,
  Flag, Trophy, Settings, Plus, CookingPot,
  Film, Map, Gamepad2, Music, Sparkles, Utensils
} from 'lucide-react'
import './App.css'

type Page = 'home' | 'ability' | 'collection' | 'quest' | 'journal' | 'settings'

const menus = [
  { id: 'home', name: '主人公', icon: UserRound },
  { id: 'ability', name: '能力', icon: Swords },
  { id: 'collection', name: '図鑑', icon: LibraryBig },
  { id: 'quest', name: '挑戦', icon: Flag },
  { id: 'journal', name: '記録', icon: BookOpen },
] as const

const collections = [
  { name: '料理', icon: CookingPot },
  { name: '映画', icon: Film },
  { name: '読書', icon: BookOpen },
  { name: '旅行', icon: Map },
  { name: 'ゲーム', icon: Gamepad2 },
  { name: '音楽', icon: Music },
  { name: 'グルメ', icon: Utensils },
  { name: '初体験', icon: Sparkles },
]

function App() {
  const [started, setStarted] = useState(false)
  const [page, setPage] = useState<Page>('home')
  const [editingProfile, setEditingProfile] = useState(false)
  const [abilityTab, setAbilityTab] =
    useState<RecordType>('skill')

  const skillCount = useLiveQuery(
    () => db.records.where('type').equals('skill').count(),
    [],
    0
  )

  const achievementCount = useLiveQuery(
    () => db.records.where('type').equals('achievement').count(),
    [],
    0
  )
  const profile = useLiveQuery(
    async () => {
      return (await db.profiles.get('player')) ?? null
    },
    []
  )

  if (profile === undefined) {
    return (
      <div className="title-screen">
        <BookOpen size={60} />
        <p>人生の書を読み込んでいます...</p>
      </div>
    )
  }
  if (!started) {
    return (
      <div className="title-screen">
        <div className="title-decoration">✦</div>
        <BookOpen size={80} strokeWidth={1.2} />
        <p className="english-title">THE BOOK OF LIFE</p>
        <h1>人生の書</h1>
        <div className="ornament">━━━━ ◇ ━━━━</div>
        <p className="catchphrase">
          人生のすべてが、経験値になる。
        </p>
        <button className="gold-button"
          onClick={() => setStarted(true)}>
          {profile ? '冒険をつづける' : '冒険をはじめる'}
        </button>
        <p className="version">VERSION 0.1.0</p>
      </div>
    )
  }
  if (!profile || editingProfile) {
    return (
      <CharacterCreation
        profile={profile ?? undefined}
        onComplete={() => {
          setEditingProfile(false)
          setPage('home')
        }}
        onCancel={
          profile
            ? () => setEditingProfile(false)
            : undefined
        }
      />
    )
  }  
  return (
    <div className={`app ${page === 'home' ? 'dark-world' : 'book-world'}`}>
      <header className="header">
        <div className="brand">
          <BookOpen size={22} />
          <span>人生の書</span>
        </div>
        <button className="icon-button"
          aria-label="設定"
          onClick={() => setPage('settings')}>
          <Settings size={23} />
        </button>
      </header>

      <main className="main-content">

        {page === 'home' && (
          <div className="home-page">
            <div className="player-info">
              <p className="eyebrow">ADVENTURER</p>
              <p className="player-title">はじまりの冒険者</p>
              <h1>{profile.name}</h1>

              {profile.job && (
                <p className="player-job">{profile.job}</p>
              )}

              <p className="player-level">Lv. 1</p>
            </div>

            <div className="avatar-stage">
              <div className="moon" />
              <div className="mountain mountain-back" />
              <div className="mountain mountain-front" />
              <span className="star star-one">✦</span>
              <span className="star star-two">✧</span>
              <span className="star star-three">✦</span>
              <div className="avatar-shadow" />
              <img
                className="player-avatar"
                src={`${import.meta.env.BASE_URL}avatars/adventurer.svg`}
                alt="主人公のアバター"
                style={{
                  filter: avatarOptions[profile.avatar]?.filter ?? 'none'
                }}
                onClick={() => setEditingProfile(true)}
              />
            </div>

            <div className="experience">
              <div className="experience-label">
                <span>EXP</span>
                <span>0 / 50</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: '0%' }} />
              </div>
              <p>次のレベルまで 50 EXP</p>
            </div>

            <div className="stats-grid">
              <button
                className="stat-card"
                onClick={() => {
                  setAbilityTab('achievement')
                  setPage('ability')
                }}
              >
                <Trophy />
                <strong>{achievementCount}</strong>
                <span>功績</span>
              </button>

              <button
                className="stat-card"
                onClick={() => {
                  setAbilityTab('skill')
                  setPage('ability')
                }}
              >
                <Swords />
                <strong>{skillCount}</strong>
                <span>スキル</span>
              </button>
              <button className="stat-card"
                onClick={() => setPage('collection')}>
                <LibraryBig />
                <strong>0</strong>
                <span>図鑑</span>
              </button>
            </div>

            <button className="main-quest"
              onClick={() => setPage('quest')}>
              <p className="eyebrow">MAIN QUEST</p>
              <h3>新しい冒険をはじめよう</h3>
              <p>あなたの人生は、ここから記録される。</p>
            </button>

            <button className="gold-button full-width"
              onClick={() => setPage('collection')}>
              <Plus size={20} />
              人生図鑑をひらく
            </button>
          </div>
        )}

        {page === 'ability' && (
          <Ability initialTab={abilityTab} />
        )}

        {page === 'collection' && (
          <section className="book-page">
            <p className="chapter">CHAPTER II</p>
            <h1>人生図鑑</h1>
            <p className="subtitle">あなたの人生を彩る経験たち</p>
            <div className="book-divider">◇</div>
            <div className="collection-grid">
              {collections.map(({ name, icon: Icon }) => (
                <div className="collection-card" key={name}>
                  <Icon size={30} strokeWidth={1.5} />
                  <h3>{name}図鑑</h3>
                  <span>0 件</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'quest' && (
          <section className="book-page">
            <p className="chapter">CHAPTER III</p>
            <h1>クエスト</h1>
            <p className="subtitle">次なる冒険への道しるべ</p>
            <div className="book-divider">◇</div>
            <div className="paper-card">
              <Flag size={34} />
              <h2>現在の挑戦</h2>
              <p>新しい目標をここに記録しよう。</p>
            </div>
          </section>
        )}

        {page === 'journal' && (
          <section className="book-page">
            <p className="chapter">CHAPTER IV</p>
            <h1>人生の記録</h1>
            <p className="subtitle">あなたが歩んできた物語</p>
            <div className="book-divider">◇</div>
            <div className="paper-card">
              <BookOpen size={34} />
              <h2>白紙の物語</h2>
              <p>これから、あなたの経験で埋めていこう。</p>
            </div>
          </section>
        )}

        {page === 'settings' && (
          <section className="book-page">
            <h1>設定</h1>
            <div className="book-divider">◇</div>
            <div className="paper-card">
              <h2>人生の書</h2>
              <p>Version 0.1.0</p>
              <p>現在開発中です。</p>
            </div>
            <div className="paper-card">
              <UserRound size={26} />
              <h2>主人公プロフィール</h2>
              <p>名前：{profile.name}</p>
              <p>職業：{profile.job || '未設定'}</p>
              <p>{profile.bio || '自己紹介は未設定です。'}</p>

              <button
                className="paper-button"
                style={{ marginTop: '16px' }}
                onClick={() => setEditingProfile(true)}
              >
                プロフィール・外見を変更
              </button>
            </div>
            <button className="paper-button"
              onClick={() => {
                setPage('home')
                setStarted(false)
              }}>
              タイトルへ戻る
            </button>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        {menus.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            className={`nav-button ${page === id ? 'active' : ''}`}
            onClick={() => setPage(id)}
          >
            <Icon size={23} strokeWidth={1.7} />
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default App
