// ==================== 模拟数据 + 拦截所有 API ====================

import type {
  TokenData, UserInfo, PersonalProfile, EnterpriseProfile,
  Document, ParsedResult, Position, MatchRecommendation, MatchDetail,
  Dashboard, AdminUser, PaginatedData, ApiResponse, TalentProfile,
  CompetencyNode, CompetencyEdge, PositionCompetencyMap,
  CandidateSkillNode, CompetencyComparison,
} from '@/types'

const delay = (ms = 500) => new Promise(r => setTimeout(r, ms))

// ==================== localStorage 持久化工具 ====================
const STORAGE_KEYS = {
  userDocuments: 'mock-user-documents',
  parsedResults: 'mock-parsed-results',
  talentProfiles: 'mock-talent-profiles',
  userProfiles: 'mock-user-profiles',
  competencyMaps: 'mock-competency-maps',
  userPositions: 'mock-user-positions',
}

function loadMap<V>(key: string, reviver?: (v: any) => V): Map<string, V> {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const arr: [string, V][] = JSON.parse(raw)
      return new Map(reviver ? arr.map(([k, v]) => [k, reviver(v)]) : arr)
    }
  } catch {}
  return new Map()
}

function saveMap<V>(key: string, map: Map<string, V>): void {
  try { localStorage.setItem(key, JSON.stringify([...map])) } catch {}
}

function loadNumMap<V>(key: string): Map<number, V> {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const arr: [string, V][] = JSON.parse(raw)
      return new Map(arr.map(([k, v]) => [Number(k), v]))
    }
  } catch {}
  return new Map()
}

function saveNumMap<V>(key: string, map: Map<number, V>): void {
  try { localStorage.setItem(key, JSON.stringify([...map])) } catch {}
}

// ==================== 模拟用户 ====================
const mockUsers: Record<string, { password: string; user: UserInfo }> = {
  'zhangsan@example.com': {
    password: '12345678',
    user: { id: 1, email: 'zhangsan@example.com', role: 'personal', status: 1, created_at: '2026-03-01' },
  },
  'hr@example.com': {
    password: '12345678',
    user: { id: 4, email: 'hr@example.com', role: 'enterprise', status: 1, created_at: '2026-03-02' },
  },
  'admin@example.com': {
    password: '12345678',
    user: { id: 7, email: 'admin@example.com', role: 'admin', status: 1, created_at: '2026-01-01' },
  },
}

const mockPersonalProfile: PersonalProfile = {
  id: 1, name: '张三', phone: '13800001111', avatar_url: null,
  city: '北京', intent_city: '北京,上海', intent_job: '后端工程师',
  years_of_exp: 4, education: '本科', summary: '4年Python后端开发经验，熟悉微服务架构',
}

const mockEnterpriseProfile: EnterpriseProfile = {
  id: 1, company_name: '字节跳动', industry: '互联网', scale: '10000人以上',
  website: 'https://bytedance.com', logo_url: null, description: '全球领先的互联网科技公司',
  contact_name: 'HR-赵六', contact_phone: '13900001111', city: '北京',
}

