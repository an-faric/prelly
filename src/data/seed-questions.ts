import type { FootballQuestion, QuestionCategory } from "../domain/types";
import { SEED_EDITION_001_QUESTIONS } from "./reference";
import { FIFA_COUNTRY_MAP as countries } from "./countries-fifa-211";

export const successors = {
  URS: "RUS",
  CIS: "RUS",
  TCH: "CZE",
  FRG: "GER",
  YUG: "SRB",
  SCG: "SRB",
  ZAI: "COD",
  UAR: "EGY",
};
const extra: FootballQuestion[] = [];
function add(
  category: QuestionCategory,
  es: string,
  en: string,
  entries: string,
  source: string,
) {
  const club = category === "CLUBS_TOURNAMENTS";
  const player = category === "PLAYERS_HISTORICAL";
  const scopeNote = club
    ? {
        es: "Cuenta la federación del club.",
        en: "Use the club’s association.",
      }
    : player
      ? {
          es: "Cuenta la selección absoluta representada en ese Mundial.",
          en: "Use the senior team represented at that World Cup.",
        }
      : {
          es: "Selecciones masculinas. Se aplican sucesiones FIFA.",
          en: "Men’s teams. FIFA successors apply.",
        };
  const id = extra.length + 6;
  const answers = entries.split("|");
  extra.push({
    id: "FQ_" + String(id).padStart(4, "0"),
    category,
    difficulty: [1, 3].includes(id % 5) ? "MEDIUM" : "HIGH",
    prompt: { es, en },
    editorialRules: {
      criterion: club
        ? "CLUB_ASSOCIATION"
        : player
          ? "FIFA_SPORTING_NATIONALITY"
          : "NATIONAL_TEAM_ASSOCIATION",
      cutoffDate: "2024-12-31",
      includeHistoricalSuccessors: true,
      scopeNote,
    },
    validAnswers: answers.map((a, i) => {
      const countryCode = a.slice(0, 3),
        c = countries.get(countryCode)!;
      return {
        countryCode,
        editorialWeight: [88, 64, 46, 24, 10, 7, 5, 3][i] ?? 2,
        justification: {
          es: c.name.es + " · " + a.slice(4),
          en: c.name.en + " · " + a.slice(4),
        },
      };
    }),
    missExplanationTemplate: {
      es: "{country} no figura entre las asociaciones que cumplen el criterio de esta edición.",
      en: "{country} is not among the associations meeting the criterion for this edition.",
    },
    verifiedSources: [source],
    status: "APPROVED",
  });
}
// Historical tournament records. The order of each row expresses editorial popularity.
const cups = [
  [
    2022,
    "ARG FRA BRA ENG NED POR CRO MAR",
    "ARG Messi|FRA Mbappé|BRA Neymar|ENG Kane|POR Gonçalo Ramos|NED Gakpo|CRO Perišić|MAR En-Nesyri",
    "ESP Luis Enrique|GER Flick|BEL Martínez|URU Diego Alonso|JPN Moriyasu|SEN Aliou Cissé",
  ],
  [
    2018,
    "FRA BRA ENG BEL URU CRO RUS SWE",
    "FRA Griezmann|ENG Kane|BEL Lukaku|BRA Neymar|POR Cristiano Ronaldo|URU Cavani|RUS Cheryshev|CRO Modrić",
    "GER Löw|ARG Sampaoli|ESP Hierro|MEX Osorio|COL Pékerman|JPN Nishino",
  ],
  [
    2014,
    "GER ARG BRA NED FRA BEL COL CRC",
    "ARG Messi|GER Müller|BRA Neymar|COL James Rodríguez|NED Robben|FRA Benzema|SUI Shaqiri|AUS Cahill",
    "ESP Del Bosque|ENG Hodgson|ITA Prandelli|POR Paulo Bento|MEX Herrera|CHI Sampaoli",
  ],
  [
    2010,
    "ESP GER ARG BRA NED URU PAR GHA",
    "ESP Villa|GER Müller|NED Sneijder|URU Forlán|BRA Luís Fabiano|ARG Higuaín|GHA Gyan|JPN Honda",
    "ITA Lippi|ENG Capello|FRA Domenech|MEX Aguirre|CHI Bielsa|USA Bradley",
  ],
  [
    2006,
    "ITA FRA GER BRA ARG ENG POR UKR",
    "GER Klose|FRA Zidane|BRA Ronaldo|ITA Del Piero|ARG Messi|POR Maniche|UKR Shevchenko|GHA Asamoah Gyan",
    "ESP Aragonés|NED Van Basten|MEX La Volpe|AUS Hiddink|SUI Kuhn|JPN Zico",
  ],
  [
    2002,
    "BRA GER ENG ESP KOR TUR USA SEN",
    "BRA Ronaldo|GER Klose|ENG Beckham|ESP Morientes|TUR İlhan Mansız|KOR Ahn Jung-hwan|SEN Diop|IRL Robbie Keane",
    "ARG Bielsa|ITA Trapattoni|FRA Lemerre|MEX Aguirre|SWE Lagerbäck & Söderberg|JPN Troussier",
  ],
] as const;
const clubs = [
  "ESP Real Madrid|ENG Liverpool|GER Bayern München|ITA Roma|FRA PSG|POR Porto|NED Ajax|SCO Celtic",
  "ENG Manchester United|ESP Barcelona|ITA Juventus|GER Dortmund|FRA Marseille|POR Benfica|NED PSV|BEL Anderlecht",
  "ESP Atlético de Madrid|ENG Chelsea|GER Leverkusen|ITA Inter|POR Sporting CP|FRA Lyon|TUR Galatasaray|UKR Shakhtar Donetsk",
  "BRA Flamengo|ARG Boca Juniors|URU Peñarol|CHI Colo-Colo|PAR Olimpia|COL Atlético Nacional|ECU LDU Quito|PER Alianza Lima",
  "ARG River Plate|BRA Palmeiras|MEX América|URU Nacional de Montevideo|COL Millonarios|ECU Barcelona SC|BOL Bolívar|VEN Caracas FC",
  "GER Leipzig|ENG Arsenal|ESP Sevilla|ITA Napoli|NED Feyenoord|DEN København|AUT Salzburg|CRO Dinamo Zagreb",
];
const groups = [
  "BRA G|ARG C|FRA D|ESP E|POR H|ENG B|BEL F|NED A",
  "GER F|ARG D|BRA E|ENG G|FRA C|ESP B|URU A|COL H",
  "BRA A|GER G|ARG F|ESP B|FRA E|ITA D|BEL H|COL C",
  "ESP H|BRA G|ARG B|GER D|ENG C|ITA F|FRA A|NED E",
  "GER A|BRA F|ARG C|ESP H|ENG B|ITA E|FRA G|POR D",
  "BRA C|GER E|ARG F|ESP B|ENG F|ITA G|FRA A|POR D",
];
// Opponents from the same groups, excluding the listed teams.
const opponents = [
  "SUI G|MEX C",
  "MEX F|CRO D|SUI E|BEL G|PER C|POR B|RUS A|JPN H",
  "MEX A|POR G|NGA F|NED B|SUI E|URU D|USA G|JPN C",
  "CHI H|POR G|NGA B|GHA D|USA C|PAR F|MEX A|JPN E",
  "POL A|AUS F|NED C|UKR H|SWE B|GHA E|SUI G|MEX D",
  "TUR C|IRL E|SWE F|PAR B|NGA F|MEX G|SEN A|KOR D",
];
const names = (row: string) =>
  row
    .split("|")
    .map((v) => v.slice(4))
    .join(", ");
