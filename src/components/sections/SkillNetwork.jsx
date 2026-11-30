import { useId, useLayoutEffect, useRef, useState } from 'react'
import './SkillNetwork.css'

function rectsOverlap(a, b, pad) {
  return !(
    a.x + a.w / 2 + pad <= b.x - b.w / 2
    || b.x + b.w / 2 + pad <= a.x - a.w / 2
    || a.y + a.h / 2 + pad <= b.y - b.h / 2
    || b.y + b.h / 2 + pad <= a.y - a.h / 2
  )
}

function buildOrbit(width, items, nodeW, hubW, hubH) {
  const count = items.length
  const pad = 10
  const cx = width / 2
  const maxR = width / 2 - nodeW / 2 - pad
  for (let radius = 88; radius <= maxR; radius += 2) {
    const points = items.map((item, index) => {
      const angle = -Math.PI / 2 + (index / count) * Math.PI * 2
      return {
        id: item.id,
        h: item.h,
        x: cx + Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      }
    })
    const minY = Math.min(...points.map((point) => point.y - point.h / 2))
    const shift = pad - minY
    const placed = points.map((point) => ({
      id: point.id,
      x: point.x,
      y: point.y + shift,
      w: nodeW,
      h: point.h,
    }))
    const hub = { x: cx, y: shift, w: hubW, h: hubH }
    const rects = [hub, ...placed]
    const inside = rects.every((rect) => (
      rect.x - rect.w / 2 >= 2
      && rect.x + rect.w / 2 <= width - 2
      && rect.y - rect.h / 2 >= 2
    ))
    if (!inside) continue
    let hit = false
    for (let i = 0; i < rects.length && !hit; i += 1) {
      for (let j = i + 1; j < rects.length; j += 1) {
        if (rectsOverlap(rects[i], rects[j], 8)) {
          hit = true
          break
        }
      }
    }
    if (!hit) {
      const height = Math.max(...rects.map((rect) => rect.y + rect.h / 2)) + pad
      return { mode: 'orbit', radius, height, hub, nodes: placed, nodeW }
    }
  }
  return null
}

function buildSpine(width, items, hubW, hubH) {
  const gapX = 32
  const gapY = 16
  const pad = 8
  const colW = Math.min(176, Math.max(128, Math.floor((width - gapX - pad * 2) / 2)))
  const hub = {
    x: width / 2,
    y: hubH / 2 + pad,
    w: Math.min(hubW, width - pad * 2),
    h: hubH,
  }
  const nodes = []
  let y = hub.y + hub.h / 2 + 28
  for (let index = 0; index < items.length; index += 2) {
    const left = items[index]
    const right = items[index + 1]
    const rowH = Math.max(left.h, right ? right.h : 0)
    const rowY = y + rowH / 2
    if (!right) {
      nodes.push({ id: left.id, x: width / 2, y: rowY, w: Math.min(colW, width - pad * 2), h: left.h })
    } else {
      nodes.push({ id: left.id, x: pad + colW / 2, y: rowY, w: colW, h: left.h })
      nodes.push({ id: right.id, x: width - pad - colW / 2, y: rowY, w: colW, h: right.h })
    }
    y += rowH + gapY
  }
  return {
    mode: 'spine',
    radius: 0,
    height: y + pad,
    hub,
    nodes,
    nodeW: colW,
  }
}

function frameKey(frame) {
  if (!frame) return ''
  const parts = [frame.mode, frame.height, frame.nodeW, frame.hub.x, frame.hub.y, frame.hub.w, frame.hub.h]
  frame.nodes.forEach((node) => {
    parts.push(node.id, node.x, node.y, node.w, node.h)
  })
  return parts.map((part) => (typeof part === 'number' ? Math.round(part) : part)).join('|')
}

function relativeRect(rect, boardRect) {
  return {
    left: rect.left - boardRect.left,
    top: rect.top - boardRect.top,
    width: rect.width,
    height: rect.height,
  }
}

function boundaryPoint(rect, towardX, towardY) {
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const dx = towardX - cx
  const dy = towardY - cy
  if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return { x: cx, y: cy }
  const sx = Math.abs(dx) > 0.01 ? (rect.width / 2) / Math.abs(dx) : Infinity
  const sy = Math.abs(dy) > 0.01 ? (rect.height / 2) / Math.abs(dy) : Infinity
  const scale = Math.min(sx, sy)
  return { x: cx + dx * scale, y: cy + dy * scale }
}