const mockPositions: Position[] = [
  {
    id: 1, title: '高级后端工程师', department: '基础架构', city: '北京',
    salary_min: 30000, salary_max: 50000, experience_years: '3-5年', education_req: '本科及以上',
    requirements: {
      skills: ['Python', 'Go', 'MySQL', 'Redis', 'K8s', 'gRPC', 'Kafka'],
      性格特质: '自驱力强、善于沟通、有技术热情',
      加分项: '有开源项目贡献经验、有大规模分布式系统经验',
    },
    responsibilities: [
      '负责核心微服务架构设计与开发，支撑日均亿级请求量',
      '优化系统性能，保障99.99%高可用，P99延迟控制在50ms以内',
      '参与技术方案评审，推动工程效能提升',
      '指导初级工程师，进行Code Review和技术分享',
      '参与基础中间件的设计与开发，包括RPC框架、消息队列等',
    ],
    status: 1, enterprise: { id: 1, company_name: '字节跳动', industry: '互联网', city: '北京' },
    created_at: '2026-03-02T08:20:00',
  },
  {
    id: 2, title: '数据工程师', department: '数据平台', city: '北京',
    salary_min: 25000, salary_max: 45000, experience_years: '2-4年', education_req: '本科及以上',
    requirements: {
      skills: ['Python', 'Spark', 'Hive', 'Flink', 'MySQL', 'Hadoop'],
      性格特质: '细心严谨、逻辑清晰、有数据敏感度',
      加分项: '有实时数仓建设经验、熟悉数据治理',
    },
    responsibilities: [
      '构建PB级数据仓库，设计合理的分层模型（ODS/DWD/DWS/ADS）',
      '开发实时数据处理管道，基于Flink实现毫秒级数据流处理',
      '搭建数据质量监控体系，确保数据准确性和及时性',
      '优化ETL任务性能，降低计算资源消耗',
      '与业务团队协作，理解数据需求并提供技术解决方案',
    ],
    status: 1, enterprise: { id: 1, company_name: '字节跳动', industry: '互联网', city: '北京' },
    created_at: '2026-03-03T10:00:00',
  },
  {
    id: 3, title: '前端开发工程师', department: '用户体验', city: '杭州',
    salary_min: 25000, salary_max: 40000, experience_years: '2-4年', education_req: '本科及以上',
    requirements: {
      skills: ['React', 'TypeScript', 'Node.js', 'Webpack', 'CSS3'],
      性格特质: '注重细节、追求极致体验、有审美能力',
      加分项: '有组件库/设计系统开发经验、熟悉SSR',
    },
    responsibilities: [
      '负责淘宝/天猫核心链路的前端页面开发，覆盖PC和H5双端',
      '深入前端性能优化，推动FCP<1s、LCP<2.5s的性能目标',
      '参与Ant Design组件库建设和维护，输出可复用的业务组件',
      '探索前端新技术（如微前端、WebAssembly），推动团队技术升级',
      '与设计师、后端工程师紧密协作，保障产品高质量落地',
    ],
    status: 1, enterprise: { id: 2, company_name: '阿里巴巴', industry: '互联网/电商', city: '杭州' },
    created_at: '2026-03-06T11:20:00',
  },
  {
    id: 4, title: '全栈开发工程师', department: '产品技术', city: '深圳',
    salary_min: 28000, salary_max: 45000, experience_years: '3-5年', education_req: '本科及以上',
    requirements: {
      skills: ['Go', 'Python', 'React', 'MySQL', 'Redis', 'MongoDB'],
      性格特质: '全栈思维、独立解决问题能力强、有产品意识',
      加分项: '有SaaS产品开发经验、熟悉云原生架构',
    },
    responsibilities: [
      '独立负责产品模块的全栈开发，从需求分析到上线部署',
      '设计高可用的后端API，编写完善的接口文档',
      '数据库表结构设计与索引优化，保证查询性能',
      '编写高质量的单元测试和集成测试，代码覆盖率>80%',
      '参与产品需求讨论，从技术角度提供可行性建议',
    ],
    status: 1, enterprise: { id: 3, company_name: '腾讯', industry: '互联网/游戏', city: '深圳' },
    created_at: '2026-03-08T16:10:00',
  },
  {
    id: 5, title: '测试开发工程师', department: '质量工程', city: '深圳',
    salary_min: 20000, salary_max: 35000, experience_years: '2-3年', education_req: '本科及以上',
    requirements: {
      skills: ['Python', 'Selenium', 'Jenkins', 'Linux', 'Appium'],
      性格特质: '严谨细致、有质量意识、善于发现问题',
      加分项: '有性能测试经验、熟悉容器化测试环境',
    },
    responsibilities: [
      '设计并开发自动化测试框架，覆盖接口、UI、移动端多维度测试',
      '将自动化测试集成到CI/CD流水线，实现每次提交自动回归',
      '编写性能测试脚本，定位系统瓶颈并输出优化建议',
      '开发测试工具和平台，提升团队测试效率',
      '参与需求评审，提前识别测试风险点，制定测试策略',
    ],
    status: 1, enterprise: { id: 3, company_name: '腾讯', industry: '互联网/游戏', city: '深圳' },
    created_at: '2026-03-09T09:00:00',
  },
  {
    id: 6, title: 'DevOps 工程师', department: '基础架构', city: '上海',
    salary_min: 30000, salary_max: 50000, experience_years: '3-5年', education_req: '本科及以上',
    requirements: {
      skills: ['Docker', 'K8s', 'Terraform', 'AWS', 'Linux', 'Jenkins'],
      性格特质: '责任心强、抗压能力好、有全局视角',
      加分项: '有大规模集群管理经验、熟悉多云架构',
    },
    responsibilities: [
      '设计并维护高可用的CI/CD流水线，支撑每日数百次部署',
      '管理500+节点的Kubernetes集群，保障容器编排稳定运行',
      '使用Terraform实现基础设施即代码(IaC)，管理AWS多区域资源',
      '搭建全链路监控告警体系（Prometheus+Grafana），MTTR<15min',
      '制定并推动SRE实践，包括容量规划、故障演练、On-call机制',
    ],
    status: 1, enterprise: { id: 2, company_name: '阿里巴巴', industry: '互联网/电商', city: '杭州' },
    created_at: '2026-03-10T14:00:00',
  },
  {
    id: 7, title: 'Java 初级开发', department: '研发部', city: '上海',
    salary_min: 8000, salary_max: 15000, experience_years: '应届生', education_req: '本科及以上',
    requirements: {
      skills: ['Java', 'Spring Boot', 'MySQL', 'Git'],
      性格特质: '学习能力强、踏实肯干、有团队精神',
      加分项: '有实习经验、参加过ACM/蓝桥杯等编程竞赛',
    },
    responsibilities: [
      '参与美团外卖/到店等核心业务模块的开发工作',
      '根据产品需求文档完成功能开发，编写单元测试保证质量',
      '积极参与Code Review，学习团队代码规范和最佳实践',
      '参与线上问题排查和Bug修复，积累故障处理经验',
      '完成导师安排的技术学习任务，快速融入团队技术栈',
    ],
    status: 1, enterprise: { id: 4, company_name: '美团', industry: '互联网/生活服务', city: '上海' },
    created_at: '2026-03-12T09:00:00',
  },
  {
    id: 8, title: '算法工程师', department: 'AI实验室', city: '北京',
    salary_min: 40000, salary_max: 70000, experience_years: '5-10年', education_req: '硕士及以上',
    requirements: {
      skills: ['Python', 'PyTorch', 'NLP', 'TensorFlow', 'Transformers', 'CUDA'],
      性格特质: '学术功底扎实、创新思维、能独立探索前沿方向',
      加分项: '顶会论文发表（ACL/NeurIPS/ICML）、大模型微调经验',
    },
    responsibilities: [
      '负责大语言模型(LLM)核心算法研发，包括预训练、微调、RLHF',
      '探索多模态学习、检索增强生成(RAG)等前沿技术方向',
      '优化模型推理性能，推动模型在生产环境中的高效部署',
      '跟踪学术前沿，将最新研究成果转化为产品能力',
      '指导团队成员，建设AI技术文化和人才梯队',
    ],
    status: 1, enterprise: { id: 1, company_name: '字节跳动', industry: '互联网', city: '北京' },
    created_at: '2026-03-14T10:30:00',
  },
  {
    id: 9, title: '产品经理', department: '产品部', city: '杭州',
    salary_min: 20000, salary_max: 35000, experience_years: '1-3年', education_req: '本科及以上',
    requirements: {
      skills: ['Axure', 'Figma', '数据分析', 'SQL', '用户调研'],
      性格特质: '逻辑思维强、同理心好、善于跨团队协作',
      加分项: '有电商/支付类产品经验、熟悉增长黑客方法论',
    },
    responsibilities: [
      '负责淘宝核心交易链路的产品规划和功能设计',
      '深入分析用户行为数据，发现增长机会并推动落地',
      '输出高质量的PRD文档和交互原型，确保开发团队理解一致',
      '协调设计、开发、测试、运营等多方资源，推动项目按时上线',
      '持续跟踪产品核心指标（GMV/转化率/留存率），迭代优化产品',
    ],
    status: 1, enterprise: { id: 2, company_name: '阿里巴巴', industry: '互联网/电商', city: '杭州' },
    created_at: '2026-03-15T14:00:00',
  },
  {
    id: 10, title: 'UI设计师', department: '设计中心', city: '深圳',
    salary_min: 12000, salary_max: 22000, experience_years: '1-3年', education_req: '大专及以上',
    requirements: {
      skills: ['Figma', 'Sketch', 'Photoshop', 'Illustrator', 'After Effects'],
      性格特质: '审美敏锐、有创造力、善于倾听和沟通',
      加分项: '有动效设计经验、熟悉设计系统搭建',
    },
    responsibilities: [
      '负责微信/QQ等产品的UI视觉设计，覆盖iOS和Android双端',
      '参与设计规范的制定和维护，确保设计一致性',
      '制作高保真交互原型，参与用户测试和迭代优化',
      '与前端工程师密切合作，确保设计高保真还原',
      '关注设计趋势，定期输出设计灵感和创新方案',
    ],
    status: 1, enterprise: { id: 3, company_name: '腾讯', industry: '互联网/游戏', city: '深圳' },
    created_at: '2026-03-16T11:00:00',
  },
  {
    id: 11, title: '运维工程师', department: '基础架构', city: '广州',
    salary_min: 15000, salary_max: 28000, experience_years: '1-3年', education_req: '大专及以上',
    requirements: {
      skills: ['Linux', 'Shell', 'Nginx', 'Docker', 'Ansible'],
      性格特质: '耐心细致、7x24责任心强、善于排查问题',
      加分项: '有游戏运维经验、熟悉高并发场景',
    },
    responsibilities: [
      '负责网易游戏服务器的日常运维和稳定性保障',
      '编写Shell/Python自动化运维脚本，提升运维效率',
      '搭建Zabbix监控系统，制定告警策略并及时响应',
      '参与机房建设和网络架构优化，保障低延迟游戏体验',
      '编写运维文档和应急预案，组织故障演练',
    ],
    status: 1, enterprise: { id: 5, company_name: '网易', industry: '互联网/游戏', city: '广州' },
    created_at: '2026-03-17T09:30:00',
  },
  {
    id: 12, title: '高级数据分析师', department: '商业智能', city: '上海',
    salary_min: 55000, salary_max: 80000, experience_years: '5-10年', education_req: '硕士及以上',
    requirements: {
      skills: ['Python', 'SQL', 'Tableau', 'Spark', 'R', 'A/B测试'],
      性格特质: '商业敏感度高、善于讲故事、能影响决策层',
      加分项: '有互联网行业数据分析方法论沉淀、管理经验',
    },
    responsibilities: [
      '搭建美团到店事业群的经营分析数据体系，覆盖流量-转化-履约全链路',
      '主导月度/季度商业洞察报告，向VP级别管理层汇报',
      '设计并分析A/B实验，用数据驱动产品和运营决策',
      '建设自助分析平台，赋能业务团队自主取数和看板搭建',
      '带领3-5人数据分析团队，制定分析框架和人才培养计划',
    ],
    status: 1, enterprise: { id: 4, company_name: '美团', industry: '互联网/生活服务', city: '上海' },
    created_at: '2026-03-18T15:00:00',
  },
]

