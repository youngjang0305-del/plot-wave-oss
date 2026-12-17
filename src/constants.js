export const GENRE_PLOT_GUIDES = {
  '로맨스/연애': {
    exposition: '성격도 배경도 판이하게 다른 두 남녀가 우연한 계기로 최악의 첫인상을 남기며 악연으로 시작함.',
    rising: '공동의 목표나 피치 못할 상황으로 얽히며 서로의 의외의 모습을 발견하고 입덕부정기와 대리설렘을 겪음.',
    climax: '드러나지 않았던 비밀, 외부적 억압 또는 치명적인 오해로 인해 서로에게 깊은 상처를 주고 멀어짐.',
    resolution: '서로의 진심과 소중함을 뒤늦게 깨닫고 용기 내어 다가감으로써 극적인 재회와 함께 해피엔딩을 맞이함.'
  },
  'SF/판타지': {
    exposition: '현실과 다른 독특한 규칙을 가진 세계관 소개, 비범한 능력을 숨기거나 결핍을 가진 주인공의 평범한 일상.',
    rising: '세계의 균열이나 거대한 운명의 부름을 인지하고 모험을 떠나며, 동료를 모으고 위협에 맞설 힘을 기름.',
    climax: '세계의 존망이 걸린 거대한 적과의 대립, 주인공이 가진 신념의 한계에 부딪히며 소중한 동료나 능력을 잃을 위기.',
    resolution: '자기희생적 각성이나 진정한 자아 성찰을 통해 위기를 극복하고 세계의 평화를 되찾거나 새로운 질서를 세움.'
  },
  '추리/스릴러': {
    exposition: '평화로운 일상 속에 참혹한 범죄 사건(살인 등)이 발생하고, 집요한 추적 본능을 가진 탐정/형사가 등장함.',
    rising: '용의자들의 엇갈린 알리바이, 미궁에 빠지는 증거들 속에서 2차 피해 발생 및 범인이 던진 덫에 빠짐.',
    climax: '진범의 정체가 밝혀지는 충격적인 반전, 밀실이나 고립된 공간에서 주인공과 살인마의 숨막히는 데스매치.',
    resolution: '치밀한 트릭을 해체하여 범인을 검거하고 사건의 숨겨진 비극적 진상을 규명하며 묵직한 사회적 메시지를 남김.'
  },
  '드라마/일상': {
    exposition: '현대 사회를 살아가는 지극히 평범한 인물들의 소소한 고민과 결핍, 익숙하면서도 지루한 일상 풍경.',
    rising: '새로운 사람과의 만남이나 작은 변화의 계기가 생기며 일상에 잔잔한 파동이 일고 갈등이 싹트기 시작함.',
    climax: '오랫동안 곪아왔던 가족 혹은 대인관계의 갈등이 임계점에 달해 감정이 폭발하고 깊은 좌절을 겪음.',
    resolution: '거창한 해결 대신 진솔한 대화와 수용을 통해 상처를 보듬고, 한 단계 성장하여 다시 평온한 내일로 나아감.'
  },
  '무협/액션': {
    exposition: '기연을 얻지 못한 변방의 하급 무사 또는 멸문지화를 당한 가문의 후계자인 주인공이 가혹한 운명에 처함.',
    rising: '강호의 기연을 얻어 급성장하고, 든든한 문파 동료들을 만나며 무림의 거대한 음모(마교의 부활 등)를 알게 됨.',
    climax: '문파의 몰락 또는 소중한 스승/동료의 희생, 마교 최고의 고수와 생사를 건 최종 결전을 벌임.',
    resolution: '천하제일인의 경지에 오르고 무림의 맹주가 되거나, 강호를 정화한 뒤 조용히 은거함.'
  },
  '현대판타지': {
    exposition: '현대 사회에서 평범하고 불우하게 살던 주인공이 갑작스러운 시스템 각성, 헌터 레이드 계기 또는 회빙환(회귀/빙의/환생)을 겪음.',
    rising: '새로운 시스템 퀘스트를 클리어하며 엄청난 부와 능력을 쌓고, 현대 사회에서 길드를 창설하거나 세력을 키움.',
    climax: '지구를 위협하는 게이트 대폭발(던전 브레이크)이나 라이벌 대형 길드/성좌 세력과의 목숨을 건 전면전 발생.',
    resolution: '최종 보스 또는 차원의 지배자를 쓰러뜨려 지구의 파멸을 막고, 현대 세계의 유일무이한 절대 강자로서 군림함.'
  }
}

