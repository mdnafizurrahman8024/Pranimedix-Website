// Writes src/app-names.js: the words the PoultryMedix app uses in its graphs, so the website says the same.
// Run again when the app's words or the WHO list change:  node app-names.mjs <folder of the poultry-medix web app>
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const app = path.resolve(process.argv[2] || '.'), json = (f) => JSON.parse(fs.readFileSync(path.join(app, 'src', f), 'utf8')), load = (f) => import(pathToFileURL(path.join(app, 'src', f)))
const [bn, en] = ['bn', 'en'].map((l) => json(`locales/${l}/translation.json`)), { miaTier } = await load('lib/stewardship.js'), { MEDICINE_NAMES_BN } = await load('lib/medicineNamesBn.js')
const both = (prefix, keys) => Object.fromEntries(keys.map((k) => [k, [bn[prefix + k], en[prefix + k]]])), startingWith = (prefix) => both(prefix, Object.keys(en).filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length)))
const source = fs.readFileSync(path.join(app, 'src/lib/stewardship.js'), 'utf8'), who = Object.fromEntries([...source.matchAll(/^ {2}(HPCIA|CIA|HIA|IA): '([^']+)'\.split/gm)].map((m) => [m[1], m[2].split(' ')]))
const words = {
  signs: Object.fromEntries(json('data/dxSignLexicon.json').signs.map((s) => [s.code, [s.bn, s.en]])),
  medicines: Object.fromEntries(Object.entries(MEDICINE_NAMES_BN).filter(([name]) => miaTier(name)).map(([name, list]) => [name, list[0]])),
  kinds: { ...startingWith('rxCat_'), ...both('muKind_', ['other', 'not_in_database']) },
  birds: startingWith('rxProduction_'),
  prescribers: { ...both('rxPrescriber_', ['registered_vet', 'quack_village_practitioner', 'self_medicated', 'pharmacy_feed_dealer']), unknown: [bn.muNotSaid, en.muNotSaid] },
  tiers: Object.fromEntries(Object.keys(en.miaTiers).map((k) => [k, [bn.miaTiers[k], en.miaTiers[k]]])),
  sources: both('dataSource_', ['app', 'vet', 'contribute']),
  diseases: both('muDisease_', ['not_said', 'other']),
}
if (Object.keys(who).length < 3 || !JSON.stringify(words).includes('HPCIA')) throw new Error('the WHO list was not found')
fs.writeFileSync(new URL('./src/app-names.js', import.meta.url), `// Made by app-names.mjs from the PoultryMedix app; do not edit by hand. Every pair is [Bangla, English].\nexport const WORDS = ${JSON.stringify(words)}\n// WHO List of Medically Important Antimicrobials, 2024: the most important group first.\nexport const WHO = ${JSON.stringify(who)}\n`)
console.log(Object.fromEntries(Object.entries(words).map(([k, v]) => [k, Object.keys(v).length])), Object.keys(who))