const mockDocs: Document[] = [
  { id: 1, file_name: '张三_简历.pdf', file_type: 'pdf', file_size: 245760, parse_status: 'success', created_at: '2026-03-01T10:10:00' },
  { id: 2, file_name: '作品集.docx', file_type: 'docx', file_size: 189440, parse_status: 'success', created_at: '2026-03-05T14:40:00' },
]

const mockParsed: ParsedResult = {
  id: 1, document_id: 1, is_verified: 1,
  structured_data: {
    name: '张三', phone: '13800001111', email: 'zhangsan@example.com', city: '北京',
    skills: ['Python', 'FastAPI', 'Django', 'MySQL', 'Redis', 'Docker', 'K8s'],
    experience: [{ company: '美团', title: '后端开发', start: '2022-03', end: '2026-03', years: 4 }],
    education: [{ school: '北京理工大学', major: '计算机科学', degree: '本科', start: '2016', end: '2020' }],
  },
  created_at: '2026-03-01T10:15:00', updated_at: '2026-03-01T10:15:00',
}

// 预设用户的能力图谱
const mockTalentProfile: TalentProfile = {
  id: 1, personal_profile_id: 1,
  skills: [
    { name: 'Python', level: 5, years: 4 },
    { name: 'FastAPI', level: 4, years: 2 },
    { name: 'Django', level: 4, years: 3 },
    { name: 'MySQL', level: 4, years: 4 },
    { name: 'Redis', level: 3, years: 2 },
    { name: 'Docker', level: 4, years: 3 },
    { name: 'K8s', level: 3, years: 1 },
  ],
  experience: [{ company: '美团', title: '后端开发', years: 4 }],
  education: [{ school: '北京理工大学', degree: '本科', major: '计算机科学' }],
  graph_data: {
    nodes: [
      { id: 'skill_python', label: 'Python', category: 'skill', weight: 5 },
      { id: 'skill_fastapi', label: 'FastAPI', category: 'skill', weight: 4 },
      { id: 'skill_django', label: 'Django', category: 'skill', weight: 4 },
      { id: 'skill_mysql', label: 'MySQL', category: 'skill', weight: 4 },
      { id: 'skill_redis', label: 'Redis', category: 'skill', weight: 3 },
      { id: 'skill_docker', label: 'Docker', category: 'skill', weight: 4 },
      { id: 'skill_k8s', label: 'K8s', category: 'skill', weight: 3 },
      { id: 'exp_meituan', label: '美团', category: 'experience', weight: 4 },
      { id: 'edu_bit', label: '北京理工大学', category: 'education', weight: 4 },
    ],
    edges: [
      { source: 'exp_meituan', target: 'skill_python', label: '精通' },
      { source: 'exp_meituan', target: 'skill_fastapi', label: '使用' },
      { source: 'exp_meituan', target: 'skill_django', label: '熟练' },
      { source: 'exp_meituan', target: 'skill_mysql', label: '精通' },
      { source: 'exp_meituan', target: 'skill_redis', label: '使用' },
      { source: 'exp_meituan', target: 'skill_docker', label: '熟练' },
      { source: 'edu_bit', target: 'skill_python', label: '学习' },
    ],
  },
  embedding: [0.12, 0.85, 0.43, 0.67, 0.91, 0.23, 0.56, 0.78],
}

// ==================== 新用户上传的解析结果和图谱存储 ====================
const parsedResultsStore = loadNumMap<ParsedResult>(STORAGE_KEYS.parsedResults)
const talentProfilesStore = loadMap<TalentProfile>(STORAGE_KEYS.talentProfiles)

// 模拟AI解析：根据文件名生成不同的解析结果
function generateParsedResult(docId: number, fileName: string): ParsedResult {
  const name = fileName.replace(/\.(pdf|docx?)$/i, '').replace(/[_\-].*$/, '')
  const skillSets = [
    ['JavaScript', 'TypeScript', 'React', 'Vue', 'Node.js', 'CSS', 'HTML', 'Webpack'],
    ['Python', 'Java', 'Spring Boot', 'MySQL', 'Redis', 'Docker', 'Linux', 'Git'],
    ['Go', 'Kubernetes', 'Docker', 'AWS', 'Terraform', 'CI/CD', 'Prometheus', 'Linux'],
    ['C++', 'Python', 'OpenCV', 'TensorFlow', 'PyTorch', 'Linux', 'CUDA', 'ROS'],
    ['Product Management', 'Figma', 'SQL', '数据分析', 'Axure', '用户调研', 'A/B测试'],
  ]
  const hash = docId % skillSets.length
  const skills = skillSets[hash]
  const cities = ['北京', '上海', '深圳', '杭州', '广州', '成都']
  const degrees = ['本科', '硕士', '博士']
  const schools = ['清华大学', '北京大学', '浙江大学', '上海交通大学', '中国科学技术大学']

  return {
    id: docId, document_id: docId, is_verified: 0,
    structured_data: {
      name, phone: '138****' + String(docId).slice(-4), email: `${name.toLowerCase()}@example.com`,
      city: cities[hash % cities.length],
      skills,
      experience: [{ company: ['字节跳动', '阿里巴巴', '腾讯', '美团', '华为'][hash % 5], title: '软件工程师', start: '2022-06', end: '2026-05', years: 4 }],
      education: [{ school: schools[hash % schools.length], major: '计算机科学', degree: degrees[hash % degrees.length], start: '2016', end: '2020' }],
    },
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  }
}

