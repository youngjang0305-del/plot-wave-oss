import NovelEditor from './NovelEditor'

export default function CenterEditor({
  isResizing,
  focusedPanel,
  setFocusedPanel,
  centerTab,
  setCenterTab,
  selectedStage,
  selectedStageStyles,
  autoPlotStages,
  setAutoPlotStages,
  autoPlotEpisodes,
  masterPlotImportText,
  setMasterPlotImportText,
  handleMasterPlotImport,
  copyMasterPlotPrompt,
  currentEpisode,
  onChangeText,
  dailyGoal,
  selectedDetailedEpisodeId,
  copyEpisodePrompt,
  episodeImportText,
  setEpisodeImportText,
  handleEpisodeImport,
  handleSelectDetailedEpisode,

  handleInsertEpisodeBefore,
  handleInsertEpisodeAfter,
  handleDeleteCurrentEpisode,
  handleChangeEpisodeStage,
  handleCopyPrompt,
  manuscriptImportText,
  setManuscriptImportText,
  handleManuscriptImport,
  setAutoPlotEpisodes,

  // Props for the new 1st step (planning)
  advancedConfig,
  setAdvancedConfig,
  copyPlanningPrompt,
  bulkImportText,
  setBulkImportText,
  handleBulkImport,

  // Genre states shared from Left Panel
  genre,
  setGenre,
  isMobile,
  mobileTab,
}) {
  const currentEp = autoPlotEpisodes.find((ep) => ep.id === selectedDetailedEpisodeId) || autoPlotEpisodes[0]
  const isVisible = isMobile ? (mobileTab === 'plot' || mobileTab === 'write') : true

  return (
    <section
      className={`flex flex-col bg-[#181818] overflow-hidden ${
        isResizing ? '' : 'transition-all duration-200'
      } ${
        isMobile
          ? 'w-full pb-16'
          : (focusedPanel === 'left' || focusedPanel === 'right' ? 'flex-initial' : 'flex-1 min-w-0')
      }`}
      style={{
        width: isMobile
          ? (isVisible ? '100%' : '0px')
          : (focusedPanel === 'left' || focusedPanel === 'right' ? '48px' : undefined),
        display: isMobile && !isVisible ? 'none' : 'flex',
      }}
    >
      {!isMobile && focusedPanel !== 'normal' && focusedPanel !== 'center' ? (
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
            title="소설 에디터 열기"
          >
            ↔
          </button>
          <span
            className="mt-8 text-zinc-500 font-bold text-xs uppercase tracking-widest whitespace-nowrap select-none"
            style={{ writingMode: 'vertical-lr' }}
          >
            소설 에디터
          </span>
        </div>
      ) : (
        <>
          {/* Center Tab Bar */}
          {!(isMobile && centerTab === 'write') && (
            <div className="flex shrink-0 border-b border-[#2a2a2a] bg-[#181818] items-center justify-between pr-4">
            <div className="flex items-center overflow-x-auto">
              <button
                type="button"
                onClick={() => setCenterTab('planning')}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all whitespace-nowrap ${
                  centerTab === 'planning'
                    ? 'border-b-2 border-amber-500 text-amber-400 bg-[#1e1e1e]'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#1e1e1e]/60'
                }`}
              >
                💡 1단계 기획/기본 정보
              </button>
              <button
                type="button"
                onClick={() => setCenterTab('blueprint')}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all whitespace-nowrap ${
                  centerTab === 'blueprint'
                    ? 'border-b-2 border-amber-500 text-amber-400 bg-[#1e1e1e]'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#1e1e1e]/60'
                }`}
              >
                📐 2단계 소설 설계도
              </button>
              <button
                type="button"
                onClick={() => setCenterTab('macro_plot')}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all whitespace-nowrap ${
                  centerTab === 'macro_plot'
                    ? 'border-b-2 border-amber-500 text-amber-400 bg-[#1e1e1e]'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#1e1e1e]/60'
                }`}
              >
                📊 3단계 거시 플롯
              </button>
              <button
                type="button"
                onClick={() => setCenterTab('episodes')}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all whitespace-nowrap ${
                  centerTab === 'episodes'
                    ? 'border-b-2 border-emerald-500 text-emerald-400 bg-[#1e1e1e]'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#1e1e1e]/60'
                }`}
              >
                📝 4단계 에피소드
              </button>
              {!isMobile && (
                <button
                  type="button"
                  onClick={() => setCenterTab('write')}
                  className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all whitespace-nowrap ${
                    centerTab === 'write'
                      ? 'border-b-2 border-indigo-400 text-indigo-300 bg-[#1e1e1e]'
                      : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#1e1e1e]/60'
                  }`}
                >
                  ✍️ 5단계 원고 집필
                </button>
              )}
            </div>

            <div className="flex items-center gap-4">
              {centerTab === 'write' && (
                <span
                  className={`text-xs font-semibold ${selectedStageStyles?.label ?? 'text-zinc-400'}`}
                >
                  [{selectedStage?.label}] 단계 집필 중
                </span>
              )}

              {!isMobile && (
                <button
                  type="button"
                  onClick={() =>
                    setFocusedPanel(focusedPanel === 'center' ? 'normal' : 'center')
                  }
                  className="rounded border border-zinc-700 bg-zinc-800/40 hover:bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400 hover:text-zinc-200 transition"
                  title={focusedPanel === 'center' ? '패널 크기 복원' : '패널 최대화'}
                >
                  {focusedPanel === 'center' ? '🗗' : '🗖'}
                </button>
              )}
            </div>
          </div>
        )}

          {/* [💡 1단계 기획/메모] Tab Content */}
          {centerTab === 'planning' && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#141414] p-6">
              <header className="mb-6">
                <h2 className="text-base font-bold text-zinc-300">
                  1단계: 작품 기본 정보 및 핵심 로그라인 설정
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  소설의 핵심 뼈대가 되는 제목, 핵심 로그라인, 장르 지침 옵션을 기획하고 1차 캐릭터/세계관을 일괄 생성합니다.
                </p>
              </header>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                {/* 좌측 영역 (정보 입력) */}
                <div className="flex flex-col space-y-4">
                  {/* 소설 제목 */}
                  <div className="flex flex-col space-y-1.5 bg-[#1a1a1a] p-4 rounded-xl border border-[#2b2b2b]">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      소설 제목
                    </label>
                    <input
                      type="text"
                      value={advancedConfig.title}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="소설의 멋진 가제를 입력해 주세요..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none transition-all"
                    />
                  </div>

                  {/* 작품 핵심 로그라인 (한 줄 요약) */}
                  <div className="flex flex-col space-y-1.5 bg-[#1a1a1a] p-4 rounded-xl border border-[#2b2b2b]">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      작품 핵심 로그라인 (한 줄 요약)
                    </label>
                    <input
                      type="text"
                      value={advancedConfig.logline || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, logline: e.target.value }))
                      }
                      placeholder="이 작품의 핵심 스토리를 관통하는 한 줄 요약을 적어보세요... (예: 전설의 용사가 은퇴 후 평범한 빵집을 열었으나 첫 손님이 마왕이었다)"
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none transition-all"
                    />
                  </div>

                  {/* AI 생성 지침 옵션 */}
                  <div className="bg-[#1a1a1a] p-4 rounded-xl border border-[#2b2b2b] space-y-4">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider border-b border-[#2a2a2a] pb-2">
                      ⚙️ AI 생성 지침 옵션
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* 1. 소설 장르 */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-[11px] text-zinc-500 font-semibold">
                          소설 장르
                        </label>
                        <select
                          value={genre}
                          onChange={(e) => setGenre(e.target.value)}
                          className="bg-[#121212] text-zinc-300 text-xs p-2.5 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none cursor-pointer"
                        >
                          <option value="로맨스/연애">로맨스/연애</option>
                          <option value="SF/판타지">SF/판타지</option>
                          <option value="추리/스릴러">추리/스릴러</option>
                          <option value="드라마/일상">드라마/일상</option>
                          <option value="무협/액션">무협/액션</option>
                          <option value="현대판타지">현대판타지</option>
                        </select>
                      </div>

                      {/* 2. 서사 전개 속도 */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-[11px] text-zinc-500 font-semibold">
                          서사 전개 속도
                        </label>
                        <select
                          value={advancedConfig.speed}
                          onChange={(e) =>
                            setAdvancedConfig((prev) => ({ ...prev, speed: e.target.value }))
                          }
                          className="bg-[#121212] text-zinc-300 text-xs p-2.5 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none cursor-pointer"
                        >
                          <option value="급진적 (사건 중심의 빠른 전개)">
                            급진적 (사건 중심의 빠른 전개)
                          </option>
                          <option value="완만함 (인물 심리 중심의 정밀 전개)">
                            완만함 (인물 심리 중심의 정밀 전개)
                          </option>
                          <option value="정석적 (균형 잡힌 호흡)">
                            정석적 (균형 잡힌 호흡)
                          </option>
                        </select>
                      </div>

                      {/* 3. 타깃 독자층 */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-[11px] text-zinc-500 font-semibold">
                          타깃 독자층
                        </label>
                        <select
                          value={advancedConfig.target}
                          onChange={(e) =>
                            setAdvancedConfig((prev) => ({ ...prev, target: e.target.value }))
                          }
                          className="bg-[#121212] text-zinc-300 text-xs p-2.5 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none cursor-pointer"
                        >
                          <option value="1020 세대 (트렌디하고 가벼운 문체)">
                            1020 세대 (트렌디하고 가벼운 문체)
                          </option>
                          <option value="3040 세대 (깊이 있고 성숙한 문체)">
                            3040 세대 (깊이 있고 성숙한 문체)
                          </option>
                          <option value="전연령 (대중적이고 직관적인 문체)">
                            전연령 (대중적이고 직관적인 문체)
                          </option>
                        </select>
                      </div>

                      {/* 4. 서술 시점 */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-[11px] text-zinc-500 font-semibold">
                          서술 시점
                        </label>
                        <select
                          value={advancedConfig.pov}
                          onChange={(e) =>
                            setAdvancedConfig((prev) => ({ ...prev, pov: e.target.value }))
                          }
                          className="bg-[#121212] text-zinc-300 text-xs p-2.5 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none cursor-pointer"
                        >
                          <option value="1인칭 주인공 시점">1인칭 주인공 시점</option>
                          <option value="1인칭 관찰자 시점">1인칭 관찰자 시점</option>
                          <option value="3인칭 전지적 시점">3인칭 전지적 시점</option>
                          <option value="3인칭 관찰자 시점">3인칭 관찰자 시점</option>
                          <option value="3인칭 제한적 전지 시점">3인칭 제한적 전지 시점</option>
                        </select>
                      </div>

                      {/* 5. 소설 대분류 (정통소설 / 웹소설) */}
                      <div className="flex flex-col space-y-1 sm:col-span-2">
                        <label className="text-[11px] text-zinc-500 font-semibold">
                          소설 대분류
                        </label>
                        <div className="flex gap-2">
                          {['정통소설', '웹소설'].map((cat) => {
                            const isActive = (advancedConfig.novelCategory || '정통소설') === cat
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  const defaultStyle = cat === '정통소설' ? '만연체' : '간결체'
                                  setAdvancedConfig((prev) => ({
                                    ...prev,
                                    novelCategory: cat,
                                    writingStyle: defaultStyle,
                                  }))
                                }}
                                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                                  isActive
                                    ? cat === '정통소설'
                                      ? 'bg-violet-500/15 border-violet-500/50 text-violet-300'
                                      : 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                                    : 'bg-[#121212] border-[#262626] text-zinc-500 hover:border-zinc-500 hover:text-zinc-300'
                                }`}
                              >
                                {cat === '정통소설' ? '📚 정통소설' : '⚡ 웹소설'}
                                <span className="block text-[9px] font-normal mt-0.5 opacity-70">
                                  {cat === '정통소설' ? '심리 묘사 · 문학적 밀도' : '빠른 전개 · 대사 중심'}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* 6. 세부 문체 — 대분류에 따라 동적 렌더링 */}
                      <div className="flex flex-col space-y-1 sm:col-span-2">
                        <label className="text-[11px] text-zinc-500 font-semibold flex items-center gap-1.5">
                          세부 문체
                          <span className="text-amber-500/70 font-normal">(AI 집필 행동 규칙 직접 연동)</span>
                        </label>
                        <select
                          value={advancedConfig.writingStyle || '만연체'}
                          onChange={(e) =>
                            setAdvancedConfig((prev) => ({ ...prev, writingStyle: e.target.value }))
                          }
                          className="bg-[#121212] text-zinc-300 text-xs p-2.5 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none cursor-pointer"
                        >
                          {(advancedConfig.novelCategory || '정통소설') === '정통소설' ? (
                            <>
                              <option value="만연체">만연체 (염상섭 '삼대')</option>
                              <option value="하드보일드">하드보일드 (헤밍웨이 '노인과 바다')</option>
                              <option value="독백조">독백조 (앤디 위어 '마션')</option>
                              <option value="건조명징체">건조명징체 (김훈 '칼의 노래')</option>
                              <option value="풍자해학체">풍자해학체 (채만식 '태평천하')</option>
                            </>
                          ) : (
                            <>
                              <option value="간결체">간결체 (산경 '재벌집 막내아들')</option>
                              <option value="화려체">화려체 (수반 '울어 봐, 빌어도 좋고')</option>
                              <option value="라이트노벨조">라이트노벨조 (비가 '화산귀환')</option>
                              <option value="커뮤니티 드립조">커뮤니티 드립조 (지갑송 '소설 속 엑스트라')</option>
                              <option value="비장무협조">비장무협조 (좌백 '혈기린외전')</option>
                              <option value="트렌디 대사/무투체">트렌디 대사/무투체 (경쾌한 티키타카 + 묵직한 한 방)</option>
                            </>
                          )}
                        </select>
                        {/* 현재 선택된 문체 Rule-set 미리보기 */}
                        <p className="text-[10px] text-zinc-600 leading-relaxed px-0.5">
                          {{
                            '만연체': '▶ 인물의 복잡한 내면이나 풍경을 긴 호흡의 밀도 높은 문장으로 세밀하게 서술.',
                            '하드보일드': '▶ 감정을 배제하고 눈에 보이는 행동과 객관적 사실만 담백하게 서술.',
                            '독백조': '▶ 1인칭 독백/일지 형식으로 냉소적·위트 있는 구어체 어조 가미.',
                            '건조명징체': '▶ 형용사/부사를 최소화하고 주어와 동사 중심의 단문으로 명징하게 묘사.',
                            '풍자해학체': '▶ 어수룩한 행동을 관조하며 익살스러운 비유와 리듬감 있는 구어체 반영.',
                            '간결체': '▶ 짧고 스피디한 문장, 대사와 빠른 사건 전개 위주로 가독성 극대화.',
                            '화려체': '▶ 외모, 의복, 분위기를 감각적이고 고급스러운 수식어로 화려하게 극대화.',
                            '라이트노벨조': '▶ 캐릭터의 능청스러운 말투와 유쾌한 내면 독백, 말장난 티키타카 극대화.',
                            '커뮤니티 드립조': '▶ 진지함을 빼고 현대 인터넷 밈과 쿨한 독백을 서사에 반영.',
                            '비장무협조': '▶ 단호한 어조, 한자어 수식어와 대구를 활용해 장엄하고 비장한 분위기 연출.',
                            '트렌디 대사/무투체': '▶ 일상 및 대사 장면에서는 웹툰을 보는 듯한 티키타카가 살아있는 유머러스하고 감각적인 구어체(현대적 유머 코드 포함)를 사용하고, 전투 및 클라이맥스 장면에서는 문체를 진중하고 시각적으로 묵직하게 묘사하여 장르적 카타르시스와 뽕맛을 치명적으로 살릴 것.',
                          }[advancedConfig.writingStyle] || ''}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 우측 영역 (데이터 주입) */}
                <div className="flex flex-col space-y-4">
                  {/* 외부 AI 기획 연동 시스템 */}
                  <div className="flex flex-col space-y-3 bg-[#1e1d1a] p-4 rounded-xl border border-amber-900/30">
                    <div className="text-xs font-bold text-amber-500/90 uppercase tracking-wider flex items-center gap-1.5 border-b border-amber-900/20 pb-2">
                      <span>⚡ 외부 AI 기획 연동 시스템</span>
                    </div>

                    {/* Step 1 */}
                    <div className="flex flex-col space-y-1.5">
                      <span className="text-[10px] font-bold text-zinc-400">
                        Step 1. 외부 AI용 기획 프롬프트 추출
                      </span>
                      <button
                        type="button"
                        onClick={copyPlanningPrompt}
                        className="w-full bg-[#2a2620] hover:bg-[#342e26] text-amber-400 text-xs font-bold py-2.5 px-4 rounded-lg border border-amber-700/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        📋 외부 AI용 기획 프롬프트 복사
                      </button>
                    </div>

                    {/* Step 2 */}
                    <div className="flex flex-col space-y-1.5">
                      <span className="text-[10px] font-bold text-zinc-400">
                        Step 2. 외부 AI 결과물 붙여넣기 및 주입
                      </span>
                      <textarea
                        value={bulkImportText}
                        onChange={(e) => setBulkImportText(e.target.value)}
                        placeholder="외부 AI가 출력한 결과 JSON 텍스트 전체를 복사해서 이곳에 붙여넣어 주세요..."
                        className="bg-[#121212] text-zinc-300 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-32 leading-relaxed"
                      />
                      <button
                        type="button"
                        onClick={handleBulkImport}
                        className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black py-2.5 px-4 rounded-lg shadow-md hover:shadow-amber-500/10 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        ⚡ 데이터 일괄 주입 시작
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* [📐 2단계 소설 설계도] Tab Content */}
          {centerTab === 'blueprint' && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#141414] p-6">
              <header className="mb-6">
                <h2 className="text-base font-bold text-zinc-300">
                  2단계: 소설 설계도 (Novel Blueprint)
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  소설의 서사 엔진, 집필 소스, 시장성을 기획하는 핵심 상세 설계도입니다. 각 입력 칸을 채우거나 외부 AI 데이터 일괄 주입을 사용해 설계도를 완성하세요.
                </p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* 1. 서사 엔진 */}
                <div className="flex flex-col space-y-4 bg-[#1a1a1a] p-5 rounded-xl border border-[#2b2b2b] shadow-lg">
                  <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 border-b border-[#2b2b2b] pb-2.5">
                    🔥 서사 엔진 (Story Engine)
                  </h3>
                  
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      줄거리 브레인스토밍
                    </label>
                    <textarea
                      value={advancedConfig.brainstorming || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, brainstorming: e.target.value }))
                      }
                      placeholder="자유롭게 기획한 스토리를 브레인스토밍해 적어보세요..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-32 leading-relaxed transition-all"
                    />
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      핵심 갈등
                    </label>
                    <textarea
                      value={advancedConfig.conflict || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, conflict: e.target.value }))
                      }
                      placeholder="갈등의 구체적인 양상과 대립 요소를 명시해 주세요..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-24 leading-relaxed transition-all"
                    />
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      도입부 사건 Hook
                    </label>
                    <textarea
                      value={advancedConfig.hook || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, hook: e.target.value }))
                      }
                      placeholder="초반부 독자들의 이목을 사로잡을 핵심 Hook..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-24 leading-relaxed transition-all"
                    />
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      클라이맥스 가상 연출
                    </label>
                    <textarea
                      value={advancedConfig.climaxVision || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, climaxVision: e.target.value }))
                      }
                      placeholder="최고조의 위기에서 어떤 극적 카타르시스를 연출할지..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-28 leading-relaxed transition-all"
                    />
                  </div>
                </div>

                {/* 2. 집필 소스 */}
                <div className="flex flex-col space-y-4 bg-[#1a1a1a] p-5 rounded-xl border border-[#2b2b2b] shadow-lg">
                  <h3 className="text-sm font-bold text-sky-400 uppercase tracking-wider flex items-center gap-2 border-b border-[#2b2b2b] pb-2.5">
                    ✍️ 집필 소스 (Writing Source)
                  </h3>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      대사 파편 및 주요 독백
                    </label>
                    <textarea
                      value={advancedConfig.dialogueFragments || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, dialogueFragments: e.target.value }))
                      }
                      placeholder="어떤 인물이 어떤 결정적 대사나 독백을 할지 조각조각 기입해 보세요..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-48 leading-relaxed transition-all"
                    />
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      시그니처 드립/어조
                    </label>
                    <textarea
                      value={advancedConfig.signatureTone || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, signatureTone: e.target.value }))
                      }
                      placeholder="이 작품만의 유머 코드, 드립, 혹은 캐릭터 어조 특징을 적어주세요..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-48 leading-relaxed transition-all"
                    />
                  </div>
                </div>

                {/* 3. 시장성 분석 */}
                <div className="flex flex-col space-y-4 bg-[#1a1a1a] p-5 rounded-xl border border-[#2b2b2b] shadow-lg">
                  <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 border-b border-[#2b2b2b] pb-2.5">
                    📈 시장성 분석 (Market Analysis)
                  </h3>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      핵심 태그/키워드
                    </label>
                    <textarea
                      value={advancedConfig.keywords || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, keywords: e.target.value }))
                      }
                      placeholder="예: #착각물 #사이다 #먼치킨 #로맨스판타지 등..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-48 leading-relaxed transition-all"
                    />
                  </div>

                  <div className="flex flex-col space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      독자 셀링 포인트
                    </label>
                    <textarea
                      value={advancedConfig.sellingPoint || ''}
                      onChange={(e) =>
                        setAdvancedConfig((prev) => ({ ...prev, sellingPoint: e.target.value }))
                      }
                      placeholder="독자들이 이 작품에서 느끼게 될 카타르시스나 기대감의 핵심 포인트..."
                      className="bg-[#121212] text-zinc-200 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-48 leading-relaxed transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* [📊 3단계 거시 플롯] Tab Content */}
          {centerTab === 'macro_plot' && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#141414]">
              {/* Top Toolbar */}
              <div className="shrink-0 border-b border-[#2a2a2a] bg-[#1a1a1a]/40 px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-zinc-300">
                    3단계: 거시 플롯 기획
                  </h2>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    소설의 거대한 기승전결(발단/전개/위기/결말) 흐름을 상세하게 기획하고 편집합니다.
                  </p>
                </div>

                {/* 2단계 수동 주입 시스템 UI */}
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center bg-[#1e1e1e]/60 p-2.5 rounded-lg border border-[#2b2b2b]/80 max-w-xl w-full md:w-auto">
                  <div className="flex flex-col space-y-1">
                    <span className="text-[9px] font-bold text-zinc-400">
                      Step 1. 프롬프트 복사
                    </span>
                    <button
                      type="button"
                      onClick={copyMasterPlotPrompt}
                      className="bg-[#242424] hover:bg-[#2e2e2e] text-zinc-200 text-[10px] font-bold py-1.5 px-2.5 rounded border border-[#3a3a3a] transition cursor-pointer whitespace-nowrap flex items-center gap-1"
                    >
                      📋 마스터 플롯 프롬프트 복사
                    </button>
                  </div>
                  <div className="flex-1 flex flex-col space-y-1">
                    <span className="text-[9px] font-bold text-zinc-400">
                      Step 2. 결과 JSON 붙여넣기
                    </span>
                    <div className="flex gap-1">
                      <textarea
                        value={masterPlotImportText}
                        onChange={(e) => setMasterPlotImportText(e.target.value)}
                        placeholder="JSON 결과 붙여넣기..."
                        className="bg-[#121212] text-zinc-300 text-[10px] px-2 py-1 rounded border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-7 leading-relaxed w-full min-w-[120px]"
                      />
                      <button
                        type="button"
                        onClick={handleMasterPlotImport}
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-[10px] font-bold px-2 rounded transition active:scale-98 cursor-pointer"
                      >
                        ⚡ 주입
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2x2 바둑판 그리드 대형 텍스트 에디터 */}
              <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
                {/* 1. 발단 (Exposition) */}
                <div className="flex flex-col rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      발단 (Exposition)
                    </span>
                    <span className="text-[10px] text-zinc-600 font-medium">
                      {
                        autoPlotEpisodes.filter((e) => e.stage === 'exposition')
                          .length
                      }
                      개 에피소드
                    </span>
                  </div>
                  <textarea
                    value={autoPlotStages.exposition}
                    onChange={(e) =>
                      setAutoPlotStages((prev) => ({
                        ...prev,
                        exposition: e.target.value,
                      }))
                    }
                    placeholder="소설 세계관 소개 및 갈등의 씨앗이 심어지는 디테일한 묘사를 기획해 보세요..."
                    className="flex-1 w-full bg-[#121212] text-zinc-300 text-xs p-3 rounded-lg border border-[#262626] focus:border-sky-500 focus:outline-none resize-none leading-relaxed min-h-[200px]"
                  />
                </div>

                {/* 2. 전개 (Rising) */}
                <div className="flex flex-col rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      전개 (Rising Action)
                    </span>
                    <span className="text-[10px] text-zinc-600 font-medium">
                      {autoPlotEpisodes.filter((e) => e.stage === 'rising').length}개
                      에피소드
                    </span>
                  </div>
                  <textarea
                    value={autoPlotStages.rising}
                    onChange={(e) =>
                      setAutoPlotStages((prev) => ({
                        ...prev,
                        rising: e.target.value,
                      }))
                    }
                    placeholder="갈등이 심화되고 인물 간의 대립/사건이 다층적으로 진행되는 묘사를 기획해 보세요..."
                    className="flex-1 w-full bg-[#121212] text-zinc-300 text-xs p-3 rounded-lg border border-[#262626] focus:border-amber-500 focus:outline-none resize-none leading-relaxed min-h-[200px]"
                  />
                </div>

                {/* 3. 위기 (Climax) */}
                <div className="flex flex-col rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      위기 (Climax)
                    </span>
                    <span className="text-[10px] text-zinc-600 font-medium">
                      {autoPlotEpisodes.filter((e) => e.stage === 'climax').length}개
                      에피소드
                    </span>
                  </div>
                  <textarea
                    value={autoPlotStages.climax}
                    onChange={(e) =>
                      setAutoPlotStages((prev) => ({
                        ...prev,
                        climax: e.target.value,
                      }))
                    }
                    placeholder="갈등이 극에 달해 최고조의 텐션과 극적인 파국이나 전조를 연출하는 묘사를 기획해 보세요..."
                    className="flex-1 w-full bg-[#121212] text-zinc-300 text-xs p-3 rounded-lg border border-[#262626] focus:border-rose-500 focus:outline-none resize-none leading-relaxed min-h-[200px]"
                  />
                </div>

                {/* 4. 결말 (Resolution) */}
                <div className="flex flex-col rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      결말 (Resolution)
                    </span>
                    <span className="text-[10px] text-zinc-600 font-medium">
                      {
                        autoPlotEpisodes.filter((e) => e.stage === 'resolution')
                          .length
                      }
                      개 에피소드
                    </span>
                  </div>
                  <textarea
                    value={autoPlotStages.resolution}
                    onChange={(e) =>
                      setAutoPlotStages((prev) => ({
                        ...prev,
                        resolution: e.target.value,
                      }))
                    }
                    placeholder="위기를 타개하고 극적 여운과 잔향을 남기며 안정되는 묘사를 기획해 보세요..."
                    className="flex-1 w-full bg-[#121212] text-zinc-300 text-xs p-3 rounded-lg border border-[#262626] focus:border-emerald-500 focus:outline-none resize-none leading-relaxed min-h-[200px]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* [📝 4단계 에피소드] Tab Content */}
          {centerTab === 'episodes' && (
            <div className="flex flex-1 min-h-0 bg-[#181818]">
              {/* 좌측 사이드 (화수 선택기) */}
              <div className="w-72 shrink-0 border-r border-[#2a2a2a] overflow-y-auto p-4 flex flex-col space-y-2">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1 px-1">
                  에피소드 화수 선택
                </p>

                {/* 에피소드 2단계 수동 주입 시스템 UI */}
                {(() => {
                  const currentEp =
                    autoPlotEpisodes.find((ep) => ep.id === selectedDetailedEpisodeId) ||
                    autoPlotEpisodes[0]
                  const stageLabels = {
                    exposition: '발단',
                    rising: '전개',
                    climax: '위기',
                    resolution: '결말',
                  }
                  return (
                    <div className="pb-3 px-1 border-b border-[#242424] mb-2 space-y-2">
                      <div className="text-[10px] font-bold text-amber-500/90 uppercase tracking-widest px-1">
                        ⚡ 에피소드 수동 주입 (
                        {stageLabels[currentEp?.stage || 'exposition']} 단계)
                      </div>
                      <button
                        type="button"
                        onClick={copyEpisodePrompt}
                        className="w-full bg-[#242424] hover:bg-[#2e2e2e] text-zinc-200 text-[10px] font-bold py-2 px-2 rounded border border-[#3a3a3a] transition cursor-pointer text-center"
                      >
                        📋 현재 단계 에피소드 기획 프롬프트 복사
                      </button>
                      <div className="flex flex-col space-y-1">
                        <textarea
                          value={episodeImportText}
                          onChange={(e) => setEpisodeImportText(e.target.value)}
                          placeholder="결과 배열 JSON ([ { 'title': ... } ]) 붙여넣기..."
                          className="bg-[#121212] text-zinc-300 text-[10px] p-2 rounded border border-[#262626] focus:border-amber-500 focus:outline-none resize-none h-16 leading-relaxed w-full"
                        />
                        <button
                          type="button"
                          onClick={handleEpisodeImport}
                          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-[10px] font-black py-2.5 px-2 rounded shadow transition active:scale-97 cursor-pointer text-center"
                        >
                          ⚡ 해당 단계 에피소드 일괄 주입
                        </button>
                      </div>
                    </div>
                  )
                })()}

                {autoPlotEpisodes.map((ep) => {
                  const isSelected = selectedDetailedEpisodeId === ep.id

                  // 소속 단계에 맞는 미니 색상 태그
                  let badgeColor = ''
                  let stageLabel = ''
                  if (ep.stage === 'exposition') {
                    badgeColor =
                      'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                    stageLabel = '발단'
                  } else if (ep.stage === 'rising') {
                    badgeColor =
                      'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    stageLabel = '전개'
                  } else if (ep.stage === 'climax') {
                    badgeColor =
                      'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    stageLabel = '위기'
                  } else if (ep.stage === 'resolution') {
                    badgeColor =
                      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    stageLabel = '결말'
                  }

                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => handleSelectDetailedEpisode(ep)}
                      className={`flex flex-col items-start text-left p-3 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-[#222222] border-emerald-500/50 shadow-md shadow-emerald-500/5'
                          : 'bg-[#1e1e1e]/40 border-transparent hover:bg-[#202020] hover:border-[#2a2a2a]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1.5">
                        <span className="text-[10px] font-mono text-zinc-500 font-bold">
                          제 {ep.id}화
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${badgeColor}`}
                        >
                          {stageLabel}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-semibold truncate w-full ${
                          isSelected ? 'text-emerald-400' : 'text-zinc-300'
                        }`}
                      >
                        {ep.title || '제목 없음'}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* 우측 에디터 (상세 내용 수정) */}
              <div className="flex-1 flex flex-col p-6 space-y-4 bg-[#141414] overflow-y-auto">
                {(() => {
                  const currentEp =
                    autoPlotEpisodes.find((ep) => ep.id === selectedDetailedEpisodeId) ||
                    autoPlotEpisodes[0]
                  if (!currentEp)
                    return (
                      <div className="text-zinc-500 text-xs">
                        선택된 에피소드가 없습니다.
                      </div>
                    )

                  return (
                    <>
                      {/* 상단 헤더: 화수 정보 + 액션 버튼 */}
                      <div className="flex items-center justify-between border-b border-[#242424] pb-4">
                        <div>
                          <span className="text-[10px] font-mono text-zinc-500 font-black">
                            EPISODE BINDER
                          </span>
                          <h2 className="text-sm font-bold text-zinc-300">
                            제 {currentEp.id}화 에피소드 상세 줄거리 기획
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCenterTab('write')}
                          className="flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 px-4 py-2 text-xs font-black shadow-lg shadow-emerald-500/10 transition duration-150 active:scale-97 cursor-pointer"
                        >
                          ✍️ 이 화 원고 집필하러 가기
                        </button>
                      </div>

                      {/* 에피소드 제어 툴바: 삽입/삭제/단계 변경 */}
                      <div className="flex items-center gap-2 flex-wrap py-2 border-b border-[#1e1e1e]">
                        <button
                          type="button"
                          onClick={handleInsertEpisodeBefore}
                          className="rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/25 px-3 py-1.5 text-[10px] font-bold text-sky-300 transition active:scale-97 cursor-pointer"
                        >
                          ➕ 이 화 앞에 추가
                        </button>
                        <button
                          type="button"
                          onClick={handleInsertEpisodeAfter}
                          className="rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 px-3 py-1.5 text-[10px] font-bold text-indigo-300 transition active:scale-97 cursor-pointer"
                        >
                          ➕ 이 화 뒤에 추가
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteCurrentEpisode}
                          className="rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 px-3 py-1.5 text-[10px] font-bold text-rose-300 transition active:scale-97 cursor-pointer"
                        >
                          🗑️ 이 화 삭제
                        </button>

                        <div className="ml-auto flex items-center gap-2">
                          <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
                            서사 단계
                          </span>
                          <select
                            value={currentEp.stage}
                            onChange={(e) =>
                              handleChangeEpisodeStage(currentEp.id, e.target.value)
                            }
                            className="rounded-lg border border-[#333333] bg-[#222222] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-200 outline-none focus:border-emerald-500/50 cursor-pointer"
                          >
                            <option value="exposition">🔹 발단</option>
                            <option value="rising">🔸 전개</option>
                            <option value="climax">🔻 위기</option>
                            <option value="resolution">🟩 결말</option>
                          </select>
                        </div>
                      </div>

                      {/* 2단계 수동 주입 UI 패키지 */}
                      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center bg-[#1e1e1e]/60 p-2.5 rounded-lg border border-[#2b2b2b]/80 w-full">
                        <div className="flex flex-col space-y-1">
                          <span className="text-[9px] font-bold text-zinc-400">
                            Step 1. 프롬프트 복사
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPrompt(currentEp.id)}
                            className="bg-[#242424] hover:bg-[#2e2e2e] text-zinc-200 text-[10px] font-bold py-1.5 px-2.5 rounded border border-[#3a3a3a] transition cursor-pointer whitespace-nowrap flex items-center gap-1"
                          >
                            🎬 현재 에피소드 집필 프롬프트 복사
                          </button>
                        </div>
                        <div className="flex-1 flex flex-col space-y-1">
                          <span className="text-[9px] font-bold text-zinc-400">
                            Step 2. 외부 AI 생성 본문 원고 붙여넣기
                          </span>
                          <div className="flex gap-1.5">
                            <textarea
                              value={manuscriptImportText}
                              onChange={(e) => setManuscriptImportText(e.target.value)}
                              placeholder="외부 AI가 작성한 소설 본문 텍스트 전체를 붙여넣어 주세요..."
                              className="bg-[#121212] text-zinc-300 text-[10px] px-2 py-1 rounded border border-[#262626] focus:border-emerald-500 focus:outline-none resize-none h-7 leading-relaxed w-full min-w-[200px]"
                            />
                            <button
                              type="button"
                              onClick={() => handleManuscriptImport(currentEp.id)}
                              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-zinc-950 text-[10px] font-black px-2 rounded transition active:scale-98 cursor-pointer whitespace-nowrap"
                            >
                              ⚡ 이 화 원고로 최종 주입
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col space-y-2">
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                          에피소드 소제목
                        </label>
                        <input
                          type="text"
                          value={currentEp.title}
                          onChange={(e) => {
                            const val = e.target.value
                            setAutoPlotEpisodes((prev) =>
                              prev.map((item) =>
                                item.id === currentEp.id
                                  ? { ...item, title: val }
                                  : item
                              )
                            )
                          }}
                          placeholder="이 화수의 소제목을 적어보세요..."
                          className="w-full bg-[#1b1b1b] border border-[#2a2a2a] text-zinc-200 rounded-lg p-3 text-xs focus:border-emerald-500 focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col flex-1 space-y-2 min-h-[400px]">
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                          에피소드 시놉시스 및 캐릭터 동선 가이드
                        </label>
                        <textarea
                          value={currentEp.content}
                          onChange={(e) => {
                            const val = e.target.value
                            setAutoPlotEpisodes((prev) =>
                              prev.map((item) =>
                                item.id === currentEp.id
                                  ? { ...item, content: val }
                                  : item
                              )
                            )
                          }}
                          placeholder="AI가 쪼개준 상세 씬 가이드를 확인하거나 직접 타이핑해서 수정해 보세요. (등장인물의 구체적인 대사 힌트나 동선을 자유롭게 작성할 수 있습니다)"
                          className="flex-1 w-full bg-[#1b1b1b] border border-[#2a2a2a] text-zinc-200 rounded-lg p-4 text-xs focus:border-emerald-500 focus:outline-none resize-none leading-relaxed"
                        />
                      </div>
                    </>
                  )
                })()}
              </div>
            </div>
          )}

          {/* [✍️ 5단계 원고 집필] Tab Content */}
          {centerTab === 'write' && (
            <NovelEditor
              currentEpisode={currentEpisode}
              onChangeText={onChangeText}
              dailyGoal={dailyGoal}
            />
          )}
        </>
      )}
    </section>
  )
}
