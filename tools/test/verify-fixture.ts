// ns verify-project 테스트용 합성 소설 디렉토리 (Phase 4 D17)
// 골든 경로 산출물의 구조만 갖춘 작은 파일들을 임시 디렉토리에 만든다. 본문은 한두 줄이다.

import path from 'node:path';
import { GOLDEN_GROUPS, type Profile } from '../lib/verify/rules.ts';
import { tmpDir, writeFiles } from './helpers.ts';

export const TITLE = '테스트 작품';

const nnn = (n: number) => String(n).padStart(3, '0');

export function novelConfig(profile: Profile): string {
  const wr = profile === 'ported' ? 'WRITING_RULES.md' : 'CLAUDE.md';
  return `# novel-config.md (자동 생성 초안)

## 프로젝트 기본 정보
\`\`\`yaml
project:
  name: "${TITLE}"
  target_platform: "문피아"
  target_genre: "회귀 + 전문가물"
  episode_dir: "episode/"
  work_dir: "revision/"
  design_dir: "design/"
\`\`\`

## 설정문서 매핑

### 공통 문서
| 문서 키 | 경로 | 용도 |
|---------|------|------|
| character_core | design/${TITLE}_캐릭터시트.md | 캐릭터 핵심 정의 |
| character_detail | design/${TITLE}_캐릭터시트.md | 보이스표 |
| dialogue_dna | design/${TITLE}_캐릭터시트.md#dialogue-dna | Dialogue DNA |
| bootstrap | design/${TITLE}_부트스트랩.md | 세계관 |
| writing_rules | ${wr} | 집필 규칙 |

### EP 범위별 설정문서
| EP 범위 | 레이블 | 플롯 가이드 경로 | 세부 플롯 가이드 (선택) | 세부 캐릭터 시트 (선택) |
|---------|--------|----------------|----------------------|----------------------|
| EP001~EP025 | 아크1 | design/${TITLE}_플롯훅가이드.md | design/${TITLE}_세부플롯훅가이드_1~25화.md | design/${TITLE}_세부캐릭터시트_1~25화.md |
| EP026~EP050 | 아크2 | design/${TITLE}_플롯훅가이드.md | | |

## 보존 가드레일
1. 예시
`;
}

function statusFile(group: string, roles: readonly string[], attempt = 1): string {
  return `# ${group}\n${roles.map((r) => `- ${r}: done (attempt ${attempt})`).join('\n')}\nupdated: 완료 - 다음 단계\n`;
}

/** 합성 소설 디렉토리. 반환값은 디렉토리 경로 */
export function makeProject(profile: Profile, episodes = 5): string {
  const dir = path.join(tmpDir('ns-verify-'), 'novel');
  const f: Record<string, string> = {
    'novel-config.md': novelConfig(profile),
    [`${TITLE}_제안서.md`]: '# 제안서\n',
    [`design/${TITLE}_부트스트랩.md`]: '# 부트스트랩\n',
    [`design/${TITLE}_캐릭터시트.md`]: '# 캐릭터시트\n',
    [`design/${TITLE}_플롯훅가이드.md`]: '# 플롯훅가이드\n',
    [`design/${TITLE}_세부캐릭터시트_1~25화.md`]: '# 세부캐릭터시트\n',
    [`design/${TITLE}_세부플롯훅가이드_1~25화.md`]: '# 세부플롯훅가이드\n',
    'revision/learnings.md': '# learnings\n',
    'revision/alive-tracker.md': '# alive\n',
    'revision/.design-hashes': 'design/x.md\tabc\t2026-01-01\n',
  };
  for (const r of ['R1_장르DNA', 'R2_플랫폼전략', 'R3_업계구조', 'R4_사건연표', 'R5_기존작분석', 'R6_갈등사례', 'R7_전문지식_1~25화', 'R8_사건상세_1~25화']) {
    f[`_workspace/00_research/${r}.md`] = `# ${r}\n`;
  }
  const createPlan = ['# 에피소드 창작 계획', `## 대상: EP001-EP${nnn(episodes)}`];
  const fixPlan = [`# Polish fix_plan — ${TITLE}`, '## 현황'];
  for (let n = 1; n <= episodes; n++) {
    const e = nnn(n);
    f[`episode/ep${e}.md`] = `# ${n}화\n본문\n`;
    f[`revision/_workspace/01_episode-architect_blueprint_EP${e}.md`] = '# blueprint\n';
    f[`revision/_workspace/02_continuity-bridge_report_EP${e}.md`] = '# continuity\n';
    f[`revision/_workspace/04_quality-verifier_verdict_EP${e}.md`] = `# 창작 검증 보고서 — EP${e}\n\n## 판정: PASS\n`;
    for (const r of ['rule-checker', 'story-analyst', 'platform-optimizer', 'alive-enhancer']) {
      f[`revision/_workspace/07_${r}_report_ep${e}.md`] = `# ${r}\n`;
    }
    createPlan.push(`- [x] EP${e} — PASS 「제목」`);
    fixPlan.push(`- [x] EP${e} — PASS (REVISE 0)`);
  }
  f['revision/create-plan.md'] = `${createPlan.join('\n')}\n`;
  f['revision/fix_plan.md'] = `${fixPlan.join('\n')}\n`;

  if (profile === 'ported') {
    f['.novel-studio/install.json'] = '{}\n';
    f['WRITING_RULES.md'] = '# 집필 규칙\n';
    f['_workspace/00_research/_status.md'] = '# research\nmode: search-only\nchecked: 2026-11-23\nbasis: 테스트\n- R1: done\n- R2: done\n- R5: done\n';
    for (const g of GOLDEN_GROUPS) {
      const base = g.base === 'root' ? '_workspace/' : 'revision/_workspace/';
      for (let n = 1; n <= (g.group.includes('{NNN}') ? episodes : 1); n++) {
        const group = g.group.replace('{NNN}', nnn(n));
        f[`${base}_status/${group}.md`] = statusFile(group, g.roles);
        for (const role of g.replies) {
          f[`${base}_replies/${group}/${role}.md`] = `# ${role} 응답 (${group}, attempt 1)\n\n판정: PASS\n`;
        }
      }
    }
  }
  writeFiles(dir, f);
  return dir;
}