// 从解析结果生成能力图谱
function generateTalentProfile(parsed: ParsedResult, profileId: string): TalentProfile {
  const data = parsed.structured_data as any
  const skills = (data.skills || []).map((name: string, i: number) => ({
    name,
    level: [5, 4, 4, 3, 3, 4, 3, 2][i % 8],
    years: [4, 3, 2, 3, 1, 2, 1, 1][i % 8],
  }))

  const nodes = skills.map((s: { name: string; level: number }, i: number) => ({
    id: `skill_${i}`, label: s.name, category: 'skill', weight: s.level,
  }))
  const expNodes = (data.experience || []).map((e: any, i: number) => ({
    id: `exp_${i}`, label: e.company, category: 'experience', weight: 4,
  }))
  const eduNodes = (data.education || []).map((e: any, i: number) => ({
    id: `edu_${i}`, label: e.school, category: 'education', weight: 4,
  }))

  const edges: { source: string; target: string; label: string }[] = []
  for (const exp of expNodes) {
    skills.slice(0, 4).forEach((_: any, i: number) => {
      edges.push({ source: exp.id, target: `skill_${i}`, label: ['精通', '熟练', '使用', '了解'][i % 4] })
    })
  }

  return {
    id: Number(profileId), personal_profile_id: Number(profileId),
    skills,
    experience: (data.experience || []).map((e: any) => ({ company: e.company, title: e.title, years: e.years })),
    education: (data.education || []).map((e: any) => ({ school: e.school, degree: e.degree, major: e.major })),
    graph_data: { nodes: [...nodes, ...expNodes, ...eduNodes], edges },
    embedding: Array.from({ length: 8 }, () => Math.round(Math.random() * 100) / 100),
  }
}

const mockMatches: MatchRecommendation[] = mockPositions.map((p, i) => ({
  match_id: i + 1,
  score: [87.5, 65, 91, 85.5, 72, 55, 78, 60, 82, 70, 68, 58][i] || 60,
  overall_reason: [
    '技能匹配度高(80%)，经验完全满足，同城加10分',
    'Python匹配，但缺Spark/Flink经验',
    '技能完全匹配(95%)，经验满足，同城加10分',
    '技能全面匹配(85%)，经验丰富超预期，同城加10分',
    '大部分技能匹配(70%)，经验充足',
    'Docker/K8s匹配，但缺Terraform经验',
    'Java/Spring匹配度高，经验满足',
    'Python/PyTorch匹配，但NLP经验不足',
    '产品技能部分匹配，经验偏少',
    '设计技能匹配良好，经验充足',
    'Linux/Docker运维技能匹配',
    'Python/SQL数据分析技能完全匹配',
  ][i] || '综合匹配度一般',
  position: p,
}))

const mockMatchDetail: MatchDetail = {
  id: 1, score: 87.5, direction: 'talent_to_job',
  match_details: {
    skill_match: { score: 80, matched: ['Python', 'MySQL', 'Redis'], missing: ['Go', 'K8s'] },
    experience_match: { score: 90, detail: '要求3-5年，候选人4年' },
    education_match: { score: 100, detail: '本科，满足要求' },
    city_match: { score: 10, detail: '同城加分' },
    overall_reason: '技能匹配度高(80%)，经验完全满足，同城加10分',
  },
}

const mockDashboard: Dashboard = {
  total_users: 1256, total_personal: 892, total_enterprise: 364,
  total_positions: 528, total_documents: 1840, total_matches: 3672,
}

const mockAdminUsers: AdminUser[] = [
  { id: 1, email: 'zhangsan@example.com', role: 'personal', status: 1, last_login_at: '2026-05-20T10:00:00', created_at: '2026-03-01' },
  { id: 2, email: 'hr@example.com', role: 'enterprise', status: 1, last_login_at: '2026-05-21T08:00:00', created_at: '2026-03-02' },
  { id: 3, email: 'admin@example.com', role: 'admin', status: 1, last_login_at: '2026-05-27T09:00:00', created_at: '2026-01-01' },
]

// Admin managed users - persisted status and deletions
let adminUserOverrides: Record<number, { status?: number; deleted?: boolean }> = {}
try {
  const raw = localStorage.getItem('mock-admin-user-overrides')
  if (raw) adminUserOverrides = JSON.parse(raw)
} catch {}

function saveAdminOverrides() {
  try { localStorage.setItem('mock-admin-user-overrides', JSON.stringify(adminUserOverrides)) } catch {}
}

function getAdminUsersList(): AdminUser[] {
  // Start with preset users, apply overrides
  const list = mockAdminUsers
    .filter(u => !adminUserOverrides[u.id]?.deleted)
    .map(u => ({ ...u, status: adminUserOverrides[u.id]?.status ?? u.status }))

  // Include registered users (from mockUsers)
  for (const [email, data] of Object.entries(mockUsers)) {
    if (email === 'zhangsan@example.com' || email === 'hr@example.com' || email === 'admin@example.com') continue
    const override = adminUserOverrides[data.user.id]
    if (override?.deleted) continue
    list.push({
      id: data.user.id,
      email: data.user.email,
      role: data.user.role,
      status: override?.status ?? data.user.status,
      last_login_at: data.user.created_at,
      created_at: data.user.created_at,
    })
  }
  return list
}

// ==================== 职位能力图谱 Mock ====================

// 软技能模板（每个职位从这些中选取）
const softSkillPool = [
  { name: '团队协作', desc: '良好的团队合作精神' },
  { name: '沟通能力', desc: '清晰表达技术方案和业务需求' },
  { name: '问题分析', desc: '逻辑清晰的问题分析与解决能力' },
  { name: '自驱力', desc: '主动学习和推动工作进展' },
  { name: '项目管理', desc: '合理规划任务和把控进度' },
  { name: '创新思维', desc: '善于提出创新方案和改进' },
]

// 知识领域模板
const knowledgePool = [
  { name: '计算机基础', desc: '数据结构、算法、操作系统、网络' },
  { name: '系统设计', desc: '分布式系统、高可用架构设计' },
  { name: '数据结构与算法', desc: '常用数据结构和算法原理' },
  { name: '数据库原理', desc: '关系型/非关系型数据库设计与优化' },
  { name: '网络协议', desc: 'HTTP/TCP/IP等网络协议' },
  { name: '安全基础', desc: 'Web安全、加密、认证授权' },
  { name: '产品思维', desc: '用户需求分析和产品设计方法论' },
  { name: '设计原则', desc: 'UI/UX设计原则和设计系统' },
]

function generateCompetencyMap(position: Position): PositionCompetencyMap {
  const skills = position.requirements?.skills || []
  const nodes: CompetencyNode[] = []
  const edges: CompetencyEdge[] = []

  // 核心技能节点
  skills.forEach((skill, i) => {
    nodes.push({
      id: `skill_${position.id}_${i}`,
      label: skill,
      category: 'core_skill',
      level: [4, 5, 4, 3, 3, 3, 2][i] || 3,
      weight: [10, 9, 8, 7, 6, 5, 4][i] || 4,
    })
  })

  // 软技能节点（每个职位取前3个）
  const softSkills = softSkillPool.slice(0, 3)
  softSkills.forEach((s, i) => {
    const nodeId = `soft_${position.id}_${i}`
    nodes.push({
      id: nodeId,
      label: s.name,
      category: 'soft_skill',
      level: 4,
      weight: 7 - i,
      description: s.desc,
    })
    // 软技能指向前2个核心技能
    skills.slice(0, 2).forEach((_, j) => {
      edges.push({
        id: `edge_${nodeId}_skill_${j}`,
        source: nodeId,
        target: `skill_${position.id}_${j}`,
        relation: 'enhances',
      })
    })
  })

  // 知识领域节点（每个职位取前2个）
  const knowledge = knowledgePool.slice(position.id % 4, (position.id % 4) + 2)
  knowledge.forEach((k, i) => {
    const nodeId = `know_${position.id}_${i}`
    nodes.push({
      id: nodeId,
      label: k.name,
      category: 'knowledge_domain',
      level: 4,
      weight: 8 - i,
      description: k.desc,
    })
    // 知识领域指向核心技能
    skills.slice(0, 3).forEach((_, j) => {
      edges.push({
        id: `edge_${nodeId}_skill_${j}`,
        source: nodeId,
        target: `skill_${position.id}_${j}`,
        relation: 'requires',
      })
    })
  })

  // 核心技能之间的关联关系
  for (let i = 0; i < Math.min(skills.length - 1, 3); i++) {
    edges.push({
      id: `edge_rel_${position.id}_${i}`,
      source: `skill_${position.id}_${i}`,
      target: `skill_${position.id}_${i + 1}`,
      relation: 'related',
    })
  }

  return {
    position_id: position.id,
    nodes,
    edges,
    updated_at: new Date().toISOString(),
  }
}