export default function SkillNetwork({ network, wide = false }) {
  const reactId = useId()
  const titleId = `${reactId}-title`
  const detailId = `${reactId}-detail`
  const boardRef = useRef(null)
  const hubRef = useRef(null)
  const nodeRefs = useRef({})
  const frameKeyRef = useRef('')
  const inputMode = useRef('keyboard')
  const [mode, setMode] = useState('keyboard')
  const [frame, setFrame] = useState(null)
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
    const hub = hubRef.current
    if (!board || !hub) return undefined

    function readSizes(nodeW, hubW) {
      hub.style.width = `${hubW}px`
      const items = network.nodes.map((node) => {
        const element = nodeRefs.current[node.id]
        element.style.width = `${nodeW}px`
        return { id: node.id, h: Math.max(44, element.offsetHeight) }
      })
      return { items, hubW: hub.offsetWidth, hubH: Math.max(44, hub.offsetHeight) }
    }

    function measure() {
      const width = board.clientWidth
      if (width < 40) return
      const orbitNodeW = width >= 900 ? 158 : 142
      const orbitHubW = Math.min(188, Math.max(150, orbitNodeW + 24))
      const orbitSizes = readSizes(orbitNodeW, orbitHubW)
      let next = buildOrbit(width, orbitSizes.items, orbitNodeW, orbitSizes.hubW, orbitSizes.hubH)
      if (!next) {
        const spineHubW = Math.min(176, width - 24)
        const probe = Math.min(176, Math.max(128, Math.floor((width - 48) / 2)))
        const spineSizes = readSizes(probe, spineHubW)
        next = buildSpine(width, spineSizes.items, spineSizes.hubW, spineSizes.hubH)
      }
      const key = frameKey(next)
      if (key === frameKeyRef.current) return
      frameKeyRef.current = key
      setFrame(next)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    let live = true
    const fonts = document.fonts
    if (fonts) fonts.ready.then(() => { if (live) measure() })
    return () => {
      live = false
      observer.disconnect()
    }
  }, [network])

  useLayoutEffect(() => {
    const board = boardRef.current
    const hub = hubRef.current
    if (!board || !hub || !frame) return
    const boardRect = board.getBoundingClientRect()
    const hubRect = relativeRect(hub.getBoundingClientRect(), boardRect)
    const hubCenter = { x: hubRect.left + hubRect.width / 2, y: hubRect.top + hubRect.height / 2 }
    const next = network.nodes.map((node) => {
      const rect = relativeRect(nodeRefs.current[node.id].getBoundingClientRect(), boardRect)
      const nodeCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      if (frame.mode === 'spine') {
        const trunkX = hubCenter.x
        const startY = hubRect.top + hubRect.height
        const centered = Math.abs(nodeCenter.x - trunkX) < 12
        const endX = centered ? trunkX : (nodeCenter.x < trunkX ? rect.left + rect.width : rect.left)
        const endY = centered ? rect.top : nodeCenter.y
        return {
          id: node.id,
          d: `M ${trunkX.toFixed(1)} ${startY.toFixed(1)} L ${trunkX.toFixed(1)} ${endY.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        }
      }
      const start = boundaryPoint(hubRect, nodeCenter.x, nodeCenter.y)
      const end = boundaryPoint(rect, hubCenter.x, hubCenter.y)
      return {
        id: node.id,
        d: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      }
    })
    setLinks((current) => {
      if (current.length === next.length && current.every((item, index) => item.d === next[index].d && item.id === next[index].id)) {
        return current
      }
      return next
    })
  }, [frame, network])

  const shownId = hoverId || (mode === 'pointer' ? selectedId : (focusId || selectedId))
  const shownNode = shownId && shownId !== 'hub' ? network.nodes.find((node) => node.id === shownId) : null
  const shown = shownId === 'hub'
    ? { name: network.label, detail: network.summary, level: '' }
    : shownNode

  function placeStyle(box) {
    if (!box) return undefined
    return {
      width: box.w,
      left: box.x,
      top: box.y,
    }
  }

  function move(currentId, key) {
    if (!frame) return
    const points = [{ id: 'hub', x: frame.hub.x, y: frame.hub.y }, ...frame.nodes]
    const current = points.find((point) => point.id === currentId)
    if (!current) return
    const xWant = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0
    const yWant = key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0
    let best = null
    let bestScore = Infinity
    points.forEach((point) => {
      if (point.id === current.id) return
      const dx = point.x - current.x
      const dy = point.y - current.y
      if (xWant && (Math.sign(dx) !== xWant || Math.abs(dx) < 12)) return
      if (yWant && (Math.sign(dy) !== yWant || Math.abs(dy) < 12)) return
      const primary = xWant ? Math.abs(dx) : Math.abs(dy)
      const secondary = xWant ? Math.abs(dy) : Math.abs(dx)
      const score = primary + secondary * 1.6
      if (score < bestScore) {
        bestScore = score
        best = point
      }
    })
    if (!best) return
    setModeNow('keyboard')
    setFocusId(best.id)
    if (best.id === 'hub') hubRef.current?.querySelector('button')?.focus()
    else nodeRefs.current[best.id]?.focus()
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

  function nodeClass(id) {
    const isShown = shownId === id
    const isRelated = shownId === 'hub' || shownId === id || (shownId && id === 'hub')
    return [
      id === 'hub' ? 'skill-net__hub-button' : 'skill-net__node',
      isShown ? 'is-shown' : '',
      selectedId === id ? 'is-selected' : '',
      shownId && isRelated && !isShown ? 'is-related' : '',
      shownId && !isRelated ? 'is-quiet' : '',
    ].filter(Boolean).join(' ')
  }

  return (
    <section
      className={`skill-net${wide ? ' skill-net--wide' : ''}`}
      data-tone={network.tone}
      data-layout={frame?.mode || 'pending'}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
    >
      <div className="skill-net__board" ref={boardRef} style={{ height: frame ? frame.height : undefined }}>
        <svg className="skill-net__links" aria-hidden="true">
          {frame?.mode === 'orbit' ? (
            <circle className="skill-net__ring" cx={frame.hub.x} cy={frame.hub.y} r={frame.radius} />
          ) : null}
          {links.map((link) => {
            const active = shownId === 'hub' || shownId === link.id
            const quiet = Boolean(shownId) && !active
            return (
              <path
                key={link.id}
                d={link.d}
                className={`skill-net__link${active ? ' is-active' : ''}${quiet ? ' is-quiet' : ''}`}
              />
            )
          })}
        </svg>
        <h3 id={titleId} className="skill-net__hub" ref={hubRef} style={placeStyle(frame?.hub)}>
          <button
            type="button"
            className={nodeClass('hub')}
            data-node-id="hub"
            aria-pressed={selectedId === 'hub'}
            onPointerDown={() => setModeNow('pointer')}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setHoverId('hub')
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === 'mouse') setHoverId((current) => (current === 'hub' ? null : current))
            }}
            onFocus={() => {
              if (inputMode.current === 'pointer') return
              setFocusId('hub')
            }}
            onBlur={() => setFocusId((current) => (current === 'hub' ? null : current))}
            onClick={() => setSelectedId((current) => (current === 'hub' ? null : 'hub'))}
          >
            {network.label}
          </button>
        </h3>
        {network.nodes.map((node) => {
          const box = frame?.nodes.find((item) => item.id === node.id)
          return (
            <button
              key={node.id}
              type="button"
              className={nodeClass(node.id)}
              data-node-id={node.id}
              ref={(element) => {
                nodeRefs.current[node.id] = element
              }}
              style={placeStyle(box)}
              aria-pressed={selectedId === node.id}
              onPointerDown={() => setModeNow('pointer')}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setHoverId(node.id)
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') setHoverId((current) => (current === node.id ? null : current))
              }}
              onFocus={() => {
                if (inputMode.current === 'pointer') return
                setFocusId(node.id)
              }}
              onBlur={() => setFocusId((current) => (current === node.id ? null : current))}
              onClick={() => setSelectedId((current) => (current === node.id ? null : node.id))}
            >
              {node.name}
            </button>
          )
        })}
      </div>
      <div className="skill-net__panel edge-glow" id={detailId} aria-live="polite">
        {shown ? (
          <>
            <p className="skill-net__panel-name">
              {shown.name}
              {shown.level ? <span className={`skill-net__level skill-net__level--${shown.level === 'Core' ? 'core' : 'hands'}`}>{shown.level}</span> : null}
            </p>
            <p>{shown.detail}</p>
          </>
        ) : (
          <p>Select a technology to see where this portfolio uses it.</p>
        )}
        {selectedId ? (
          <button
            className="btn btn--ghost skill-net__clear"
            type="button"
            onClick={() => {
              setSelectedId(null)
              setHoverId(null)
              setFocusId(null)
            }}
          >
            Clear selection
          </button>
        ) : null}
      </div>
    </section>
  )
}