/**
 * smell 산출물 (S4-T01). 정상 경로 네 가지: EP001 CLEAN(교정 1회), EP002 RESIDUAL(교정 2회),
 * EP003 `--report` 진단만, 파일 대상 f01 CLEAN(교정 없음). makeProject('ported') 디렉토리에 더한다.
 */
export function addSmell(dir: string): void {
  const s = 'revision/_workspace/smell/';
  const f: Record<string, string> = {
    [`${s}smell_plan.md`]: [
      '# smell 진행 기록',
      '',
      '## 대상',
      '',
      '- [x] EP001 CLEAN (attempt 2, backup ep001.r1.md)',
      '- [x] EP002 RESIDUAL 4 (attempt 3, backup ep002.r1.md)',
      '- [ ] EP003 (report SMELLY, attempt 1)',
      '- [x] EPf01 CLEAN (attempt 1)',
      '',
      '## 파일 대상',
      '',
      '| 번호 | 경로 |',
      '|---|---|',
      '| f01 | drafts/외전-1.md |',
      '',
    ].join('\n'),
  };
  const diag = (id: string, a: number, v: string) => {
    f[`${s}ep${id}/diagnosis-${a}.md`] = `# smell-detector 진단 EP${id} (attempt ${a})\n\n판정: ${v}\n`;
  };
  const fix = (id: string, a: number) => {
    f[`${s}ep${id}/changes-${a}.md`] = `# smell-rewriter 변경 EP${id} (attempt ${a})\n\n| # | 항목 | 줄 | 교정 전 | 교정 후 |\n|---|---|---|---|---|\n`;
  };
  const groups = (id: string, rewrites: number) => {
    f[`revision/_workspace/_status/smell-detect-ep${id}.md`] = statusFile(`smell-detect-ep${id}`, ['smell-detector']);
    if (rewrites === 0) return;
    const g = `smell-rewrite-ep${id}`;
    f[`revision/_workspace/_status/${g}.md`] = statusFile(g, ['smell-rewriter']);
    f[`revision/_workspace/_replies/${g}/smell-rewriter.md`] = `# smell-rewriter 응답 (${g}, attempt 1)\n\n교정 1건, 고치지 않음 0건\n`;
  };
  diag('001', 1, 'SMELLY');
  fix('001', 1);
  diag('001', 2, 'CLEAN');
  f[`${s}backup/ep001.r1.md`] = '# 1화\n본문\n';
  groups('001', 1);
  diag('002', 1, 'SMELLY');
  fix('002', 1);
  diag('002', 2, 'SMELLY');
  fix('002', 2);
  diag('002', 3, 'SMELLY');
  f[`${s}backup/ep002.r1.md`] = '# 2화\n본문\n';
  groups('002', 2);
  diag('003', 1, 'SMELLY');
  groups('003', 0);
  diag('f01', 1, 'CLEAN');
  groups('f01', 0);
  writeFiles(dir, f);
}