// 为所有12个职位预生成图谱
const mockCompetencyMaps: Map<number, PositionCompetencyMap> = new Map()
mockPositions.forEach(p => {
  mockCompetencyMaps.set(p.id, generateCompetencyMap(p))
})

// 从localStorage恢复用户编辑过的图谱
const competencyMapsStore = loadNumMap<PositionCompetencyMap>(STORAGE_KEYS.competencyMaps)
for (const [id, map] of competencyMapsStore) {
  mockCompetencyMaps.set(id, map)
}

// 用户发布的职位持久化
let userPositions: Position[] = []
try {
  const raw = localStorage.getItem(STORAGE_KEYS.userPositions)
  if (raw) userPositions = JSON.parse(raw)
} catch {}

function saveUserPositions() {
  try { localStorage.setItem(STORAGE_KEYS.userPositions, JSON.stringify(userPositions)) } catch {}
}

let nextPositionId = userPositions.length > 0
  ? Math.max(...userPositions.map(p => p.id)) + 1
  : 100

// Mock API 路由

const ok = <T>(data: T): ApiResponse<T> => ({ code: 0, message: 'success', data })

const paginate = <T>(items: T[], page = 1, pageSize = 20): ApiResponse<PaginatedData<T>> => {
  const start = (page - 1) * pageSize
  return ok({ items: items.slice(start, start + pageSize), pagination: { page, page_size: pageSize, total: items.length, total_pages: Math.ceil(items.length / pageSize) } })
}

let nextUserId = 100
let currentUser: UserInfo | null = null
const registeredUsers = new Set<string>()

// 从 localStorage 恢复登录状态（页面刷新后 mock 模块重新加载时）
try {
  const stored = localStorage.getItem('auth-storage')
  if (stored) {
    const parsed = JSON.parse(stored)
    if (parsed?.state?.user) {
      currentUser = parsed.state.user
    }
  }
  const storedReg = localStorage.getItem('mock-registered-users')
  if (storedReg) {
    JSON.parse(storedReg).forEach((e: string) => registeredUsers.add(e))
  }
} catch {}

const isNewUser = () => currentUser ? registeredUsers.has(currentUser.email) : false

// 新注册用户上传的文档
const userDocuments = loadMap<Document[]>(STORAGE_KEYS.userDocuments)

// 用户档案（按 userId 存储）
const userProfiles = loadMap<PersonalProfile>(STORAGE_KEYS.userProfiles)

// 恢复：页面刷新时，修复卡在 processing 状态的文档（setTimeout 丢失）
let needsRecovery = false
for (const [email, docs] of userDocuments) {
  for (const doc of docs) {
    if (doc.parse_status === 'processing') {
      doc.parse_status = 'success'
      needsRecovery = true
      if (!parsedResultsStore.has(doc.id)) {
        const parsed = generateParsedResult(doc.id, doc.file_name)
        parsedResultsStore.set(doc.id, parsed)
        // 同时恢复能力图谱数据
        const profileKey = currentUser ? String(currentUser.id) : 'default'
        if (!talentProfilesStore.has(profileKey)) {
          talentProfilesStore.set(profileKey, generateTalentProfile(parsed, profileKey))
        }
      }
    }
  }
}
if (needsRecovery) {
  saveMap(STORAGE_KEYS.userDocuments, userDocuments)
  saveNumMap(STORAGE_KEYS.parsedResults, parsedResultsStore)
  saveMap(STORAGE_KEYS.talentProfiles, talentProfilesStore)
}

// 新注册用户的空档案
const emptyPersonalProfile: PersonalProfile = {
  id: 0, name: '', phone: '', avatar_url: null,
  city: '', intent_city: '', intent_job: '',
  years_of_exp: null, education: '', summary: '',
}

const emptyEnterpriseProfile: EnterpriseProfile = {
  id: 0, company_name: '', industry: '', scale: '',
  website: '', logo_url: null, description: '',
  contact_name: '', contact_phone: '', city: '',
}

