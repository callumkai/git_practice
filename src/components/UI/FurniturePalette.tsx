import { useMemo, useState } from 'react'
import { FURNITURE_LIBRARY } from '../../data/furnitureLibrary'
import { useStore } from '../../store/useStore'
import type { FurnitureCategory, FurnitureLibraryEntry, FurnitureSource } from '../../types'
import { CustomItemForm } from './CustomItemForm'

interface FurniturePaletteProps {
  roomId: string
  roomCenter: { x: number; y: number }
}

const CATEGORY_LABEL: Record<FurnitureCategory, string> = {
  sofa: 'Sofas',
  lsofa: 'L-shaped sofas',
  armchair: 'Armchairs',
  coffeeTable: 'Coffee tables',
  bed: 'Beds',
  bedsideTable: 'Bedside tables',
  wardrobe: 'Wardrobes',
  chest: 'Chests of drawers',
  sideboard: 'Sideboards',
  piano: 'Pianos',
  desk: 'Desks',
  diningTable: 'Dining tables',
  tvUnit: 'TV units',
  whiteGood: 'White goods',
  custom: 'Custom',
}

const SOURCE_BADGE: Record<FurnitureSource, string> = {
  owned: 'bg-green-600/15 text-green-800',
  considering: 'bg-amber-600/15 text-amber-800',
  generic: 'bg-black/5 text-current',
}

export function FurniturePalette({ roomId, roomCenter }: FurniturePaletteProps) {
  const [showCustomForm, setShowCustomForm] = useState(false)
  const customLibrary = useStore((s) => s.customLibrary)
  const addItem = useStore((s) => s.addItem)
  const addCustomLibraryEntry = useStore((s) => s.addCustomLibraryEntry)

  const allEntries = useMemo(() => [...FURNITURE_LIBRARY, ...customLibrary], [customLibrary])
  const grouped = useMemo(() => {
    const map = new Map<FurnitureCategory, FurnitureLibraryEntry[]>()
    for (const entry of allEntries) {
      const list = map.get(entry.category) ?? []
      list.push(entry)
      map.set(entry.category, list)
    }
    return map
  }, [allEntries])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">Add furniture</h3>
        <button className="min-h-10 px-3 py-2 text-xs rounded bg-black/5 hover:bg-black/10" onClick={() => setShowCustomForm(true)}>
          + Custom item
        </button>
      </div>

      {showCustomForm && (
        <CustomItemForm
          onCancel={() => setShowCustomForm(false)}
          onCreate={(entry) => {
            addCustomLibraryEntry(entry)
            addItem(roomId, entry, roomCenter.x - entry.defaultW / 2, roomCenter.y - entry.defaultD / 2)
            setShowCustomForm(false)
          }}
        />
      )}

      <div className="flex flex-col gap-3 max-h-[50vh] overflow-y-auto pr-1">
        {[...grouped.entries()].map(([category, entries]) => (
          <div key={category}>
            <div className="text-xs uppercase tracking-wide opacity-60 mb-1">{CATEGORY_LABEL[category]}</div>
            <div className="flex flex-wrap gap-1.5">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  className="min-h-10 px-3 py-2 text-xs rounded border border-black/10 hover:bg-black/5 flex flex-col items-start gap-0.5"
                  onClick={() => addItem(roomId, entry, roomCenter.x - entry.defaultW / 2, roomCenter.y - entry.defaultD / 2)}
                >
                  <span className="flex items-center gap-1">
                    {entry.name}
                    {entry.source !== 'generic' && <span className={`px-1 rounded ${SOURCE_BADGE[entry.source]}`}>{entry.source}</span>}
                  </span>
                  <span className="opacity-60">
                    {entry.defaultW} x {entry.defaultD} cm
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
