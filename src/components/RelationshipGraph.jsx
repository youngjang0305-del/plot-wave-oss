import { useState, useEffect, useRef } from 'react'

const ROLE_COLORS = {
  '주인공': { node: '#38bdf8', text: '#0ea5e9', bg: 'rgba(56,189,248,0.15)' },
  '조연': { node: '#fbbf24', text: '#d97706', bg: 'rgba(251,191,36,0.15)' },
  '대립자': { node: '#f43f5e', text: '#e11d48', bg: 'rgba(244,63,94,0.15)' }
}

export default function RelationshipGraph({ characters, relationships }) {
  const [positions, setPositions] = useState({})
  const [draggingNode, setDraggingNode] = useState(null)
  const svgRef = useRef(null)

  useEffect(() => {
    const newPositions = { ...positions }
    let needsUpdate = false

    characters.forEach((char, index) => {
      if (!newPositions[char.id]) {
        const angle = (index / characters.length) * 2 * Math.PI
        // 배치 간격을 170으로 늘려 인물 간의 거리를 널찍하게 확보
        const radius = 170 
        newPositions[char.id] = {
          x: 250 + radius * Math.cos(angle),
          y: 250 + radius * Math.sin(angle)
        }
        needsUpdate = true
      }
    })

    Object.keys(newPositions).forEach(id => {
      if (!characters.some(c => c.id === id)) {
        delete newPositions[id]
        needsUpdate = true
      }
    })

    if (needsUpdate) {
      setPositions(newPositions)
    }
  }, [characters])

  const handleMouseDown = (id) => (e) => {
    e.preventDefault()
    setDraggingNode(id)
  }

  const handleMouseMove = (e) => {
    if (!draggingNode || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setPositions((prev) => ({
      ...prev,
      [draggingNode]: { x, y }
    }))
  }

  const handleMouseUp = () => {
    setDraggingNode(null)
  }

  const edges = []
  characters.forEach(c1 => {
    characters.forEach(c2 => {
      if (c1.id === c2.id) return
      const key = `${c1.id}-${c2.id}`
      const relationText = relationships[key]

      if (relationText && relationText.trim()) {
        edges.push({
          from: c1.id,
          to: c2.id,
          text: relationText
        })
      }
    })
  })

  return (
    <div className="w-full flex flex-col bg-[#141414] rounded-xl border border-[#2e2e2e] overflow-hidden">
      <div className="p-4 bg-[#1e1e1e] border-b border-[#2e2e2e] flex justify-between items-center shrink-0">
        <div>
          <h3 className="text-sm font-bold text-zinc-200">🔮 관계도 가상 칠판 (확대 모드)</h3>
          <p className="text-xs text-zinc-500">이름표가 커졌습니다. 마우스로 드래그하여 서사를 자유롭게 배치하세요.</p>
        </div>
      </div>

      <div className="flex-1 relative bg-[#0f0f0f] select-none min-h-[500px]">
        <svg
          ref={svgRef}
          className="w-full h-full min-h-[500px]"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <defs>
            {/* 커진 노드 반경에 맞춰 refX를 38로 조정하여 테두리에 화살표가 딱 붙게 세팅 */}
            <marker id="arrow" viewBox="0 0 10 10" refX="38" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#555555" />
            </marker>
          </defs>

          {/* 선 및 말풍선 레이어 */}
          {edges.map((edge, idx) => {
            const p1 = positions[edge.from]
            const p2 = positions[edge.to]
            if (!p1 || !p2) return null

            const midX = (p1.x + p2.x) / 2
            const midY = (p1.y + p2.y) / 2

            return (
              <g key={idx}>
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#3e3e3e" strokeWidth="2.5" markerEnd="url(#arrow)" />
                <g transform={`translate(${midX}, ${midY})`}>
                  {/* 글자가 넉넉히 들어가도록 100x22 규격으로 빌드업 */}
                  <rect x={-50} y={-11} width={100} height={22} rx={4} fill="#1f1f1f" stroke="#444444" strokeWidth="1" />
                  <text textAnchor="middle" y={4} fill="#e4e4e7" fontSize="11" className="font-sans font-bold">{edge.text}</text>
                </g>
              </g>
            )
          })}

          {/* 인물 대형 자석 레이어 */}
          {characters.map((char) => {
            const pos = positions[char.id]
            if (!pos) return null
            const color = ROLE_COLORS[char.role] || ROLE_COLORS['조연']

            return (
              <g key={char.id} transform={`translate(${pos.x}, ${pos.y})`} onMouseDown={handleMouseDown(char.id)} className="cursor-grab active:cursor-grabbing">
                {/* 24에서 36으로 대폭 확장된 시각 뷰포트 */}
                <circle r="36" fill="#1e1e1e" stroke={color.node} strokeWidth="3" />
                <circle r="31" fill={color.bg} />
                <text textAnchor="middle" y={5} fill="#ffffff" fontSize="13" fontWeight="black" className="pointer-events-none">{char.name}</text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
