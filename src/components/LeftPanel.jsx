import { useState } from 'react'
import { CHARACTER_ROLES, ROLE_BADGE_STYLES, inputClassName } from '../constants'


function CharacterCard({ character, onDelete }) {
  return (
    <article className="relative rounded-xl border border-[#2e2e2e] bg-[#242424] p-3.5 pb-4">
      <button
        type="button"
        onClick={() => onDelete(character.id)}
        aria-label={`${character.name} 삭제`}
        className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded text-xs text-zinc-500 transition hover:bg-[#333333] hover:text-zinc-200"
      >
        ✕
      </button>
      <span
        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${ROLE_BADGE_STYLES[character.role]}`}
      >
        {character.role}
      </span>
      <h3 className="mt-2 pr-6 text-base font-semibold text-zinc-100">{character.name}</h3>
      {character.traits ? (
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">{character.traits}</p>
      ) : (
        <p className="mt-1.5 text-sm italic text-zinc-400">성격 및 특징 없음</p>
      )}
    </article>
  )
}

export default function LeftPanel({
  projects,
  currentProjectId,
  setCurrentProjectId,
  currentProject,
  focusedPanel,
  setFocusedPanel,
  handleCreateProject,
  handleDeleteProject,
  isEditingTitle,
  setIsEditingTitle,
  editingTitleValue,
  setEditingTitleValue,
  handleSaveTitle,
  genre,
  setGenre,
  activeTab,
  setActiveTab,
  advancedConfig,
  setAdvancedConfig,
  copyPlanningPrompt,
  bulkImportText,
  setBulkImportText,
  handleBulkImport,
  // Characters Tab local/parent state
  characters,
  draftName,
  setDraftName,
  draftRole,
  setDraftRole,
  draftTraits,
  setDraftTraits,
  handleAddCharacter,
  handleDeleteCharacter,
  // Worldview Tab local/parent state
  worldview,
  draftWorldCategory,
  setDraftWorldCategory,
  draftWorldTitle,
  setDraftWorldTitle,
  draftWorldDesc,
  setDraftWorldDesc,
  handleAddWorldview,
  handleDeleteWorldview,
  // Resize Handler Callback
  handleLeftMouseDown,
  leftWidth,
  isResizing,
  resetWidth,
  isMobile,
  mobileTab,
}) {
  return (
    <aside
      className={`relative flex flex-shrink-0 flex-col bg-[#1e1e1e] overflow-hidden ${
        isResizing ? '' : 'transition-all duration-200'
      } ${isMobile ? 'pb-16 w-full' : ''}`}
      style={{
        width: isMobile
          ? (mobileTab === 'planning' ? '100%' : '0px')
          : (focusedPanel === 'left'
              ? 'calc(100% - 96px)'
              : focusedPanel === 'normal'
              ? `${leftWidth}px`
              : '48px'),
        display: isMobile && mobileTab !== 'planning' ? 'none' : 'flex'
      }}
    >
      {!isMobile && focusedPanel !== 'normal' && focusedPanel !== 'left' ? (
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
            title="설정 및 기획 패널 열기"
          >
            ➔
          </button>
          <span
            className="mt-8 text-zinc-500 font-bold text-xs uppercase tracking-widest whitespace-nowrap select-none"
            style={{ writingMode: 'vertical-lr' }}
          >
            설정 및 기획
          </span>
        </div>
      ) : (
        <>
          <header className="border-b border-[#2a2a2a] px-5 py-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                Plot Wave
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFocusedPanel(focusedPanel === 'left' ? 'normal' : 'left')
                  }
                  className="rounded border border-zinc-700 bg-zinc-800/40 hover:bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400 hover:text-zinc-200 transition"
                  title={focusedPanel === 'left' ? '패널 크기 복원' : '패널 최대화'}
                >
                  {focusedPanel === 'left' ? '🗗' : '🗖'}
                </button>
                <button
                  type="button"
                  onClick={handleCreateProject}
                  className="rounded-lg bg-amber-500 hover:bg-amber-600 px-2 py-1 text-[11px] font-semibold text-zinc-950 transition"
                >
                  + 새 소설
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <select
                  value={currentProjectId}
                  onChange={(e) => {
                    setCurrentProjectId(e.target.value)
                  }}
                  className="flex-1 rounded-lg border border-[#353535] bg-[#1a1a1a] px-2.5 py-1.5 text-xs text-zinc-100 cursor-pointer outline-none focus:border-zinc-500"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                {projects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(currentProjectId)}
                    className="rounded-lg border border-[#3a3a3a] bg-[#222222] hover:bg-[#33] px-2 py-1.5 text-xs text-rose-400 transition"
                    title="현재 소설 삭제"
                  >
                    삭제
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="group relative flex-1 min-w-0">
                  {isEditingTitle ? (
                    <input
                      type="text"
                      value={editingTitleValue}
                      onChange={(e) => setEditingTitleValue(e.target.value)}
                      onBlur={handleSaveTitle}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveTitle()
                        if (e.key === 'Escape') setIsEditingTitle(false)
                      }}
                      className="w-full rounded-lg border border-zinc-500 bg-[#141414] px-2 py-1 text-xs text-zinc-100 outline-none"
                      autoFocus
                    />
                  ) : (
                    <div
                      onDoubleClick={() => {
                        setIsEditingTitle(true)
                        setEditingTitleValue(currentProject?.title || '')
                      }}
                      className="w-full cursor-pointer rounded-lg border border-transparent px-2 py-1 text-xs text-zinc-400 hover:bg-[#282828] hover:text-zinc-200 flex items-center justify-between"
                      title="더블클릭하여 제목 수정"
                    >
                      <span className="truncate font-medium">
                        {currentProject?.title}
                      </span>
                      <span className="text-[10px] text-zinc-600 group-hover:inline hidden">
                        ✎ 편집
                      </span>
                    </div>
                  )}
                </div>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-24 shrink-0 rounded-lg border border-[#353535] bg-[#1a1a1a] px-2 py-1 text-[10px] font-semibold text-amber-400 cursor-pointer outline-none focus:border-zinc-500"
                >
                  {['로맨스/연애', 'SF/판타지', '추리/스릴러', '드라마/일상', '무협/액션', '현대판타지'].map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </header>

          <div className="flex border-b border-[#2a2a2a] bg-[#141414]/50 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('characters')}
              className={`flex-1 py-3 text-[11px] font-semibold transition-all ${
                activeTab === 'characters'
                  ? 'border-b-2 border-amber-500 text-amber-400 bg-[#242424]/40'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              👤 등장인물
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('worldview')}
              className={`flex-1 py-3 text-[11px] font-semibold transition-all ${
                activeTab === 'worldview'
                  ? 'border-b-2 border-amber-500 text-amber-400 bg-[#242424]/40'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              🗺️ 세계관/설정
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4">
            {activeTab === 'characters' && (
              <>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
                  등장인물 설정
                </h2>

                <div className="shrink-0">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold text-zinc-400">등록된 인물</p>
                    <span className="rounded-md bg-[#2a2a2a] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      {characters.length}명
                    </span>
                  </div>
                  {characters.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#2e2e2e] px-4 py-6 text-center text-sm leading-relaxed text-zinc-400">
                      아직 등록된 인물이 없습니다.
                      <br />
                      아래 폼에서 인물을 추가해 보세요.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {characters.map((character) => (
                        <li key={character.id}>
                          <CharacterCard
                            character={character}
                            onDelete={handleDeleteCharacter}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5 shrink-0 space-y-3 rounded-xl border border-[#2e2e2e] bg-[#242424] p-4">
                  <p className="text-xs font-semibold text-zinc-400">새 인물 등록</p>
                  <div>
                    <label
                      htmlFor="character-name"
                      className="mb-1.5 block text-xs text-zinc-400"
                    >
                      이름
                    </label>
                    <input
                      id="character-name"
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddCharacter()
                      }}
                      placeholder="인물 이름"
                      className={inputClassName}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="character-role"
                      className="mb-1.5 block text-xs text-zinc-400"
                    >
                      역할
                    </label>
                    <select
                      id="character-role"
                      value={draftRole}
                      onChange={(e) => setDraftRole(e.target.value)}
                      className={`${inputClassName} cursor-pointer`}
                    >
                      {CHARACTER_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="character-traits"
                      className="mb-1.5 block text-xs text-zinc-400"
                    >
                      성격 및 특징
                    </label>
                    <textarea
                      id="character-traits"
                      value={draftTraits}
                      onChange={(e) => setDraftTraits(e.target.value)}
                      placeholder="성격, 말투, 배경, 동기..."
                      rows={3}
                      className={`${inputClassName} resize-none leading-relaxed`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCharacter}
                    disabled={!draftName.trim()}
                    className="w-full rounded-lg border border-dashed border-[#3a3a3a] py-2.5 text-sm text-zinc-400 transition hover:border-zinc-500 hover:bg-[#2a2a2a] hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#3a3a3a] disabled:hover:bg-transparent disabled:hover:text-zinc-400"
                  >
                    + 인물 추가
                  </button>
                </div>
              </>
            )}

            {activeTab === 'worldview' && (
              <>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
                  세계관 및 설정
                </h2>

                {/* Worldview List */}
                <div className="shrink-0">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-semibold text-zinc-400">등록된 설정 사전</p>
                    <span className="rounded-md bg-[#2a2a2a] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      {worldview.length}개
                    </span>
                  </div>
                  {worldview.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#2e2e2e] px-4 py-6 text-center text-sm leading-relaxed text-zinc-400">
                      등록된 세계관 설정이 없습니다.
                      <br />
                      아래 폼에서 세계관을 추가해 보세요.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {worldview.map((item) => {
                        let badgeColor =
                          'bg-zinc-500/15 text-zinc-300 border-zinc-500/25'
                        if (item.category === '장소')
                          badgeColor = 'bg-blue-500/15 text-blue-300 border-blue-500/25'
                        else if (item.category === '아이템')
                          badgeColor =
                            'bg-emerald-500/15 text-emerald-300 border-emerald-500/25'
                        else if (item.category === '규칙/역사')
                          badgeColor =
                            'bg-purple-500/15 text-purple-300 border-purple-500/25'

                        return (
                          <li key={item.id}>
                            <article className="relative rounded-xl border border-[#2e2e2e] bg-[#242424] p-3.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteWorldview(item.id)}
                                aria-label={`${item.title} 삭제`}
                                className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded text-xs text-zinc-500 transition hover:bg-[#333333] hover:text-zinc-200"
                              >
                                ✕
                              </button>
                              <span
                                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeColor}`}
                              >
                                {item.category}
                              </span>
                              <h3 className="mt-2 pr-6 text-base font-semibold text-zinc-100">
                                {item.title}
                              </h3>
                              {item.description ? (
                                <p className="mt-1.5 text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap">
                                  {item.description}
                                </p>
                              ) : (
                                <p className="mt-1.5 text-sm italic text-zinc-400">
                                  설명 없음
                                </p>
                              )}
                            </article>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>

                <div className="mt-5 shrink-0 space-y-3 rounded-xl border border-[#2e2e2e] bg-[#242424] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-zinc-400">새 설정 등록</p>
                  </div>

                  <div>
                    <label
                      htmlFor="world-category"
                      className="mb-1.5 block text-xs text-zinc-400"
                    >
                      카테고리
                    </label>
                    <select
                      id="world-category"
                      value={draftWorldCategory}
                      onChange={(e) => setDraftWorldCategory(e.target.value)}
                      className={`${inputClassName} cursor-pointer`}
                    >
                      {['장소', '아이템', '규칙/역사', '기타'].map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="world-title"
                      className="mb-1.5 block text-xs text-zinc-400"
                    >
                      설정 이름 / 제목
                    </label>
                    <input
                      id="world-title"
                      type="text"
                      value={draftWorldTitle}
                      onChange={(e) => setDraftWorldTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddWorldview()
                      }}
                      placeholder="예: 시간의 정원, 기억의 열쇠 등"
                      className={inputClassName}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="world-description"
                      className="mb-1.5 block text-xs text-zinc-400"
                    >
                      상세 설명
                    </label>
                    <textarea
                      id="world-description"
                      value={draftWorldDesc}
                      onChange={(e) => setDraftWorldDesc(e.target.value)}
                      placeholder="설정의 기능이나 서사적 배경을 상세히 적어주세요."
                      rows={3}
                      className={`${inputClassName} resize-none leading-relaxed`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAddWorldview}
                    disabled={!draftWorldTitle.trim()}
                    className="w-full rounded-lg border border-dashed border-[#3a3a3a] py-2.5 text-sm text-zinc-400 transition hover:border-zinc-500 hover:bg-[#2a2a2a] hover:text-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#3a3a3a] disabled:hover:bg-transparent disabled:hover:text-zinc-400"
                  >
                    + 설정 추가
                  </button>
                </div>
              </>
            )}


          </div>

        </>
      )}

      {/* 좌우 크기 조절 구분선 (Left Resize Handle) */}
      {focusedPanel === 'normal' && (
        <div
          onMouseDown={handleLeftMouseDown}
          onDoubleClick={resetWidth}
          title="더블클릭하면 크기 초기화"
          className={`w-2 -mr-1 cursor-col-resize select-none transition-colors duration-150 absolute top-0 right-0 z-50 self-stretch flex-shrink-0 h-full ${
            focusedPanel === 'normal' ? 'bg-[#2a2a2a] hover:bg-indigo-500/50' : 'hidden'
          }`}
        />
      )}
    </aside>
  )
}
