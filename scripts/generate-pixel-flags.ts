import sharp from "sharp";
import { writeFileSync } from "node:fs";
const groups = {
  UEFA: "ALBal ANDad ARMam AUTat AZEaz BLRby BELbe BIHba BULbg CROhr CYPcy CZEcz DENdk ENGgb-eng ESTee FROfo FINfi FRAfr GEOge GERde GIBgi GREgr HUNhu ISLis IRLie ISRil ITAit KAZkz KOSxk LATlv LIEli LTUlt LUXlu MLTmt MDAmd MNEmE NEDnl MKDmk NIRgb-nir NORno POLpl PORpt ROUro RUSru SMRsm SRBrs SVKsk SVNsi ESPes SWEse SUIch TURtr UKRua WALgb-wls SCOgb-sct",
  CAF: "ALGdz ANGao BENbj BOTbw BFAbf BDIbi CMRcm CPVcv CAFcf CHAtd COMkm CGOcg CODcd CIVci DJIdj EGYeg EQGgq ERIer SWZsz ETHet GABga GAMgm GHAgh GUIgn GNBgw KENke LESls LBRlr LBYly MADmg MAWmw MLIml MTNmr MRImu MARma MOZmz NAMna NIGne NGAng RWArw STPst SENsn SEYsc SLEsl SOMso RSAza SSDss SUDsd TANtz TOGtg TUNtn UGAug ZAMzm ZIMzw",
  CONMEBOL: "ARGar BOLbo BRAbr CHIcl COLco ECUec PARpy PERpe URUuy VENve",
  CONCACAF:
    "AIAai ATGag ARUaw BAHbs BRBbb BLZbz BERbm CANca CAYky CRCcr CUBcu CUWcw DMAdm DOMdo SLVsv GRNgd GUAgt GUYgy HAIht HONhn JAMjm MEXmx MSRms NCAni PANpa PURpr SKNkn LCAlc VINvc SURsr TRItt TCAtc VIRvi VGBvg USAus",
  AFC: "AFGaf AUSau BHRbh BANbd BHUbt BRUbn CAMkh CHNcn TPEtw TLStl GUMgu HKGhk INDin IDNid IRNir IRQiq JPNjp JORjo PRKkp KORkr KUWkw KGZkg LAOla LBNlb MACmo MASmy MDVmv MNGmn MYAmm NEPnp OMAom PAKpk PLEps PHIph QATqa KSAsa SINsg SRIlk SYRsy TJKtj THAth TKMtm UAEae UZBuz VIEvn YEMye",
  OFC: "ASAas COKck FIJfj NCLnc NZLnz PNGpg SAMws SOLsb TAHpf TGAto VANvu",
};
const special: Record<string, string> = {
  ENG: "Inglaterra|England",
  SCO: "Escocia|Scotland",
  WAL: "Gales|Wales",
  NIR: "Irlanda del Norte|Northern Ireland",
  TAH: "Tahití|Tahiti",
  TPE: "China Taipéi|Chinese Taipei|Taiwán|Taiwan",
  CIV: "Costa de Marfil|Ivory Coast|Côte d’Ivoire|cote divoire",
  CZE: "Chequia|Czechia|República Checa|Checoslovaquia|Czech Republic|Czechoslovakia|TCH",
  NED: "Países Bajos|Netherlands|Holanda|Holland|the Netherlands",
  RUS: "Rusia|Russia|URSS|Unión Soviética|USSR|Soviet Union|URS|CIS",
  KOR: "Corea del Sur|South Korea|República de Corea|Korea Republic",
  GER: "Alemania|Germany|RFA|FRG|Alemania Federal|West Germany",
  SRB: "Serbia|Serbia|Yugoslavia|YUG|SCG",
  COD: "RD Congo|DR Congo|Zaire|ZAI|República Democrática del Congo",
  CGO: "Congo|Congo|Brazzaville",
  SWZ: "Esuatini|Eswatini|Suazilandia|Swaziland",
  USA: "Estados Unidos|United States|EEUU|United States of America",
  PLE: "Palestina|Palestine",
  HKG: "Hong Kong|Hong Kong",
  MAC: "Macao|Macau",
  EGY: "Egipto|Egypt|UAR",
  IRL: "Irlanda|Republic of Ireland|Ireland",
};
async function generate() {
  const rows = [];
  for (const [confederation, codes] of Object.entries(groups)) {
    for (const pair of codes.split(" ")) {
      const code = pair.slice(0, 3),
        iso = pair.slice(3).toLowerCase(),
        iso2 = iso.toUpperCase();
      const [es, en, ...alias] =
        special[code]?.split("|") ??
        ["es", "en"].map((l) =>
          new Intl.DisplayNames(l, { type: "region" }).of(iso2)!,
        );
      const raw = await sharp(
        "node_modules/flag-icons/flags/4x3/" + iso + ".svg",
        { density: 160 },
      )
        .resize(16, 12, { kernel: "nearest" })
        .flatten({ background: "white" })
        .raw()
        .toBuffer();
      const colors: Record<string, string[]> = {};
      for (let i = 0; i < 192; i++) {
        const c = "#" + raw.subarray(i * 3, i * 3 + 3).toString("hex");
        (colors[c] ??= []).push(
          "M" + (i % 16) + " " + Math.floor(i / 16) + "h1v1h-1z",
        );
      }
      const palette = Object.keys(colors).sort(
        (a, b) => colors[b].length - colors[a].length,
      );
      const pixelFlagId = "flag-" + code.toLowerCase();
      writeFileSync(
        "public/" + pixelFlagId + ".svg",
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 12" shape-rendering="crispEdges">${palette.map((c) => `<path fill="${c}" d="${colors[c].join("")}"/>`).join("")}</svg>`,
      );
      rows.push({
        code,
        iso2,
        confederation,
        name: { es, en },
        aliases: { es: [es, ...alias], en: [en, ...alias] },
        pixelFlagId,
        flagPalette: [...palette, "#000000"].slice(0, 3),
      });
    }
  }
  console.log(rows.length);
  writeFileSync(
    "src/data/countries-fifa-211.ts",
    'import type {Country} from "../domain/types"\nexport const FIFA_COUNTRIES:readonly Country[]=[\n' +
      rows.map((x) => JSON.stringify(x)).join(",\n") +
      "\n]\nexport const FIFA_COUNTRY_MAP=new Map(FIFA_COUNTRIES.map(c=>[c.code,c]))\n",
  );
}
generate();
