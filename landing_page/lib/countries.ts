/**
 * Where people can sign up from: every inhabited ISO 3166-1 country except
 * - the EU, the EEA, the UK, and the territories where their data-protection laws apply, until
 *   we can meet GDPR;
 * - countries under comprehensive US sanctions, where most of our employers could not legally hire.
 */

const ALL = `AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW
BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK
FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM
JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP
MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY
QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO
TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW`.split(/\s+/);

const EXCLUDED = new Set(
  [
    'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK', // EU
    'AX GF GP MF MQ RE YT', // EU territories with their own codes
    'IS LI NO', // the rest of the EEA
    'GB GG GI IM JE', // the UK, the Crown dependencies and Gibraltar
    'CU IR KP', // comprehensive US sanctions
  ]
    .join(' ')
    .split(' '),
);

export const COUNTRIES = new Set(ALL.filter((code) => !EXCLUDED.has(code)));

/** Whether we serve the country Vercel says the visitor is in; true when it says nothing. */
export function isServed(headers: { get(name: string): string | null }): boolean {
  const country = headers.get('x-vercel-ip-country');
  return !country || COUNTRIES.has(country);
}

/** [code, name] pairs in the page's language, sorted by name. */
export function countryOptions(lang: 'en' | 'id'): [string, string][] {
  const names = new Intl.DisplayNames([lang], { type: 'region' });
  return [...COUNTRIES]
    .map((code): [string, string] => [code, names.of(code) ?? code])
    .sort((a, b) => a[1].localeCompare(b[1], lang));
}
