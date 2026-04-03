import { useState, useRef, useEffect } from 'react'

// Default scrap materials — always available even before any DB records exist
export const DEFAULT_MATERIALS = [
  { name: 'Steel',                  unit: 'kg',  category: 'Metal'    },
  { name: '2x2 Bottles',            unit: 'pcs', category: 'Glass'    },
  { name: 'Aluminum',               unit: 'kg',  category: 'Metal'    },
  { name: 'Copper Wire',            unit: 'kg',  category: 'Metal'    },
  { name: 'Plastic Bottles',        unit: 'pcs', category: 'Plastic'  },
  { name: 'Plastics',               unit: 'kg',  category: 'Plastic'  },
  { name: 'Lata (Cans)',            unit: 'kg',  category: 'Metal'    },
  { name: 'In-can',                 unit: 'kg',  category: 'Metal'    },
  { name: 'Long-neck Bottles',      unit: 'pcs', category: 'Glass'    },
  { name: 'Ketchup Bottle',         unit: 'pcs', category: 'Glass'    },
  { name: 'Brass',                  unit: 'kg',  category: 'Metal'    },
  { name: 'TV Boards',              unit: 'pcs', category: 'Electronic'},
  { name: 'IC Boards',              unit: 'pcs', category: 'Electronic'},
  { name: 'Motherboards',           unit: 'pcs', category: 'Electronic'},
  { name: 'Mineral Bottle (Clean)', unit: 'pcs', category: 'Plastic'  },
  { name: 'Tansan',                 unit: 'kg',  category: 'Metal'    },
  { name: 'Takip',                  unit: 'kg',  category: 'Metal'    },
]

/**
 * MaterialCombobox
 *
 * Props:
 *   dbMaterials   — array of materials already in the DB (from API)
 *   value         — currently selected option: { id?, name, unit, category, isNew? }
 *   onChange      — called with the selected option object
 *   disabled      — bool
 *   placeholder   — string
 */
export default function MaterialCombobox({ dbMaterials = [], value, onChange, disabled, placeholder = 'Search or select material...' }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Merge DB materials + defaults, deduplicate by name (DB takes priority)
  const merged = (() => {
    const dbNames = new Set(dbMaterials.map(m => m.name.toLowerCase()))
    const defaultsOnly = DEFAULT_MATERIALS.filter(d => !dbNames.has(d.name.toLowerCase()))
    const dbOptions = dbMaterials.map(m => ({ id: m.id, name: m.name, unit: m.unit, category: m.category, defaultPrice: m.defaultPrice, isNew: false }))
    const defOptions = defaultsOnly.map(d => ({ name: d.name, unit: d.unit, category: d.category, isNew: false }))
    return [...dbOptions, ...defOptions]
  })()

  const filtered = query.trim() === ''
    ? merged
    : merged.filter(m => m.name.toLowerCase().includes(query.toLowerCase()))

  // Show "create custom" option when query doesn't match any existing name exactly
  const exactMatch = merged.some(m => m.name.toLowerCase() === query.toLowerCase())
  const showCreate = query.trim().length > 0 && !exactMatch

  const select = (option) => {
    onChange(option)
    setQuery('')
    setOpen(false)
  }

  const displayLabel = value?.name || ''

  return (
    <div ref={ref} className="relative w-full">
      <div
        className={`flex items-center border rounded-lg px-3 py-2 text-sm bg-white cursor-text gap-2 focus-within:ring-2 focus-within:ring-green-500 ${disabled ? 'opacity-50 pointer-events-none' : 'border-gray-200'}`}
        onClick={() => !disabled && setOpen(true)}
      >
        {value?.name && !open ? (
          <span className="flex-1 text-gray-800 truncate">{displayLabel}</span>
        ) : (
          <input
            autoFocus={open}
            value={open ? query : ''}
            onChange={e => { setQuery(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)}
            placeholder={value?.name || placeholder}
            className="flex-1 outline-none bg-transparent text-sm placeholder-gray-400"
          />
        )}
        <span className="text-gray-300 text-xs select-none">▾</span>
      </div>

      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto">
          {/* DB materials section */}
          {filtered.filter(m => m.id).length > 0 && (
            <div>
              <p className="px-3 pt-2 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wide">In Database</p>
              {filtered.filter(m => m.id).map((m, i) => (
                <button key={`db-${i}`} type="button" onMouseDown={() => select(m)}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-green-50 flex items-center justify-between group">
                  <span className="font-medium text-gray-800">{m.name}</span>
                  <span className="text-xs text-gray-400 group-hover:text-green-600">{m.category} · {m.unit}</span>
                </button>
              ))}
            </div>
          )}

          {/* Default (not yet in DB) section */}
          {filtered.filter(m => !m.id).length > 0 && (
            <div>
              <p className="px-3 pt-2 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wide">Quick Select</p>
              {filtered.filter(m => !m.id).map((m, i) => (
                <button key={`def-${i}`} type="button" onMouseDown={() => select({ ...m, isNew: true })}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-green-50 flex items-center justify-between group">
                  <span className="text-gray-700">{m.name}</span>
                  <span className="text-xs text-gray-400 group-hover:text-green-600">{m.category} · {m.unit}</span>
                </button>
              ))}
            </div>
          )}

          {/* Create custom */}
          {showCreate && (
            <div className="border-t border-gray-100">
              <button type="button" onMouseDown={() => select({ name: query.trim(), unit: 'kg', category: 'General', isNew: true })}
                className="w-full text-left px-3 py-2.5 text-sm text-green-700 hover:bg-green-50 flex items-center gap-2">
                <span className="text-base">+</span>
                <span>Add "<strong>{query.trim()}</strong>" as new material</span>
              </button>
            </div>
          )}

          {filtered.length === 0 && !showCreate && (
            <p className="px-3 py-4 text-sm text-gray-400 text-center">No materials found</p>
          )}
        </div>
      )}
    </div>
  )
}
