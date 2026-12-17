import { useState, useEffect, useRef } from 'react'
import { GENRE_PLOT_GUIDES, PLOT_STAGES, ACCENT_STYLES } from './constants'
import { getItemDB, setItemDB } from './utils/db'
import LeftPanel from './components/LeftPanel'
import CenterEditor from './components/CenterEditor'
import RightPanel from './components/RightPanel'
import NovelEditor from './components/NovelEditor'

const resolveVal = (valOrFunc, prevVal) => {
  return typeof valOrFunc === 'function' ? valOrFunc(prevVal) : valOrFunc
}

const migrateConfig = (config) => {
  return {
    title: '',
    logline: '',
    genre: '로맨스/연애',
    novelCategory: '정통소설',
    speed: '정석적 (균형 잡힌 호흡)',
    target: '전연령 (대중적이고 직관적인 문체)',
    pov: '3인칭 전지적 시점',
    tone: '만연체',
    writingStyle: '만연체',
    author: '선택 안 함',
    length: '대장경/롱폼 (5,000자 이상)',
    brainstorming: '',
    conflict: '',
    hook: '',
    climaxVision: '',
    dialogueFragments: '',
    signatureTone: '',
    keywords: '',
    sellingPoint: '',
    ...config
  }
}

const fetchWithRetry = async (url, options, maxRetries = 3, delayMs = 1500) => {
  let attempts = 0;
  while (attempts < maxRetries) {
    try {
      const response = await fetch(url, options);
      if (response.ok) {
        return response;
      }
      
      const errData = await response.json().catch(() => ({}));
      const errMsg = errData.error?.message || '';
      const isRateLimitOrOverload = 
        response.status === 429 || 
        response.status === 503 || 
        errMsg.toLowerCase().includes('high demand') ||
        errMsg.toLowerCase().includes('limit') ||
        errMsg.toLowerCase().includes('quota') ||
        errMsg.toLowerCase().includes('temporary');

      if (isRateLimitOrOverload && attempts < maxRetries - 1) {
        attempts++;
        console.warn(`[API 과부하 감지] 1.5초 후 재시도합니다... (시도: ${attempts}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }

      // 그 외의 경우 즉시 에러 발생
      throw new Error(errMsg || `API 요청 실패 (상태 코드: ${response.status})`);
    } catch (err) {
      if (attempts < maxRetries - 1) {
        attempts++;
        console.warn(`[통신 장애 감지] 1.5초 후 재시도합니다... (시도: ${attempts}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
};

function App() {
  const [projects, setProjects] = useState([])
  const [currentProjectId, setCurrentProjectId] = useState('')
  const [focusedPanel, setFocusedPanel] = useState('normal') // 'left' | 'center' | 'right' | 'normal'
  const [bulkImportText, setBulkImportText] = useState('')
  const [masterPlotImportText, setMasterPlotImportText] = useState('')
  const [episodeImportText, setEpisodeImportText] = useState('')
  const [manuscriptImportText, setManuscriptImportText] = useState('')

  // 1단계~5단계: AI Auto Plot 관련 확장 상태 변수들
  const [advancedConfig, setAdvancedConfig] = useState(migrateConfig({}))

  const [autoPlotStages, setAutoPlotStages] = useState({
    exposition: '',
    rising: '',
    climax: '',
    resolution: ''
  })

  const [autoPlotEpisodes, setAutoPlotEpisodes] = useState(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const id = i + 1
      let stage = 'exposition'
      if (id >= 6 && id <= 11) stage = 'rising'
      else if (id >= 12 && id <= 20) stage = 'climax'
      else if (id >= 21) stage = 'resolution'

      return {
        id,
        stage,
        title: `제 ${id}화 에피소드 제목`,
        content: ''
      }
    })
  })

  const [selectedDetailedEpisodeId, setSelectedDetailedEpisodeId] = useState(1)
  const [snapshots, setSnapshots] = useState([])

  const isTargetLoading = useRef(false)

  const isInitialLoadComplete = useRef(false)

  // 1) 마운트 직후 IndexedDB 데이터 로드
  useEffect(() => {
    const loadInitialData = async () => {
      let loadedProjects = await getItemDB('pw_projects')
      let loadedCurrentProjectId = await getItemDB('pw_current_project_id')

      // 만약 저장된 프로젝트가 없다면, 혹은 로드 실패 시 디폴트 프로젝트 생성
      // 레거시 마이그레이션 방어 코드 (IndexedDB 에 레거시 데이터가 없거나 첫 로드일 때 localStorage 에서 읽어옴)
      if (!loadedProjects) {
        const savedProjects = localStorage.getItem('pw_projects')
        if (savedProjects) {
          try {
            const parsed = JSON.parse(savedProjects)
            if (Array.isArray(parsed) && parsed.length > 0) {
              loadedProjects = parsed.map((p) => ({
                ...p,
                snapshots: p.snapshots || [],
                relationships: p.relationships || {},
                dailyGoal: p.dailyGoal || 2000,
              }))
            }
          } catch (e) {
            console.error('Failed to parse legacy projects from localStorage', e)
          }
        }
      }

      // 만약 여전히 프로젝트가 없다면, 레거시 개별 로컬스토리지 항목들을 확인 (exposition-progress 등)
      if (!loadedProjects) {
        const legacyEx = localStorage.getItem('plot-wave-exposition-progress')
        const legacyRi = localStorage.getItem('plot-wave-rising-progress')
        const legacyCl = localStorage.getItem('plot-wave-climax-progress')
        const legacyRe = localStorage.getItem('plot-wave-resolution-progress')

        const legacyExEp = localStorage.getItem('plot-wave-exposition-episodes')
        const legacyRiEp = localStorage.getItem('plot-wave-rising-episodes')
        const legacyClEp = localStorage.getItem('plot-wave-climax-episodes')
        const legacyReEp = localStorage.getItem('plot-wave-resolution-episodes')

        const legacyActive = localStorage.getItem('plot-wave-active-episode-ids')
        const legacyChar = localStorage.getItem('plot-wave-characters')

        const hasLegacy = legacyEx !== null || legacyRi !== null || legacyCl !== null || legacyRe !== null ||
                          legacyExEp !== null || legacyRiEp !== null || legacyClEp !== null || legacyReEp !== null ||
                          legacyActive !== null || legacyChar !== null

        if (hasLegacy) {
          const parseEpisodes = (saved, oldTextKey) => {
            if (saved) {
              try {
                const parsed = JSON.parse(saved)
                if (Array.isArray(parsed) && parsed.length > 0) return parsed
              } catch (e) {
                console.error(e)
              }
            }
            const oldText = localStorage.getItem(oldTextKey) || ''
            return [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: oldText }]
          }

          const parseCharacters = (saved) => {
            if (saved) {
              try {
                return JSON.parse(saved)
              } catch (e) {
                console.error(e)
              }
            }
            return []
          }

          const parseActiveEpisodeIds = (saved) => {
            if (saved) {
              try {
                return JSON.parse(saved)
              } catch (e) {
                console.error(e)
              }
            }
            return { exposition: null, rising: null, climax: null, resolution: null }
          }

          const firstProject = {
            id: crypto.randomUUID(),
            title: '나의 첫 번째 소설',
            characters: parseCharacters(legacyChar),
            stagesData: {
              exposition: {
                progress: legacyEx !== null ? Number(legacyEx) : 25,
                episodes: parseEpisodes(legacyExEp, 'plot-wave-exposition-text'),
                guide: GENRE_PLOT_GUIDES['로맨스/연애'].exposition,
              },
              rising: {
                progress: legacyRi !== null ? Number(legacyRi) : 40,
                episodes: parseEpisodes(legacyRiEp, 'plot-wave-rising-text'),
                guide: GENRE_PLOT_GUIDES['로맨스/연애'].rising,
              },
              climax: {
                progress: legacyCl !== null ? Number(legacyCl) : 65,
                episodes: parseEpisodes(legacyClEp, 'plot-wave-climax-text'),
                guide: GENRE_PLOT_GUIDES['로맨스/연애'].climax,
              },
              resolution: {
                progress: legacyRe !== null ? Number(legacyRe) : 50,
                episodes: parseEpisodes(legacyReEp, 'plot-wave-resolution-text'),
                guide: GENRE_PLOT_GUIDES['로맨스/연애'].resolution,
              },
            },
            activeEpisodeIdByStage: parseActiveEpisodeIds(legacyActive),
            selectedStageId: 'exposition',
            writingStyle: 'default',
            worldview: [],
            genre: '로맨스/연애',
            latestReport: '',
            snapshots: [],
            relationships: {},
            dailyGoal: 2000,
            createdAt: new Date().toISOString(),
          }
          loadedProjects = [firstProject]
        }
      }

      // 최종적으로 프로젝트가 없다면 완전 기본 프로젝트 생성
      if (!loadedProjects || loadedProjects.length === 0) {
        const defaultProject = {
          id: crypto.randomUUID(),
          title: '나의 첫 번째 소설',
          characters: [],
          stagesData: {
            exposition: {
              progress: 25,
              episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
              guide: GENRE_PLOT_GUIDES['로맨스/연애'].exposition,
            },
            rising: {
              progress: 40,
              episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
              guide: GENRE_PLOT_GUIDES['로맨스/연애'].rising,
            },
            climax: {
              progress: 65,
              episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
              guide: GENRE_PLOT_GUIDES['로맨스/연애'].climax,
            },
            resolution: {
              progress: 50,
              episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
              guide: GENRE_PLOT_GUIDES['로맨스/연애'].resolution,
            },
          },
          activeEpisodeIdByStage: {
            exposition: null,
            rising: null,
            climax: null,
            resolution: null,
          },
          selectedStageId: 'exposition',
          writingStyle: 'default',
          worldview: [],
          genre: '로맨스/연애',
          latestReport: '',
          snapshots: [],
          relationships: {},
          dailyGoal: 2000,
          createdAt: new Date().toISOString(),
        }
        loadedProjects = [defaultProject]
      }

      // currentProjectId 설정
      if (!loadedCurrentProjectId || !loadedProjects.some(p => p.id === loadedCurrentProjectId)) {
        const savedId = localStorage.getItem('pw_current_project_id')
        if (savedId && loadedProjects.some(p => p.id === savedId)) {
          loadedCurrentProjectId = savedId
        } else {
          loadedCurrentProjectId = loadedProjects[0]?.id || ''
        }
      }

      setProjects(loadedProjects)
      setCurrentProjectId(loadedCurrentProjectId)

      isInitialLoadComplete.current = true

      await setItemDB('pw_projects', loadedProjects)
      await setItemDB('pw_current_project_id', loadedCurrentProjectId)
    }

    loadInitialData()
  }, [])

  // 2) 소설이 스위칭될 때 (currentProjectId 변경 감지) 데이터를 긁어와 화면 상태 복구
  useEffect(() => {
    if (!currentProjectId || projects.length === 0) return

    const loadProjectDetails = async () => {
      isTargetLoading.current = true

      // 1) 기획 설정
      const savedConfig = await getItemDB(`auto_plot_advanced_config_${currentProjectId}`)
      if (savedConfig) {
        setAdvancedConfig(migrateConfig(savedConfig))
      } else {
        const legacyConfig = localStorage.getItem(`auto_plot_advanced_config_${currentProjectId}`)
        if (legacyConfig) {
          try {
            const parsed = JSON.parse(legacyConfig)
            setAdvancedConfig(migrateConfig(parsed))
            await setItemDB(`auto_plot_advanced_config_${currentProjectId}`, migrateConfig(parsed))
          } catch (e) {
            console.error(e)
          }
        } else {
          const proj = projects.find((p) => p.id === currentProjectId)
          const defaultConfig = migrateConfig({
            title: proj?.title || '',
            genre: proj?.genre || '로맨스/연애',
          })
          setAdvancedConfig(defaultConfig)
          await setItemDB(`auto_plot_advanced_config_${currentProjectId}`, defaultConfig)
        }
      }

      // 2) 거시 플롯
      const savedStages = await getItemDB(`auto_plot_stages_${currentProjectId}`)
      if (savedStages) {
        setAutoPlotStages(savedStages)
      } else {
        const legacyStages = localStorage.getItem(`auto_plot_stages_${currentProjectId}`)
        if (legacyStages) {
          try {
            const parsed = JSON.parse(legacyStages)
            setAutoPlotStages(parsed)
            await setItemDB(`auto_plot_stages_${currentProjectId}`, parsed)
          } catch (e) {
            console.error(e)
          }
        } else {
          const defaultStages = {
            exposition: '',
            rising: '',
            climax: '',
            resolution: ''
          }
          setAutoPlotStages(defaultStages)
          await setItemDB(`auto_plot_stages_${currentProjectId}`, defaultStages)
        }
      }

      // 3) 24화 에피소드
      const savedEpisodes = await getItemDB(`auto_plot_episodes_${currentProjectId}`)
      if (savedEpisodes) {
        setAutoPlotEpisodes(savedEpisodes)
      } else {
        const legacyEpisodes = localStorage.getItem(`auto_plot_episodes_${currentProjectId}`)
        if (legacyEpisodes) {
          try {
            const parsed = JSON.parse(legacyEpisodes)
            setAutoPlotEpisodes(parsed)
            await setItemDB(`auto_plot_episodes_${currentProjectId}`, parsed)
          } catch (e) {
            console.error(e)
          }
        } else {
          const defaultEpisodes = Array.from({ length: 24 }, (_, i) => {
            const id = i + 1
            let stage = 'exposition'
            if (id >= 6 && id <= 11) stage = 'rising'
            else if (id >= 12 && id <= 20) stage = 'climax'
            else if (id >= 21) stage = 'resolution'

            return {
              id,
              stage,
              title: `제 ${id}화 에피소드 제목`,
              content: ''
            }
          })
          setAutoPlotEpisodes(defaultEpisodes)
          await setItemDB(`auto_plot_episodes_${currentProjectId}`, defaultEpisodes)
        }
      }

      // 4) 타임머신 스냅샷
      const savedSnapshots = await getItemDB(`auto_plot_snapshots_${currentProjectId}`)
      if (savedSnapshots) {
        setSnapshots(savedSnapshots)
      } else {
        const legacySnapshots = localStorage.getItem(`auto_plot_snapshots_${currentProjectId}`)
        if (legacySnapshots) {
          try {
            const parsed = JSON.parse(legacySnapshots)
            setSnapshots(parsed)
            await setItemDB(`auto_plot_snapshots_${currentProjectId}`, parsed)
          } catch (e) {
            console.error(e)
          }
        } else {
          setSnapshots([])
          await setItemDB(`auto_plot_snapshots_${currentProjectId}`, [])
        }
      }

      setTimeout(() => {
        isTargetLoading.current = false
      }, 50)
    }

    loadProjectDetails()
  }, [currentProjectId, projects.length])

  // 데이터 변경 감지 시 실시간 격리형 자동 저장 Effects (로딩 차단막 작동 시 세이브 스킵)
  useEffect(() => {
    if (!currentProjectId || isTargetLoading.current || !isInitialLoadComplete.current) return
    setItemDB(`auto_plot_advanced_config_${currentProjectId}`, advancedConfig)
  }, [advancedConfig, currentProjectId])

  useEffect(() => {
    if (!currentProjectId || isTargetLoading.current || !isInitialLoadComplete.current) return
    setItemDB(`auto_plot_stages_${currentProjectId}`, autoPlotStages)
  }, [autoPlotStages, currentProjectId])

  useEffect(() => {
    if (!currentProjectId || isTargetLoading.current || !isInitialLoadComplete.current) return
    setItemDB(`auto_plot_episodes_${currentProjectId}`, autoPlotEpisodes)
  }, [autoPlotEpisodes, currentProjectId])

  const currentProject = projects.find((p) => p.id === currentProjectId) || projects[0]

  // Derived States
  const expositionProgress = currentProject?.stagesData?.exposition?.progress ?? 25
  const risingProgress = currentProject?.stagesData?.rising?.progress ?? 40
  const climaxProgress = currentProject?.stagesData?.climax?.progress ?? 65
  const resolutionProgress = currentProject?.stagesData?.resolution?.progress ?? 50

  const plotProgressById = {
    exposition: expositionProgress,
    rising: risingProgress,
    climax: climaxProgress,
    resolution: resolutionProgress,
  }

  // Mocked Setters
  const setExpositionProgress = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                exposition: {
                  ...p.stagesData.exposition,
                  progress: resolveVal(val, p.stagesData.exposition.progress),
                },
              },
            }
          : p
      )
    )
  }

  const setRisingProgress = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                rising: {
                  ...p.stagesData.rising,
                  progress: resolveVal(val, p.stagesData.rising.progress),
                },
              },
            }
          : p
      )
    )
  }

  const setClimaxProgress = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                climax: {
                  ...p.stagesData.climax,
                  progress: resolveVal(val, p.stagesData.climax.progress),
                },
              },
            }
          : p
      )
    )
  }

  const setResolutionProgress = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                resolution: {
                  ...p.stagesData.resolution,
                  progress: resolveVal(val, p.stagesData.resolution.progress),
                },
              },
            }
          : p
      )
    )
  }

  const plotSettersById = {
    exposition: setExpositionProgress,
    rising: setRisingProgress,
    climax: setClimaxProgress,
    resolution: setResolutionProgress,
  }

  const expositionEpisodes = currentProject?.stagesData?.exposition?.episodes ?? []
  const risingEpisodes = currentProject?.stagesData?.rising?.episodes ?? []
  const climaxEpisodes = currentProject?.stagesData?.climax?.episodes ?? []
  const resolutionEpisodes = currentProject?.stagesData?.resolution?.episodes ?? []

  const setExpositionEpisodes = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                exposition: {
                  ...p.stagesData.exposition,
                  episodes: resolveVal(val, p.stagesData.exposition.episodes),
                },
              },
            }
          : p
      )
    )
  }

  const setRisingEpisodes = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                rising: {
                  ...p.stagesData.rising,
                  episodes: resolveVal(val, p.stagesData.rising.episodes),
                },
              },
            }
          : p
      )
    )
  }

  const setClimaxEpisodes = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                climax: {
                  ...p.stagesData.climax,
                  episodes: resolveVal(val, p.stagesData.climax.episodes),
                },
              },
            }
          : p
      )
    )
  }

  const setResolutionEpisodes = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              stagesData: {
                ...p.stagesData,
                resolution: {
                  ...p.stagesData.resolution,
                  episodes: resolveVal(val, p.stagesData.resolution.episodes),
                },
              },
            }
          : p
      )
    )
  }

  const plotEpisodesById = {
    exposition: expositionEpisodes,
    rising: risingEpisodes,
    climax: climaxEpisodes,
    resolution: resolutionEpisodes,
  }

  const plotEpisodesSettersById = {
    exposition: setExpositionEpisodes,
    rising: setRisingEpisodes,
    climax: setClimaxEpisodes,
    resolution: setResolutionEpisodes,
  }

  const activeEpisodeIdByStage = currentProject?.activeEpisodeIdByStage ?? {
    exposition: null,
    rising: null,
    climax: null,
    resolution: null,
  }

  const setActiveEpisodeIdByStage = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              activeEpisodeIdByStage: resolveVal(val, p.activeEpisodeIdByStage),
            }
          : p
      )
    )
  }

  const characters = currentProject?.characters ?? []

  const setCharacters = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              characters: resolveVal(val, p.characters),
            }
          : p
      )
    )
  }

  const selectedStageId = currentProject?.selectedStageId ?? 'exposition'
  const setSelectedStageId = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              selectedStageId: resolveVal(val, p.selectedStageId),
            }
          : p
      )
    )
  }

  const writingStyle = currentProject?.writingStyle ?? 'default'
  const setWritingStyle = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              writingStyle: resolveVal(val, p.writingStyle),
            }
          : p
      )
    )
  }

  const worldview = currentProject?.worldview ?? []
  const setWorldview = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              worldview: resolveVal(val, p.worldview ?? []),
            }
          : p
      )
    )
  }

  const genre = currentProject?.genre ?? '로맨스/연애'
  const setGenre = (val) => {
    const resolvedVal = resolveVal(val, genre)
    setAdvancedConfig((prev) => ({ ...prev, genre: resolvedVal }))
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== currentProjectId) return p
        const newGenre = resolvedVal
        const guides = GENRE_PLOT_GUIDES[newGenre] || GENRE_PLOT_GUIDES['로맨스/연애']

        const updatedStagesData = { ...p.stagesData }
        Object.keys(updatedStagesData).forEach((stageId) => {
          const stageObj = updatedStagesData[stageId]
          const hasContent = stageObj.episodes && stageObj.episodes.some(ep => ep.text && ep.text.trim().length > 0)

          updatedStagesData[stageId] = {
            ...stageObj,
            guide: !hasContent ? (guides[stageId] || '') : (stageObj.guide || guides[stageId] || '')
          }
        })

        return {
          ...p,
          genre: newGenre,
          stagesData: updatedStagesData,
        }
      })
    )
  }

  const latestReport = currentProject?.latestReport ?? ''
  const setLatestReport = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              latestReport: resolveVal(val, p.latestReport ?? ''),
            }
          : p
      )
    )
  }

  const relationships = currentProject?.relationships ?? {}
  const setRelationships = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              relationships: resolveVal(val, p.relationships ?? {}),
            }
          : p
      )
    )
  }
  const dailyGoal = currentProject?.dailyGoal ?? 2000
  const setDailyGoal = (val) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === currentProjectId
          ? {
              ...p,
              dailyGoal: resolveVal(val, p.dailyGoal ?? 2000),
            }
          : p
      )
    )
  }

  const handleCreateSnapshot = async (customTitle) => {
    let title = customTitle
    if (title === undefined) {
      const promptVal = prompt('스냅샷 백업 이름을 입력하세요:')
      if (promptVal === null) return
      title = promptVal.trim() || '이름 없음'
    }
    const trimmedTitle = title.trim() || '이름 없음'
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const date = String(now.getDate()).padStart(2, '0')
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    const displayTitle = `${month}/${date} ${hours}:${minutes} [${trimmedTitle}]`

    const newSnapshot = {
      id: crypto.randomUUID(),
      timestamp: now.toISOString(),
      title: displayTitle,
      data: {
        advancedConfig,
        characters,
        worldview,
        relationships,
        autoPlotStages,
        autoPlotEpisodes
      }
    }

    const updated = [newSnapshot, ...snapshots]
    setSnapshots(updated)
    await setItemDB(`auto_plot_snapshots_${currentProjectId}`, updated)
    alert(`📸 [${displayTitle}] 타임머신 스냅샷 백업이 성공적으로 완료되었습니다!`)
  }

  const handleRollbackSnapshot = async () => {
    if (!selectedSnapshotId) {
      alert('⚠️ 복원할 스냅샷을 먼저 선택해 주세요.')
      return
    }
    const snapshot = snapshots.find((s) => s.id === selectedSnapshotId)
    if (!snapshot) return

    if (!window.confirm(`⚠️ 정말로 스냅샷 [${snapshot.title}] 버전으로 복구하시겠습니까?\n현재 작업 중인 기획, 캐릭터, 세계관, 플롯 및 24화 본문 내용이 완전히 대체됩니다.`)) return

    isTargetLoading.current = true

    const d = snapshot.data
    if (d.advancedConfig) {
      const migrated = migrateConfig(d.advancedConfig)
      setAdvancedConfig(migrated)
      await setItemDB(`auto_plot_advanced_config_${currentProjectId}`, migrated)
    }
    if (d.characters) setCharacters(d.characters)
    if (d.worldview) setWorldview(d.worldview)
    if (d.relationships) setRelationships(d.relationships)
    if (d.autoPlotStages) setAutoPlotStages(d.autoPlotStages)
    if (d.autoPlotEpisodes) setAutoPlotEpisodes(d.autoPlotEpisodes)

    await setItemDB(`auto_plot_stages_${currentProjectId}`, d.autoPlotStages)
    await setItemDB(`auto_plot_episodes_${currentProjectId}`, d.autoPlotEpisodes)

    setTimeout(() => {
      isTargetLoading.current = false
      setSelectedSnapshotId('')
      alert(`⚡ [${snapshot.title}] 스냅샷 복원이 완료되었습니다!`)
    }, 100)
  }

  const handleDeleteSnapshot = async (id) => {
    const snapshot = snapshots.find((s) => s.id === id)
    if (!snapshot) return

    if (window.confirm(`선택한 스냅샷 "${snapshot.title}"을(를) 삭제하시겠습니까?`)) {
      const updated = snapshots.filter((s) => s.id !== id)
      setSnapshots(updated)
      await setItemDB(`auto_plot_snapshots_${currentProjectId}`, updated)
      if (selectedSnapshotId === id) {
        setSelectedSnapshotId('')
      }
    }
  }

  const handleExportProjectJson = () => {
    const projectData = {
      version: '1.0',
      projectId: currentProjectId,
      title: advancedConfig.title || '제목미정',
      data: {
        advancedConfig,
        characters,
        worldview,
        relationships,
        autoPlotStages,
        autoPlotEpisodes
      }
    }
    const jsonString = JSON.stringify(projectData, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const fileName = `${advancedConfig.title || '제목미정'}_auto_plot_backup.json`
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleImportProjectJson = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result)
        if (!parsed.data || !parsed.data.advancedConfig) {
          throw new Error('올바른 소설 프로젝트 백업 파일 형식이 아닙니다.')
        }

        if (!window.confirm(`📥 백업 파일 [${parsed.title}]을 불러와 현재 프로젝트에 주입하시겠습니까?\n기존 데이터는 완전히 대체됩니다.`)) return

        isTargetLoading.current = true

        const d = parsed.data
        setAdvancedConfig(d.advancedConfig)
        setCharacters(d.characters || [])
        setWorldview(d.worldview || [])
        setRelationships(d.relationships || {})
        setAutoPlotStages(d.autoPlotStages || { exposition: '', rising: '', climax: '', resolution: '' })
        setAutoPlotEpisodes(d.autoPlotEpisodes || [])

        await setItemDB(`auto_plot_advanced_config_${currentProjectId}`, d.advancedConfig)
        await setItemDB(`auto_plot_stages_${currentProjectId}`, d.autoPlotStages)
        await setItemDB(`auto_plot_episodes_${currentProjectId}`, d.autoPlotEpisodes)

        setTimeout(() => {
          isTargetLoading.current = false
          alert('⚡ 프로젝트 파일 복원이 안전하게 완료되었습니다!')
        }, 100)
      } catch (err) {
        alert(`⚠️ 백업 파일을 파싱하는 데 실패했습니다.\n에러 내용: ${err.message}`)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isTimerRunning, setIsTimerRunning] = useState(false)

  useEffect(() => {
    let interval = null
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(interval)
            setIsTimerRunning(false)
            alert('25분 집중 집필 시간이 끝났습니다! 고생하셨습니다. 잠시 휴식하세요.')
            return 25 * 60
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerRunning])

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const [selectedSnapshotId, setSelectedSnapshotId] = useState('')
  const [mirrorLinks, setMirrorLinks] = useState({})
  const [centerTab, setCenterTab] = useState('planning')
  const [binderStageId, setBinderStageId] = useState(null) // null = follow selectedStageId
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  const [mobileTab, setMobileTab] = useState('planning')

  const [leftWidth, setLeftWidth] = useState(320)
  const [rightWidth, setRightWidth] = useState(400)
  const [isResizingLeft, setIsResizingLeft] = useState(false)
  const [isResizingRight, setIsResizingRight] = useState(false)

  const handleLeftMouseDown = (e) => {
    e.preventDefault()
    setIsResizingLeft(true)
  }

  const handleRightMouseDown = (e) => {
    e.preventDefault()
    setIsResizingRight(true)
  }

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isResizingLeft) {
        const newWidth = Math.max(250, Math.min(600, e.clientX))
        setLeftWidth(newWidth)
      } else if (isResizingRight) {
        const newWidth = Math.max(350, Math.min(800, window.innerWidth - e.clientX))
        setRightWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      setIsResizingLeft(false)
      setIsResizingRight(false)
    }

    if (isResizingLeft || isResizingRight) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizingLeft, isResizingRight])

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleRelationshipChange = (rowId, colId, value) => {
    const currentKey = `${rowId}-${colId}`
    const oppositeKey = `${colId}-${rowId}`

    setRelationships((prev) => {
      const next = { ...prev }
      const prevVal = prev[currentKey] || ''
      const oppVal = prev[oppositeKey] || ''

      next[currentKey] = value

      if (mirrorLinks[currentKey] === oppositeKey) {
        // 직접 수정 시 링크 해제 (decouple)
        setMirrorLinks((links) => {
          const nextLinks = { ...links }
          delete nextLinks[currentKey]
          return nextLinks
        })
      } else {
        const isOppositeEmpty = !oppVal
        const isOppositeLinked = mirrorLinks[oppositeKey] === currentKey
        const isOppositeSame = oppVal === prevVal

        if (isOppositeEmpty || isOppositeLinked || isOppositeSame) {
          next[oppositeKey] = value
          setMirrorLinks((links) => ({
            ...links,
            [oppositeKey]: currentKey,
          }))
        }
      }

      return next
    })
  }

  const [activeTab, setActiveTab] = useState('characters')
  const [draftWorldCategory, setDraftWorldCategory] = useState('장소')
  const [draftWorldTitle, setDraftWorldTitle] = useState('')
  const [draftWorldDesc, setDraftWorldDesc] = useState('')
  const [draftName, setDraftName] = useState('')
  const [draftRole, setDraftRole] = useState('주인공')
  const [draftTraits, setDraftTraits] = useState('')

  // Real-time synchronization to IndexedDB
  useEffect(() => {
    if (!isInitialLoadComplete.current) return
    setItemDB('pw_projects', projects)
  }, [projects])

  useEffect(() => {
    if (!isInitialLoadComplete.current) return
    setItemDB('pw_current_project_id', currentProjectId)
  }, [currentProjectId])



  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editingTitleValue, setEditingTitleValue] = useState('')

  const handleCreateProject = () => {
    const newProj = {
      id: crypto.randomUUID(),
      title: `${projects.length + 1}번째 소설`,
      characters: [],
      stagesData: {
        exposition: {
          progress: 25,
          episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
          guide: GENRE_PLOT_GUIDES['로맨스/연애'].exposition,
        },
        rising: {
          progress: 40,
          episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
          guide: GENRE_PLOT_GUIDES['로맨스/연애'].rising,
        },
        climax: {
          progress: 65,
          episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
          guide: GENRE_PLOT_GUIDES['로맨스/연애'].climax,
        },
        resolution: {
          progress: 50,
          episodes: [{ id: crypto.randomUUID(), title: '1장. 새로운 에피소드', text: '' }],
          guide: GENRE_PLOT_GUIDES['로맨스/연애'].resolution,
        },
      },
      activeEpisodeIdByStage: {
        exposition: null,
        rising: null,
        climax: null,
        resolution: null,
      },
      selectedStageId: 'exposition',
      writingStyle: 'default',
      worldview: [],
      genre: '로맨스/연애',
      latestReport: '',
      snapshots: [],
      relationships: {},
      dailyGoal: 2000,
      createdAt: new Date().toISOString(),
    }
    setProjects((prev) => [...prev, newProj])
    setCurrentProjectId(newProj.id)
    setSelectedSnapshotId('')
    setMirrorLinks({})
    setInterviewingCharacter(null)
    setChatHistory([])
    setChatInput('')
    setIsEditingTitle(true)
    setEditingTitleValue(newProj.title)
  }

  const handleDeleteProject = (id) => {
    if (projects.length <= 1) {
      alert('최소 하나의 프로젝트는 유지되어야 합니다.')
      return
    }
    const projectToDelete = projects.find((p) => p.id === id)
    if (!projectToDelete) return

    if (
      window.confirm(
        `소설 "${projectToDelete.title}"을(를) 삭제하시겠습니까?\n이 작업은 되돌릴 수 없으며, 모든 플롯과 등장인물이 삭제됩니다.`
      )
    ) {
      const remaining = projects.filter((p) => p.id !== id)
      setProjects(remaining)
      if (currentProjectId === id) {
        setCurrentProjectId(remaining[0].id)
        setSelectedSnapshotId('')
        setMirrorLinks({})
        setInterviewingCharacter(null)
        setChatHistory([])
        setChatInput('')
      }
    }
  }

  const handleSaveTitle = () => {
    const trimmed = editingTitleValue.trim()
    if (trimmed) {
      setProjects((prev) =>
        prev.map((p) => (p.id === currentProjectId ? { ...p, title: trimmed } : p))
      )
    }
    setIsEditingTitle(false)
  }

  const handleAddWorldview = () => {
    const title = draftWorldTitle.trim()
    if (!title) return

    setWorldview((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        category: draftWorldCategory,
        title,
        description: draftWorldDesc.trim(),
      },
    ])
    setDraftWorldTitle('')
    setDraftWorldDesc('')
  }

  const handleDeleteWorldview = (id) => {
    setWorldview((prev) => prev.filter((item) => item.id !== id))
  }



  const currentEpisode = autoPlotEpisodes.find((ep) => ep.id === selectedDetailedEpisodeId) || autoPlotEpisodes[0]
  const currentStageText = currentEpisode?.text || ''
  const currentTextLength = currentStageText.length
  const goalPercent = Math.min(100, Math.round((currentTextLength / dailyGoal) * 100))
  const isGoalReached = currentTextLength >= dailyGoal

  const currentStageId = currentEpisode?.stage || 'exposition'
  const selectedStage = PLOT_STAGES.find((stage) => stage.id === currentStageId)
  const selectedStageStyles = selectedStage
    ? ACCENT_STYLES[selectedStage.accent]
    : null

  // Binder: effective binder stage and filtered list
  const effectiveBinderStageId = binderStageId || 'exposition'
  const binderEpisodes = autoPlotEpisodes.filter((ep) => ep.stage === effectiveBinderStageId)
  const binderStage = PLOT_STAGES.find((s) => s.id === effectiveBinderStageId)

  const handleAddCharacter = () => {
    const name = draftName.trim()
    if (!name) return

    setCharacters((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name,
        role: draftRole,
        traits: draftTraits.trim(),
      },
    ])
    setDraftName('')
    setDraftRole('주인공')
    setDraftTraits('')
  }

  const handleDeleteCharacter = (id) => {
    setCharacters((prev) => prev.filter((character) => character.id !== id))
  }



  const copyPlanningPrompt = () => {
    const { 
      title, genre, novelCategory, speed, target, pov, writingStyle, logline,
      brainstorming, conflict, hook, climaxVision, dialogueFragments, signatureTone, keywords, sellingPoint
    } = advancedConfig
    
    if (!title.trim() && !logline.trim()) {
      alert('⚠️ 소설의 제목이나 로그라인을 기획/기본 정보 탭에 입력한 뒤 복사를 진행해 주세요.')
      return
    }

    const charList = characters.map(c => `- 이름: ${c.name} | 역할: ${c.role} | 특징: ${c.traits || '없음'}`).join('\n')
    const worldList = worldview.map(w => `- [${w.category}] ${w.title}: ${w.description || '설명 없음'}`).join('\n')

    const promptToCopy = `[시스템 지시사항]
당신은 대한민국 최고의 웹소설 및 순수 소설 기획자이자 크리에이티브 디렉터입니다.
작가가 제공한 [1단계: 작품 기본 정보]와 [작품 핵심 로그라인]을 완벽하게 분석하여, 소설의 상업적 흥행과 서사적 개연성을 모두 갖춘 [2단계: 소설 설계도] 데이터와 [등장인물, 세계관, 인물 관계도] 설정을 '단 하나의 유기적인 패키지'로 자동 구축해 주십시오.

★기존 기획 보존 및 확장 지침:
만약 아래 [기존 등록된 등장인물], [기존 등록된 세계관 설정], 또는 [기존 기획된 2단계 소설 설계도]에 기존 정보가 존재한다면, 해당 정보를 무시하지 말고 기본 뼈대이자 우선 순위 기준으로 삼아 적극적으로 반영 및 구체화하고 확장하여 최종 JSON 패키지를 완성해 주십시오.

★중요 요구사항:
반드시 다음 JSON 형식만을 응답으로 반환해야 합니다. 다른 서두 인사말이나 마크다운 밖의 설명은 절대 생략하고, 반드시 \`\`\`json ... \`\`\` 형식으로 감싸서 순수 JSON 데이터만 출력해 주세요. Key 값과 구조를 엄격하게 준수해야 프로그램이 정상적으로 데이터를 주입할 수 있습니다.

응답 스키마 형식:
{
  "storyEngine": {
    "brainstorming": "로그라인을 확장하여 본편의 전체적인 전개 방향과 주요 사건 흐름을 상상한 상세 줄거리 브레인스토밍 (줄바꿈 포함 풍부하게 서술)",
    "conflict": "이야기 전체를 관통하며 극적 긴장감을 극대화하고 갈등을 몰고 갈 핵심 대립 구도 및 내적/외적 핵심 갈등 요약",
    "hook": "독자의 흥미를 단숨에 사로잡을 초반부(제1화 엔딩 또는 일상 탈출 지점)의 결정적 도입부 사건 연출안",
    "climaxVision": "로그라인의 갈등이 최고조로 폭발하는 가장 카타르시스 있고 상징적인 클라이맥스 순간의 가상 묘사 스케치"
  },
  "writingSource": {
    "dialogueFragments": "주인공 및 주요 인물들이 본편에서 사용할 법한 서사적 성격이 살아있는 핵심 대사 파편 및 명대사 예시들",
    "signatureTone": "작품 전체 혹은 인물별 고유의 성격을 드러내는 시그니처 말투, 독특한 어조, 혹은 장르적 재미를 극대화하는 드립/밈 활용 지침"
  },
  "marketAnalysis": {
    "keywords": "웹소설 및 플랫폼 트렌드를 반영하여 독자를 유입시킬 핵심 태그 및 키워드 목록 (예: #사이다, #회빙환, #구원물 형태의 해시태그 나열)",
    "sellingPoint": "이 작품이 타깃 독자층에게 소구할 수 있는 독보적인 매력 포인트와 흥행 셀링 포인트 분석"
  },
  "characters": [
    {
      "name": "인물 이름",
      "role": "주인공 / 조연 / 대립자 중 하나 선택 (전체 인물 중 주인공 1명은 필수 명시되며, 상기 도출된 갈등/대사/훅과 유기적으로 연동되어야 함)",
      "traits": "성격, 결핍(아킬레스건), 외모, 비밀 등 디테일한 특징 서술"
    }
  ],
  "worldview": [
    {
      "category": "장소 / 아이템 / 규칙 및 역사 / 기타 중 하나 선택",
      "title": "세계관 설정 이름",
      "description": "상기 스토리 엔진(줄거리, 훅 등)에 맞추어 인물들이 움직이고 제약받을 무대 설정을 흥미진진하게 서술"
    }
  ],
  "relationships": [
    {
      "from": "인물 이름 A",
      "to": "인물 이름 B",
      "relation": "두 인물 간의 촘촘한 관계성과 갈등 양상 (예: 애증 관계, 비밀 동맹, 숙적 등)"
    }
  ]
}

주의사항:
- 이번 기획의 핵심은 로그라인 하나로부터 [서사 엔진 -> 집필 소스 -> 시장성 분석 -> 캐릭터 -> 세계관 -> 관계도]가 단 하나의 세포처럼 끈끈하게 연결되어 개연성을 확보하는 것입니다.
- characters는 정확히 '7명'을 생성해야 합니다. (주인공 1명 필수 포함, 대립자/라이벌 1~2명, 핵심 조력자 2명, 기능적 조연/신스틸러 1~2명 구성)
- worldview 설정은 정확히 '7개'를 생성해야 하며, 카테고리 수량을 엄격히 준수하십시오:
  * "장소" 카테고리: 핵심 거점 및 특수 무대를 포함하여 정확히 '3개' 생성
  * "규칙/역사" 카테고리: 서사를 지배하고 인물들을 제약하는 강력한 절대 규칙 정확히 '2개' 생성
  * "아이템" 카테고리: 스토리를 뒤흔들 시그니처 키 아이템 정확히 '2개' 생성
- relationships는 생성된 7명의 인물들이 유기적이고 촘촘하게 갈등을 빚도록 관계도 리스트를 풍성하게 채워주십시오.
- relationships의 "from"과 "to"는 반드시 생성된 characters의 "name"과 정확히 문자열이 일치해야 합니다.

[1단계: 작품 기본 정보]
- 제목: ${title || '[여기에 소설 제목 입력]'}
- 장르: ${genre || '[여기에 장르 입력 (예: 로맨스/연애, 판타지 등)]'}
- 소설 대분류: ${novelCategory || '[여기에 소설 대분류 입력 (예: 웹소설, 정통소설)]'}
- 서사 전개 속도: ${speed || '[여기에 전개 속도 입력]'}
- 대상 독자층: ${target || '[여기에 독자 타깃층 입력]'}
- 작품 시점: ${pov || '[여기에 서술 시점 입력]'}
- 최종 집필 세부 문체: ${writingStyle || '[여기에 핵심 문체 입력]'}

[작품 핵심 로그라인]
- ${logline || '[여기에 작품의 핵심 로그라인(한 줄 요약)을 입력해 주세요. (예: 시한부 선고를 받은 악녀가 가문을 살리기 위해 정적인 공작과 계약 결혼을 하며 벌어지는 이야기)]'}

[기존 등록된 등장인물]
${charList || '아직 등록된 등장인물이 없습니다.'}

[기존 등록된 세계관 설정]
${worldList || '아직 등록된 세계관 설정이 없습니다.'}

[기존 기획된 2단계 소설 설계도]
- 서사 엔진:
  * 줄거리 브레인스토밍: ${brainstorming || '미기입'}
  * 핵심 갈등: ${conflict || '미기입'}
  * 도입부 사건 Hook: ${hook || '미기입'}
  * 클라이맥스 가상 연출: ${climaxVision || '미기입'}
- 집필 소스:
  * 대사 파편: ${dialogueFragments || '미기입'}
  * 시그니처 드립/어조: ${signatureTone || '미기입'}
- 시장성 분석:
  * 핵심 태그/키워드: ${keywords || '미기입'}
  * 독자 셀링 포인트: ${sellingPoint || '미기입'}`;

    navigator.clipboard.writeText(promptToCopy)
      .then(() => {
        alert('📋 외부 AI용 기획 프롬프트가 클립보드에 복사되었습니다!\nGemini 등 외부 AI 채팅창에 붙여넣어(Ctrl+V) 답변을 받으신 후, 아래 Step 2 입력창에 결과를 붙여넣어 주세요.')
      })
      .catch((err) => {
        console.error('클립보드 복사 실패:', err)
        alert('클립보드 복사에 실패했습니다. 수동으로 복사해 주세요.')
      })
  }

  const handleBulkImport = () => {
    if (!bulkImportText.trim()) {
      alert('⚠️ 외부 AI가 생성해 준 결과물 텍스트를 입력창에 붙여넣어 주세요.')
      return
    }

    try {
      const text = bulkImportText.trim()
      const startIndex = text.indexOf('{')
      const endIndex = text.lastIndexOf('}')

      if (startIndex === -1 || endIndex === -1 || startIndex >= endIndex) {
        throw new Error('텍스트 내에서 유효한 JSON 객체 시작({...})을 찾을 수 없습니다.')
      }

      const jsonString = text.substring(startIndex, endIndex + 1)
      
      // JSON 문자열의 원시 줄바꿈 제어, 주석 제거 및 콤마 오류(trailing commas) 보정
      let cleanedJson = ''
      let inString = false
      let escaped = false
      const symbolStack = []
      for (let i = 0; i < jsonString.length; i++) {
        const char = jsonString[i]
        
        if (inString) {
          if (escaped) {
            cleanedJson += char
            escaped = false
          } else if (char === '\\') {
            cleanedJson += char
            escaped = true
          } else if (char === '"') {
            cleanedJson += char
            inString = false
          } else if (char === '\n') {
            cleanedJson += '\\n'
          } else if (char === '\r') {
            cleanedJson += '\\r'
          } else if (char === '\t') {
            cleanedJson += '\\t'
          } else {
            cleanedJson += char
          }
        } else {
          // 주석 처리 제거
          if (char === '/' && jsonString[i + 1] === '/') {
            while (i < jsonString.length && jsonString[i] !== '\n') {
              i++
            }
            cleanedJson += '\n'
            continue
          } else if (char === '/' && jsonString[i + 1] === '*') {
            i += 2
            while (i < jsonString.length && !(jsonString[i] === '*' && jsonString[i + 1] === '/')) {
              i++
            }
            i++
            continue
          }
          
          if (char === '"') {
            inString = true
          } else if (char === '{') {
            symbolStack.push('}')
          } else if (char === '[') {
            symbolStack.push(']')
          } else if (char === '}') {
            if (symbolStack.length > 0 && symbolStack[symbolStack.length - 1] === '}') {
              symbolStack.pop()
            }
          } else if (char === ']') {
            if (symbolStack.length > 0 && symbolStack[symbolStack.length - 1] === ']') {
              symbolStack.pop()
            }
          }
          cleanedJson += char
        }
      }
      cleanedJson = cleanedJson.replace(/,\s*([}\]])/g, '$1')

      // 미종결된 대괄호/중괄호 자동 매칭 및 닫기 보정
      while (symbolStack.length > 0) {
        const closingSymbol = symbolStack.pop()
        cleanedJson += closingSymbol
      }

      const parsed = JSON.parse(cleanedJson)

      // 만약 AI가 실수로 중합 괄호를 빼먹어서 characters 등이 storyEngine 내부에 중첩된 경우 보정
      if (parsed.storyEngine) {
        if (!parsed.characters && parsed.storyEngine.characters) {
          parsed.characters = parsed.storyEngine.characters
        }
        if (!parsed.worldview && parsed.storyEngine.worldview) {
          parsed.worldview = parsed.storyEngine.worldview
        }
        if (!parsed.relationships && parsed.storyEngine.relationships) {
          parsed.relationships = parsed.storyEngine.relationships
        }
      }

      if (!parsed.characters && !parsed.worldview && !parsed.relationships &&
          !parsed.storyEngine && !parsed.writingSource && !parsed.marketAnalysis &&
          !parsed.brainstorming && !parsed.conflict && !parsed.hook && !parsed.climaxVision &&
          !parsed.dialogueFragments && !parsed.signatureTone && !parsed.keywords && !parsed.sellingPoint) {
        throw new Error('JSON 구조 내에 유효한 소설 기획/설계 데이터(characters, worldview, relationships 또는 소설 설계도 필드)가 존재하지 않습니다.')
      }

      // 1. 캐릭터 생성 및 신규 UUID 변환 매핑 사전 구축
      const createdCharacters = (parsed.characters || []).map(c => ({
        id: crypto.randomUUID(),
        name: c.name || '이름 없음',
        role: c.role || '주인공',
        traits: c.traits || ''
      }))

      const nameToUuidMap = {}
      createdCharacters.forEach(c => {
        nameToUuidMap[c.name] = c.id
      })

      // 2. 세계관 매핑
      const createdWorldview = (parsed.worldview || []).map(w => ({
        id: crypto.randomUUID(),
        category: w.category || '장소',
        title: w.title || '제목 없음',
        description: w.description || ''
      }))

      // 3. 인물 관계도 UUID 변환 사전 맵핑 연동
      const createdRelationships = {}
      if (Array.isArray(parsed.relationships)) {
        parsed.relationships.forEach(r => {
          const fromId = nameToUuidMap[r.from]
          const toId = nameToUuidMap[r.to]
          if (fromId && toId) {
            const relKey = `${fromId}-${toId}`
            createdRelationships[relKey] = r.relation
          }
        })
      }

      // 4. 소설 설계도 데이터 매핑 (중첩 구조와 플랫 구조 모두 지원)
      const storyEngine = parsed.storyEngine || {}
      const writingSource = parsed.writingSource || parsed.storyEngine?.writingSource || {}
      const marketAnalysis = parsed.marketAnalysis || parsed.storyEngine?.marketAnalysis || {}

      setAdvancedConfig((prev) => {
        const next = { ...prev }
        const hasField = (val) => val !== undefined && val !== null

        if (hasField(storyEngine.brainstorming)) next.brainstorming = storyEngine.brainstorming
        else if (hasField(parsed.brainstorming)) next.brainstorming = parsed.brainstorming

        if (hasField(storyEngine.conflict)) next.conflict = storyEngine.conflict
        else if (hasField(parsed.conflict)) next.conflict = parsed.conflict

        if (hasField(storyEngine.hook)) next.hook = storyEngine.hook
        else if (hasField(parsed.hook)) next.hook = parsed.hook

        if (hasField(storyEngine.climaxVision)) next.climaxVision = storyEngine.climaxVision
        else if (hasField(parsed.climaxVision)) next.climaxVision = parsed.climaxVision

        if (hasField(writingSource.dialogueFragments)) next.dialogueFragments = writingSource.dialogueFragments
        else if (hasField(parsed.dialogueFragments)) next.dialogueFragments = parsed.dialogueFragments

        if (hasField(writingSource.signatureTone)) next.signatureTone = writingSource.signatureTone
        else if (hasField(parsed.signatureTone)) next.signatureTone = parsed.signatureTone

        if (hasField(marketAnalysis.keywords)) next.keywords = marketAnalysis.keywords
        else if (hasField(parsed.keywords)) next.keywords = parsed.keywords

        if (hasField(marketAnalysis.sellingPoint)) next.sellingPoint = marketAnalysis.sellingPoint
        else if (hasField(parsed.sellingPoint)) next.sellingPoint = parsed.sellingPoint

        return next
      })

      // 5. 캐릭터, 세계관, 인물 관계도를 완전 오버라이트 (새로운 세포 통합 패키지로 유기적인 결합 유지)
      if (createdCharacters.length > 0) {
        setCharacters(createdCharacters)
      }
      if (createdWorldview.length > 0) {
        setWorldview(createdWorldview)
      }
      if (Object.keys(createdRelationships).length > 0) {
        setRelationships(createdRelationships)
      } else {
        setRelationships({})
      }

      setBulkImportText('')
      alert('⚡ 성공적으로 소설 설계도와 인물, 세계관 데이터가 일괄 주입되었습니다!\n설계도 탭과 각 탭에서 결과를 확인하고 편집해 보세요.')
    } catch (e) {
      console.error(e)
      alert(`⚠️ JSON 형식이 올바르지 않습니다. AI 답변 전체를 다시 붙여넣어 주세요.\n(상세 에러: ${e.message})`)
    }
  }

  const copyMasterPlotPrompt = () => {
    const { title, genre, novelCategory, speed, target, pov, writingStyle, brainstorming, conflict, hook, climaxVision, dialogueFragments, signatureTone, keywords, sellingPoint } = advancedConfig
    if (!title.trim()) {
      alert('⚠️ 소설의 제목을 기획/기본 정보 탭에 입력한 뒤 복사를 진행해 주세요.')
      return
    }

    const charList = characters.map(c => `- 이름: ${c.name} | 역할: ${c.role} | 특징: ${c.traits || '없음'}`).join('\n')
    const worldList = worldview.map(w => `- [${w.category}] ${w.title}: ${w.description || '설명 없음'}`).join('\n')

    const promptToCopy = `[시스템 지시사항]
당신은 대한민국 최고의 웹소설 및 순수 소설 기획자이자 플롯 전문가입니다.
작가가 제공한 작품 기획 컨텍스트와 인물, 세계관 설정을 기반으로, 발단(Exposition), 전개(Rising Action), 위기(Climax), 결말(Resolution) 4단계의 상세 줄거리 요약본을 설계해 주십시오.

★중요 요구사항:
반드시 다음 JSON 형식만을 응답으로 반환해야 합니다. 다른 서두 인사말이나 마크다운 밖의 설명은 절대 생략하고, 반드시 \`\`\`json
...
\`\`\` 형식으로 감싸서 순수 JSON 데이터만 출력해 주세요.

응답 스키마 형식:
{
  "exposition": "발단 단계의 상세 줄거리 요약본 (4~5문장 이상으로 구체적이고 길게 서술)",
  "rising": "전개 단계의 상세 줄거리 요약본 (4~5문장 이상으로 구체적이고 길게 서술)",
  "climax": "위기 단계의 상세 줄거리 요약본 (4~5문장 이상으로 구체적이고 길게 서술)",
  "resolution": "결말 단계의 상세 줄거리 요약본 (4~5문장 이상으로 구체적이고 길게 서술)"
}

[1단계: 작품 기본 정보]
- 제목: ${title || '[여기에 소설 제목 입력]'}
- 장르: ${genre || '[여기에 장르 입력 (예: 로맨스/연애, 판타지 등)]'}
- 소설 대분류: ${novelCategory || '[여기에 소설 대분류 입력 (예: 웹소설, 정통소설)]'}
- 서사 전개 속도: ${speed || '[여기에 전개 속도 입력]'}
- 대상 독자층: ${target || '[여기에 독자 타깃층 입력]'}
- 작품 시점: ${pov || '[여기에 서술 시점 입력]'}
- 최종 집필 세부 문체: ${writingStyle || '[여기에 핵심 문체 입력]'}

[소설 설계도]
- 서사 엔진:
  * 줄거리 브레인스토밍: ${brainstorming || '없음'}
  * 핵심 갈등: ${conflict || '없음'}
  * 도입부 사건 Hook: ${hook || '없음'}
  * 클라이맥스 가상 연출: ${climaxVision || '없음'}
- 집필 소스:
  * 대사 파편: ${dialogueFragments || '없음'}
  * 시그니처 드립/어조: ${signatureTone || '없음'}
- 시장성 분석:
  * 핵심 태그/키워드: ${keywords || '없음'}
  * 독자 셀링 포인트: ${sellingPoint || '없음'}

[등장인물 리스트]
${charList || '등록된 등장인물 없음'}

[세계관 설정]
${worldList || '등록된 세계관 설정 없음'}

위 기획 정보와 등록된 등장인물 성격, 세계관 규칙을 바탕으로 개연성 있는 4단계 세부 줄거리 요약본을 지정된 JSON 구조로만 작성해 주세요.`;

    navigator.clipboard.writeText(promptToCopy)
      .then(() => {
        alert('📋 마스터 플롯 생성 프롬프트가 클립보드에 복사되었습니다!\nGemini 등 외부 AI 채팅창에 붙여넣어(Ctrl+V) 답변을 받으신 후, [Step 2] 입력창에 결과를 붙여넣어 주세요.')
      })
      .catch((err) => {
        console.error('클립보드 복사 실패:', err)
        alert('클립보드 복사에 실패했습니다. 수동으로 복사해 주세요.')
      })
  }

  const handleMasterPlotImport = () => {
    if (!masterPlotImportText.trim()) {
      alert('⚠️ 외부 AI가 생성해 준 결과물 텍스트를 입력창에 붙여넣어 주세요.')
      return
    }

    try {
      const text = masterPlotImportText.trim()
      const startIndex = text.indexOf('{')
      const endIndex = text.lastIndexOf('}')

      if (startIndex === -1 || endIndex === -1 || startIndex >= endIndex) {
        throw new Error('텍스트 내에서 유효한 JSON 객체 시작({...})을 찾을 수 없습니다.')
      }

      const jsonString = text.substring(startIndex, endIndex + 1)
      const parsed = JSON.parse(jsonString)

      if (!parsed.exposition && !parsed.rising && !parsed.climax && !parsed.resolution) {
        throw new Error('JSON 구조 내에 exposition, rising, climax, resolution 키가 존재하지 않습니다.')
      }

      setAutoPlotStages(prev => ({
        ...prev,
        exposition: parsed.exposition || prev.exposition,
        rising: parsed.rising || prev.rising,
        climax: parsed.climax || prev.climax,
        resolution: parsed.resolution || prev.resolution
      }))

      setMasterPlotImportText('')
      alert('⚡ 성공적으로 발단, 전개, 위기, 결말 4단계 거시 플롯 설계도가 일괄 주입되었습니다!')
    } catch (e) {
      console.error(e)
      alert(`⚠️ JSON 형식이 올바르지 않습니다. AI 답변 전체를 다시 복사해 주세요.\n(상세 에러: ${e.message})`)
    }
  }

  const copyEpisodePrompt = () => {
    const currentEp = autoPlotEpisodes.find(ep => ep.id === selectedDetailedEpisodeId)
    if (!currentEp) {
      alert('⚠️ 선택된 에피소드가 없습니다. 왼쪽 목록에서 에피소드를 선택해 주세요.')
      return
    }

    const currentStage = currentEp.stage
    const stageLabels = { exposition: '발단', rising: '전개', climax: '위기', resolution: '결말' }
    const stageTitles = { exposition: '발단 (Exposition)', rising: '전개 (Rising Action)', climax: '위기 (Climax)', resolution: '결말 (Resolution)' }

    const stageEpisodes = autoPlotEpisodes.filter(ep => ep.stage === currentStage)
    const totalCount = stageEpisodes.length

    const { title, genre, novelCategory, speed, target, pov, writingStyle, brainstorming, conflict, hook, climaxVision, dialogueFragments, signatureTone, keywords, sellingPoint } = advancedConfig
    const charList = characters.map(c => `- 이름: ${c.name} | 역할: ${c.role} | 특징: ${c.traits || '없음'}`).join('\n')
    const worldList = worldview.map(w => `- [${w.category}] ${w.title}: ${w.description || '설명 없음'}`).join('\n')
    const stagePlot = autoPlotStages[currentStage] || '등록된 단계 줄거리가 없습니다.'

    const promptToCopy = `[시스템 지시사항]
당신은 대한민국 최고의 웹소설 기획자이자 플롯 전문가입니다.
[소설 기획 정보], [등장인물 리스트], [세계관 설정] 등 사용자가 입력한 모든 데이터를 원재료로 삼아, 독자가 매 화 결제 버튼을 누를 수밖에 없는 강력한 '킥(Kick)'과 '장르적 이벤트'가 살아 숨 쉬는 ${totalCount}개 에피소드 시놉시스를 기획해 주십시오.

★핵심 설계 규칙:
1. 사용자가 입력한 캐릭터의 성격, 설정, 대사 파편 등이 있다면, 이를 에피소드 내의 결정적 사건이나 대사로 반드시 'A급 활용'해야 합니다.
2. 각 에피소드는 단순히 흘러가는 일상이어서는 안 되며, 인물 간의 관계성을 뒤흔드는 뚜렷한 변곡점(Event)이 존재해야 합니다.

★중요 요구사항:
반드시 다음 JSON 배열 형식만을 응답으로 반환해야 합니다. 다른 서두 인사말이나 설명은 절대 생략하고, 반드시 \`\`\`json ... \`\`\` 형식으로 감싸서 순수 데이터만 출력해 주세요.

응답 스키마 형식:
[
  {
    "episode_number": "제 1화",
    "title": "화수 제목",
    "the_kick": "이번 화에서 독자의 도파민을 터뜨릴 결정적 킥 (예: 치명적인 오해, 숨 막히는 구원 서사, 심쿵하게 만드는 갑작스러운 스킨십 등)",
    "content": "이 화수의 구체적인 상세 줄거리 및 캐릭터 동선. 사용자가 입력한 설정을 어떻게 사건으로 녹여냈는지 포함하여 4문장 이상 서술.",
    "relationship_change": "이 에피소드를 통해 남녀인물의 관계나 감정이 어떻게 변화하는가? (예: 평범한 상사 부하 -> 비밀을 공유한 공범 관계)",
    "cliffhanger": "다음 화를 보지 않고는 못 배기게 만드는 이번 화의 엔딩 연출 및 마지막 핵심 대사/독백"
  },
  ...
]
주의사항:
- 에피소드 개수는 정확하게 ${totalCount}개여야 합니다.
- 각 에피소드는 인물들의 상호작용과 행동 지침이 명확해야 합니다.

[소설 기획 정보]
- 제목: ${title || '[여기에 소설 제목 입력]'}
- 장르: ${genre || '[여기에 장르 입력 (예: 로맨스/연애, 판타지 등)]'}
- 소설 대분류: ${novelCategory || '[여기에 소설 대분류 입력 (예: 웹소설, 정통소설)]'}
- 서사 전개 속도: ${speed || '[여기에 전개 속도 입력]'}
- 대상 독자층: ${target || '[여기에 독자 타깃층 입력]'}
- 작품 시점: ${pov || '[여기에 서술 시점 입력]'}
- 최종 집필 세부 문체: ${writingStyle || '[여기에 핵심 문체 입력]'}

[소설 설계도]
- 서사 엔진:
  * 줄거리 브레인스토밍: ${brainstorming || '없음'}
  * 핵심 갈등: ${conflict || '없음'}
  * 도입부 사건 Hook: ${hook || '없음'}
  * climaxVision: ${climaxVision || '없음'}
- 집필 소스:
  * 대사 파편: ${dialogueFragments || '없음'}
  * 시그니처 드립/어조: ${signatureTone || '없음'}
- 시장성 분석:
  * 핵심 태그/키워드: ${keywords || '없음'}
  * 독자 셀링 포인트: ${sellingPoint || '없음'}

[등장인물 리스트]
${charList || '등록된 등장인물 없음'}

[세계관 설정]
${worldList || '등록된 세계관 설정 없음'}

[이번 대상 플롯 단계: ${stageTitles[currentStage]}]
- 이번 단계 전체 줄거리: ${stagePlot}

위 기획 정보와 인물의 성격, 세계관 규칙 및 이번 단계의 거시적 요약을 완벽하게 오마주하여, [${stageLabels[currentStage]}] 단계에 속하는 총 ${totalCount}개 에피소드 각각의 제목(title)과 씬 가이드 상세 줄거리(content) 데이터를 지정된 JSON 배열 형식으로 설계해 주세요.`;

    navigator.clipboard.writeText(promptToCopy)
      .then(() => {
        alert(`📋 [${stageLabels[currentStage]}] 에피소드 기획 프롬프트가 클립보드에 복사되었습니다!\nGemini 등 외부 AI 채팅창에 붙여넣어(Ctrl+V) 답변을 받으신 후, 아래 Step 2 입력창에 결과를 붙여넣어 주세요.`)
      })
      .catch((err) => {
        console.error('클립보드 복사 실패:', err)
        alert('클립보드 복사에 실패했습니다. 수동으로 복사해 주세요.')
      })
  }

  const handleEpisodeImport = () => {
    if (!episodeImportText.trim()) {
      alert('⚠️ 외부 AI가 생성해 준 결과물 텍스트를 입력창에 붙여넣어 주세요.')
      return
    }

    const currentEp = autoPlotEpisodes.find(ep => ep.id === selectedDetailedEpisodeId)
    if (!currentEp) {
      alert('⚠️ 선택된 에피소드가 없습니다. 왼쪽 목록에서 에피소드를 선택해 주세요.')
      return
    }

    const currentStage = currentEp.stage
    const stageLabels = { exposition: '발단', rising: '전개', climax: '위기', resolution: '결말' }

    try {
      const text = episodeImportText.trim()
      const startIndex = text.indexOf('[')
      const endIndex = text.lastIndexOf(']')

      if (startIndex === -1 || endIndex === -1 || startIndex >= endIndex) {
        throw new Error('텍스트 내에서 유효한 JSON 배열 시작([...])을 찾을 수 없습니다.')
      }

      const jsonString = text.substring(startIndex, endIndex + 1)
      const parsedChunk = JSON.parse(jsonString)

      if (!Array.isArray(parsedChunk)) {
        throw new Error('파싱된 결과가 JSON 배열 형식이 아닙니다.')
      }

      setAutoPlotEpisodes(prev => {
        const stageIds = prev.filter(ep => ep.stage === currentStage).map(ep => ep.id)
        return prev.map(item => {
          const posInStage = stageIds.indexOf(item.id)
          if (posInStage < 0 || posInStage >= parsedChunk.length) return item
          const matched = parsedChunk[posInStage]
          
          let finalContent = matched.content || ''
          if (matched.the_kick || matched.relationship_change || matched.cliffhanger) {
            finalContent = `${matched.content || ''}\n\n[결정적 킥 (The Kick)]\n${matched.the_kick || ''}\n\n[인물 관계 변화]\n${matched.relationship_change || ''}\n\n[클리프행어 엔딩]\n${matched.cliffhanger || ''}`
          }

          return { ...item, title: matched.title || item.title, content: finalContent || item.content }
        })
      })

      setEpisodeImportText('')
      alert(`⚡ 성공적으로 [${stageLabels[currentStage]}] 에피소드 데이터가 일괄 주입되었습니다!`)
    } catch (e) {
      console.error(e)
      alert(`⚠️ JSON 형식이 올바르지 않습니다. AI 답변 전체를 다시 복사해 주세요.\n(상세 에러: ${e.message})`)
    }
  }

  const handleManuscriptImport = (epId) => {
    if (!manuscriptImportText.trim()) {
      alert('⚠️ 외부 AI가 생성해 준 본문 원고 텍스트를 입력창에 붙여넣어 주세요.')
      return
    }

    const rawText = manuscriptImportText || '';
    let cleanedText = rawText
      .replace(/##+\s?/g, '')         // '## ' 헤더 기호 완전히 삭제
      .replace(/\*\*/g, '')           // '**' 볼드 기호 완전히 삭제
      .replace(/^>\s*/gm, '')         // 줄 시작점의 '>' 인용구 기호 완전히 삭제
      .replace(/^-{3,}\s*$/gm, '\n'); // '---' 구분선은 줄바꿈으로 대체

    // AI가 답변 앞뒤로 마크다운 코드 펜스(```) 등을 섞어 출력했을 경우를 대비
    if (cleanedText.startsWith('```')) {
      const lines = cleanedText.split('\n')
      if (lines.length > 0 && lines[0].trim().startsWith('```')) {
        lines.shift()
      }
      cleanedText = lines.join('\n')
    }
    if (cleanedText.endsWith('```')) {
      cleanedText = cleanedText.substring(0, cleanedText.length - 3).trim()
    }
    cleanedText = cleanedText.replace(/^(```[a-zA-Z0-9]*\n)/, '').replace(/(\n```)$/, '').trim()

    setAutoPlotEpisodes((prev) =>
      prev.map((ep) => (ep.id === epId ? { ...ep, text: cleanedText } : ep))
    )

    alert(`⚡ 제 ${epId}화 본문 원고 주입이 완료되었습니다! [원고 집필] 탭에서 확인 및 퇴고를 진행하세요.`)
    setManuscriptImportText('')
    setCenterTab('write')
  }



  const handleSelectDetailedEpisode = (ep) => {
    setSelectedDetailedEpisodeId(ep.id)

    // 바인더 연동: 동적 배열 기반으로 stage 내 인덱스 계산
    const stageEps = autoPlotEpisodes.filter(e => e.stage === ep.stage)
    const indexInStage = stageEps.findIndex(e => e.id === ep.id)

    const stageEpisodes = plotEpisodesById[ep.stage] ?? []
    const targetEpisode = stageEpisodes[indexInStage]
    if (targetEpisode) {
      setBinderStageId(ep.stage)
      setActiveEpisodeIdByStage((prev) => ({ ...prev, [ep.stage]: targetEpisode.id }))
    }
  }

  // 에피소드 배열 Re-indexing 유틸리티 (id를 1부터 순차 부여)
  const reindexEpisodes = (episodes) => {
    return episodes.map((ep, idx) => ({ ...ep, id: idx + 1 }))
  }

  // ➕ 현재 선택된 에피소드 앞에 새 에피소드 삽입
  const handleInsertEpisodeBefore = () => {
    const currentIdx = autoPlotEpisodes.findIndex(ep => ep.id === selectedDetailedEpisodeId)
    if (currentIdx < 0) return

    const currentEp = autoPlotEpisodes[currentIdx]
    const newEp = {
      id: 0, // reindex에서 재부여
      stage: currentEp.stage,
      title: '',
      content: ''
    }

    const updated = [
      ...autoPlotEpisodes.slice(0, currentIdx),
      newEp,
      ...autoPlotEpisodes.slice(currentIdx)
    ]

    const reindexed = reindexEpisodes(updated)
    setAutoPlotEpisodes(reindexed)
    // 새로 삽입된 에피소드의 id = currentIdx + 1 (0-indexed에서 +1)
    setSelectedDetailedEpisodeId(currentIdx + 1)
  }

  // ➕ 현재 선택된 에피소드 뒤에 새 에피소드 삽입
  const handleInsertEpisodeAfter = () => {
    const currentIdx = autoPlotEpisodes.findIndex(ep => ep.id === selectedDetailedEpisodeId)
    if (currentIdx < 0) return

    const currentEp = autoPlotEpisodes[currentIdx]
    const newEp = {
      id: 0,
      stage: currentEp.stage,
      title: '',
      content: ''
    }

    const updated = [
      ...autoPlotEpisodes.slice(0, currentIdx + 1),
      newEp,
      ...autoPlotEpisodes.slice(currentIdx + 1)
    ]

    const reindexed = reindexEpisodes(updated)
    setAutoPlotEpisodes(reindexed)
    // 새로 삽입된 에피소드로 포커스 이동
    setSelectedDetailedEpisodeId(currentIdx + 2)
  }

  // 🗑️ 현재 선택된 에피소드 삭제
  const handleDeleteCurrentEpisode = () => {
    if (autoPlotEpisodes.length <= 1) {
      alert('⚠️ 최소 1개의 에피소드는 유지해야 합니다.')
      return
    }
    if (!window.confirm(`정말로 제 ${selectedDetailedEpisodeId}화를 삭제하시겠습니까?\n삭제 후 전체 화수가 자동으로 재정렬됩니다.`)) return

    const currentIdx = autoPlotEpisodes.findIndex(ep => ep.id === selectedDetailedEpisodeId)
    if (currentIdx < 0) return

    const updated = autoPlotEpisodes.filter(ep => ep.id !== selectedDetailedEpisodeId)
    const reindexed = reindexEpisodes(updated)
    setAutoPlotEpisodes(reindexed)

    // 삭제 후 인접 에피소드로 선택 이동
    const nextId = Math.min(currentIdx + 1, reindexed.length)
    setSelectedDetailedEpisodeId(nextId || 1)
  }

  // 🔄 에피소드 서사 단계 변경 핸들러
  const handleChangeEpisodeStage = (epId, newStage) => {
    setAutoPlotEpisodes(prev => prev.map(ep =>
      ep.id === epId ? { ...ep, stage: newStage } : ep
    ))
  }

  const handleCopyPrompt = (epId) => {
    const ep = autoPlotEpisodes.find(e => e.id === epId)
    if (!ep) {
      alert('⚠️ 에피소드를 찾을 수 없습니다.')
      return
    }

    const { title, genre, novelCategory, speed, target, pov, tone, writingStyle } = advancedConfig
    const charList = characters.map(c => `- 이름: ${c.name} | 역할: ${c.role} | 특징: ${c.traits || '없음'}`).join('\n')
    const worldList = worldview.map(w => `- [${w.category}] ${w.title}: ${w.description || '설명 없음'}`).join('\n')

    // 세부 문체별 구체적인 서술 행동 규칙(Rule-set) 매핑
    const writingStyleRuleMap = {
      '만연체': '인물의 복잡한 내면이나 풍경을 긴 호흡의 밀도 높은 문장으로 세밀하게 서술.',
      '하드보일드': '감정을 배제하고 눈에 보이는 행동과 객관적 사실만 담백하게 서술.',
      '독백조': '1인칭 독백/일지 형식으로 냉소적·위트 있는 구어체 어조 가미.',
      '건조명징체': '형용사/부사를 최소화하고 주어와 동사 중심의 단문으로 명징하게 묘사.',
      '풍자해학체': '어수룩한 행동을 관조하며 익살스러운 비유와 리듬감 있는 구어체 반영.',
      '간결체': '짧고 스피디한 문장, 대사와 빠른 사건 전개 위주로 가독성 극대화.',
      '화려체': '외모, 의복, 분위기를 감각적이고 고급스러운 수식어로 화려하게 극대화.',
      '라이트노벨조': '캐릭터의 능청스러운 말투와 유쾌한 내면 독백, 말장난 티키타카 극대화.',
      '커뮤니티 드립조': '진지함을 빼고 현대 인터넷 밈과 쿨한 독백을 서사에 반영.',
      '비장무협조': '단호한 어조, 한자어 수식어와 대구를 활용해 장엄하고 비장한 분위기 연출.',
      '트렌디 대사/무투체': '일상 및 대사 장면에서는 웹툰을 보는 듯한 티키타카가 살아있는 유머러스하고 감각적인 구어체(현대적 유머 코드 포함)를 사용하고, 전투 및 클라이맥스 장면에서는 문체를 진중하고 시각적으로 묵직하게 묘사하여 장르적 카타르시스와 뽕맛을 치명적으로 살릴 것.',
    }
    const styleRule = writingStyleRuleMap[writingStyle] || `지정된 [${writingStyle}] 문체의 고유한 리듬과 어조를 철저히 살려 문장을 구성할 것.`

    // 서술 시점별 추가 행동 지침 매핑
    const povRuleMap = {
      '3인칭 제한적 전지 시점': '주인공 중심의 3인칭을 유지하여 이입을 돕되, 주인공의 평범한 행동에 주변 인물들이 경악하고 오해하는 반응(착각물 요소)을 효과적이고 맛깔나게 연출할 것.'
    }
    const povRule = povRuleMap[pov] || ''

    const promptText = `[소설 본문 집필용 프롬프트]
당신은 베스트셀러 소설가이자 유려한 서사 묘사의 대가입니다.
제시된 소설의 설정, 캐릭터 관계성, 세계관 규칙 및 이번 화수의 상세 씬 가이드를 기반으로, 독자가 빠져들 수 있는 완성도 높은 본문 원고를 작성해 주십시오.

[작품 기본 정보]
- 작품 제목: ${title || '제목 미정'}
- 소설 대분류: ${novelCategory}
- 장르: ${genre}
- 서사 전개 속도: ${speed}
- 대상 독자층: ${target}
- 작품 시점: ${pov}
- 최종 집필 세부 문체: ${writingStyle}

[등장인물 사전]
${charList || '등록된 등장인물 없음'}

[세계관 설정]
${worldList || '등록된 세계관 설정 없음'}

[현재 집필할 화수 정보]
- 화수: 제 ${ep.id}화
- 에피소드 소제목: ${ep.title || '소제목 미정'}
- 상세 씬 가이드 및 캐릭터 동선:
${ep.content || '등록된 줄거리가 없습니다. 이 화의 중심 줄거리를 기반으로 풍부하게 서술하세요.'}

[핵심 서술 지침 — 소설 대분류: ${novelCategory || '정통소설'} / 세부 문체: ${writingStyle || tone}]
▶ 문체 행동 규칙: ${styleRule}
▶ 대분류 맥락: ${novelCategory === '웹소설' ? '웹소설 독자 친화형으로, 문단 호흡을 짧게 끊고 대화 비중을 높여 다음 화가 궁금해지는 빠른 전개를 구현하십시오.' : '정통소설 독자를 위해, 인물의 심리와 배경을 풍성하게 묘사하며 문학적 완성도와 서사적 깊이를 최우선으로 구현하십시오.'}

[원고 집필 가이드]
1. 반드시 지정된 서술 시점인 [${pov}]을 철저히 고수하여 인물의 행동과 심리를 정밀하게 서술하십시오.${povRule ? `\n   - 시점 지침: ${povRule}` : ''}
2. 위의 [핵심 서술 지침]에 명시된 세부 문체 행동 규칙을 최우선으로 적용하여, 모든 문장의 호흡·단어 선택·서사 밀도가 해당 문체와 완벽히 일치하도록 쓰십시오.
3. 씬 가이드의 인물 상호작용 및 사건 흐름을 누락 없이 순차적으로 전개해 주십시오.
4. 문학적 묘사(감각적 묘사, 배경 묘사, 인물의 미세한 호흡 등)를 극대화하고, 등장인물들 간의 생동감 넘치는 대사를 자연스럽게 섞어서 **공백 포함 5,000자 이상의 장문/롱폼 소설 본문**을 완성해 주십시오.

[AI 특유의 정형성 및 기계적 순서 금지]
- 체크리스트식 나열 금지: 상황을 인지할 때 오감(냄새→시각→청각)이나 신체 부위(천장→가슴→손→발)를 순서대로 정직하게 훑지 마십시오. 인간은 충격을 받으면 멍해지거나 발이 걸려 넘어지는 등 돌발 행동을 합니다. 의식의 흐름을 불규칙하고 역동적으로 뒤틀어 묘사하십시오.
- 이유 없는 대사 지연 금지: 주인공의 내부 독백이나 환경 묘사가 3문장 이상 길어지기 전에, 반드시 인물의 거친 호흡, 헛구역질, 혹은 혼잣말(욕설 포함) 같은 '행동과 대사'를 전면에 배치하여 페이스를 끌어올리십시오.

[웹소설 특유의 호흡 및 감정선 극대화]
- 문단 다이어트 (숏폼 연출): 한 문단은 최대 2문장을 넘지 않도록 철저하게 줄바꿈(엔터)을 자주 사용하십시오. 가독성이 무기인 웹소설입니다. 스마트폰 화면에서 휙휙 넘어갈 수 있도록 호흡을 극단적으로 짧게 치십시오.
- 날것의 감정과 독백 허용: 지나치게 고상하고 정돈된 어휘를 피하십시오. 60대 철혈 회장의 영혼이 장남의 배신을 봤을 때는 '탐욕과 해방감이 섞인 눈빛'이라고 점잖게 분석하는 것이 아니라, 속으로 '호로새끼', '사지(四肢)를 찢어 죽일 놈' 같은 거칠고 직관적인 비속어 독백을 과감하게 사용하게 하십시오.

[Show, Don't Tell의 심화 적용]
- 설명조의 내레이션 배제: '지독한 무력감이었다', '벼랑 끝에 몰려 있었다'처럼 상황을 깔끔하게 정리해 주는 친절한 내레이션을 금지합니다. 대신 침대에서 일어나려다 힘이 풀려 대리석 바닥에 이마를 찧거나, 4만 원 남은 잔고를 보고 침을 뱉는 등의 거친 시각적 묘사로만 독자가 상황을 유추하게 하십시오.

[AI 상투성 금지 규칙 (필수 준수)]
- 엔딩 증후군 금지: 문단의 마지막을 "~의 막이 올랐다", "이제 시작일 뿐이었다", "~하려 하고 있었다", "사투의 서막이 올랐다", "주사위는 던져졌고" 같은 진부한 클리셰로 끝내지 마십시오. 그냥 인물의 행동이나 눈에 보이는 현상을 담담하게 마침표(.)로 끝내어 독자가 여운을 스스로 느끼게 만드십시오.
- 친절한 요약 금지: 상황이나 감정을 직접 정의해 주지 마십시오. "참으로 지독한 모순이었다", "위트 없는 비극이었다", "아이러니하게도" 같은 단어는 본문에 절대 쓰지 말고, 모순과 비극은 오직 인물의 상황(대사, 행동)으로만 보여주십시오.
- 이분법적 대조 문장(A가 아니라 B였다) 금지: "이것은 화려한 우주전쟁이 아니었다. 지독한 사투였다" 처럼 쓰지 마십시오. 앞부분의 부정을 빼고, 곧바로 본론인 "지독한 사투였다" 혹은 그 사투의 현장을 직접 묘사하십시오.
- 인위적인 거대 비유 금지: "운명의 톱니바퀴", "비극의 굴레", "엔트로피의 법칙", "우주가 내려다본다/감시한다" 등의 단어를 절대 사용하지 마십시오.

[인간 작가풍 서술 지침]
- Show, Don't Tell (설명하지 말고 보여주기): 주인공의 감정을 단어로 직접 설명하지 마십시오. (예: "죄책감을 느꼈다" 금지) 대신 니코틴 패치를 살이 쓸릴 때까지 비비거나 담배 케이스를 만지작거리는 손끝의 떨림 같은 구체적 행동으로 묘사하십시오.
- 카메라 앵글의 제한: 전지적 시점이더라도 카메라가 우주나 하늘로 갑자기 도망치지 않게 하십시오. 인물의 시선이 닿는 공간(난간, 담배, 패널, 눈앞의 어둠)에만 초점을 맞추십시오.

[경고: 마크다운 기호 출력 절대 금지]
- 화수나 소제목 표시로 '##', '###' 기호를 절대 사용하지 마십시오.
- 인물 강조용 '**' 볼드 기호, 인용구용 '>' 기호, 장면 전환용 '---' 구분선을 절대 쓰지 마십시오.
- 오직 순수한 텍스트와 줄바꿈(엔터)으로만 본문을 작성하십시오.

[대사 및 심리 묘사 문장 부호 철칙 (필수)]
- 인물이 밖으로 뱉는 모든 '외적 대사(말하는 것)'는 반드시 일반적인 장문 형태의 큰따옴표(" ")를 사용하여 감싸십시오.
- 인물이 마음속으로 생각하는 '내면 심리 및 독백(속마음)'은 반드시 작은따옴표(' ')를 사용하여 감싸 서사와 명확히 분리하십시오.
- 샵(##), 별표(**), 화살표(>), 대시(---) 같은 웹 마크다운 기호만 절대 쓰지 말라는 의미이며, 소설 문학에 필요한 정식 문장 부호(" ", ' ', !, ?, .)는 완벽하고 풍부하게 사용하여 글을 작성해야 합니다.

소설 본문 집필을 시작하십시오:`

    navigator.clipboard.writeText(promptText)
      .then(() => {
        alert(`🎬 제 ${ep.id}화 본문 집필용 AI 프롬프트가 클립보드에 복사되었습니다!\n원하시는 AI 창에 붙여넣어(Ctrl+V) 롱폼 소설 본문을 곧바로 집필해 보세요.`)
      })
      .catch((err) => {
        console.error(err)
        alert('⚠️ 클립보드 복사 중 오류가 발생했습니다.')
      })
  }

  const handleStageTextChange = (text) => {
    setAutoPlotEpisodes((prev) =>
      prev.map((ep) => (ep.id === selectedDetailedEpisodeId ? { ...ep, text } : ep))
    )
  }

  const handleBinderUpdateEpisodeTitle = (episodeId, title) => {
    setAutoPlotEpisodes((prev) =>
      prev.map((item) => (item.id === episodeId ? { ...item, title } : item))
    )
  }

  const handleBinderSelectEpisode = (episodeId) => {
    setSelectedDetailedEpisodeId(episodeId)
    setCenterTab('write')
  }

  const handleExportManuscript = () => {
    const fullText = autoPlotEpisodes
      .map((ep) => {
        const stageLabelMap = {
          exposition: '발단',
          rising: '전개',
          climax: '위기',
          resolution: '결말',
        }
        const stageLabel = stageLabelMap[ep.stage] || '기타'
        return `[제 ${ep.id}화 - 플롯 단계: ${stageLabel}] ${ep.title || '제목 없음'}\n\n${ep.text?.trim() || '(작성된 원고 본문 내용이 없습니다.)'}`
      })
      .join('\n\n\n========================================\n\n\n')

    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const fileName = `${advancedConfig.title || '제목미정'}_원고.txt`
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleExportEPub = () => {
    const title = currentProject?.title || '나의 소설'
    const genre = currentProject?.genre || '미분류'

    const stages = [
      { label: '발단', episodes: expositionEpisodes },
      { label: '전개', episodes: risingEpisodes },
      { label: '위기', episodes: climaxEpisodes },
      { label: '결말', episodes: resolutionEpisodes },
    ]

    let chapterIdx = 1
    const chapters = []
    stages.forEach((stage) => {
      stage.episodes.forEach((ep) => {
        chapters.push({
          num: chapterIdx++,
          stage: stage.label,
          title: ep.title ? ep.title.trim() : '제목 없음',
          text: ep.text ? ep.text.trim() : '(작성된 내용이 없습니다.)'
        })
      })
    })

    const charHtml = characters.map(c => `
      <div class="card">
        <div class="card-header">
          <span class="badge ${c.role === '주인공' ? 'badge-primary' : c.role === '조연' ? 'badge-secondary' : 'badge-dark'}">${c.role}</span>
          <h3>${c.name}</h3>
        </div>
        <div class="card-body">
          <p><strong>주요 특징:</strong> ${c.traits || '없음'}</p>
          <p>${c.description || '상세 설명 없음'}</p>
        </div>
      </div>
    `).join('')

    const worldHtml = worldview.map(w => `
      <div class="card">
        <div class="card-header">
          <span class="badge badge-info">${w.category}</span>
          <h3>${w.title}</h3>
        </div>
        <div class="card-body">
          <p>${w.description || '설명 없음'}</p>
        </div>
      </div>
    `).join('')

    const tocHtml = chapters.map(ch => `
      <li>
        <a href="#chapter-${ch.num}">
          <span>제 ${ch.num}장. ${ch.title}</span>
          <span class="stage-tag">${ch.stage}</span>
        </a>
      </li>
    `).join('')

    const bodyHtml = chapters.map(ch => `
      <section id="chapter-${ch.num}" class="chapter-section">
        <div class="chapter-meta">제 ${ch.num}장 · ${ch.stage}</div>
        <h2 class="chapter-title">${ch.title}</h2>
        <div class="chapter-content">
          ${ch.text.replace(/\n/g, '<br/>')}
        </div>
      </section>
    `).join('')

    const htmlContent = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>${title} - 정식 전자책</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;700&display=swap');
    
    body {
      font-family: 'Noto Serif KR', serif;
      line-height: 1.9;
      color: #222;
      background: #fafafa;
      margin: 0;
      padding: 0;
    }
    
    .container {
      max-width: 760px;
      margin: 0 auto;
      padding: 50px 30px;
    }
    
    /* Cover Page */
    .cover {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      text-align: center;
      border: 3px double #333;
      margin-bottom: 80px;
      padding: 40px;
      background: #fff;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
      page-break-after: always;
      break-after: page;
    }
    .cover-genre {
      font-size: 1.1rem;
      color: #777;
      letter-spacing: 3px;
      margin-bottom: 25px;
      font-weight: 700;
    }
    .cover-title {
      font-size: 2.8rem;
      font-weight: 700;
      margin: 30px 0;
      color: #111;
      border-bottom: 2px solid #111;
      padding-bottom: 20px;
      width: 80%;
    }
    .cover-author {
      font-size: 1.25rem;
      margin-top: 50px;
      color: #333;
      letter-spacing: 1px;
    }
    
    /* TOC Page */
    .toc-section {
      page-break-after: always;
      break-after: page;
      margin-bottom: 80px;
      background: #fff;
      padding: 50px;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
    }
    .toc-section h2 {
      border-bottom: 2px solid #333;
      padding-bottom: 12px;
      font-size: 1.9rem;
      margin-top: 0;
    }
    .toc-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .toc-list li {
      margin: 15px 0;
      border-bottom: 1px dashed #ddd;
      padding-bottom: 8px;
    }
    .toc-list a {
      text-decoration: none;
      color: #333;
      display: flex;
      justify-content: space-between;
      transition: color 0.2s;
      font-size: 1.05rem;
    }
    .toc-list a:hover {
      color: #0d9488;
    }
    .stage-tag {
      font-size: 0.9rem;
      color: #666;
      background: #f3f4f6;
      padding: 1px 8px;
      border-radius: 4px;
    }
    
    /* Chapters */
    .chapter-section {
      page-break-after: always;
      break-after: page;
      margin-bottom: 80px;
      background: #fff;
      padding: 60px 50px;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
    }
    .chapter-meta {
      font-size: 0.95rem;
      color: #0d9488;
      margin-bottom: 15px;
      font-weight: 700;
      letter-spacing: 1.5px;
    }
    .chapter-title {
      font-size: 2.1rem;
      margin-top: 0;
      margin-bottom: 35px;
      color: #111;
      border-bottom: 1px solid #eee;
      padding-bottom: 15px;
    }
    .chapter-content {
      font-size: 1.15rem;
      text-align: justify;
      white-space: pre-wrap;
      color: #333;
    }
    
    /* Appendix (Cards) */
    .appendix-section {
      page-break-after: always;
      break-after: page;
      margin-bottom: 80px;
      background: #fff;
      padding: 50px;
      border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.03);
    }
    .appendix-section h2 {
      border-bottom: 2px solid #333;
      padding-bottom: 12px;
      margin-top: 0;
      margin-bottom: 30px;
    }
    .card {
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      margin-bottom: 25px;
      background: #fafafa;
      overflow: hidden;
      box-shadow: 0 2px 5px rgba(0,0,0,0.02);
    }
    .card-header {
      background: #f3f4f6;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid #e5e7eb;
    }
    .card-header h3 {
      margin: 0;
      font-size: 1.15rem;
      color: #1f2937;
    }
    .card-body {
      padding: 20px;
    }
    .card-body p {
      margin: 6px 0;
      font-size: 1rem;
      color: #4b5563;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      font-size: 0.75rem;
      font-weight: 700;
      border-radius: 4px;
      color: #fff;
    }
    .badge-primary { background: #3b82f6; }
    .badge-secondary { background: #6b7280; }
    .badge-dark { background: #111827; }
    .badge-info { background: #06b6d4; }
    
    /* Print Layout Styles */
    @media print {
      body {
        background: #fff;
        color: #000;
      }
      .container {
        width: 100%;
        max-width: 100%;
        padding: 0;
        margin: 0;
      }
      .cover, .toc-section, .chapter-section, .appendix-section {
        box-shadow: none;
        border-radius: 0;
        padding: 0;
        margin-bottom: 0;
        page-break-after: always;
        break-after: page;
      }
      .cover {
        border: 2px solid #000;
        min-height: 95vh;
      }
      .toc-list a {
        color: #000;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Cover -->
    <div class="cover">
      <div class="cover-genre">${genre}</div>
      <h1 class="cover-title">${title}</h1>
      <div class="cover-author">저자: 소설 작가</div>
    </div>
    
    <!-- Table of Contents -->
    <div class="toc-section">
      <h2>목차</h2>
      <ul class="toc-list">
        ${tocHtml || '<li>작성된 에피소드가 없습니다.</li>'}
        ${characters.length > 0 ? '<li><a href="#appendix-characters"><span>부록 I. 등장인물 사전</span></a></li>' : ''}
        ${worldview.length > 0 ? '<li><a href="#appendix-worldview"><span>부록 II. 세계관 사전</span></a></li>' : ''}
      </ul>
    </div>
    
    <!-- Chapters -->
    ${bodyHtml || '<section class="chapter-section"><p>본문 내용이 존재하지 않습니다.</p></section>'}
    
    <!-- Appendix: Characters -->
    ${characters.length > 0 ? `
    <div id="appendix-characters" class="appendix-section">
      <h2>부록 I. 등장인물 사전</h2>
      ${charHtml}
    </div>
    ` : ''}
    
    <!-- Appendix: Worldview -->
    ${worldview.length > 0 ? `
    <div id="appendix-worldview" class="appendix-section">
      <h2>부록 II. 세계관 사전</h2>
      ${worldHtml}
    </div>
    ` : ''}
  </div>
</body>
</html>`

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${title}_정식_전자책.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(htmlContent)
      printWindow.document.close()
      setTimeout(() => {
        printWindow.print()
      }, 500)
    } else {
      alert('인쇄 미리보기용 팝업 창이 차단되었습니다. 전자책 파일은 정상적으로 다운로드되었습니다.')
    }
  }



  const Y1 = 180 - (expositionProgress / 100) * 140
  const Y2 = 180 - (risingProgress / 100) * 140
  const Y3 = 180 - (climaxProgress / 100) * 140
  const Y4 = 180 - (resolutionProgress / 100) * 140

  return (
    <div className="flex h-screen w-full min-w-0 overflow-hidden bg-[#1a1a1a] text-zinc-200 relative">
      <LeftPanel
        projects={projects}
        currentProjectId={currentProjectId}
        setCurrentProjectId={setCurrentProjectId}
        currentProject={currentProject}
        focusedPanel={focusedPanel}
        setFocusedPanel={setFocusedPanel}
        handleCreateProject={handleCreateProject}
        handleDeleteProject={handleDeleteProject}
        isEditingTitle={isEditingTitle}
        setIsEditingTitle={setIsEditingTitle}
        editingTitleValue={editingTitleValue}
        setEditingTitleValue={setEditingTitleValue}
        handleSaveTitle={handleSaveTitle}
        genre={genre}
        setGenre={setGenre}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        advancedConfig={advancedConfig}
        setAdvancedConfig={setAdvancedConfig}
        copyPlanningPrompt={copyPlanningPrompt}
        bulkImportText={bulkImportText}
        setBulkImportText={setBulkImportText}
        handleBulkImport={handleBulkImport}
        characters={characters}
        draftName={draftName}
        setDraftName={setDraftName}
        draftRole={draftRole}
        setDraftRole={setDraftRole}
        draftTraits={draftTraits}
        setDraftTraits={setDraftTraits}
        handleAddCharacter={handleAddCharacter}
        handleDeleteCharacter={handleDeleteCharacter}
        worldview={worldview}
        draftWorldCategory={draftWorldCategory}
        setDraftWorldCategory={setDraftWorldCategory}
        draftWorldTitle={draftWorldTitle}
        setDraftWorldTitle={setDraftWorldTitle}
        draftWorldDesc={draftWorldDesc}
        setDraftWorldDesc={setDraftWorldDesc}
        handleAddWorldview={handleAddWorldview}
        handleDeleteWorldview={handleDeleteWorldview}
        handleLeftMouseDown={handleLeftMouseDown}
        leftWidth={leftWidth}
        isResizing={isResizingLeft}
        resetWidth={() => setLeftWidth(320)}
        isMobile={isMobile}
        mobileTab={mobileTab}
      />

      <CenterEditor
        isResizing={isResizingLeft || isResizingRight}
        focusedPanel={focusedPanel}
        setFocusedPanel={setFocusedPanel}
        centerTab={centerTab}
        setCenterTab={setCenterTab}
        selectedStage={selectedStage}
        selectedStageStyles={selectedStageStyles}
        autoPlotStages={autoPlotStages}
        setAutoPlotStages={setAutoPlotStages}
        autoPlotEpisodes={autoPlotEpisodes}
        masterPlotImportText={masterPlotImportText}
        setMasterPlotImportText={setMasterPlotImportText}
        handleMasterPlotImport={handleMasterPlotImport}
        copyMasterPlotPrompt={copyMasterPlotPrompt}
        currentEpisode={currentEpisode}
        onChangeText={(episodeId, newText) => {
          setAutoPlotEpisodes((prev) =>
            prev.map((ep) => (ep.id === episodeId ? { ...ep, text: newText } : ep))
          )
        }}
        dailyGoal={dailyGoal}
        selectedDetailedEpisodeId={selectedDetailedEpisodeId}
        handleSelectDetailedEpisode={handleSelectDetailedEpisode}
        copyEpisodePrompt={copyEpisodePrompt}
        episodeImportText={episodeImportText}
        setEpisodeImportText={setEpisodeImportText}
        handleEpisodeImport={handleEpisodeImport}
        handleInsertEpisodeBefore={handleInsertEpisodeBefore}
        handleInsertEpisodeAfter={handleInsertEpisodeAfter}
        handleDeleteCurrentEpisode={handleDeleteCurrentEpisode}
        handleChangeEpisodeStage={handleChangeEpisodeStage}
        handleCopyPrompt={handleCopyPrompt}
        manuscriptImportText={manuscriptImportText}
        setManuscriptImportText={setManuscriptImportText}
        handleManuscriptImport={handleManuscriptImport}
        setAutoPlotEpisodes={setAutoPlotEpisodes}
        advancedConfig={advancedConfig}
        setAdvancedConfig={setAdvancedConfig}
        copyPlanningPrompt={copyPlanningPrompt}
        bulkImportText={bulkImportText}
        setBulkImportText={setBulkImportText}
        handleBulkImport={handleBulkImport}
        genre={genre}
        setGenre={setGenre}
        isMobile={isMobile}
        mobileTab={mobileTab}
      />

      <RightPanel
        focusedPanel={focusedPanel}
        setFocusedPanel={setFocusedPanel}
        rightWidth={rightWidth}
        setCenterTab={setCenterTab}
        dailyGoal={dailyGoal}
        setDailyGoal={setDailyGoal}
        currentTextLength={currentTextLength}
        goalPercent={goalPercent}
        isGoalReached={isGoalReached}
        timeLeft={timeLeft}
        setTimeLeft={setTimeLeft}
        isTimerRunning={isTimerRunning}
        setIsTimerRunning={setIsTimerRunning}
        formatTimer={formatTimer}
        snapshots={snapshots}
        selectedSnapshotId={selectedSnapshotId}
        setSelectedSnapshotId={setSelectedSnapshotId}
        handleCreateSnapshot={handleCreateSnapshot}
        handleRollbackSnapshot={handleRollbackSnapshot}
        handleDeleteSnapshot={handleDeleteSnapshot}
        handleExportProjectJson={handleExportProjectJson}
        handleImportProjectJson={handleImportProjectJson}
        effectiveBinderStageId={effectiveBinderStageId}
        binderStageId={binderStageId}
        setBinderStageId={setBinderStageId}
        selectedStageId={selectedStageId}
        binderEpisodes={binderEpisodes}
        selectedDetailedEpisodeId={selectedDetailedEpisodeId}
        handleBinderSelectEpisode={handleBinderSelectEpisode}
        handleBinderUpdateEpisodeTitle={handleBinderUpdateEpisodeTitle}
        handleExportManuscript={handleExportManuscript}
        handleExportEPub={handleExportEPub}
        handleRightMouseDown={handleRightMouseDown}
        isResizing={isResizingRight}
        resetWidth={() => setRightWidth(400)}
        isMobile={isMobile}
        mobileTab={mobileTab}
      />

      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[#1e1e1e] border-t border-[#2a2a2a] flex items-center justify-around z-50">
          <button
            type="button"
            onClick={() => setMobileTab('planning')}
            className={`flex flex-col items-center justify-center w-full h-full text-[10px] font-semibold transition-colors ${
              mobileTab === 'planning' ? 'text-amber-400 bg-[#2d2d2d]' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="text-lg mb-0.5">💡</span>
            <span>기획</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileTab('plot')
              if (centerTab === 'write') {
                setCenterTab('macro_plot')
              }
            }}
            className={`flex flex-col items-center justify-center w-full h-full text-[10px] font-semibold transition-colors ${
              mobileTab === 'plot' ? 'text-amber-400 bg-[#2d2d2d]' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="text-lg mb-0.5">📊</span>
            <span>플롯</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileTab('write')
              setCenterTab('write')
            }}
            className={`flex flex-col items-center justify-center w-full h-full text-[10px] font-semibold transition-colors ${
              mobileTab === 'write' ? 'text-amber-400 bg-[#2d2d2d]' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="text-lg mb-0.5">✍️</span>
            <span>집필</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('settings')}
            className={`flex flex-col items-center justify-center w-full h-full text-[10px] font-semibold transition-colors ${
              mobileTab === 'settings' ? 'text-amber-400 bg-[#2d2d2d]' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <span className="text-lg mb-0.5">⚙️</span>
            <span>설정</span>
          </button>
        </nav>
      )}
    </div>
  )
}

export default App
