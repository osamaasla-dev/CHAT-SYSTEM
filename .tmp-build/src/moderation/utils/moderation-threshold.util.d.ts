import { SEVERITY_LIMITS } from '../constants/severity-limit.constants';
export type ModerationContentType = keyof typeof SEVERITY_LIMITS;
export type ModerationDecision = 'accepted' | 'rejected';
export declare function evaluateContentSeverity(severity: number, type: ModerationContentType): ModerationDecision;