export const PLOT_STAGES = [
  {
    id: 'exposition',
    label: '발단',
    description: '이야기의 시작, 배경, 인물 소개',
    accent: 'sky',
    defaultValue: 25,
  },
  {
    id: 'rising',
    label: '전개',
    description: '갈등이 심화되고 사건이 전개됨',
    accent: 'amber',
    defaultValue: 40,
  },
  {
    id: 'climax',
    label: '위기',
    description: '최고조의 갈등과 전환점',
    accent: 'rose',
    defaultValue: 65,
  },
  {
    id: 'resolution',
    label: '결말',
    description: '갈등 해소와 이야기의 마무리',
    accent: 'violet',
    defaultValue: 50,
  },
]

export const ACCENT_STYLES = {
  sky: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
    card: 'border-sky-500/20 hover:border-sky-500/35',
    activeCard: 'border-sky-400 ring-2 ring-sky-400/40 shadow-[0_0_24px_rgba(56,189,248,0.18)]',
    glow: 'from-sky-500/10',
    activeGlow: 'from-sky-500/25',
    slider: 'accent-sky-400',
    value: 'text-sky-300',
    label: 'text-sky-300',
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
    card: 'border-amber-500/20 hover:border-amber-500/35',
    activeCard: 'border-amber-400 ring-2 ring-amber-400/40 shadow-[0_0_24px_rgba(251,191,36,0.18)]',
    glow: 'from-amber-500/10',
    activeGlow: 'from-amber-500/25',
    slider: 'accent-amber-400',
    value: 'text-amber-300',
    label: 'text-amber-300',
  },
  rose: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
    card: 'border-rose-500/20 hover:border-rose-500/35',
    activeCard: 'border-rose-400 ring-2 ring-rose-400/40 shadow-[0_0_24px_rgba(251,113,133,0.18)]',
    glow: 'from-rose-500/10',
    activeGlow: 'from-rose-500/25',
    slider: 'accent-rose-400',
    value: 'text-rose-300',
    label: 'text-rose-300',
  },
  violet: {
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
    card: 'border-violet-500/20 hover:border-violet-500/35',
    activeCard: 'border-violet-400 ring-2 ring-violet-400/40 shadow-[0_0_24px_rgba(167,139,250,0.18)]',
    glow: 'from-violet-500/10',
    activeGlow: 'from-violet-500/25',
    slider: 'accent-violet-400',
    value: 'text-violet-300',
    label: 'text-violet-300',
  },
}

export const CHARACTER_ROLES = ['주인공', '조연', '대립자']

export const ROLE_BADGE_STYLES = {
  주인공: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
  조연: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  대립자: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
}

export const inputClassName =
  'w-full rounded-lg border border-[#353535] bg-[#1a1a1a] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/40'

export const WRITING_STYLES = [
  { id: 'default', label: '기본 문체' },
  { id: 'romance', label: '🌸 달달하고 설레는 로맨스체' },
  { id: 'dawn', label: '💧 눈물샘 자극 새벽 감성체' },
  { id: 'action', label: '⚡ 숨 막히는 긴박한 액션체' },
  { id: 'classic', label: '🏛️ 담백하고 깊이 있는 정통 문학체' },
  { id: 'hesse', label: '철학적인 헤르만 헤세 풍' },
  { id: 'park', label: '위트 있는 박민규 풍' },
]
