export type WorkflowLayerKey =
  | 'rules'
  | 'briefs'
  | 'skills'
  | 'verification'
  | 'memory';

export type GuardrailDomainKey =
  | 'codeTests'
  | 'databaseCms'
  | 'gitRelease'
  | 'publicPrivacy';

export type VerificationGateKey =
  | 'typecheckBuild'
  | 'unitTests'
  | 'securityScans'
  | 'zeroCostStack';

export interface WorkflowLayerMeta {
  readonly key: WorkflowLayerKey;
  readonly code: string;
  readonly artifactRef: string;
}

export interface GuardrailMeta {
  readonly key: GuardrailDomainKey;
}

export interface VerificationGateMeta {
  readonly key: VerificationGateKey;
  readonly commandOrAnchor: string;
}

export const WORKFLOW_LAYERS_META: readonly WorkflowLayerMeta[] = [
  { key: 'rules', code: '01', artifactRef: 'AGENTS.md + GEMINI.md' },
  { key: 'briefs', code: '02', artifactRef: 'docs/briefs/yymmdd-NN.md' },
  { key: 'skills', code: '03', artifactRef: 'UI / 3D / VFX Skills' },
  { key: 'verification', code: '04', artifactRef: 'Vitest + Security Scans' },
  { key: 'memory', code: '05', artifactRef: 'CURRENT_CHECKPOINT.md' },
];

export const GUARDRAIL_DOMAINS_META: readonly GuardrailMeta[] = [
  { key: 'codeTests' },
  { key: 'databaseCms' },
  { key: 'gitRelease' },
  { key: 'publicPrivacy' },
];

export const VERIFICATION_GATES_META: readonly VerificationGateMeta[] = [
  { key: 'typecheckBuild', commandOrAnchor: 'npm run lint && npm run build' },
  { key: 'unitTests', commandOrAnchor: 'npm test (Vitest)' },
  { key: 'securityScans', commandOrAnchor: 'security:scan & security:privacy' },
  { key: 'zeroCostStack', commandOrAnchor: '100% FOSS ($0.00 / Rp 0)' },
];
