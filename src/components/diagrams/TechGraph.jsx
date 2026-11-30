import { useId, useLayoutEffect, useRef, useState } from 'react'
import './TechGraph.css'

function connectedIds(edges, id) {
  const ids = new Set([id])
  edges.forEach((edge) => {
    if (edge.from === id) ids.add(edge.to)
    if (edge.to === id) ids.add(edge.from)
  })
  return ids
}

function columnKey(rect) {
  return Math.round(rect.left / 4) * 4
}

function guttersFor(rects) {
  const keys = [...new Set(rects.map(columnKey))].sort((a, b) => a - b)
  const gutters = new Map()
  keys.forEach((key, index) => {
    if (index === 0) {
      gutters.set(key, 8)
      return
    }
    const previous = rects.filter((rect) => columnKey(rect) === keys[index - 1])
    const previousRight = Math.max(...previous.map((rect) => rect.right))
    gutters.set(key, (previousRight + key) / 2)
  })
  return gutters
}

function pointHits(point, obstacles) {
  return obstacles.some((rect) => (
    point.x > rect.left + 3
    && point.x < rect.right - 3
    && point.y > rect.top + 3
    && point.y < rect.bottom - 3
  ))
}

function lineHits(x1, y1, x2, y2, obstacles) {
  const length = Math.hypot(x2 - x1, y2 - y1)
  const steps = Math.max(2, Math.ceil(length / 8))
  for (let step = 1; step < steps; step += 1) {
    const t = step / steps
    if (pointHits({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }, obstacles)) return true
  }
  return false
}

function cubicPoints(x1, y1, bend, y2, x2) {
  const points = []
  for (let step = 1; step < 24; step += 1) {
    const t = step / 24
    const u = 1 - t
    points.push({
      x: u * u * u * x1 + 3 * u * u * t * bend + 3 * u * t * t * bend + t * t * t * x2,
      y: u * u * u * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y2,
    })
  }
  return points
}

function linkPath(fromRect, toRect, obstacles, boardHeight, gutters) {
  const fromCx = (fromRect.left + fromRect.right) / 2
  const toCx = (toRect.left + toRect.right) / 2
  const fromCy = (fromRect.top + fromRect.bottom) / 2
  const toCy = (toRect.top + toRect.bottom) / 2
  const vertical = Math.abs(fromCx - toCx) < 20

  if (vertical) {
    const y1 = fromRect.top <= toRect.top ? fromRect.bottom : fromRect.top
    const y2 = fromRect.top <= toRect.top ? toRect.top : toRect.bottom
    if (!lineHits(fromCx, y1, toCx, y2, obstacles)) return `M ${fromCx} ${y1} L ${toCx} ${y2}`
  } else {
    const forward = fromCx <= toCx
    const x1 = forward ? fromRect.right : fromRect.left
    const x2 = forward ? toRect.left : toRect.right
    const bend = (x1 + x2) / 2
    if (!cubicPoints(x1, fromCy, bend, toCy, x2).some((point) => pointHits(point, obstacles))) {
      return `M ${x1} ${fromCy} C ${bend} ${fromCy}, ${bend} ${toCy}, ${x2} ${toCy}`
    }
  }

  const fromGutter = gutters.get(columnKey(fromRect)) ?? 8
  const toGutter = gutters.get(columnKey(toRect)) ?? 8
  const channel = boardHeight - 8
  return [
    `M ${fromRect.left} ${fromCy}`,
    `L ${fromGutter} ${fromCy}`,
    `L ${fromGutter} ${channel}`,
    `L ${toGutter} ${channel}`,
    `L ${toGutter} ${toCy}`,
    `L ${toRect.left} ${toCy}`,
  ].join(' ')
}

