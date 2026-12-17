import { useState, useEffect } from 'react'

const THEMES = {
  cream: { bg: 'bg-[#f4ecd8]', text: 'text-[#2b2b2b]', editorBg: 'bg-[#faf6eb]', border: 'border-[#e6dabc]', label: '크림 원고지' },
  dark: { bg: 'bg-[#181818]', text: 'text-zinc-200', editorBg: 'bg-[#1e1e1e]', border: 'border-[#2d2d2d]', label: '야간 모드' },
  pure: { bg: 'bg-[#ffffff]', text: 'text-zinc-900', editorBg: 'bg-[#f9f9f9]', border: 'border-[#e5e5e5]', label: '순백 우유' }
}

const FONTS = {
  myeongjo: { className: 'font-serif', label: '정석 명조체' },
  gothic: { className: 'font-sans', label: '깔끔 고딕체' },
  mono: { className: 'font-mono', label: '코딩 모노체' }
}

export default function NovelEditor({ currentEpisode, onChangeText, dailyGoal }) {
  const [editorStyle, setEditorStyle] = useState(() => {
    const saved = localStorage.getItem('pw_editor_style')
    return saved ? JSON.parse(saved) : {
      theme: 'dark',
      font: 'myeongjo',
      fontSize: 16,
      lineHeight: 2.0,
      widthMode: 'medium'
    }
  })

  useEffect(() => {
    localStorage.setItem('pw_editor_style', JSON.stringify(editorStyle))
  }, [editorStyle])

  if (!currentEpisode) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#181818] text-zinc-500 text-sm">
        📝 에피소드 기획 탭에서 집필할 화수를 먼저 선택해 주세요.
      </div>
    )
  }

  const textValue = currentEpisode.text || ''
  const textLength = textValue.length
  const goalPercent = Math.min(100, Math.round((textLength / dailyGoal) * 100))
  const activeTheme = THEMES[editorStyle.theme] || THEMES.dark
  const activeFont = FONTS[editorStyle.font] || FONTS.myeongjo

  const widthClasses = {
    narrow: 'max-w-[420px] shadow-[0_0_40px_rgba(0,0,0,0.15)] px-6 py-8',
    medium: 'max-w-2xl px-12 py-10',
    wide: 'max-w-5xl px-16 py-12'
  }

  return (
    <div className={`flex flex-1 flex-col overflow-hidden transition-colors duration-200 ${activeTheme.bg}`}>
      <header className={`flex shrink-0 items-center justify-between border-b px-6 py-2.5 bg-black/10 ${activeTheme.border}`}>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-0.5 rounded ${editorStyle.theme === 'cream' ? 'bg-[#e6dabc] text-amber-950' : 'bg-zinc-800 text-zinc-300'}`}>
            제 {currentEpisode.id}화 집필 중
          </span>
          <h2 className={`text-xs font-bold truncate max-w-[180px] ${activeTheme.text}`}>
            {currentEpisode.title || '제목 없음'}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-black/15 p-0.5 rounded-lg border border-zinc-700/20">
            {Object.keys(THEMES).map((tKey) => (
              <button
                key={tKey}
                type="button"
                onClick={() => setEditorStyle(prev => ({ ...prev, theme: tKey }))}
                className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${editorStyle.theme === tKey ? 'bg-amber-500 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                {THEMES[tKey].label}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-black/15 p-0.5 rounded-lg border border-zinc-700/20">
            {Object.keys(FONTS).map((fKey) => (
              <button
                key={fKey}
                type="button"
                onClick={() => setEditorStyle(prev => ({ ...prev, font: fKey }))}
                className={`px-2 py-1 text-[10px] font-bold rounded transition-all ${editorStyle.font === fKey ? 'bg-amber-500 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                {FONTS[fKey].label}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-black/15 p-0.5 rounded-lg border border-zinc-700/20">
            <button
              type="button"
              onClick={() => setEditorStyle(prev => ({ ...prev, widthMode: 'narrow' }))}
              className={`px-1.5 py-1 text-[10px] rounded ${editorStyle.widthMode === 'narrow' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400'}`}
              title="스마트폰 화면 가독성 예측 모드"
            >
              📱 폰배치
            </button>
            <button
              type="button"
              onClick={() => setEditorStyle(prev => ({ ...prev, widthMode: 'medium' }))}
              className={`px-1.5 py-1 text-[10px] rounded ${editorStyle.widthMode === 'medium' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400'}`}
            >
              기본폭
            </button>
            <button
              type="button"
              onClick={() => setEditorStyle(prev => ({ ...prev, widthMode: 'wide' }))}
              className={`px-1.5 py-1 text-[10px] rounded ${editorStyle.widthMode === 'wide' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400'}`}
            >
              넓게
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-zinc-400 border-l border-zinc-700/30 pl-3">
            <div className="flex items-center gap-1.5">
              <span>가수:</span>
              <input
                type="range"
                min="13"
                max="26"
                value={editorStyle.fontSize}
                onChange={(e) => setEditorStyle(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                className="w-16 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <span className="w-4 font-mono">{editorStyle.fontSize}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span>줄간:</span>
              <input
                type="range"
                min="15"
                max="30"
                step="1"
                value={editorStyle.lineHeight * 10}
                onChange={(e) => setEditorStyle(prev => ({ ...prev, lineHeight: parseInt(e.target.value) / 10 }))}
                className="w-16 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <span className="w-6 font-mono">{editorStyle.lineHeight.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 w-full overflow-y-auto flex justify-center custom-scrollbar">
        <textarea
          value={textValue}
          onChange={(e) => onChangeText(currentEpisode.id, e.target.value)}
          style={{
            fontSize: `${editorStyle.fontSize}px`,
            lineHeight: editorStyle.lineHeight,
          }}
          className={`w-full h-full resize-none bg-transparent outline-none tracking-wide focus:ring-0 border-transparent focus:border-transparent ${activeFont.className} ${activeTheme.text} ${widthClasses[editorStyle.widthMode]} transition-all duration-150`}
          placeholder="이곳에 서사를 펼쳐 나가세요..."
        />
      </div>

      <footer className={`shrink-0 border-t bg-black/5 px-6 py-2 flex items-center justify-between text-[11px] font-mono ${activeTheme.border}`}>
        <div className="flex items-center gap-4">
          <span className="text-zinc-500">공백 포함: <strong className={activeTheme.text}>{textLength.toLocaleString()}</strong> 자</span>
          <span className="text-zinc-500">공백 제외: <strong className={activeTheme.text}>{textValue.replace(/\s/g, '').length.toLocaleString()}</strong> 자</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-zinc-500">일일 목표({dailyGoal.toLocaleString()}자): {goalPercent}%</span>
          <div className="w-28 h-1.5 bg-zinc-800/40 rounded-full overflow-hidden border border-zinc-700/10">
            <div style={{ width: `${goalPercent}%` }} className="h-full bg-amber-500 transition-all duration-300" />
          </div>
        </div>
      </footer>
    </div>
  )
}
