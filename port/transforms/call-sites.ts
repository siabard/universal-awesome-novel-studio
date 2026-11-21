// 호출 지점 표 (Phase 2 Q2-A, plan 6.2). 원본 문서에서 읽을 수 없는 group, outputs, reads, needs를 손으로 적는다.
//
// 키: (파일, 역할, 그 파일 안에서 같은 역할의 순번). 원본의 호출과 이 표가 1:1이 아니면 port는 실패한다.
// 출력 경로는 원본 문서에 적힌 경로를 그대로 쓴다. 근거 줄 번호는 원본(upstream/awesome-novel-studio) 기준이다.
// 응답 파일(_replies/)은 원본이 대답으로만 돌려주던 판정·보고서를 담는다 (Phase 2 D27).
// task: 이 항목을 변환에 적용하는 작업. 켜는 작업 목록은 port/transforms/index.ts에 있다 (plan 6.6, Exit에서 지운다).

export interface CallSite {
  file: string;
  role: string;
  /** 같은 파일 안에서 같은 역할의 순번 (1부터) */
  n: number;
  group: string;
  outputs: string[];
  reads?: string[];
  needs?: string[];
  task: string;
}

const P = '{WORK_DIR}/_workspace';
const R = '{REWRITE_WORK_DIR}/_workspace';

