// src/domain/types.ts
export type Locale = "es" | "en";
export type LocalizedText = {
  readonly es: string;
  readonly en: string;
};
export type Confederation =
  "UEFA" | "CONMEBOL" | "CONCACAF" | "CAF" | "AFC" | "OFC";
/**
 * Asociación Miembro oficial de la FIFA (Total canónico exacto: 211).
 * `code` usa el trigrama oficial FIFA en mayúsculas (ej. 'ESP', 'ENG', 'GER', 'KOR').
 */
export interface Country {
  readonly code: string; // Trigrama FIFA exacto (3 letras A-Z): 'ARG', 'ENG', 'CIV', etc.
  readonly iso2: string | null; // ISO 3166-1 alpha-2 cuando aplica ('ES', 'AR'), o subcódigo ('GB-ENG')
  readonly confederation: Confederation;
  readonly name: LocalizedText;
  readonly aliases: {
    readonly es: readonly string[]; // Sin tildes/normalizables: ['holanda', 'paises bajos']
    readonly en: readonly string[]; // ['holland', 'the netherlands']
  };
  readonly flagPalette: readonly [string, string, string]; // 3 colores hex dominantes para fallback/sprite
  readonly pixelFlagId: string; // Clave en el sprite sheet SVG pixel-art (ej. 'flag-esp')
}
export type DifficultyTier = "MEDIUM" | "HIGH";
export type QuestionCategory =
  | "PLAYERS_ACTIVE"
  | "PLAYERS_HISTORICAL"
  | "INTERNATIONAL_TOURNAMENTS"
  | "CLUBS_TOURNAMENTS"
  | "DOMESTIC_LEAGUES"
  | "COACHES_RECORDS"
  | "CURIOSITIES";
export type NationalityCriterion =
  | "FIFA_SPORTING_NATIONALITY" // Selección absoluta representada o nacionalidad FIFA oficial del jugador/DT
  | "CLUB_ASSOCIATION" // Federación FIFA a la que está afiliado el club
  | "NATIONAL_TEAM_ASSOCIATION"; // Selección nacional miembro de FIFA
export interface EditorialRules {
  readonly cutoffDate: string; // Formato ISO 'YYYY-MM-DD' (ej. '2026-12-01')
  readonly criterion: NationalityCriterion;
  readonly includeHistoricalSuccessors: boolean; // Si true, aplica tabla FIFA (URS->RUS, TCH->CZE, FRG->GER, YUG->SRB)
  readonly scopeNote: LocalizedText; // Aclaración visible bajo la pregunta para eliminar cualquier ambigüedad
}
export interface ValidCountryAnswer {
  readonly countryCode: string; // Debe existir en FIFA_211
  /**
   * Peso editorial a priori de popularidad/obviedad en escala entera [1..100].
   * Mayor valor = MÁS OBVIO/POPULAR (menor puntuación inicial).
   * Menor valor = JOYA OCULTA / MÁS RARO (mayor puntuación inicial).
   * Guía: 60-100 = Obviedad inmediata | 25-59 = Conocida | 8-24 = Media-Rara | 1-7 = Joya oculta.
   */
  readonly editorialWeight: number;
  readonly justification: LocalizedText; // Dato verificable (ej. 'George Weah (1995)') mostrado en el resumen final
}
/**
 * MODELO PRIVADO DE SERVIDOR (PROHIBIDO ENVIAR AL CLIENTE ANTES DE COMPLETAR EL DÍA)
 */
export interface FootballQuestion {
  readonly id: string; // Formato 'FQ_0001'
  readonly difficulty: DifficultyTier; // Solo 'MEDIUM' | 'HIGH'
  readonly category: QuestionCategory;
  readonly prompt: LocalizedText;
  readonly editorialRules: EditorialRules;
  readonly validAnswers: readonly ValidCountryAnswer[]; // Invariante estricto: 5 <= length <= 30
  readonly missExplanationTemplate: LocalizedText; // Explicación base al fallar (ej. 'Ningún futbolista de {country} ha ganado el Balón de Oro masculino hasta {cutoff}.')
  readonly verifiedSources: readonly string[];
  readonly status: "APPROVED" | "ARCHIVED";
}
/**
 * PROYECCIÓN PÚBLICA SEGURA PARA EL CLIENTE DURANTE LA TANDA
 */
export interface PublicFootballQuestion {
  readonly id: string;
  readonly roundIndex: 1 | 2 | 3 | 4 | 5; // PEN 01 .. PEN 05
  readonly difficulty: DifficultyTier;
  readonly category: QuestionCategory;
  readonly prompt: LocalizedText;
  readonly editorialRules: EditorialRules;
  readonly validCountHint: number; // Número total de países válidos (ej. 14), sin revelar cuáles son
}
/**
 * DOCUMENTO PRIVADO DE RETO DIARIO EN FIRESTORE (`daily_challenges/{dateKey}`)
 */