export default function TechGraph({ graph, name }) {
  const reactId = useId().replace(/:/g, '')
  const detailId = `${reactId}-detail`
  const markerId = `${reactId}-arrow`
  const boardRef = useRef(null)
  const nodeRefs = useRef({})
  const inputMode = useRef('keyboard')
  const [mode, setMode] = useState('keyboard')
  const [links, setLinks] = useState([])
  const [hoverId, setHoverId] = useState(null)
  const [focusId, setFocusId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

  function setModeNow(next) {
    inputMode.current = next
    setMode(next)
  }

  useLayoutEffect(() => {
    const board = boardRef.current
    if (!board) return undefined

    function measure() {
      const boardRect = board.getBoundingClientRect()
      const placed = Object.entries(nodeRefs.current).flatMap(([id, element]) => {
        if (!element) return []
        const rect = element.getBoundingClientRect()
        return [{
          id,
          left: rect.left - boardRect.left,
          right: rect.right - boardRect.left,
          top: rect.top - boardRect.top,
          bottom: rect.bottom - boardRect.top,
        }]
      })
      const gutters = guttersFor(placed)
      const next = graph.edges.map((edge) => {
        const from = placed.find((item) => item.id === edge.from)
        const to = placed.find((item) => item.id === edge.to)
        if (!from || !to) return null
        const obstacles = placed.filter((item) => item.id !== edge.from && item.id !== edge.to)
        return {
          from: edge.from,
          to: edge.to,
          kind: edge.kind || 'flow',
          d: linkPath(from, to, obstacles, boardRect.height, gutters),
        }
      }).filter(Boolean)

      setLinks((current) => {
        if (current.length === next.length && current.every((item, index) => item.d === next[index].d && item.from === next[index].from && item.to === next[index].to)) {
          return current
        }
        return next
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    return () => observer.disconnect()
  }, [graph])

  const shownId = hoverId || (mode === 'pointer' ? selectedId : (focusId || selectedId))
  const shown = shownId ? graph.nodes[shownId] : null
  const related = shownId ? connectedIds(graph.edges, shownId) : null

  function move(currentId, key) {
    const columnIndex = graph.columns.findIndex((column) => column.nodeIds.includes(currentId))
    const column = graph.columns[columnIndex]
    const rowIndex = column.nodeIds.indexOf(currentId)
    let nextColumn = columnIndex
    let nextRow = rowIndex

    if (key === 'ArrowRight') nextColumn = Math.min(graph.columns.length - 1, columnIndex + 1)
    else if (key === 'ArrowLeft') nextColumn = Math.max(0, columnIndex - 1)
    else if (key === 'ArrowDown') nextRow = Math.min(column.nodeIds.length - 1, rowIndex + 1)
    else if (key === 'ArrowUp') nextRow = Math.max(0, rowIndex - 1)
    else return

    const destination = graph.columns[nextColumn]
    const nextId = destination.nodeIds[Math.min(nextRow, destination.nodeIds.length - 1)]
    setModeNow('keyboard')
    setFocusId(nextId)
    nodeRefs.current[nextId]?.focus()
  }

  function onKeyDown(event) {
    const current = event.target.closest('[data-node-id]')
    if (!current) return
    if (event.key === 'Tab' || event.key.startsWith('Arrow')) setModeNow('keyboard')
    if (event.key === 'Escape') {
      setSelectedId(null)
      setHoverId(null)
      setFocusId(null)
      setModeNow('keyboard')
      return
    }
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(event.key)) return
    event.preventDefault()
    move(current.dataset.nodeId, event.key)
  }

  return (
    <div className="tech-graph" role="group" aria-label={`${name} technology graph`} onKeyDown={onKeyDown}>
      <p className="tech-graph__hint" id={`${reactId}-hint`}>
        Select a technology by pointer, tap, or keyboard. Its role in {name} appears below.
      </p>
      <div className="tech-graph__board" ref={boardRef}>
        <svg className="tech-graph__links" aria-hidden="true">
          <defs>
            <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill="context-stroke" />
            </marker>
          </defs>
          {links.map((link) => {
            const active = related ? related.has(link.from) && related.has(link.to) && (link.from === shownId || link.to === shownId) : false
            const quiet = Boolean(related) && !active
            return (
              <path
                key={`${link.from}-${link.to}`}
                d={link.d}
                className={`tech-graph__link tech-graph__link--${link.kind}${active ? ' is-active' : ''}${quiet ? ' is-quiet' : ''}`}
                markerEnd={`url(#${markerId})`}
              />
            )
          })}
        </svg>
        <div className="tech-graph__columns" style={{ '--lanes': graph.columns.length }}>
          {graph.columns.map((column) => (
            <div className="tech-graph__column" key={column.id}>
              <p className="tech-graph__lane">{column.title}</p>
              {column.nodeIds.map((id) => {
                const node = graph.nodes[id]
                const isSelected = selectedId === id
                const isShown = shownId === id
                const isRelated = related ? related.has(id) : false
                const className = [
                  'tech-graph__node',
                  isShown ? 'is-shown' : '',
                  isSelected ? 'is-selected' : '',
                  related && isRelated && !isShown ? 'is-related' : '',
                  related && !isRelated ? 'is-quiet' : '',
                ].filter(Boolean).join(' ')
                return (
                  <button
                    key={id}
                    type="button"
                    className={className}
                    data-node-id={id}
                    ref={(element) => {
                      nodeRefs.current[id] = element
                    }}
                    aria-pressed={isSelected}
                    onPointerDown={() => {
                      setModeNow('pointer')
                    }}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setHoverId(id)
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType === 'mouse') setHoverId((current) => (current === id ? null : current))
                    }}
                    onFocus={() => {
                      if (inputMode.current === 'pointer') return
                      setFocusId(id)
                    }}
                    onBlur={() => setFocusId((current) => (current === id ? null : current))}
                    onClick={() => setSelectedId((current) => (current === id ? null : id))}
                  >
                    {node.label}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="tech-graph__panel edge-glow" id={detailId} aria-live="polite">
        {shown ? (
          <>
            <p className="tech-graph__panel-name">{shown.label}</p>
            <p>{shown.detail}</p>
          </>
        ) : (
          <p>Select a technology to see how {name} uses it.</p>
        )}
        {selectedId ? (
          <button className="btn btn--ghost tech-graph__clear" type="button" onClick={() => setSelectedId(null)}>
            Clear selection
          </button>
        ) : null}
      </div>
    </div>
  )
}