cups.forEach(([year, quarter, goals, coaches], i) => {
  const fifa = "FIFA · World Cup " + year + " · match archive and squads";
  add(
    "INTERNATIONAL_TOURNAMENTS",
    "País que disputó los cuartos del Mundial de " + year,
    "Country that played in the " + year + " World Cup quarter-finals",
    quarter
      .split(" ")
      .map((c) => c + " FIFA · " + year + " · ¼")
      .join("|"),
    fifa,
  );
  add(
    "COACHES_RECORDS",
    `Selección dirigida en el Mundial de ${year} por uno de estos técnicos: ${names(coaches)}`,
    `Team coached at the ${year} World Cup by one of: ${names(coaches)}`,
    coaches,
    fifa,
  );
  add(
    "PLAYERS_HISTORICAL",
    `Selección para la que marcó en el Mundial de ${year} uno de estos jugadores: ${names(goals)}`,
    `Team one of these players scored for at the ${year} World Cup: ${names(goals)}`,
    goals,
    fifa,
  );
  add(
    "CLUBS_TOURNAMENTS",
    "Federación de uno de estos clubes: " + names(clubs[i]),
    "Association of one of these clubs: " + names(clubs[i]),
    clubs[i],
    i === 3 || i === 4
      ? "CONMEBOL Libertadores · archivo de clubes y Concacaf Champions Cup · Club América"
      : "UEFA · Champions League · club directory",
  );
  const list = groups[i].split("|").slice(0, 2);
  const target = list.map((s) => s.slice(-1));
  const row = [...list, ...opponents[i].split("|").slice(0, 2)];
  const rest = [
    "CMR G|SRB G|POL C|KSA C",
    "SWE F|KOR F|ISL D|NGA D",
    "CRO A|CMR A|GHA G|USA G",
    "SUI H|HON H|CIV G|PRK G",
    "CRC A|ECU A|CRO F|JPN F",
    "CHN C|CRC C|CMR E|KSA E",
  ][i];
  add(
    "CURIOSITIES",
    `Selección en los grupos ${target.join(" o ")} del Mundial de ${year}`,
    `Team in Group ${target.join(" or ")} at the ${year} World Cup`,
    [...row, rest]
      .join("|")
      .split("|")
      .map((s) => s.slice(0, 4) + year + " · " + s.slice(-1))
      .join("|"),
    fifa,
  );
});
export const SEED_QUESTIONS = [...SEED_EDITION_001_QUESTIONS, ...extra];
export const SEED_SCHEDULE = Array.from({ length: 7 }, (_, i) => ({
  editionNumber: i + 1,
  questionIds: SEED_QUESTIONS.slice(i * 5, i * 5 + 5).map((q) => q.id),
}));