export interface DailyChallenge {
  readonly dateKey: string; // 'YYYY-MM-DD' en UTC
  readonly editionNumber: number; // Entero incremental desde el Día #001
  readonly questionIds: readonly [string, string, string, string, string];
  readonly publishedAtUtc: string; // ISO timestamp
  readonly closedAtUtc: string | null;
}
export interface PublicDailyChallenge {
  readonly dateKey: string;
  readonly editionNumber: number;
  readonly serverNowUtc: string;
  readonly nextChallengeAtUtc: string; // Medianoche UTC siguiente ('YYYY-MM-DDT00:00:00.000Z')
  readonly questions: readonly [
    PublicFootballQuestion,
    PublicFootballQuestion,
    PublicFootballQuestion,
    PublicFootballQuestion,
    PublicFootballQuestion,
  ];
}
export type ShotOutcome = "GOAL_RARE" | "GOAL_COMMON" | "SAVED_MISS";
export interface RarityCalculation {
  readonly isCorrect: boolean;
  readonly pointsAwarded: number; // Entero: 0 si fallo; [6..20] si acierto
  readonly normalizedRarity: number; // r_c en [0, 1] redondeado a 4 decimales (0 si fallo)
  readonly rarityPercentage: number; // Entero [0..100]: % de optimalidad frente a la opción disponible más rara
  readonly smoothedPickShare: number; // p_c en (0, 1): cuota suavizada de elección entre aciertos válidos
  readonly pickSharePercentage: number; // Decimal a 1 dígito (ej. 3.4% de los aciertos eligieron este país)
  readonly empiricalValidShotsBefore: number; // N_valid previo al disparo
  readonly empiricalCountryPicksBefore: number; // n_c previo al disparo
  readonly rarestAvailableCodes: readonly string[]; // Códigos FIFA que habrían otorgado 20/20 en este turno
}
export interface PenaltyShotResult {
  readonly roundIndex: 1 | 2 | 3 | 4 | 5;
  readonly questionId: string;
  readonly countryCode: string;
  readonly outcome: ShotOutcome;
  readonly pointsAwarded: number; // 0 | 6..20
  readonly rarity: RarityCalculation;
  readonly feedbackText: LocalizedText; // Justificación si acierta, o explicación breve si falla
  readonly shotAtUtc: string;
}
export type SessionStatus = "IN_PROGRESS" | "COMPLETED";
export interface DailySession {
  readonly sessionId: string; // '{dateKey}_{uid}'
  readonly dateKey: string;
  readonly editionNumber: number;
  readonly uid: string;
  readonly isAnonymous: boolean;
  readonly status: SessionStatus;
  readonly currentRound: 1 | 2 | 3 | 4 | 5; // Ronda activa si IN_PROGRESS; 5 si COMPLETED
  readonly lockedCountries: readonly string[]; // Países quemados (aciertos + fallos) en orden de disparo
  readonly shots: readonly PenaltyShotResult[]; // Longitud 0..5
  readonly totalScore: number; // Suma de pointsAwarded (0..100)
  readonly startedAtUtc: string;
  readonly completedAtUtc: string | null;
}
export interface RoundRevealSummary {
  readonly roundIndex: 1 | 2 | 3 | 4 | 5;
  readonly questionId: string;
  readonly playerShot: PenaltyShotResult;
  readonly topRareGems: readonly {
    readonly countryCode: string;
    readonly pickSharePercentage: number;
    readonly justification: LocalizedText;
  }[]; // Las 3 respuestas válidas más raras de la ronda (reveladas SOLO cuando status === 'COMPLETED')
  readonly mostObviousAnswer: {
    readonly countryCode: string;
    readonly pickSharePercentage: number;
    readonly justification: LocalizedText;
  };
}
export interface PostMatchSummary {
  readonly session: DailySession;
  readonly maxPossibleScore: 100;
  readonly averageRarityPercentage: number; // Media de rarityPercentage en las 5 rondas (0..100)
  readonly percentile: number; // Entero [1..99] calculado frente a sesiones completadas hoy
  readonly totalCompletedPlayersToday: number;
  readonly streak: {
    readonly currentDailyStreak: number;
    readonly bestDailyStreak: number;
    readonly lastCompletedDateKey: string;
  };
  readonly roundReveals: readonly RoundRevealSummary[];
  readonly shareText: LocalizedText; // Resumen ASCII/emoji sin spoilers listo para portapapeles
}
export interface UserProfile {
  readonly uid: string;
  readonly isAnonymous: boolean;
  readonly displayName: string | null;
  readonly currentDailyStreak: number;
  readonly bestDailyStreak: number;
  readonly lastCompletedDateKey: string | null;
  readonly gamesCompleted: number;
  readonly bestScore: number;
  readonly cumulativeScore: number;
  readonly createdAtUtc: string;
  readonly updatedAtUtc: string;
}
