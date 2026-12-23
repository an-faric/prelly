// Reference edition from the supplied editorial plan.
import type { FootballQuestion } from "../domain/types";
export const SEED_EDITION_001_QUESTIONS: readonly FootballQuestion[] = [
  {
    id: "FQ_0001",
    difficulty: "MEDIUM",
    category: "PLAYERS_HISTORICAL",
    prompt: {
      es: "País con al menos un futbolista ganador del Balón de Oro masculino (1956–2026)",
      en: "Country with at least one men's Ballon d'Or winner (1956–2026)",
    },
    editorialRules: {
      cutoffDate: "2026-12-01",
      criterion: "FIFA_SPORTING_NATIONALITY",
      includeHistoricalSuccessors: true,
      scopeNote: {
        es: "Cuenta la selección representada al recibir el premio oficial de France Football (incluye FIFA Ballon d’Or 2010–2015) y sucesoras FIFA: URSS → Rusia, Checoslovaquia → Chequia, RFA → Alemania.",
        en: "Counts the national team represented upon winning the official France Football award (incl. 2010–2015 FIFA Ballon d’Or) and FIFA successors: USSR → Russia, Czechoslovakia → Czechia, West Germany → Germany.",
      },
    },
    validAnswers: [
      {
        countryCode: "ARG",
        editorialWeight: 98,
        justification: {
          es: "Lionel Messi (8 premios: 2009, 2010, 2011, 2012, 2015, 2019, 2021, 2023).",
          en: "Lionel Messi (8 awards: 2009, 2010, 2011, 2012, 2015, 2019, 2021, 2023).",
        },
      },
      {
        countryCode: "FRA",
        editorialWeight: 92,
        justification: {
          es: "Raymond Kopa (1958), Michel Platini (1983–85), Jean-Pierre Papin (1991), Zinédine Zidane (1998), Karim Benzema (2022) y Ousmane Dembélé (2025).",
          en: "Raymond Kopa (1958), Michel Platini (1983–85), Jean-Pierre Papin (1991), Zinédine Zidane (1998), Karim Benzema (2022), and Ousmane Dembélé (2025).",
        },
      },
      {
        countryCode: "POR",
        editorialWeight: 90,
        justification: {
          es: "Eusébio (1965), Luís Figo (2000) y Cristiano Ronaldo (2008, 2013, 2014, 2016, 2017).",
          en: "Eusébio (1965), Luís Figo (2000), and Cristiano Ronaldo (2008, 2013, 2014, 2016, 2017).",
        },
      },
      {
        countryCode: "BRA",
        editorialWeight: 86,
        justification: {
          es: "Ronaldo Nazário (1997, 2002), Rivaldo (1999), Ronaldinho (2005) y Kaká (2007).",
          en: "Ronaldo Nazário (1997, 2002), Rivaldo (1999), Ronaldinho (2005), and Kaká (2007).",
        },
      },
      {
        countryCode: "GER",
        editorialWeight: 76,
        justification: {
          es: "Gerd Müller (1970), Franz Beckenbauer (1972, 1976), Karl-Heinz Rummenigge (1980, 1981), Lothar Matthäus (1990) y Matthias Sammer (1996).",
          en: "Gerd Müller (1970), Franz Beckenbauer (1972, 1976), Karl-Heinz Rummenigge (1980, 1981), Lothar Matthäus (1990), and Matthias Sammer (1996).",
        },
      },
      {
        countryCode: "ENG",
        editorialWeight: 74,
        justification: {
          es: "Stanley Matthews (1956), Bobby Charlton (1966), Kevin Keegan (1978, 1979), Michael Owen (2001) y Harry Kane (2026).",
          en: "Stanley Matthews (1956), Bobby Charlton (1966), Kevin Keegan (1978, 1979), Michael Owen (2001), and Harry Kane (2026).",
        },
      },
      {
        countryCode: "NED",
        editorialWeight: 68,
        justification: {
          es: "Johan Cruyff (1971, 1973, 1974), Ruud Gullit (1987) y Marco van Basten (1988, 1989, 1992).",
          en: "Johan Cruyff (1971, 1973, 1974), Ruud Gullit (1987), and Marco van Basten (1988, 1989, 1992).",
        },
      },
      {
        countryCode: "ITA",
        editorialWeight: 64,
        justification: {
          es: "Omar Sívori (1961), Gianni Rivera (1969), Paolo Rossi (1982), Roberto Baggio (1993) y Fabio Cannavaro (2006).",
          en: "Omar Sívori (1961), Gianni Rivera (1969), Paolo Rossi (1982), Roberto Baggio (1993), and Fabio Cannavaro (2006).",
        },
      },
      {
        countryCode: "ESP",
        editorialWeight: 60,
        justification: {
          es: "Alfredo Di Stéfano (1957, 1959), Luis Suárez Miramontes (1960) y Rodri Hernández (2024).",
          en: "Alfredo Di Stéfano (1957, 1959), Luis Suárez Miramontes (1960), and Rodri Hernández (2024).",
        },
      },
      {
        countryCode: "CRO",
        editorialWeight: 42,
        justification: {
          es: "Luka Modrić (2018).",
          en: "Luka Modrić (2018).",
        },
      },
      {
        countryCode: "UKR",
        editorialWeight: 26,
        justification: {
          es: "Andriy Shevchenko (2004).",
          en: "Andriy Shevchenko (2004).",
        },
      },
      {
        countryCode: "CZE",
        editorialWeight: 22,
        justification: {
          es: "Pavel Nedvěd (2003) y Josef Masopust (1962, con Checoslovaquia).",
          en: "Pavel Nedvěd (2003) and Josef Masopust (1962, for Czechoslovakia).",
        },
      },
      {
        countryCode: "RUS",
        editorialWeight: 18,
        justification: {
          es: "Sucesora FIFA de la URSS: Lev Yashin (1963), Oleg Blokhin (1975) e Igor Belanov (1986).",
          en: "FIFA successor of the USSR: Lev Yashin (1963), Oleg Blokhin (1975), and Igor Belanov (1986).",
        },
      },
      {
        countryCode: "BUL",
        editorialWeight: 12,
        justification: {
          es: "Hristo Stoichkov (1994).",
          en: "Hristo Stoichkov (1994).",
        },
      },
      {
        countryCode: "LBR",
        editorialWeight: 10,
        justification: {
          es: "George Weah (1995), único ganador africano del trofeo.",
          en: "George Weah (1995), the only African winner of the trophy.",
        },
      },
      {
        countryCode: "DEN",
        editorialWeight: 8,
        justification: {
          es: "Allan Simonsen (1977).",
          en: "Allan Simonsen (1977).",
        },
      },
      {
        countryCode: "NIR",
        editorialWeight: 7,
        justification: {
          es: "George Best (1968).",
          en: "George Best (1968).",
        },
      },
      {
        countryCode: "SCO",
        editorialWeight: 6,
        justification: {
          es: "Denis Law (1964).",
          en: "Denis Law (1964).",
        },
      },
      {
        countryCode: "HUN",
        editorialWeight: 4,
        justification: {
          es: "Flórián Albert (1967).",
          en: "Flórián Albert (1967).",
        },
      },
    ],
    missExplanationTemplate: {
      es: "Ningún futbolista representando a {country} ha ganado el Balón de Oro masculino oficial hasta {cutoff}.",
      en: "No footballer representing {country} has won the official men’s Ballon d’Or up to {cutoff}.",
    },
    verifiedSources: [
      "France Football Official Roll of Honour (1956–2026)",
      "UEFA.com Ballon d’Or Historical Archive",
    ],
    status: "APPROVED",
  },
  {
    id: "FQ_0002",
    difficulty: "MEDIUM",
    category: "CLUBS_TOURNAMENTS",
    prompt: {
      es: "País con al menos un club campeón de la CONMEBOL Copa Libertadores (1960–2026)",
      en: "Country with at least one CONMEBOL Copa Libertadores winning club (1960–2026)",
    },
    editorialRules: {
      cutoffDate: "2026-12-01",
      criterion: "CLUB_ASSOCIATION",
      includeHistoricalSuccessors: false,
      scopeNote: {
        es: "Cuenta la federación nacional a la que pertenece el club campeón en cualquiera de las 67 ediciones oficiales (1960–2026).",
        en: "Counts the national association of the winning club across any of the 67 official editions (1960–2026).",
      },
    },
    validAnswers: [
      {
        countryCode: "BRA",
        editorialWeight: 96,
        justification: {
          es: "26 títulos (Flamengo y Palmeiras con 4, Santos, São Paulo y Grêmio con 3, entre 12 clubes campeones).",
          en: "26 titles (Flamengo and Palmeiras with 4, Santos, São Paulo, and Grêmio with 3, across 12 winning clubs).",
        },
      },
      {
        countryCode: "ARG",
        editorialWeight: 95,
        justification: {
          es: "25 títulos (Independiente 7, Boca Juniors 6, Estudiantes 4, River Plate 4, más Racing, Argentinos Jrs., Vélez y San Lorenzo).",
          en: "25 titles (Independiente 7, Boca Juniors 6, Estudiantes 4, River Plate 4, plus Racing, Argentinos Jrs., Vélez, and San Lorenzo).",
        },
      },
      {
        countryCode: "URU",
        editorialWeight: 62,
        justification: {
          es: "8 títulos (Peñarol con 5 y Nacional con 3).",
          en: "8 titles (Peñarol with 5 and Nacional with 3).",
        },
      },
      {
        countryCode: "COL",
        editorialWeight: 38,
        justification: {
          es: "3 títulos (Atlético Nacional en 1989 y 2016; Once Caldas en 2004).",
          en: "3 titles (Atlético Nacional in 1989 and 2016; Once Caldas in 2004).",
        },
      },
      {
        countryCode: "PAR",
        editorialWeight: 26,
        justification: {
          es: "3 títulos logrados por el Club Olimpia (1979, 1990 y 2002).",
          en: "3 titles won by Club Olimpia (1979, 1990, and 2002).",
        },
      },
      {
        countryCode: "CHI",
        editorialWeight: 10,
        justification: {
          es: "1 título conquistado por Colo-Colo (1991).",
          en: "1 title won by Colo-Colo (1991).",
        },
      },
      {
        countryCode: "ECU",
        editorialWeight: 7,
        justification: {
          es: "1 título conquistado por Liga Deportiva Universitaria de Quito (2008).",
          en: "1 title won by LDU Quito (2008).",
        },
      },
    ],
    missExplanationTemplate: {
      es: "Ningún club afiliado a {country} ha ganado la final de la Copa Libertadores hasta {cutoff} (clubes de México, Perú y Bolivia alcanzaron finales sin conquistar el título).",
      en: "No club affiliated with {country} has won the Copa Libertadores final up to {cutoff} (clubs from Mexico, Peru, and Bolivia reached finals without lifting the trophy).",
    },
    verifiedSources: [
      "CONMEBOL.com Historial Oficial de Campeones Copa Libertadores (1960–2026)",
      "FIFA.com Every Copa Libertadores Winner Archive",
    ],
    status: "APPROVED",
  },
  {
    id: "FQ_0003",
    difficulty: "HIGH",
    category: "DOMESTIC_LEAGUES",
    prompt: {
      es: "País con al menos un ganador de la Bota de Oro de la Premier League inglesa (1992/93–2025/26)",
      en: "Country with at least one English Premier League Golden Boot winner (1992/93–2025/26)",
    },
    editorialRules: {
      cutoffDate: "2026-12-01",
      criterion: "FIFA_SPORTING_NATIONALITY",
      includeHistoricalSuccessors: false,
      scopeNote: {
        es: "Solo era Premier League (desde 1992/93 hasta 2025/26 inclusive). Incluye premios compartidos en temporadas con empate a goles.",
        en: "Premier League era only (from 1992/93 through 2025/26 inclusive). Includes shared Golden Boots in tied seasons.",
      },
    },
    validAnswers: [
      {
        countryCode: "ENG",
        editorialWeight: 95,
        justification: {
          es: "9 ganadores distintos: Sheringham, Andy Cole, Shearer (×3), Sutton, Dublin, Michael Owen (×2), Kevin Phillips, Harry Kane (×3) y Jamie Vardy.",
          en: "9 distinct winners: Sheringham, Andy Cole, Shearer (×3), Sutton, Dublin, Michael Owen (×2), Kevin Phillips, Harry Kane (×3), and Jamie Vardy.",
        },
      },
      {
        countryCode: "NOR",
        editorialWeight: 86,
        justification: {
          es: "Erling Haaland (3 veces: 2022/23, 2023/24 y 2025/26).",
          en: "Erling Haaland (3 times: 2022/23, 2023/24, and 2025/26).",
        },
      },
      {
        countryCode: "EGY",
        editorialWeight: 84,
        justification: {
          es: "Mohamed Salah (4 veces: 2017/18, 2018/19, 2021/22 y 2024/25).",
          en: "Mohamed Salah (4 times: 2017/18, 2018/19, 2021/22, and 2024/25).",
        },
      },
      {
        countryCode: "FRA",
        editorialWeight: 80,
        justification: {
          es: "Thierry Henry (4 veces: 2001/02, 2003/04, 2004/05, 2005/06) y Nicolas Anelka (2008/09).",
          en: "Thierry Henry (4 times: 2001/02, 2003/04, 2004/05, 2005/06) and Nicolas Anelka (2008/09).",
        },
      },
      {
        countryCode: "NED",
        editorialWeight: 68,
        justification: {
          es: "Jimmy Floyd Hasselbaink (1998/99, 2000/01), Ruud van Nistelrooy (2002/03) y Robin van Persie (2011/12, 2012/13).",
          en: "Jimmy Floyd Hasselbaink (1998/99, 2000/01), Ruud van Nistelrooy (2002/03), and Robin van Persie (2011/12, 2012/13).",
        },
      },
      {
        countryCode: "POR",
        editorialWeight: 64,
        justification: {
          es: "Cristiano Ronaldo (2007/08 con 31 goles en el Manchester United).",
          en: "Cristiano Ronaldo (2007/08 with 31 goals for Manchester United).",
        },
      },
      {
        countryCode: "ARG",
        editorialWeight: 56,
        justification: {
          es: "Carlos Tevez (2010/11) y Sergio «Kun» Agüero (2014/15).",
          en: "Carlos Tevez (2010/11) and Sergio Agüero (2014/15).",
        },
      },
      {
        countryCode: "URU",
        editorialWeight: 48,
        justification: {
          es: "Luis Suárez (2013/14 con 31 goles en el Liverpool).",
          en: "Luis Suárez (2013/14 with 31 goals for Liverpool).",
        },
      },
      {
        countryCode: "CIV",
        editorialWeight: 44,
        justification: {
          es: "Didier Drogba (2 veces con el Chelsea: 2006/07 y 2009/10).",
          en: "Didier Drogba (twice with Chelsea: 2006/07 and 2009/10).",
        },
      },
      {
        countryCode: "KOR",
        editorialWeight: 26,
        justification: {
          es: "Son Heung-min (co-ganador en 2021/22 con 23 goles en el Tottenham).",
          en: "Son Heung-min (joint winner in 2021/22 with 23 goals for Tottenham).",
        },
      },
      {
        countryCode: "SEN",
        editorialWeight: 20,
        justification: {
          es: "Sadio Mané (co-ganador en 2018/19 con 22 goles en el Liverpool).",
          en: "Sadio Mané (joint winner in 2018/19 with 22 goals for Liverpool).",
        },
      },
      {
        countryCode: "GAB",
        editorialWeight: 10,
        justification: {
          es: "Pierre-Emerick Aubameyang (co-ganador en 2018/19 con 22 goles en el Arsenal).",
          en: "Pierre-Emerick Aubameyang (joint winner in 2018/19 with 22 goals for Arsenal).",
        },
      },
      {
        countryCode: "BUL",
        editorialWeight: 8,
        justification: {
          es: "Dimitar Berbatov (co-ganador en 2010/11 con 20 goles en el Manchester United).",
          en: "Dimitar Berbatov (joint winner in 2010/11 with 20 goals for Manchester United).",
        },
      },
      {
        countryCode: "TRI",
        editorialWeight: 5,
        justification: {
          es: "Dwight Yorke (co-ganador en 1998/99 con 18 goles en el Manchester United).",
          en: "Dwight Yorke (joint winner in 1998/99 with 18 goals for Manchester United).",
        },
      },
    ],
    missExplanationTemplate: {
      es: "Ningún jugador de {country} ha ganado la Bota de Oro de la Premier League entre 1992/93 y 2025/26 (potencias como España, Brasil, Alemania, Bélgica o Italia nunca han obtenido el galardón).",
      en: "No player from {country} has won the Premier League Golden Boot between 1992/93 and 2025/26 (powerhouses like Spain, Brazil, Germany, Belgium, and Italy have zero winners).",
    },
    verifiedSources: [
      "PremierLeague.com Official Golden Boot Honours (1992/93–2025/26)",
      "FBref Premier League Golden Boot Winners Table",
    ],
    status: "APPROVED",
  },
  {
    id: "FQ_0004",
    difficulty: "HIGH",
    category: "PLAYERS_ACTIVE",
    prompt: {
      es: "País de un futbolista en activo (a dic. 2026) que haya sido máximo goleador de una edición de la UEFA Champions League entre 2014/15 y 2025/26",
      en: "Country of an active footballer (as of Dec 2026) who finished as top scorer of a UEFA Champions League season between 2014/15 and 2025/26",
    },
    editorialRules: {
      cutoffDate: "2026-12-01",
      criterion: "FIFA_SPORTING_NATIONALITY",
      includeHistoricalSuccessors: false,
      scopeNote: {
        es: "Incluye co-líderes oficiales de goles en la fase final (sin previas) entre 2014/15 y 2025/26 que no se hayan retirado oficialmente antes del 2026-12-01.",
        en: "Includes official joint top scorers of the tournament proper (excluding qualifying) from 2014/15 to 2025/26 who had not officially retired prior to 2026-12-01.",
      },
    },
    validAnswers: [
      {
        countryCode: "POR",
        editorialWeight: 95,
        justification: {
          es: "Cristiano Ronaldo (2014/15*, 2015/16, 2016/17 y 2017/18; en activo en Al-Nassr).",
          en: "Cristiano Ronaldo (2014/15*, 2015/16, 2016/17, and 2017/18; active at Al-Nassr).",
        },
      },
      {
        countryCode: "ARG",
        editorialWeight: 88,
        justification: {
          es: "Lionel Messi (2014/15* con 10 goles y 2018/19 con 12 goles; en activo en Inter Miami).",
          en: "Lionel Messi (2014/15* with 10 goals and 2018/19 with 12 goals; active at Inter Miami).",
        },
      },
      {
        countryCode: "FRA",
        editorialWeight: 82,
        justification: {
          es: "Kylian Mbappé (2023/24* con 8 goles y 2025/26 con 15 goles en el Real Madrid) y Karim Benzema (2021/22 con 15 goles).",
          en: "Kylian Mbappé (2023/24* with 8 goals and 2025/26 with 15 goals at Real Madrid) and Karim Benzema (2021/22 with 15 goals).",
        },
      },
      {
        countryCode: "NOR",
        editorialWeight: 70,
        justification: {
          es: "Erling Haaland (2020/21 con 10 goles en el Dortmund y 2022/23 con 12 goles en el Manchester City).",
          en: "Erling Haaland (2020/21 with 10 goals at Dortmund and 2022/23 with 12 goals at Manchester City).",
        },
      },
      {
        countryCode: "ENG",
        editorialWeight: 48,
        justification: {
          es: "Harry Kane (co-líder en 2023/24 con 8 goles en el Bayern Múnich).",
          en: "Harry Kane (joint top scorer in 2023/24 with 8 goals for Bayern Munich).",
        },
      },
      {
        countryCode: "BRA",
        editorialWeight: 36,
        justification: {
          es: "Raphinha (co-líder en 2024/25 con 13 goles en el FC Barcelona) y Neymar (co-líder en 2014/15 con 10 goles).",
          en: "Raphinha (joint top scorer in 2024/25 with 13 goals for FC Barcelona) and Neymar (joint top scorer in 2014/15 with 10 goals).",
        },
      },
      {
        countryCode: "POL",
        editorialWeight: 24,
        justification: {
          es: "Robert Lewandowski (máximo goleador en 2019/20 con 15 goles en el Bayern; en activo en Chicago Fire MLS en 2026).",
          en: "Robert Lewandowski (top scorer in 2019/20 with 15 goals for Bayern; active at Chicago Fire MLS in 2026).",
        },
      },
      {
        countryCode: "GUI",
        editorialWeight: 4,
        justification: {
          es: "Serhou Guirassy (co-máximo goleador en 2024/25 con 13 goles en el Borussia Dortmund).",
          en: "Serhou Guirassy (joint top scorer in 2024/25 with 13 goals for Borussia Dortmund).",
        },
      },
    ],
    missExplanationTemplate: {
      es: "Ningún futbolista en activo de {country} lideró en solitario o empatado la tabla de goleadores de la Champions League entre 2014/15 y 2025/26.",
      en: "No active footballer from {country} finished top or joint-top scorer of the UEFA Champions League between 2014/15 and 2025/26.",
    },
    verifiedSources: [
      "UEFA.com Champions League Season-by-Season Top Scorers (2014/15–2025/26)",
    ],
    status: "APPROVED",
  },
  {
    id: "FQ_0005",
    difficulty: "HIGH",
    category: "CURIOSITIES",
    prompt: {
      es: "País que ha sido anfitrión o coanfitrión del Mundial masculino de la FIFA (1930–2026), pero NUNCA ha ganado un Mundial masculino",
      en: "Country that has hosted or co-hosted the men's FIFA World Cup (1930–2026), yet has NEVER won a men's World Cup",
    },
    editorialRules: {
      cutoffDate: "2026-12-01",
      criterion: "NATIONAL_TEAM_ASSOCIATION",
      includeHistoricalSuccessors: true,
      scopeNote: {
        es: "Incluye las 23 ediciones disputadas entre Uruguay 1930 y EE. UU./México/Canadá 2026. Excluye sedes futuras aún no disputadas (2030/2034) y excluye a cualquier selección que haya ganado un Mundial en cualquier año.",
        en: "Covers all 23 editions played from Uruguay 1930 through USA/Mexico/Canada 2026. Excludes future unplayed hosts (2030/2034) and excludes any nation that has ever won a World Cup in any year.",
      },
    },
    validAnswers: [
      {
        countryCode: "MEX",
        editorialWeight: 90,
        justification: {
          es: " Único triple anfitrión del Mundial (1970, 1986 y 2026); su mejor resultado histórico fueron los cuartos de final (1970 y 1986).",
          en: "Only three-time World Cup host (1970, 1986, and 2026); best finish was the quarter-finals (1970 and 1986).",
        },
      },
      {
        countryCode: "USA",
        editorialWeight: 84,
        justification: {
          es: "Anfitrión en 1994 y coanfitrión en 2026; su mejor resultado fue semifinalista (3.º) en 1930.",
          en: "Host in 1994 and co-host in 2026; best finish was third place in 1930.",
        },
      },
      {
        countryCode: "QAT",
        editorialWeight: 72,
        justification: {
          es: "Anfitrión en 2022; eliminado en fase de grupos.",
          en: "Host in 2022; eliminated in the group stage.",
        },
      },
      {
        countryCode: "CAN",
        editorialWeight: 62,
        justification: {
          es: "Coanfitrión en 2026; nunca ha ganado la Copa Mundial.",
          en: "Co-host in 2026; has never won the World Cup.",
        },
      },
      {
        countryCode: "RSA",
        editorialWeight: 54,
        justification: {
          es: "Anfitrión en Sudáfrica 2010 (primer Mundial en África); nunca ha ganado el torneo.",
          en: "Host in South Africa 2010 (first World Cup in Africa); has never won the tournament.",
        },
      },
      {
        countryCode: "JPN",
        editorialWeight: 48,
        justification: {
          es: "Coanfitrión en Corea/Japón 2002; su techo histórico son los octavos de final.",
          en: "Co-host in Korea/Japan 2002; best historical finish is the Round of 16.",
        },
      },
      {
        countryCode: "KOR",
        editorialWeight: 44,
        justification: {
          es: "Coanfitrión en 2002, edición en la que alcanzó el 4.º puesto sin ganar el título.",
          en: "Co-host in 2002, reaching fourth place without winning the title.",
        },
      },
      {
        countryCode: "RUS",
        editorialWeight: 38,
        justification: {
          es: "Anfitrión en 2018 (cuartos de final; 4.º puesto en 1966 como URSS), sin títulos mundiales.",
          en: "Host in 2018 (quarter-finals; 4th place in 1966 as USSR), with zero World Cup titles.",
        },
      },
      {
        countryCode: "CHI",
        editorialWeight: 18,
        justification: {
          es: "Anfitrión en Chile 1962, logrando el 3.º puesto como mejor marca histórica.",
          en: "Host in Chile 1962, achieving third place as its all-time best result.",
        },
      },
      {
        countryCode: "SWE",
        editorialWeight: 10,
        justification: {
          es: "Anfitrión en Suecia 1958, donde cayó en la final ante Brasil (subcampeón).",
          en: "Host in Sweden 1958, losing the final to Brazil (runner-up).",
        },
      },
      {
        countryCode: "SUI",
        editorialWeight: 6,
        justification: {
          es: "Anfitrión en Suiza 1954; su techo histórico son los cuartos de final.",
          en: "Host in Switzerland 1954; all-time best finish is the quarter-finals.",
        },
      },
    ],
    missExplanationTemplate: {
      es: "{country} no cumple ambas condiciones hasta {cutoff}: o bien nunca ha sido sede de un Mundial disputado (1930–2026), o bien ya ha sido campeón del mundo (los 8 campeones mundiales —Uruguay, Italia, Inglaterra, Alemania, Argentina, Francia, Brasil y España— han sido anfitriones al menos una vez).",
      en: "{country} does not meet both conditions up to {cutoff}: either it has never hosted a completed World Cup (1930–2026), or it has won the World Cup (all 8 champions—Uruguay, Italy, England, Germany, Argentina, France, Brazil, and Spain—have hosted at least once).",
    },
    verifiedSources: [
      "FIFA.com World Cup Host Nations & Champions Archive (1930–2026)",
    ],
    status: "APPROVED",
  },
] as const;