export const mockApi: Record<string, (config?: any) => Promise<any>> = {
  // Auth
  'POST /auth/login': async (config: any) => {
    await delay()
    let body: any = {}
    try {
      body = typeof config?.data === 'string' ? JSON.parse(config.data) : (config?.data || {})
    } catch { body = {} }
    const found = mockUsers[body.email]
    if (!found || found.password !== body.password) {
      return Promise.reject({ code: 10002, message: '邮箱或密码错误' })
    }
    currentUser = found.user
    return ok<TokenData>({ access_token: 'mock_token_' + Date.now(), refresh_token: 'mock_refresh', token_type: 'Bearer', expires_in: 7200 })
  },
  'POST /auth/register': async (config: any) => {
    await delay()
    let body: any = {}
    try { body = typeof config?.data === 'string' ? JSON.parse(config.data) : (config?.data || {}) } catch { body = {} }
    if (mockUsers[body.email]) {
      return Promise.reject({ code: 10001, message: '该邮箱已注册' })
    }
    const newUser: UserInfo = { id: nextUserId++, email: body.email, role: body.role, status: 1, created_at: new Date().toISOString() }
    // 持久化到 mockUsers，刷新后仍可登录
    mockUsers[body.email] = { password: body.password, user: newUser }
    registeredUsers.add(body.email)
    try { localStorage.setItem('mock-registered-users', JSON.stringify([...registeredUsers])) } catch {}
    currentUser = newUser
    return ok<TokenData>({ access_token: 'mock_token_' + Date.now(), refresh_token: 'mock_refresh', token_type: 'Bearer', expires_in: 7200 })
  },
  'POST /auth/refresh': async () => {
    await delay(200)
    return ok<TokenData>({ access_token: 'mock_token_' + Date.now(), refresh_token: 'mock_refresh', token_type: 'Bearer', expires_in: 7200 })
  },
  'GET /auth/me': async () => {
    await delay(200)
    if (!currentUser) {
      // 尝试从 localStorage 恢复
      try {
        const stored = localStorage.getItem('auth-storage')
        if (stored) {
          const parsed = JSON.parse(stored)
          if (parsed?.state?.user) currentUser = parsed.state.user
        }
      } catch {}
    }
    if (!currentUser) return Promise.reject({ code: 401, message: '未登录' })
    return ok(currentUser)
  },

  // Users
  'GET /users/me/profile': async () => {
    await delay()
    const userId = String(currentUser?.id || 0)
    if (currentUser?.role === 'enterprise') {
      if (userProfiles.has(userId)) return ok(userProfiles.get(userId))
      return ok(isNewUser() ? { ...emptyEnterpriseProfile, id: currentUser.id } : mockEnterpriseProfile)
    }
    if (userProfiles.has(userId)) return ok(userProfiles.get(userId))
    return ok(isNewUser() ? { ...emptyPersonalProfile, id: currentUser?.id || 0 } : mockPersonalProfile)
  },
  'PUT /users/me/profile': async (config: any) => {
    await delay()
    if (currentUser) {
      const userId = String(currentUser.id)
      const isEnterprise = currentUser.role === 'enterprise'
      const defaultProfile = isEnterprise
        ? (isNewUser() ? { ...emptyEnterpriseProfile, id: currentUser.id } : { ...mockEnterpriseProfile })
        : (isNewUser() ? { ...emptyPersonalProfile, id: currentUser.id } : { ...mockPersonalProfile })
      const prev = userProfiles.get(userId) || defaultProfile
      const updated = { ...prev, ...config.data }
      userProfiles.set(userId, updated)
      saveMap(STORAGE_KEYS.userProfiles, userProfiles)
    }
    return ok(null)
  },
  'PUT /users/me/password': async () => { await delay(); return ok(null) },

  // Documents
  'GET /documents': async () => {
    await delay()
    const email = currentUser?.email || ''
    const docs = userDocuments.get(email)
    if (docs && docs.length > 0) return paginate(docs)
    // 仅预设用户首次访问时填充示例文档，新注册用户为空
    const isPreset = email === 'zhangsan@example.com' || email === 'hr@example.com' || email === 'admin@example.com'
    if (currentUser && isPreset) {
      userDocuments.set(email, [...mockDocs])
      saveMap(STORAGE_KEYS.userDocuments, userDocuments)
      return paginate(mockDocs)
    }
    return paginate([])
  },
  'POST /documents': async (config: any) => {
    await delay()
    const fileName = config?.data instanceof FormData ? (config.data as any).get('file')?.name || '简历.pdf' : '简历.pdf'
    const docId = Date.now()

    // 同步生成解析结果和能力图谱（避免 setTimeout 在页面刷新时丢失）
    const parsed = generateParsedResult(docId, fileName)
    parsedResultsStore.set(docId, parsed)
    saveNumMap(STORAGE_KEYS.parsedResults, parsedResultsStore)

    if (currentUser) {
      const profileKey = String(currentUser.id)
      const profile = generateTalentProfile(parsed, profileKey)
      talentProfilesStore.set(profileKey, profile)
      saveMap(STORAGE_KEYS.talentProfiles, talentProfilesStore)
    }

    const newDoc: Document = { id: docId, file_name: fileName, file_type: fileName.endsWith('.pdf') ? 'pdf' : 'docx', file_size: 102400, parse_status: 'success', created_at: new Date().toISOString() }

    // 存储文档并持久化
    if (currentUser) {
      const docs = userDocuments.get(currentUser.email) || []
      docs.push(newDoc)
      userDocuments.set(currentUser.email, docs)
      saveMap(STORAGE_KEYS.userDocuments, userDocuments)
    }

    return ok(newDoc)
  },
  'GET /documents/:id': async (config: any) => {
    await delay()
    const id = Number(config?.url?.match(/documents\/(\d+)/)?.[1])
    const docs = userDocuments.get(currentUser?.email || '') || []
    const doc = docs.find(d => d.id === id)
    if (doc) return ok(doc)
    // 回退到默认示例文档
    const fallback = mockDocs.find(d => d.id === id)
    return fallback ? ok(fallback) : Promise.reject({ code: 404, message: '文档不存在' })
  },
  'DELETE /documents/:id': async (config: any) => {
    await delay()
    if (currentUser) {
      const id = Number(config?.url?.match(/documents\/(\d+)/)?.[1])
      const docs = userDocuments.get(currentUser.email) || []
      userDocuments.set(currentUser.email, docs.filter(d => d.id !== id))
      saveMap(STORAGE_KEYS.userDocuments, userDocuments)
    }
    return ok(null)
  },
  'GET /documents/:id/parsed': async (config: any) => {
    await delay()
    if (!isNewUser()) return ok(mockParsed)
    const id = Number(config?.url?.match(/documents\/(\d+)/)?.[1])
    const docs = userDocuments.get(currentUser?.email || '') || []
    const doc = docs.find(d => d.id === id)
    if (!doc) return Promise.reject({ code: 404, message: '文档不存在' })
    // 返回存储的解析结果，或空结果
    const stored = parsedResultsStore.get(id)
    return ok(stored || {
      id, document_id: id, is_verified: 0,
      structured_data: { name: '', phone: '', email: currentUser?.email || '', city: '', skills: [], experience: [], education: [] },
      created_at: doc.created_at, updated_at: doc.created_at,
    })
  },
  'PUT /documents/:id/parsed': async () => { await delay(); return ok(null) },
  'POST /documents/:id/reparse': async () => { await delay(); return ok(null) },

  // Positions
  'GET /positions': async (config: any) => {
    await delay()
    const params = config?.params || {}
    // 过滤掉已招满的职位
    const filled: number[] = JSON.parse(localStorage.getItem('filled_positions') || '[]')
    let filtered = [...userPositions, ...mockPositions.filter(p => !filled.includes(p.id) && !userPositions.some(up => up.id === p.id))]
    if (params.keyword) filtered = filtered.filter(p =>
      p.title.includes(params.keyword) || p.enterprise.company_name.includes(params.keyword)
    )
    if (params.city) filtered = filtered.filter(p => p.city === params.city)

    // 工作经验筛选：提取岗位经验范围数字，与筛选范围求交集
    if (params.experience_years) {
      const filterExp: Record<string, [number, number]> = {
        '应届生': [0, 0],
        '1-3年': [1, 3],
        '3-5年': [3, 5],
        '5-10年': [5, 10],
        '10年以上': [10, 99],
      }
      const range = filterExp[params.experience_years]
      if (range) {
        filtered = filtered.filter(p => {
          if (!p.experience_years) return false
          const nums = p.experience_years.match(/\d+/g)
          if (!nums) return false
          const jobMin = Number(nums[0])
          const jobMax = nums.length > 1 ? Number(nums[1]) : jobMin
          // 两个范围有交集
          return jobMax >= range[0] && jobMin <= range[1]
        })
      }
    }

    // 学历要求筛选：支持子串匹配（"本科" 能匹配 "本科及以上"）
    if (params.education_req) {
      filtered = filtered.filter(p => p.education_req?.includes(params.education_req))
    }

    // 薪资范围筛选：岗位薪资范围与筛选范围求交集
    if (params.salary_min != null || params.salary_max != null) {
      const sMin = Number(params.salary_min) || 0
      const sMax = Number(params.salary_max) || 0
      filtered = filtered.filter(p => {
        if (!p.salary_min && !p.salary_max) return false
        const jobMin = p.salary_min || 0
        const jobMax = p.salary_max || 999999
        if (sMax > 0) {
          // 有上限的范围，如 "10-20K"
          return jobMax >= sMin && jobMin <= sMax
        } else {
          // 无上限，如 "50K+"
          return jobMax >= sMin
        }
      })
    }

    return paginate(filtered, params.page, params.page_size)
  },
  'GET /positions/:id': async (config: any) => {
    await delay()
    const id = Number(config?.url?.match(/positions\/(\d+)/)?.[1] || 1)
    const pos = userPositions.find(p => p.id === id) || mockPositions.find(p => p.id === id) || mockPositions[0]
    return ok(pos)
  },
  'POST /positions': async (config: any) => {
    await delay()
    let body: any = {}
    try { body = typeof config?.data === 'string' ? JSON.parse(config.data) : (config?.data || {}) } catch { body = {} }
    const enterprise = isNewUser()
      ? { id: currentUser?.id || 0, company_name: '我的公司', industry: '', city: body.city || '' }
      : { id: 1, company_name: '字节跳动', industry: '互联网', city: body.city || '北京' }
    const newPos: Position = {
      id: nextPositionId++,
      title: body.title || '',
      department: body.department || '',
      city: body.city || '',
      salary_min: body.salary_min || null,
      salary_max: body.salary_max || null,
      experience_years: body.experience_years || '',
      education_req: body.education_req || '',
      requirements: body.requirements || { skills: [] },
      responsibilities: body.responsibilities || [],
      status: 1,
      enterprise,
      created_at: new Date().toISOString(),
    }
    userPositions.push(newPos)
    saveUserPositions()
    // 生成能力图谱
    mockCompetencyMaps.set(newPos.id, generateCompetencyMap(newPos))
    return ok(newPos)
  },
  'PUT /positions/:id': async (config: any) => {
    await delay()
    const match = config?.url?.match(/positions\/(\d+)/)
    const id = Number(match?.[1])
    let body: any = {}
    try { body = typeof config?.data === 'string' ? JSON.parse(config.data) : (config?.data || {}) } catch { body = {} }
    // Check user-created positions first
    const idx = userPositions.findIndex(p => p.id === id)
    if (idx >= 0) {
      userPositions[idx] = { ...userPositions[idx], ...body, id }
      saveUserPositions()
      return ok(userPositions[idx])
    }
    // For preset positions, add to userPositions as override
    const preset = mockPositions.find(p => p.id === id)
    if (preset) {
      const updated = { ...preset, ...body, id }
      userPositions.push(updated)
      saveUserPositions()
      return ok(updated)
    }
    return ok({ ...mockPositions[0], ...body, id })
  },
  'DELETE /positions/:id': async (config: any) => {
    await delay()
    const match = config?.url?.match(/positions\/(\d+)/)
    const id = Number(match?.[1])
    const idx = userPositions.findIndex(p => p.id === id)
    if (idx >= 0) {
      userPositions.splice(idx, 1)
      saveUserPositions()
    }
    // Also handle deletion of preset positions via filled_positions
    const filled: number[] = JSON.parse(localStorage.getItem('filled_positions') || '[]')
    if (mockPositions.some(p => p.id === id) && !filled.includes(id)) {
      filled.push(id)
      localStorage.setItem('filled_positions', JSON.stringify(filled))
    }
    return ok(null)
  },
  'GET /positions/mine': async (config: any) => {
    await delay()
    const params = config?.params || {}
    if (isNewUser()) {
      return paginate(userPositions, params.page, params.page_size)
    }
    const filled: number[] = JSON.parse(localStorage.getItem('filled_positions') || '[]')
    const presetMine = mockPositions.slice(0, 3).filter(p => !filled.includes(p.id) && !userPositions.some(up => up.id === p.id))
    const all = [...userPositions, ...presetMine]
    return paginate(all, params.page, params.page_size)
  },

  // Matches
  'GET /matches/recommend-jobs': async (config: any) => {
    await delay()
    if (isNewUser()) return paginate([], config?.params?.page, config?.params?.page_size)
    const params = config?.params || {}
    const filled: number[] = JSON.parse(localStorage.getItem('filled_positions') || '[]')
    let filtered = mockMatches.filter(m => !filled.includes(m.position?.id || 0))
    if (params.min_score) filtered = filtered.filter(m => m.score >= params.min_score)
    return paginate(filtered, params.page, params.page_size)
  },
  'GET /matches/recommend-candidates/:positionId': async (config: any) => {
    await delay()
    const params = config?.params || {}
    const candidates = [
      { match_id: 101, score: 87.5, overall_reason: '技能匹配度高(80%)，经验完全满足，同城加10分', candidate: { talent_profile_id: 1, name: '张三', city: '北京', years_of_exp: 4, education: '本科', skills: ['Python', 'FastAPI', 'MySQL', 'Redis', 'Docker'] } },
      { match_id: 102, score: 72, overall_reason: '大部分技能匹配(70%)，但缺Go经验', candidate: { talent_profile_id: 2, name: '王五', city: '深圳', years_of_exp: 6, education: '本科', skills: ['Go', 'Python', 'React', 'MySQL', 'Docker'] } },
      { match_id: 103, score: 58, overall_reason: '部分技能匹配，Python经验充足但缺微服务经验', candidate: { talent_profile_id: 3, name: '赵六', city: '上海', years_of_exp: 3, education: '硕士', skills: ['Python', 'Django', 'PostgreSQL'] } },
      { match_id: 104, score: 91, overall_reason: '技能完全匹配(95%)，经验丰富超预期', candidate: { talent_profile_id: 4, name: '李明', city: '北京', years_of_exp: 7, education: '硕士', skills: ['Python', 'Go', 'K8s', 'MySQL', 'Redis', 'Kafka'] } },
      { match_id: 105, score: 65, overall_reason: 'Python匹配度高，但缺分布式系统经验', candidate: { talent_profile_id: 5, name: '陈静', city: '杭州', years_of_exp: 3, education: '本科', skills: ['Python', 'Flask', 'MySQL', 'Docker'] } },
      { match_id: 106, score: 45, overall_reason: '技术栈偏前端，后端经验不足', candidate: { talent_profile_id: 6, name: '刘洋', city: '广州', years_of_exp: 2, education: '本科', skills: ['JavaScript', 'React', 'Node.js'] } },
      { match_id: 107, score: 78, overall_reason: '技能匹配良好(75%)，经验满足基本要求', candidate: { talent_profile_id: 7, name: '孙磊', city: '北京', years_of_exp: 5, education: '本科', skills: ['Python', 'Java', 'MySQL', 'Redis', 'Elasticsearch'] } },
      { match_id: 108, score: 53, overall_reason: '学历匹配但技能覆盖面偏窄', candidate: { talent_profile_id: 8, name: '周婷', city: '成都', years_of_exp: 2, education: '硕士', skills: ['Python', 'TensorFlow', 'PostgreSQL'] } },
    ]
    let filtered = [...candidates]
    if (params.min_score) filtered = filtered.filter(c => c.score >= params.min_score)
    return paginate(filtered, params.page, params.page_size)
  },
  'GET /matches/:id': async () => { await delay(); return isNewUser() ? ok(null) : ok(mockMatchDetail) },

  // Graphs
  'GET /graphs/talent/:id': async (config: any) => {
    await delay()
    const id = config?.url?.match(/graphs\/talent\/(\d+)/)?.[1] || '1'
    // 先查新用户上传生成的图谱
    const stored = talentProfilesStore.get(id)
    if (stored) return ok(stored)
    // 预设用户(id=1)的图谱
    if (id === '1') return ok(mockTalentProfile)
    // 其他用户无图谱数据
    return ok(null)
  },
  'GET /graphs/position/:id': async (config: any) => {
    await delay()
    const id = Number(config?.url?.match(/graphs\/position\/(\d+)/)?.[1] || 1)
    const map = mockCompetencyMaps.get(id)
    return map ? ok(map) : ok(null)
  },
  'PUT /graphs/position/:id': async (config: any) => {
    await delay()
    const id = Number(config?.url?.match(/graphs\/position\/(\d+)/)?.[1] || 1)
    let body: any = {}
    try { body = typeof config?.data === 'string' ? JSON.parse(config.data) : (config?.data || {}) } catch { body = {} }
    const map: PositionCompetencyMap = { ...body, position_id: id, updated_at: new Date().toISOString() }
    mockCompetencyMaps.set(id, map)
    competencyMapsStore.set(id, map)
    saveNumMap(STORAGE_KEYS.competencyMaps, competencyMapsStore)
    return ok(null)
  },
  'GET /graphs/compare/:positionId/:candidateId': async (config: any) => {
    await delay()
    const match = config?.url?.match(/graphs\/compare\/(\d+)\/(\d+)/)
    const positionId = Number(match?.[1] || 1)
    const candidateId = Number(match?.[2] || 1)
    const map = mockCompetencyMaps.get(positionId)
    if (!map) return ok(null)

    // 模拟候选人的技能数据（基于 candidateId 映射到预设候选人）
    const candidateSkillsMap: Record<number, { name: string; level: number }[]> = {
      1: mockTalentProfile.skills, // 张三
      2: [{ name: 'Go', level: 4 }, { name: 'Python', level: 4 }, { name: 'React', level: 3 }, { name: 'MySQL', level: 3 }, { name: 'Docker', level: 3 }],
      3: [{ name: 'Python', level: 4 }, { name: 'Django', level: 3 }, { name: 'PostgreSQL', level: 3 }],
      4: [{ name: 'Python', level: 5 }, { name: 'Go', level: 4 }, { name: 'K8s', level: 4 }, { name: 'MySQL', level: 4 }, { name: 'Redis', level: 4 }, { name: 'Kafka', level: 3 }],
      5: [{ name: 'Python', level: 3 }, { name: 'Flask', level: 3 }, { name: 'MySQL', level: 3 }, { name: 'Docker', level: 2 }],
      6: [{ name: 'JavaScript', level: 4 }, { name: 'React', level: 4 }, { name: 'Node.js', level: 3 }],
      7: [{ name: 'Python', level: 4 }, { name: 'Java', level: 4 }, { name: 'MySQL', level: 4 }, { name: 'Redis', level: 3 }, { name: 'Elasticsearch', level: 3 }],
      8: [{ name: 'Python', level: 4 }, { name: 'TensorFlow', level: 4 }, { name: 'PostgreSQL', level: 3 }],
    }
    const candidateNameMap: Record<number, string> = {
      1: '张三', 2: '王五', 3: '赵六', 4: '李明', 5: '陈静', 6: '刘洋', 7: '孙磊', 8: '周婷',
    }
    const candidateSkills = candidateSkillsMap[candidateId] || candidateSkillsMap[1]
    const candidateName = candidateNameMap[candidateId] || '未知候选人'

    // 生成对比结果
    const skillOverlays: CandidateSkillNode[] = []
    let matched = 0, partial = 0, missing = 0

    map.nodes.forEach(node => {
      if (node.category !== 'core_skill' && node.category !== 'bonus') {
        // 软技能和知识领域默认部分匹配
        skillOverlays.push({ node_id: node.id, candidate_level: 3, match_status: 'partial' })
        partial++
        return
      }
      const found = candidateSkills.find(s =>
        s.name.toLowerCase() === node.label.toLowerCase() ||
        node.label.toLowerCase().includes(s.name.toLowerCase()) ||
        s.name.toLowerCase().includes(node.label.toLowerCase())
      )
      if (found) {
        if (found.level >= node.level) {
          skillOverlays.push({ node_id: node.id, candidate_level: found.level, match_status: 'full' })
          matched++
        } else {
          skillOverlays.push({ node_id: node.id, candidate_level: found.level, match_status: 'partial' })
          partial++
        }
      } else {
        skillOverlays.push({ node_id: node.id, candidate_level: 0, match_status: 'missing' })
        missing++
      }
    })

    const total = map.nodes.length
    const comparison: CompetencyComparison = {
      position_id: positionId,
      candidate_name: candidateName,
      matched_count: matched,
      partial_count: partial,
      missing_count: missing,
      match_percentage: total > 0 ? Math.round((matched * 100 + partial * 50) / total * 10) / 10 : 0,
      skill_overlays: skillOverlays,
    }
    return ok(comparison)
  },

  // Admin
  'GET /admin/dashboard': async () => {
    await delay()
    const allUsers = getAdminUsersList()
    const totalUsers = allUsers.length
    const totalPersonal = allUsers.filter(u => u.role === 'personal').length
    const totalEnterprise = allUsers.filter(u => u.role === 'enterprise').length
    const filled: number[] = JSON.parse(localStorage.getItem('filled_positions') || '[]')
    const allPositions = [...userPositions, ...mockPositions.filter(p => !filled.includes(p.id))]
    return ok<Dashboard>({
      total_users: totalUsers,
      total_personal: totalPersonal,
      total_enterprise: totalEnterprise,
      total_positions: allPositions.length,
      total_documents: 0,
      total_matches: 0,
    })
  },
  'GET /admin/users': async (config: any) => {
    await delay()
    const params = config?.params || {}
    let filtered = getAdminUsersList()
    if (params.role) filtered = filtered.filter(u => u.role === params.role)
    if (params.keyword) filtered = filtered.filter(u => u.email.includes(params.keyword))
    return paginate(filtered, params.page, params.page_size)
  },
  'PUT /admin/users/:id/status': async (config: any) => {
    await delay()
    const match = config?.url?.match(/admin\/users\/(\d+)\/status/)
    const id = Number(match?.[1])
    let body: any = {}
    try { body = typeof config?.data === 'string' ? JSON.parse(config.data) : (config?.data || {}) } catch { body = {} }
    adminUserOverrides[id] = { ...adminUserOverrides[id], status: body.status }
    saveAdminOverrides()
    return ok(null)
  },
  'DELETE /admin/users/:id': async (config: any) => {
    await delay()
    const match = config?.url?.match(/admin\/users\/(\d+)/)
    const id = Number(match?.[1])
    adminUserOverrides[id] = { ...adminUserOverrides[id], deleted: true }
    saveAdminOverrides()
    return ok(null)
  },
}