export const callSites: readonly CallSite[] = [
  // --- polish (Step 2 = Phase 1, Step 3 = Phase 2, Step 4 = Phase 3) ---
  // 보고서 저장 경로 표: polish/SKILL.md:226-229
  { file: 'skills/polish/SKILL.md', role: 'rule-checker', n: 1, group: 'polish-p1-ep{NNN}', outputs: [`${P}/07_rule-checker_report_ep{NNN}.md`], task: 'P2-T06' },
  { file: 'skills/polish/SKILL.md', role: 'story-analyst', n: 1, group: 'polish-p1-ep{NNN}', outputs: [`${P}/07_story-analyst_report_ep{NNN}.md`], task: 'P2-T06' },
  { file: 'skills/polish/SKILL.md', role: 'platform-optimizer', n: 1, group: 'polish-p1-ep{NNN}', outputs: [`${P}/07_platform-optimizer_report_ep{NNN}.md`], task: 'P2-T06' },
  { file: 'skills/polish/SKILL.md', role: 'alive-enhancer', n: 1, group: 'polish-p1-ep{NNN}', outputs: [`${P}/07_alive-enhancer_report_ep{NNN}.md`], task: 'P2-T06' },
  // 교정 대상 에피소드: polish/SKILL.md:336, fix_plan.md 갱신: :379 (fix_plan.md 위치는 Step 0 3번 work_dir),
  // 실행 보고서는 다음 단계의 {revision-executor 출력}(:397)이 쓴다 -> 응답 파일
  {
    file: 'skills/polish/SKILL.md',
    role: 'revision-executor',
    n: 1,
    group: 'polish-p2-ep{NNN}',
    outputs: ['{EPISODE_DIR}/ep{NNN}.md', '{WORK_DIR}/fix_plan.md', `${P}/_replies/polish-p2-ep{NNN}/revision-executor.md`],
    task: 'P2-T06',
  },
  // PASS/REVISE 판정(:415)을 대답으로 돌려준다 -> 응답 파일
  { file: 'skills/polish/SKILL.md', role: 'revision-reviewer', n: 1, group: 'polish-p3-ep{NNN}', outputs: [`${P}/_replies/polish-p3-ep{NNN}/revision-reviewer.md`], task: 'P2-T06' },

  // --- rewrite (Step 2 = Phase 1, Step 3 = Phase 2, Step 4 = Phase 3) ---
  // 보고서 파일이 없고 {revision-analyst 출력}(rewrite/SKILL.md:332)으로 쓰인다 -> 응답 파일
  { file: 'skills/rewrite/SKILL.md', role: 'revision-analyst', n: 1, group: 'rewrite-p1-ep{NNN}', outputs: [`${R}/_replies/rewrite-p1-ep{NNN}/revision-analyst.md`], task: 'P2-T06' },
  // 출력 경로: rewrite/SKILL.md:286
  { file: 'skills/rewrite/SKILL.md', role: 'character-sculptor', n: 1, group: 'rewrite-p1-ep{NNN}', outputs: [`${R}/06_character-sculptor_report_EP{NNN}.md`], task: 'P2-T06' },
  // 재작성 결과 저장: :357, 실행 보고서는 {episode-rewriter 출력}(:376) -> 응답 파일
  {
    file: 'skills/rewrite/SKILL.md',
    role: 'episode-rewriter',
    n: 1,
    group: 'rewrite-p2-ep{NNN}',
    outputs: ['{EPISODE_DIR}/ep{NNN}.md', `${R}/_replies/rewrite-p2-ep{NNN}/episode-rewriter.md`],
    task: 'P2-T06',
  },
  // PASS/REWRITE 판정(:401)을 대답으로 돌려준다 -> 응답 파일
  { file: 'skills/rewrite/SKILL.md', role: 'quality-verifier', n: 1, group: 'rewrite-p3-ep{NNN}', outputs: [`${R}/_replies/rewrite-p3-ep{NNN}/quality-verifier.md`], task: 'P2-T06' },

  // --- create (Step 1 = Phase 1, Step 2 = Phase 2, Step 3 = Phase 3) ---
  // 출력 경로: create/SKILL.md:201, :216
  { file: 'skills/create/SKILL.md', role: 'episode-architect', n: 1, group: 'create-p1-ep{NNN}', outputs: [`${P}/01_episode-architect_blueprint_EP{NNN}.md`], task: 'P2-T06' },
  { file: 'skills/create/SKILL.md', role: 'continuity-bridge', n: 1, group: 'create-p1-ep{NNN}', outputs: [`${P}/02_continuity-bridge_report_EP{NNN}.md`], task: 'P2-T06' },
  // 출력 경로: :232. 재작성 모드·트리밍 모드 재호출에서는 파일이 이미 있으므로 응답 파일을 둔다 (D27)
  {
    file: 'skills/create/SKILL.md',
    role: 'episode-creator',
    n: 1,
    group: 'create-p2-ep{NNN}',
    outputs: ['{EPISODE_DIR}/ep{NNN}.md', `${P}/_replies/create-p2-ep{NNN}/episode-creator.md`],
    task: 'P2-T06',
  },
  // 출력 경로: :320 (REWRITE 전에 원본 절차가 이 파일을 지운다, :372)
  { file: 'skills/create/SKILL.md', role: 'quality-verifier', n: 1, group: 'create-p3-ep{NNN}', outputs: [`${P}/04_quality-verifier_verdict_EP{NNN}.md`], task: 'P2-T06' },

  // --- propose ---
  // 출력: propose/SKILL.md:100-102
  {
    file: 'skills/propose/SKILL.md',
    role: 'domain-researcher',
    n: 1,
    group: 'propose-research',
    outputs: ['_workspace/00_research/R1_장르DNA.md', '_workspace/00_research/R2_플랫폼전략.md', '_workspace/00_research/R5_기존작분석.md'],
    needs: ['web.search'],
    task: 'P2-T06',
  },
  // 출력: :129
  { file: 'skills/propose/SKILL.md', role: 'proposal-generator', n: 1, group: 'propose-proposals', outputs: ['_workspace/01_proposals.md'], task: 'P2-T06' },

  // --- design-big Phase 1.5 ---
  // 출력: design-big/SKILL.md:122-125
  {
    file: 'skills/design-big/SKILL.md',
    role: 'domain-researcher',
    n: 1,
    group: 'design-big-research',
    outputs: [
      '_workspace/00_research/R3_업계구조.md',
      '_workspace/00_research/R4_사건연표.md',
      '_workspace/00_research/R5_기존작분석.md',
      '_workspace/00_research/R6_갈등사례.md',
    ],
    needs: ['web.search'],
    task: 'P2-T07',
  },

  // --- design-small Phase 1.5 ---
  // 출력: design-small/SKILL.md:84-85
  {
    file: 'skills/design-small/SKILL.md',
    role: 'domain-researcher',
    n: 1,
    group: 'design-small-research-{N}-{M}',
    outputs: ['_workspace/00_research/R7_전문지식_{N}~{M}화.md', '_workspace/00_research/R8_사건상세_{N}~{M}화.md'],
    needs: ['web.search'],
    task: 'P2-T08',
  },
];
