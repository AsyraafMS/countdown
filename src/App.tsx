import { useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { daysLeft, formatDate, progressPct, sortItems } from './lib/dates'
import { parseItems, type Item } from './lib/items'
import { APP_NAME } from './lib/meta'

const STORAGE_KEY = 'countdown.items.v1'
const WINDOW_DAYS = 30
const SOON_DAYS = 7
const CLOCK_CHECK_MS = 10_000

function readItems(): Item[] {
  try {
    return parseItems(localStorage.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

function writeItems(items: Item[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}

function localToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function subscribeToClock(onTick: () => void) {
  const timer = setInterval(onTick, CLOCK_CHECK_MS)
  return () => clearInterval(timer)
}

function AddCard({ onSave, onCancel }: {
  onSave: (title: string, date: string) => boolean
  onCancel: () => void
}) {
  const [failed, setFailed] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title')).trim()
    const date = String(data.get('date'))
    if (title && date) setFailed(!onSave(title, date))
  }

  return (
    <form
      className="card add-card"
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel()
      }}
    >
      <input
        name="title"
        aria-label="Title"
        placeholder="Title"
        autoComplete="off"
        pattern=".*\S.*"
        title="Enter a title"
        required
        autoFocus
      />
      <input name="date" type="date" aria-label="Date" max="9999-12-31" required />
      {failed && <p role="alert">Could not save. Browser storage is full or blocked.</p>}
      <div className="actions">
        <button type="submit">Save</button>
        <button type="button" className="quiet" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

function ItemCard({ item, today }: { item: Item; today: string }) {
  const days = daysLeft(today, item.date)
  const passed = days < 0

  return (
    <li className={passed ? 'card passed' : 'card'}>
      <div className="row">
        <div className="what">
          <h2>{item.title}</h2>
          <time dateTime={item.date}>{formatDate(item.date)}</time>
        </div>
        {passed ? (
          <p className="left">Passed</p>
        ) : (
          <p className="left">
            <span className={days <= SOON_DAYS ? 'number soon' : 'number'}>{days}</span> days
          </p>
        )}
      </div>
      <div className="track">
        <div style={{ width: `${progressPct(today, item.date, WINDOW_DAYS)}%` }} />
      </div>
    </li>
  )
}

export function App() {
  const today = useSyncExternalStore(subscribeToClock, localToday)
  const [items, setItems] = useState(readItems)
  const [adding, setAdding] = useState(false)
  const addButton = useRef<HTMLButtonElement>(null)

  function closeForm() {
    setAdding(false)
    addButton.current?.focus()
  }

  function save(title: string, date: string): boolean {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
    const next = [...readItems(), { id, title, date }]
    if (!writeItems(next)) return false
    setItems(next)
    closeForm()
    return true
  }

  return (
    <main className="shell">
      <header>
        <h1>{APP_NAME}</h1>
        <button type="button" ref={addButton} onClick={() => setAdding(true)}>+ Add</button>
      </header>
      {adding && <AddCard onSave={save} onCancel={closeForm} />}
      {items.length > 0 && (
        <ul role="list">
          {sortItems(items, today).map((item) => (
            <ItemCard key={item.id} item={item} today={today} />
          ))}
        </ul>
      )}
      {items.length === 0 && !adding && (
        <p className="empty">No dates yet. Add the next one that matters.</p>
      )}
    </main>
  )
}
