import { PLOT_STAGES } from '../constants'

export default function RightPanel({
  focusedPanel,
  setFocusedPanel,
  rightWidth,
  setCenterTab,
  dailyGoal,
  setDailyGoal,
  currentTextLength,
  goalPercent,
  isGoalReached,
  timeLeft,
  setTimeLeft,
  isTimerRunning,
  setIsTimerRunning,
  formatTimer,
  snapshots,
  selectedSnapshotId,
  setSelectedSnapshotId,
  handleCreateSnapshot,
  handleRollbackSnapshot,
  handleDeleteSnapshot,
  handleExportProjectJson,
  handleImportProjectJson,
  effectiveBinderStageId,
  binderStageId,
  setBinderStageId,
  selectedStageId,
  binderEpisodes,
  selectedDetailedEpisodeId,
  handleBinderSelectEpisode,
  handleBinderUpdateEpisodeTitle,

  handleExportManuscript,
  handleExportEPub,
  handleRightMouseDown,
  isResizing,
  resetWidth,
  isMobile,
  mobileTab,
}) {
  return (
    <section
      className={`relative flex flex-shrink-0 flex-col overflow-hidden bg-[#1a1a1a] ${
        isResizing ? '' : 'transition-all duration-200'
      } ${isMobile ? 'pb-16 w-full' : ''}`}
      style={{
        width: isMobile
          ? (mobileTab === 'settings' ? '100%' : '0px')
          : (focusedPanel === 'right'
              ? 'calc(100% - 96px)'
              : focusedPanel === 'normal'
              ? `${rightWidth}px`
              : '48px'),
        display: isMobile && mobileTab !== 'settings' ? 'none' : 'flex'
      }}
    >
      {!isMobile && focusedPanel !== 'normal' && focusedPanel !== 'right' ? (
        <div
          onClick={() => setFocusedPanel('normal')}
          className="flex flex-col items-center py-4 h-full cursor-pointer hover:bg-zinc-800/40 transition-colors select-none w-12"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setFocusedPanel('normal')
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition"
            title="보조 도구창 열기"
          >
            ←
          </button>
          <span
            className="mt-8 text-zinc-500 font-bold text-xs uppercase tracking-widest whitespace-nowrap select-none"
            style={{ writingMode: 'vertical-lr' }}
          >
            보조 도구창
          </span>
        </div>
      ) : (
        <>
          {/* Inspector Header */}
          <header className="shrink-0 border-b border-[#2a2a2a] px-4 py-3.5 bg-[#1e1e1e]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-zinc-200">보조 도구창</h2>
                <p className="mt-0.5 text-[10px] text-zinc-600">Inspector</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFocusedPanel(focusedPanel === 'right' ? 'normal' : 'right')
                  }
                  className="rounded border border-zinc-700 bg-zinc-800/40 hover:bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400 hover:text-zinc-200 transition"
                  title={focusedPanel === 'right' ? '패널 크기 복원' : '패널 최대화'}
                >
                  {focusedPanel === 'right' ? '🗗' : '🗖'}
                </button>
                <button
                  type="button"
                  onClick={() => setCenterTab('write')}
                  className="rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 px-2.5 py-1.5 text-[10px] font-semibold text-indigo-300 transition"
                >
                  ✍️ 집필 탭 열기
                </button>
              </div>
            </div>
          </header>

          {/* Scrollable Tool Stack */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 space-y-3">
            {/* ① 🎯 오늘의 목표 & 포모도로 타이머 */}
            <div className="shrink-0 rounded-xl border border-[#2a2a2a] bg-[#141414] p-3 text-xs space-y-3">
              <div className="flex items-start justify-between gap-3">
                {/* 목표 */}
                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-zinc-300 text-[11px]">
                      🎯 오늘의 목표
                    </span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={dailyGoal}
                        onChange={(e) =>
                          setDailyGoal(Math.max(1, parseInt(e.target.value) || 0))
                        }
                        className="w-14 bg-[#222222] border border-[#333333] text-zinc-200 text-[11px] font-semibold px-1 py-0.5 rounded outline-none focus:border-amber-500/50 text-center"
                      />
                      <span className="text-zinc-500 text-[10px]">자</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-[10px] text-zinc-500 font-medium">
                    <span>현재: {currentTextLength.toLocaleString()}자</span>
                    <span>달성률: {goalPercent}%</span>
                  </div>
                </div>
                {/* 포모도로 */}
                <div className="shrink-0 flex flex-col items-end space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-zinc-500">
                      ⏱ 집중
                    </span>
                    <span className="font-mono text-xs font-bold text-amber-400 bg-[#222222] px-1.5 py-0.5 rounded border border-[#333333]">
                      {formatTimer(timeLeft)}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {!isTimerRunning ? (
                      <button
                        type="button"
                        onClick={() => setIsTimerRunning(true)}
                        className="rounded bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-400 transition cursor-pointer"
                      >
                        ▶ 시작
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsTimerRunning(false)}
                        className="rounded bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-amber-400 transition cursor-pointer"
                      >
                        ❚❚ 일시정지
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsTimerRunning(false)
                        setTimeLeft(25 * 60)
                      }}
                      className="rounded bg-zinc-800 hover:bg-zinc-700 border border-[#333333] px-1.5 py-0.5 text-[9px] font-semibold text-zinc-400 transition cursor-pointer"
                    >
                      🔄
                    </button>
                  </div>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden border border-[#2a2a2a]">
                  <div
                    style={{ width: `${goalPercent}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isGoalReached
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                        : 'bg-gradient-to-r from-amber-500 to-emerald-500'
                    }`}
                  />
                </div>
                {isGoalReached && (
                  <div className="flex items-center justify-center gap-1 text-[10px] text-emerald-400 font-semibold animate-pulse mt-0.5">
                    🎉 오늘의 목표 달성! (+
                    {(currentTextLength - dailyGoal).toLocaleString()}자)
                  </div>
                )}
              </div>
            </div>

            {/* ② ⏳ 타임머신 스냅샷 */}
            <div className="shrink-0 rounded-xl border border-[#2a2a2a] bg-[#141414] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-zinc-300">
                  ⏳ 타임머신 스냅샷
                </span>
                <button
                  type="button"
                  onClick={() => handleCreateSnapshot()}
                  className="rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2 py-1 text-[10px] font-medium text-amber-400 transition"
                >
                  📸 백업
                </button>
              </div>
              {snapshots.length === 0 ? (
                <div className="text-[10px] text-zinc-600 italic py-2 text-center bg-[#111111] rounded border border-[#222222]">
                  백업된 과거 버전이 없습니다.
                </div>
              ) : (
                <div className="flex gap-1.5 items-center">
                  <select
                    value={selectedSnapshotId}
                    onChange={(e) => setSelectedSnapshotId(e.target.value)}
                    className="flex-1 min-w-0 rounded border border-[#333333] bg-[#222222] px-2.5 py-1 text-xs text-zinc-200 outline-none focus:border-amber-500/50"
                  >
                    <option value="">⏳ 버전 선택...</option>
                    {snapshots.map((snap) => (
                      <option key={snap.id} value={snap.id}>
                        {snap.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleRollbackSnapshot}
                    disabled={!selectedSnapshotId}
                    className={`rounded px-2 py-1 text-[10px] font-semibold transition ${
                      selectedSnapshotId
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                        : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                    }`}
                  >
                    🔄
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSnapshot(selectedSnapshotId)}
                    disabled={!selectedSnapshotId}
                    className={`rounded p-1 text-xs transition ${
                      selectedSnapshotId
                        ? 'bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/40 cursor-pointer'
                        : 'bg-zinc-800 text-zinc-600 cursor-not-allowed border border-transparent'
                    }`}
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* 물리 파일로 로컬 PC 백업/복원 단독 제어 단추 세트 */}
              <div className="border-t border-[#252525] pt-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleExportProjectJson}
                  className="flex-1 rounded bg-[#222222] hover:bg-[#2c2c2c] border border-[#333333] text-[9px] font-bold text-zinc-400 py-1.5 transition active:scale-97 cursor-pointer text-center"
                  title="현재 소설의 모든 설정을 단독 JSON 세이브 파일로 내 컴퓨터에 다운로드합니다."
                >
                  📥 파일 내보내기 (.json)
                </button>
                <label className="flex-1 m-0">
                  <span className="block rounded bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/35 text-[9px] font-bold text-indigo-300 py-1.5 transition active:scale-97 cursor-pointer text-center">
                    📤 파일 불러오기 (.json)
                  </span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportProjectJson}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* ③ 📁 에피소드 바인더 (단계별 탐색기) */}
            <div className="shrink-0 rounded-xl border border-[#2a2a2a] bg-[#141414] overflow-hidden">
              {/* 바인더 헤더 */}
              <div className="flex items-center justify-between px-3 pt-3 pb-2 border-b border-[#222222]">
                <span className="text-[11px] font-bold text-zinc-300">
                  📁 에피소드 바인더
                </span>
              </div>

              {/* 단계 선택 필터 탭 */}
              <div className="grid grid-cols-4 gap-px bg-[#1f1f1f] mb-0">
                {PLOT_STAGES.map((stage) => {
                  const isSelected = effectiveBinderStageId === stage.id
                  const isWriting = selectedStageId === stage.id
                  const accentMap = {
                    sky: {
                      active: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
                      dot: 'bg-sky-400',
                    },
                    amber: {
                      active: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                      dot: 'bg-amber-400',
                    },
                    rose: {
                      active: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
                      dot: 'bg-rose-400',
                    },
                    violet: {
                      active: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
                      dot: 'bg-violet-400',
                    },
                  }
                  const accent = accentMap[stage.accent]
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setBinderStageId(stage.id)}
                      className={`relative py-2 text-[10px] font-semibold transition-all border-b-2 ${
                        isSelected
                          ? `${accent.active} border-current`
                          : 'text-zinc-600 hover:text-zinc-400 bg-[#141414] border-transparent hover:bg-[#1a1a1a]'
                      }`}
                      title={stage.description}
                    >
                      {stage.label}
                      {isWriting && (
                        <span
                          className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${accent.dot}`}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* 에피소드 리스트 */}
              <div className="p-2 space-y-1 max-h-52 overflow-y-auto">
                {binderEpisodes.length === 0 ? (
                  <div className="py-4 text-center text-[10px] text-zinc-600 italic">
                    에피소드가 없습니다
                  </div>
                ) : (
                  binderEpisodes.map((ep) => {
                    const overallEpisodeId = ep.id
                    const displayTitle = ep.title ? ep.title : '줄거리 대기 중...'
                    const isSelectedInDetailed =
                      selectedDetailedEpisodeId === overallEpisodeId
                    const isHighlighted = isSelectedInDetailed

                    const stageAccentMap = {
                      exposition: {
                        badge: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
                        label: '발단',
                      },
                      rising: {
                        badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
                        label: '전개',
                      },
                      climax: {
                        badge: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
                        label: '위기',
                      },
                      resolution: {
                        badge: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
                        label: '결말',
                      },
                    }
                    const stageAccent = stageAccentMap[effectiveBinderStageId]

                    return (
                      <div
                        key={ep.id}
                        className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 transition-all border ${
                          isHighlighted
                            ? 'bg-amber-500/10 border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.05)]'
                            : 'border-transparent hover:bg-[#1e1e1e] hover:border-[#2e2e2e]'
                        }`}
                        onClick={() => handleBinderSelectEpisode(ep.id)}
                      >
                        {/* 번호 */}
                        <span
                          className={`shrink-0 w-5 h-5 flex items-center justify-center rounded text-[9px] font-bold font-mono ${
                            isHighlighted
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-[#222222] text-zinc-500'
                          }`}
                        >
                          {overallEpisodeId}
                        </span>

                        {/* 제목 */}
                        <div
                          className="flex-1 min-w-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isHighlighted ? (
                            <input
                              type="text"
                              value={ep.title || ''}
                              onChange={(e) =>
                                handleBinderUpdateEpisodeTitle(ep.id, e.target.value)
                              }
                              placeholder="줄거리 대기 중..."
                              className="w-full bg-transparent border-none outline-none text-[11px] font-medium text-amber-400 focus:ring-0 p-0 truncate"
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <span className="block text-[11px] font-medium text-zinc-300 truncate leading-tight">
                              제 {overallEpisodeId}화. {displayTitle}
                            </span>
                          )}
                          {ep.text && (
                            <span className="block text-[9px] text-zinc-600 truncate mt-0.5 leading-tight">
                              {ep.text.slice(0, 40).replace(/\n/g, ' ')}…
                            </span>
                          )}
                        </div>

                        {/* 단계 미니 태그 */}
                        <span
                          className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[8px] font-semibold hidden group-hover:inline-flex ${stageAccent.badge}`}
                        >
                          {stageAccent.label}
                        </span>

                        {/* 집필 중 뱃지 */}
                        {isHighlighted && (
                          <span className="shrink-0 rounded-full bg-amber-500/20 border border-amber-400/30 px-1.5 py-0.5 text-[8px] font-semibold text-amber-300">
                            🎯 활성 화수
                          </span>
                        )}
                      </div>
                    )
                  })
                )}
              </div>
            </div>



            {/* ⑦ 💾 내보내기 */}
            <div className="shrink-0 rounded-xl border border-[#2a2a2a] bg-[#141414] p-3 space-y-2">
              <button
                type="button"
                onClick={handleExportManuscript}
                className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 py-2.5 px-3 text-xs font-semibold text-white transition-all shadow-[0_4px_12px_rgba(244,63,94,0.15)] hover:shadow-[0_4px_20px_rgba(244,63,94,0.25)] flex items-center justify-center gap-1.5"
              >
                💾 하나의 원고로 내보내기 (.txt)
              </button>
              <button
                type="button"
                onClick={handleExportEPub}
                className="w-full rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 py-2.5 px-3 text-xs font-semibold text-white transition-all shadow-[0_4px_12px_rgba(16,185,129,0.15)] hover:shadow-[0_4px_20px_rgba(16,185,129,0.25)] flex items-center justify-center gap-1.5"
              >
                📚 정식 전자책(ePub/HTML) 발행
              </button>
            </div>
          </div>
        </>
      )}

      {/* 좌우 크기 조절 구분선 (Right Resize Handle) */}
      {focusedPanel === 'normal' && (
        <div
          onMouseDown={handleRightMouseDown}
          onDoubleClick={resetWidth}
          title="더블클릭하면 크기 초기화"
          className={`w-2 -ml-1 cursor-col-resize select-none transition-colors duration-150 absolute top-0 left-0 z-50 self-stretch flex-shrink-0 h-full ${
            focusedPanel === 'normal' ? 'bg-[#2a2a2a] hover:bg-indigo-500/50' : 'hidden'
          }`}
        />
      )}
    </section>
  )
}
