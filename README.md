# yarn 1.22.22 → build ใหม่ด้วย Rolldown

[![CI](https://github.com/CatCrying/yarn-esbuild/actions/workflows/ci.yml/badge.svg)](https://github.com/CatCrying/yarn-esbuild/actions/workflows/ci.yml)

โปรเจกต์นี้ build `yarn` (Yarn Classic 1.22.22) ใหม่โดยใช้โค้ดจาก **npm registry เท่านั้น**
(`npm pack yarn@1.22.22` จาก `https://registry.npmjs.org/`) ไม่มีการดึงอะไรจาก GitHub
ตัวรวมไฟล์คือ **Rolldown** (native CJS/JSON resolution ในตัว ไม่ต้องใช้ plugin เพิ่ม)
และ terser สำหรับ minify/mangle แบบ post-process (เคยลองเขียน bundler เองบน TypeScript 6
API และ Rollup มาก่อน แต่สลับมาใช้ Rolldown แทนแล้ว)

## ต้องรู้ก่อน: "เขียนใหม่" ในที่นี้หมายถึงอะไร

แพ็กเกจ `yarn` บน npm **ไม่มีซอร์สต้นฉบับ** (`src/*.js` แบบ Flow) มีแต่ `lib/cli.js` ซึ่งเป็น bundle
ที่ webpack build เสร็จแล้ว (1,039 โมดูล, ~5.1 MB) จึงทำได้ 2 ขั้น:

1. `scripts/extract.mjs` แตก bundle กลับเป็นไฟล์ CommonJS หนึ่งไฟล์ต่อหนึ่งโมดูล (`src/modules/<id>.js`)
2. `build.mjs` ให้ Rolldown รวมไฟล์เหล่านั้นเป็น `dist/lib/cli.js` ใหม่

ชื่อไฟล์เป็นเลข id ของ webpack ไม่ใช่ชื่อเดิม เพราะชื่อไฟล์เดิม คอมเมนต์ และ type annotation ถูกลบไปตั้งแต่
ตอนที่ทีม yarn build เอง กู้คืนจาก npm ไม่ได้

## วิธีใช้

```sh
npm install              # rolldown + terser + acorn (จาก npm registry)
npm run fetch            # ดึง yarn@1.22.22 จาก registry.npmjs.org -> vendor/
npm run extract          # แตก bundle -> src/ และ static/
npm run build            # Rolldown -> dist/

node dist/bin/yarn.js --version
```

ตอน build จะไม่พิมพ์ warning ขนาดไฟล์ (ต่างจาก esbuild เดิมที่เตือนไฟล์เกิน ~1 MB)

| คำสั่ง | ทำอะไร |
| --- | --- |
| `npm run build:min` | Rolldown + terser minify (ไม่เปลี่ยนชื่อตัวแปร) ~3.2 MB |
| `npm run build:mangle` | Rolldown + terser minify และเปลี่ยนชื่อตัวแปร ~2.5 MB (terser ตั้ง `keep_fnames` ให้ชื่อฟังก์ชันคงเดิม ดูข้อจำกัดด้านล่าง) |
| `npm test` | รันคำสั่ง yarn ชุดเดียวกันกับของเดิมและของใหม่ แล้วเทียบผล (ไม่ต้องใช้เน็ต) และตรวจความต่างที่ตั้งใจจากการตัด Corepack |
| `npm run test:online` | เหมือนข้างบน + ขั้นตอนที่คุยกับ registry (`add`, `info`, `audit` ...) |
| `npm run test:url` | เทียบ `shims/url.js` กับโมดูล `url` ของ Node: ผลลัพธ์ต้องเหมือนกัน และต้องไม่มี DEP0169 |
| `npm run test:platform` | ทดสอบระบบกรอง os/cpu/libc กับ registry จำลองในเครื่อง (ไม่ต้องใช้เน็ต) เทียบกับ yarn ตัวต้นฉบับ |
| `npm run test:otp` | ยืนยันว่า OTP ถูกถอดออกแล้ว: error ของ OTP challenge ส่งต่อตรง ๆ ไม่ถาม ไม่ retry ไม่ล้าง cache ไม่ส่ง header `npm-otp` และไม่มี `BaseRegistry.setOtp` (ไม่ต้องใช้เน็ตและไม่ต้องมี TTY) |
| `npm run verify` | โหลดทุกโมดูลในทั้งสอง build แล้วเทียบรูปร่างของ exports (ชุด id มาจาก bundle ต้นฉบับ และไฟล์ใน `src/modules/` ต้องตรงชุดนั้นเป๊ะ ยกเว้น entry, external ที่ inline และโมดูลที่ตัด) |
| `npm run all` | fetch → extract → build → test → test:url → test:platform → test:otp → verify |

`npm test` กับ `npm run verify` ต้องมี `vendor/` (จาก `npm run fetch`) เพราะใช้ของเดิมเป็นตัวเทียบ

## โครงสร้าง

```
.github/workflows/ci.yml  CI: ชุด offline บน Node 22/24/26 บน Linux/macOS (18/20 แยกเป็น job experimental เพราะ EOL),
                        build แบบ minify/mangle + sourcemap artifact, Alpine (musl), Windows และ aggregate check `ci-ok`
.github/dependabot.yml  อัปเดต action เวอร์ชันและ devDependencies เดือนละครั้ง
build.mjs               ประกอบโฟลเดอร์ dist/ ด้วย Rolldown (ปฏิเสธ --outdir ที่เป็น root หรือ ancestor ของโปรเจกต์ และตรวจ bundle ว่าไม่มีโค้ดคำสั่งที่ตัดเหลืออยู่)
scripts/fetch.mjs       ดึง tarball จาก registry (เฉพาะ yarn@1.22.22 ที่กฎใน extract.mjs ผูกไว้)
scripts/extract.mjs     แตก webpack bundle เป็นโมดูล
scripts/smoke-test.mjs  เทียบผลคำสั่ง yarn: ของเดิม vs ของใหม่
scripts/verify-modules.mjs  โหลดทุกโมดูลแล้วเทียบ exports (derive ชุด id จาก bundle ต้นฉบับด้วย acorn ไม่ใช่จากไฟล์ที่ emit; harness ฝั่ง rebuilt bundle ด้วย Rolldown)
scripts/test-url-shim.mjs   เทียบ shims/url.js กับโมดูล url ของ Node
scripts/test-platform-filter.mjs  ทดสอบระบบกรอง os/cpu/libc (ใช้ scripts/fake-registry.mjs เป็น registry จำลอง)
scripts/test-otp.mjs    ทดสอบเส้นทาง one-time password ใน NpmRegistry (โมดูล 84) แบบ unit ด้วย mock reporter/request manager
features/platform-filter.js  ระบบกรอง os/cpu/libc: ข้ามการโหลดแพ็กเกจ optional ของแพลตฟอร์มอื่น (เขียนเอง)
features/dlx.js         คำสั่ง yarn dlx: รัน binary ของแพ็กเกจโดยไม่ติดตั้งลงโปรเจกต์ (เขียนเอง, ลงทะเบียนในโมดูล 273)
shims/url.js            โมดูล url ที่ทุก require("url") ใน bundle ใช้ (เขียนเอง ไม่ได้สร้างจาก extract)
src/entry.js            จุดเริ่มต้น (= โมดูล 504 ของ webpack)
src/runtime.js          ตัวแทน helper ของ webpack (__webpack_require__.d / .i)
src/modules/            970 ไฟล์ .js + 39 ไฟล์ .json (โมดูลของคำสั่ง login/logout/publish/owner/team/tag/access 7 ตัวไม่ถูก emit)
static/                 ไฟล์ที่คัดลอกไป dist/ ตามเดิม (bin/*, v8-compile-cache.js ...)
dist/                   ผลลัพธ์ พร้อมใช้ (โครงเดียวกับ tarball ของ yarn; README.md ใน dist ถูกแทนด้วยโน้ตของ build นี้)
```

## สิ่งที่แก้จากต้นฉบับ (ทั้งหมด)

โค้ดในโมดูลเหมือนต้นฉบับทุกไบต์ ยกเว้น:

1. `__webpack_require__(N)` → `require("./N.js")` (3,500+ จุด) ส่วนโมดูลที่เป็นแค่ `module.exports = require("fs")`
   (23 ตัว) แทนที่ตรง ๆ เป็น `require("fs")` และโมดูลที่เป็น JSON ล้วน (39 ตัว) แยกเป็นไฟล์ `.json`
2. `__webpack_require__.d` / `.i` ใช้จาก `src/runtime.js` (วางหลัง `"use strict"` เสมอ เพื่อไม่ให้ directive หลุด)
3. แก้ 1 จุดในโมดูล entry (504): `__webpack_require__.c[__webpack_require__.s] === module` → `true`
   เพื่อให้การโหลด `lib/cli.js` เริ่มรัน yarn เองเหมือนต้นฉบับ (`yarn-path`, `node lib/cli.js` ยังใช้ได้)
4. ลบ `var require;` ที่ webpack ทิ้งไว้ในโมดูล 799 และ 803 (js-yaml) เพราะมันบัง `require` จริง
5. Rolldown scope-hoist โมดูลเข้า scope เดียวและเปลี่ยนชื่อ symbol ที่ซ้อนกันด้วยเลขต่อท้าย (`Subscriber` → `Subscriber2`) แบบเดียวกับ esbuild; ชื่อฟังก์ชันคงไว้ในโหมด mangle ด้วย terser `keep_fnames`
6. `dist/package.json`: `engines.node` เป็น `>=12` ตามค่า `target` ใน `build.mjs`
7. ตัด Corepack ออกทั้งหมด (ดูหัวข้อถัดไป)
8. แก้ที่ต้นเหตุของ DeprecationWarning 2 รหัสที่ Node 24 พิมพ์จากโค้ดของ yarn เอง: `DEP0190` ใน `yarn create` (โมดูล 483)
   และ `DEP0169` จาก `url.parse()` ผ่าน `shims/url.js` (ดูหัวข้อถัดไป)
9. เพิ่มระบบกรอง os/cpu/libc: ไม่ดาวน์โหลดแพ็กเกจ optional ของแพลตฟอร์มอื่น (esbuild, rolldown, rollup, sharp ฯลฯ)
   ผ่าน `features/platform-filter.js` (ดูหัวข้อ "ระบบกรอง os / cpu / libc")
10. ตัดคำสั่ง `login`, `logout`, `publish`, `owner`, `team`, `tag`, `access` ออกทั้งหมด: โมดูลที่ทำคำสั่งเหล่านี้
    (97, 297, 480, 491, 494, 496, 497) ไม่ถูก extract ออกมา และคำสั่งในทะเบียนกลายเป็น stub ที่แจ้งว่าถูกถอดออก
    พร้อมถอด OTP (one-time password) ทั้งหมด (ดูหัวข้อถัดไป) `whoami` ไม่ต้องตัดเพราะไม่มีอยู่ใน yarn 1.22.22 ตั้งแต่ต้น
11. เพิ่มคำสั่งใหม่ `yarn dlx <pkg[@version]> [bin] [...args]` (ฟีเจอร์ใน `features/dlx.js`, ลงทะเบียนในโมดูล 273)
    รัน binary ของแพ็กเกจโดยไม่เขียนอะไรลงโปรเจกต์ ใช้ global folder เป็น cache (ดูหัวข้อ "คำสั่งใหม่: yarn dlx")

สคริปต์ extract จะหยุดพร้อมแจ้ง error ถ้าเจอรูปแบบที่ไม่รู้จัก (เช่น `__webpack_require__(ตัวแปร)` หรือ
ตัวแปรชื่อ `require` รูปแบบอื่น) แทนที่จะ build ออกมาแบบพังเงียบ ๆ

### การตัด Corepack

ตัดด้วยกฎใน `PATCHES` / `REMOVALS` ของ `scripts/extract.mjs` ทุกกฎต้อง match พอดี 1 ครั้งไม่งั้น extract หยุด
และท้ายสุดมี audit ว่า `src/` กับ `static/` ไม่เหลือคำว่า Corepack

| ส่วนที่ตัด | ผลต่อการใช้งาน |
| --- | --- |
| เช็ก `packageManager` ใน `main()` (โมดูล 504) และฟังก์ชัน `findPackageManager` | เดิม yarn ปฏิเสธทำงานถ้า `package.json` ระบุ `packageManager` ที่ไม่ใช่ yarn 0.x/1.x (ข้อความ "…meant to be used with Corepack…") ตอนนี้ทำงานต่อเสมอ ตัวแปร `COREPACK_ROOT` และ `SKIP_YARN_COREPACK_CHECK` ไม่มีผลอีก |
| ทางลัดส่งต่อให้ Corepack ใน `yarn init --2` (โมดูล 489) และ `yarn policies set-version` (โมดูล 495) | เหลือเส้นทางปกติเส้นเดียว ซึ่งดาวน์โหลด Yarn 2+ (`berry`/`stable`/`canary`) จาก GitHub ตอนรัน เหมือนที่เกิดอยู่แล้วเมื่อไม่ได้รันผ่าน Corepack |
| `preinstall.js` และ `scripts.preinstall` ใน `package.json` | สคริปต์นี้มีหน้าที่เดียวคือลบ symlink `yarn` ของ Corepack ก่อน `npm install -g` ตามคำอธิบายในไฟล์เดิม ถ้าเครื่องเปิด `corepack enable` ไว้ การติดตั้งแพ็กเกจนี้แบบ global อาจล้มเพราะชนกับ symlink นั้น (ไม่ได้ทดสอบกรณีนี้) |
| ฟิลด์ `packageManager` ใน `package.json` ของ yarn เอง (ไฟล์ใน `dist/` และสำเนาที่ฝังใน bundle คือโมดูล 438) | ไม่มีโค้ดอ่านฟิลด์นี้ตอนรัน |

`npm test` มีเคสที่ยืนยันว่า build ใหม่ต่างจากต้นฉบับ "เฉพาะจุดนี้" (เช่น `packageManager: "yarn@3.6.0"` หรือ
`"pnpm@8.6.0"` ต้นฉบับปฏิเสธ ส่วน build ใหม่ทำงานต่อ) และ `npm run verify` ยอมให้โมดูล 438 ต่างจากต้นฉบับแค่ฟิลด์นั้น
(รวมถึงโมดูล 6 ที่ไม่มี `OneTimePasswordError` และชื่อฟังก์ชันที่ mangle เปลี่ยน ตามหัวข้อด้านล่าง)

### การตัดคำสั่ง login / logout / publish / owner / team / tag / access

ตัดด้วยกฎ `REMOVED_COMMANDS` / `SKIPPED_MODULES` ใน `scripts/extract.mjs` ทุกกฎต้อง match พอดี 1 ครั้งไม่งั้น extract หยุด
และท้ายสุดมี audit ว่าไม่มีโมดูลที่ emit ออกมายัง `require()` โมดูลที่ตัดไป

| ส่วนที่ตัด | โมดูลเดิม | ผลต่อการใช้งาน |
| --- | --- | --- |
| `yarn access` | 480 | พิมพ์ `error The access command has been removed from this build.` แล้วจบด้วย exit 1 |
| `yarn login` | 97 | เหมือนกัน (`The login command …`) — flow ถาม username/password และ `getToken()` ที่คำสั่งอื่นใช้ขอ token แบบ interactive ถูกตัดไปด้วย |
| `yarn logout` | 491 | เหมือนกัน |
| `yarn owner` | 494 | เหมือนกัน |
| `yarn publish` | 496 | เหมือนกัน — การเผยแพร่แพ็กเกจขึ้น registry ทำจาก yarn build นี้ไม่ได้แล้ว (ใช้ `npm publish` แทน) |
| `yarn tag` | 297 | เหมือนกัน — รวมถึง `tag.getName()` ที่ `owner` ใช้ (owner ถูกตัดไปด้วย) |
| `yarn team` | 497 | เหมือนกัน |

stub ใช้กลไก `useless` ตัวเดียวกับที่ yarn ใช้กับ `dedupe` / `lockfile` / `prune` (โมดูล 479) จึงไม่แสดงใน
`yarn --help` และ `yarn <cmd> --help` แสดงหน้า help ของ stub (ว่าง) แทนที่จะรันคำสั่งจริง
ขนาดไฟล์ผลลัพธ์ (readable build ด้วย Rolldown) อยู่ที่ ~4,543 KB เทียบต้นฉบับ 5,196 KB

**OTP (one-time password) ถูกถอดออกทั้งหมดด้วย** หลังตัด `yarn login` แล้ว ไม่มีอะไรตั้งค่า OTP ได้จริง (`--otp`
เดิมเก็บลง `Config.otp` แต่ไม่มีโค้ดอ่านค่านี้แล้ว) กฎ `OTP:` ใน `REMOVALS` จึงตัดครบทุกจุด: branch ที่ถามรหัสและ
retry ใน `NpmRegistry` (84), header `npm-otp`, การแปลง 401+OTP challenge เป็น error ใน request manager (315),
`--otp` (504) และฟิลด์ `otp` ใน config (150), `BaseRegistry.setOtp` (514) และคลาส `OneTimePasswordError` (6)
ผลคือ registry ที่บังคับ OTP จะล้มด้วย error มาตรฐานของการยืนยันตัวตน ไม่มีการถาม รอ หรือ retry
`npm run test:otp` ยืนยันทั้งฝั่งลบ (ไม่ถาม ไม่ retry ไม่ส่ง header ไม่มี `setOtp`) และ `verify` ยอมให้โมดูล 6, 523, 524
ต่างจากต้นฉบับเฉพาะ key ที่หายไปนี้

สิ่งที่เปลี่ยนเมื่อเรียกใช้: `yarn <cmd> --otp <code>` (หลังคำสั่ง) ถูกเมินเงียบ ๆ เหมือน flag ที่คำสั่งนั้นไม่รู้จัก
แต่ `yarn --otp <code> <cmd>` (ก่อนคำสั่ง) เดิม option กิน `<code>` ไป ตอนนี้ `<code>` กลายเป็นชื่อคำสั่ง/สคริปต์
จึงควรลบ flag นี้ออกจากคำสั่งหรือสคริปต์เดิม

**`whoami` ไม่ได้ถูกแตะ** เพราะ yarn 1.22.22 ไม่มีคำสั่งนี้อยู่แล้ว (ไม่มีโมดูลและไม่มีในทะเบียนคำสั่ง)
พฤติกรรมเดิมจึงอยู่ครบ: ไม่รู้จักคำสั่ง ตกไปเป็น `yarn run whoami` และจบด้วย error แบบเดียวกับต้นฉบับ
`npm test` มี step `whoami` เทียบต้นฉบับกับ build ใหม่โดยตรงเพื่อยืนยันจุดนี้

**สิ่งที่ยังอยู่โดยตั้งใจ:**

- การยืนยันตัวตนด้วย `_authToken` / `_auth` / username+password ใน `.npmrc` / `.yarnrc` ไม่ได้แตะ
  จึงยัง install แพ็กเกจ private ได้ตามปกติ (เฉพาะ OTP ที่ไม่มีแล้ว)
- ข้อความในพจนานุกรมภาษา (โมดูล 523) ของคำสั่งที่ตัดไปยังอยู่เพราะเป็นตารางข้อความร่วมของทั้งโปรแกรม
  โค้ดที่เหลือไม่ได้เรียกใช้แล้ว (รวม `npmOneTimePassword`)
- โค้ดที่ใช้ร่วมอย่าง `pack` (คำสั่ง `yarn pack` ยังอยู่), `NpmRegistry.request` ฯลฯ ไม่ได้ถูกลบ

`npm test` มีเคสความต่างที่ตั้งใจยืนยันว่า build ใหม่พิมพ์ข้อความถอดออกและ exit 1 ครบทั้ง 7 คำสั่ง และ `--help`
ไม่แสดงรายชื่อทั้ง 7 คำสั่ง ส่วนคำสั่งต้นฉบับไม่ได้ถูกนำมารันในเคสนี้เพราะหลายคำสั่งจะถามข้อมูลหรือคุยกับ registry

### คำสั่งใหม่: yarn dlx

`yarn dlx <pkg[@version]> [bin] [...args]` รัน binary ของแพ็กเกจโดยไม่เพิ่มลงโปรเจกต์ (เทียบเท่า `npx`
หรือ `yarn dlx` ของ Yarn 2+) yarn 1.22.22 ไม่มีคำสั่งนี้ เดิมจะตกไปเป็น `yarn run dlx` แล้ว error

- ติดตั้งแพ็กเกจลง global folder ด้วยโค้ดเดียวกับ `yarn global add` (เหมือน `yarn create`) แล้วรัน bin จาก bin folder
  ของ global prefix ด้วย cwd ของโปรเจกต์เดิมและ environment แบบ lifecycle script
- global folder ทำหน้าที่เป็น cache: รันซ้ำแพ็กเกจเดิมเร็ว และไม่มีอะไรถูกเขียนลงโปรเจกต์
- ไม่ระบุ `bin` ได้ถ้าแพ็กเกจมี bin เดียว (หรือ bin เป็น string) ถ้ามีหลายตัวจะแจ้งรายชื่อให้เลือก
- bin ที่ไม่รู้จักได้ error สั้น ๆ (`Binary "x" not found ...`) ไม่ใช่ stack trace
- บน Windows ต่อบรรทัดคำสั่งแล้วรันผ่าน cmd.exe แบบเดียวกับ `yarn create`
- `npm test` มีเคสยืนยันว่า build ใหม่รัน bin ได้จริงและต้นฉบับไม่รู้จักคำสั่ง

### Deprecation warning บน Node 24

Node 24 พิมพ์ warning 2 ตัวจากโค้ดของ yarn 1.x เอง yarn ตัวทางการ (1.22.22 จาก npm) พิมพ์เหมือนกันทุกประการ
build นี้แก้ที่โค้ด ไม่ได้ดักหรือซ่อน warning (ไม่มีการแตะ `process.emitWarning`) ผมรันคำสั่ง 26 แบบ (`add`, `install`,
`outdated`, `info`, `audit`, `global add`, `create` ฯลฯ) บน Node 24 โดยเปิด `--trace-deprecation` ไม่เหลือรหัส DEP ใดเลย

| รหัส | ที่มา | วิธีแก้ |
| --- | --- | --- |
| `DEP0190` `spawn(..., { shell: true })` พร้อม args | `yarn create <ชื่อ> <args>` (โมดูล 483) | เรียกโปรแกรมโดยไม่ผ่าน shell อาร์กิวเมนต์ไปถึงโปรแกรมตามที่พิมพ์ เดิม shell แยกคำและตีความซ้ำ (`"two words"` กลายเป็นสองอาร์กิวเมนต์ และ `;` เริ่มคำสั่งใหม่) บน Windows ยังต้องใช้ cmd.exe กับไฟล์ `.cmd` จึงต่อบรรทัดคำสั่งเองแบบที่ Node เคยทำและไม่ส่ง args แยก (ไม่ได้ทดสอบบน Windows) |
| `DEP0169` `url.parse()` | เรียกกระจายอยู่ทั้งในโค้ด yarn และไลบรารีที่ฝังใน bundle (19 โมดูลใช้โมดูล `url`) | ทุก `require("url")` ชี้ไปที่ `shims/url.js` (ดูด้านล่าง) |

`url.parse()`, `url.resolve()`, `url.resolveObject()` และ `url.format(<string>)` ของ Node เรียกฟังก์ชัน wrapper ตัวเดียวกัน
ภายใน และตัวที่ถูกติดธงคือ wrapper นั้น ส่วน parser จริง (คลาส `Url`) ไม่ถูกติดธง `shims/url.js` เขียนสี่ฟังก์ชันนี้ตามนิยามของ Node
โดยเรียกคลาส `Url` ตรง ๆ ผลลัพธ์จึงมาจาก parser ตัวเดิม `npm run test:url` เทียบกับของ Node ทุกกรณี
(parse 520, resolve 578, resolveObject 576, format 101 รายการ รวมตัวอย่างมาตรฐานของ RFC 3986) และตรวจว่าไม่มี DEP0169
โดยรันแต่ละจุดในโปรเซสของตัวเอง เพราะ Node พิมพ์แต่ละรหัสครั้งเดียวต่อโปรเซส

สิ่งที่ **ไม่ได้ทำ**: ไม่ได้ย้าย yarn ไปใช้ WHATWG URL เพราะ yarn ต้องอ่านรูปแบบที่ WHATWG ไม่รับ (`git@host:user/repo.git`,
path สัมพัทธ์, `file:` แบบย่อ) และไลบรารีที่ฝังอยู่ (request, tough-cookie ฯลฯ) พึ่งรูปแบบผลลัพธ์ของ parser เดิม
legacy parser จึงยังเป็นตัวที่ใช้อยู่ และเมธอดอินสแตนซ์ `Url#resolve()` ซึ่งยังเรียก wrapper ที่ติดธง ไม่มีโค้ดไหนใน bundle ใช้
(ตรวจด้วย `--trace-deprecation`)

- `DEP0170` (URL ที่พอร์ตไม่ถูกต้อง เช่น `http://a.com:abc/`) เป็น warning ของ parser เอง ไม่ถูกแตะ
  ถ้า yarn อ่าน URL แบบนั้นจะเห็นเหมือนต้นฉบับ
- ถ้า Node รุ่นถัดไปเพิ่ม deprecation ใหม่ที่โค้ดของ yarn ไปชน มันจะแสดงให้เห็น และ `npm test` จะล้มพร้อมบอกรหัส
- ถ้าติดตั้ง yarn ไว้ใต้ `node_modules` Node ไม่เตือน DEP0169 ให้อยู่แล้ว (Node เตือนเฉพาะโค้ดนอก `node_modules`)

### ระบบกรอง os / cpu / libc

**ปัญหา:** แพ็กเกจอย่าง esbuild, rolldown, rollup, sharp, `@swc/core`, lightningcss มี `optionalDependencies` หนึ่งตัวต่อหนึ่งแพลตฟอร์ม
(`@esbuild/linux-x64`, `@esbuild/darwin-arm64`, ...) yarn 1 ดาวน์โหลดทุกตัวลง cache ก่อน แล้วค่อยตัดตัวที่ไม่เข้ากับเครื่องทิ้งตอนลิงก์
เพราะ `yarn.lock` ไม่เก็บ `os`/`cpu` จึงรู้ได้หลังดาวน์โหลดเท่านั้น นอกจากนั้น yarn 1 ไม่รู้จักฟิลด์ `libc` เลย
จึงลิงก์ทั้งตัว `-gnu` และ `-musl` ลง `node_modules` พร้อมกัน

**วิธีแก้:** ก่อนขั้นดาวน์โหลด `features/platform-filter.js` ตัดสินใจว่าแพ็กเกจ optional ตัวไหนใช้กับเครื่องนี้ไม่ได้ แล้วไม่โหลดตัวนั้น
(ตั้งธง `ignore`/`incompatible` ชุดเดียวกับที่ yarn ตั้งเองตอนเช็กความเข้ากันได้ ผลหลังจากนั้นจึงเหมือนเดิม) ข้อมูลแพลตฟอร์มมาจาก
(1) `os`/`cpu` ใน manifest เมื่อ resolve จาก registry (2) ไฟล์ `.platform-info.json` ใน global folder (`~/.config/yarn/global`) ที่จำผลไว้
(3) document รายเวอร์ชันจาก registry (`GET /<ชื่อ>/<เวอร์ชัน>` ~2 KB ซึ่งมี `libc` ต่างจาก packument แบบย่อที่ yarn ขอ) และเพิ่มการเช็ก `libc`
ในขั้นตรวจความเข้ากันได้ (เฉพาะแพ็กเกจ optional)

**ผลที่วัดได้** (registry จริง, Linux x64 glibc):

| โปรเจกต์ | tarball ใน cache | ขนาด cache | `node_modules` | เวลา |
| --- | --- | --- | --- | --- |
| esbuild 0.25.0 + rolldown 1.0.0-beta.9 + rollup 4.40.0 | 71 → 16 | 673 MB → 58 MB | 51 MB → 33 MB | 8 วิ → 4 วิ |
| sharp 0.34.1 + `@swc/core` 1.11.21 + lightningcss 1.29.3 | 55 → 19 | 932 MB → 99 MB | 154 MB → 72 MB | 9 วิ → 3 วิ |

`yarn.lock` เหมือนต้นฉบับทุกไบต์ และ `node_modules` ต่างจากเดิมแค่ตัวแปร musl ที่ไม่ได้ใช้ (เช่น `@rollup/rollup-linux-x64-musl`,
`@img/sharp-libvips-linuxmusl-x64`) sharp, `@swc/core`, lightningcss ใช้งานได้จริง ตัวเลขขึ้นกับเวอร์ชันและเครื่อง

**ความปลอดภัย (ไม่เดา ไม่แน่ใจก็โหลดตามเดิม):**

- ข้ามเฉพาะแพ็กเกจ optional ที่มาจาก registry แบบ tarball แพ็กเกจที่จำเป็นไม่แตะ (ยัง error เหมือนเดิมเมื่อไม่เข้ากัน)
- แพ็กเกจที่อยู่ใต้ parent ที่ถูกข้ามจะไม่ถูกโหลดด้วย (yarn ไม่ติดตั้ง optional dependency ของแพ็กเกจที่ถูกข้ามอยู่แล้ว)
  แต่จะข้ามก็ต่อเมื่อ **ทุก** parent ถูกข้าม ถ้าใช้ร่วมกับ parent ที่ยังอยู่ก็โหลดตามเดิม และถ้าจับคู่ pattern กับ parent ไม่ได้ก็ไม่ข้าม
- ถ้าตอบไม่ได้ (registry ไม่มี endpoint รายเวอร์ชัน, ไม่มีสิทธิ์, เครือข่ายมีปัญหา) จะโหลดตามเดิม ตัวเช็กหลังโหลดยังกรอง `node_modules` ให้ถูก
- ไม่ข้ามแพ็กเกจที่อยู่ใน cache อยู่แล้ว และชื่อ libc ที่ไม่ใช่ `glibc`/`musl` จะไม่ถูกใช้ตัดสิน
- ปิดได้: `--ignore-platform` (ติดตั้งทุกแพลตฟอร์มเหมือนเดิม), `yarn config set platform-filter false` หรือ `YARN_PLATFORM_FILTER=false`
- เมื่อตั้ง `yarn-offline-mirror` จะไม่ข้ามการโหลด เพราะ mirror ต้องมีครบทุกแพลตฟอร์ม

**สิ่งที่เปลี่ยนให้เห็น:**

- เมื่อมีการข้าม จะมีบรรทัด `info Skipped downloading N optional packages built for other platforms (this machine: linux x64 glibc).`
  (yarn ตัวต้นฉบับเงียบ) ใช้ `--verbose` ดูรายชื่อและเหตุผล
- กรณีมี lockfile และ cache เย็น ครั้งแรกจะขอ document รายเวอร์ชันชิ้นละ ~2 KB ต่อแพ็กเกจ optional (ตัวอย่างข้างบน 64 ชิ้น ~130 KB
  แทนการโหลด 55 tarball) ครั้งต่อไปไม่ขออีก ข้อมูลเป็นของเวอร์ชันที่เผยแพร่แล้ว (immutable) จึงเก็บใน global folder
  และรอด `yarn cache clean` ได้ (ไฟล์เดิมใน cache ยังถูกอ่านอยู่) จำกัดไว้ 5,000 entries และเขียนเฉพาะเมื่อมีข้อมูลใหม่
  แพ็กเกจที่ parent ถูกข้ามจะไม่ถูกถามด้วย (ถามเฉพาะที่ยังติดตั้งได้จริงหลังตัดสินรอบแรกแล้ว)
- ถ้าต้องการติดตั้งให้แพลตฟอร์มอื่น (เช่น สร้าง Docker image บน macOS) ใช้ `--ignore-platform` เหมือนเดิม ยังไม่มีตัวเลือกระบุแพลตฟอร์มเป้าหมาย

## ผลการตรวจสอบ (Linux)

- `npm test` (ชุด offline 25 ขั้นตอน + 10 เคสความต่างที่ตั้งใจ), `npm run test:url`, `npm run test:platform` (10 สถานการณ์),
  `npm run test:otp` และ `npm run verify` ผ่านบน Node 18, 20, 22 และ 24 และบน Node 26.14.0
  (ชุด offline ครบ 25/25 ขั้นตอนและ 10/10 เคส บนเครื่อง Android/Termux ที่ fixture ใช้ shebang ของ node ตัวจริงแทน `/usr/bin/env`)
  ส่วน CI ใน `.github/workflows/ci.yml` รัน matrix บน Node 22/24/26 บน Linux/macOS และ Node 18/20 แยกเป็น job experimental เพราะ EOL
  พร้อม job Alpine, minify/mangle + sourcemap artifact และ online suite แบบ nightly/manual
  (รันบน GitHub Actions ครั้งแรก 18 ธ.ค. 2026 ผ่านครบทุก job ที่รัน: Alpine, Windows, macOS/Linux ทุกรุ่น และ minify/mangle;
  online suite ถูกข้ามใน push ตามที่ออกแบบ)
  ส่วน `npm run test:online` (31 ขั้นตอน + 11 เคส; 30 ขั้นตอนบนเครื่องที่ไม่มี `/usr/bin/env` เพราะขั้น `create vite` ถูกข้าม)
  ผ่านบน Node 22 และ 24 ทั้ง build ปกติ, `--minify` และ `--mangle`
  โดยเทียบ exit code, stdout, stderr, `yarn.lock`, `package.json` และโครงไฟล์ใน `node_modules` กับของต้นฉบับ
  หลังสลับ bundler มาเป็น Rolldown + terser (readable/minify/mangle/sourcemap) และพอร์ต `verify` มาใช้ Rolldown
  ชุดเดียวกันผ่านครบอีกครั้งบน Node 26.15.1 (offline 25/25 ทั้งสามโหมด + online 30/30 บน Android/Termux)
- `npm run verify`: โหลดครบ 1,008 โมดูลโดยไม่มี error และรูปร่าง exports ตรงกัน 1,008/1,008 (ปกติ, `--minify` และ `--mangle`; ชื่อฟังก์ชันที่ terser ทิ้งในโหมด minify ถูกยกเว้นแบบเจาะจง และชื่อ `_NN` ที่ bundler เคยสร้างถูก normalize; โมดูล 438 ตั้งใจให้ไม่มีฟิลด์ `packageManager`;
  โมดูลของคำสั่งที่ตัดออก 7 ตัวไม่ถูก emit จึงไม่อยู่ในจำนวนนี้)
- ใช้งานได้ทั้งแบบติดตั้งผ่าน `npm install`, แบบไฟล์ `cli.js` ไฟล์เดียว และแบบ `yarn-path` ใน `.yarnrc`
- Node 24 พิมพ์ DeprecationWarning จากโค้ด yarn เอง (หัวข้อด้านบน) สคริปต์ทดสอบจึงตัดบรรทัดเหล่านั้นออกจากข้อความที่เทียบ
  แล้วตรวจแยกว่า build ใหม่ไม่พิมพ์ DeprecationWarning ในทุกขั้นตอน (บน Node 24 ต้นฉบับพิมพ์ DEP0169 และ DEP0190)
  และมีเคสที่ยืนยันว่า `yarn create` ส่งอาร์กิวเมนต์ถึงโปรแกรมตามที่พิมพ์ (ต้นฉบับส่งผ่าน shell)
- `npm run test:platform` รัน yarn ตัวต้นฉบับกับ build ใหม่บน registry จำลองที่เลียนแบบ npm (packument แบบย่อไม่มี `libc`) แล้วนับคำขอจริง:
  ไม่มี/มี lockfile, cache เย็น/อุ่น, `--ignore-platform`, ปิดด้วย config และ env, offline mirror, registry ที่ไม่มี endpoint รายเวอร์ชัน,
  แพ็กเกจจำเป็นที่ไม่เข้ากัน, รอบสองต้องเป็น no-op ("Already up-to-date") และ `yarn check --integrity` ต้องผ่าน
  เมื่อสลับให้ yarn ตัวต้นฉบับเป็น "build ใหม่" 4 สถานการณ์ล้ม ซึ่งยืนยันว่าเทสต์แยกความต่างได้จริง
- ชุดทดสอบแยกสถานะ global ของ yarn (`link`, `global`, `create`) ไว้ในโฟลเดอร์ชั่วคราวด้วย `FAKEROOTKEY` และ `PREFIX`
  จึงไม่แตะ `$HOME` หรือ `/usr/local` ของคุณ แม้รันเป็น root (ที่ yarn จะใช้ `/usr/local/share` แทน `$HOME`)

## ข้อจำกัด

- การทดสอบในเครื่องทำบน Linux (Node 18–24 และ 26) เป็นหลัก `.github/workflows/ci.yml` รัน matrix บน Linux และ macOS:
  Node 22/24/26 เป็น gate ส่วน 18/20 แยกเป็น job `test-legacy` แบบ experimental (`continue-on-error`) เพราะหมดอายุแล้ว
  พร้อม Alpine (musl), minify/mangle build, sourcemap artifact และ online suite แบบ nightly/manual
  ฝั่ง Windows (`yarn.cmd`, สาขา Windows ของ patch DEP0190 ใน `yarn create`) เป็น gate แล้วหลังผ่านติดกันหลาย run
  (เดิม informational และเจอบั๊ก path/`LOCALAPPDATA` ของเทสต์เองที่ CI จับได้) และ Node ต่ำกว่า 18 ยังไม่ได้ทดสอบ
  (`target` ตั้งเป็น `node12` ใน `build.mjs` ปรับได้, `engines` ใน `dist/package.json` ตามค่านั้น
  ส่วน `engines` ของโปรเจกต์คือ `>=18` เพราะโค้ดยังรันได้บน 18/20 แม้ CI จะไม่ gate)
- แพ็กเกจผลลัพธ์ยังใช้ชื่อและเวอร์ชัน `yarn@1.22.22` (และ `yarn --version` รายงาน 1.22.22 จาก manifest ที่ฝังใน bundle
  ซึ่ง build ไม่ได้แก้) ถ้าจะติดตั้งคู่กับ yarn จริงหรือ publish เอง ควรแก้ชื่อ/เวอร์ชันใน `dist/package.json` ก่อน
- `build:mangle` ใช้ terser เปลี่ยนชื่อตัวแปร (Rolldown scope-hoist โมดูลเข้า scope เดียวอยู่แล้ว
  และเปลี่ยนชื่อ symbol ที่ซ้อนกันด้วยเลขต่อท้ายแบบเดียวกับ esbuild) โดยตั้ง `keep_fnames`
  ให้ชื่อฟังก์ชันคงเดิมมากที่สุด แต่ฟังก์ชัน anonymous ที่ชื่อมาจาก inference บางตัวอาจเสียชื่อในโหมด
  minify (`verify` จึงยกเว้นเฉพาะจุดนั้นในโหมด minify/mangle)
  ขนาด mangle อยู่ที่ ~2.5 MB ใกล้เคียง esbuild
  เดิม (~2.4 MB) ส่วน readable build ของ Rolldown ตัดคอมเมนต์ส่วนใหญ่ทิ้งเหมือน esbuild (เล็กกว่าต้นฉบับ)
  CI gate ทั้ง smoke test และ `verify --mangle` ของ build นี้เหมือนเดิม
  ถ้าไม่แน่ใจให้ใช้ `build` หรือ `build:min`
- ระบบกรอง os/cpu/libc: เครื่องทดสอบในเครื่องเป็น glibc ส่วนฝั่ง musl มีทั้งหน่วยทดสอบกฎการจับคู่
  และ job Alpine ใน CI สำหรับรันจริงบน musl (ผลครั้งแรกขึ้นกับ CI run นั้น) และ registry ส่วนตัวที่ไม่มี
  endpoint รายเวอร์ชันจะได้พฤติกรรมเดิม (โหลดทั้งหมด) ซึ่งยังถูกต้อง
- dependencies ที่ฝังอยู่ใน bundle เป็นของ yarn 1.22.22 ตามต้นฉบับ ไม่ถูกอัปเดตตาม upstream:
  การ rebuild ด้วย Rolldown เปลี่ยนเครื่องมือรวมไฟล์เท่านั้น ไม่ได้ patch ช่องโหว่หรือบั๊กในไลบรารีที่ฝังอยู่
  สิ่งที่ระบุได้เกี่ยวกับ dependency เหล่านี้อยู่ใน `EMBEDDED-DEPENDENCIES.md` (สร้างใหม่ด้วย
  `node scripts/list-embedded-deps.mjs --write`) ใช้เป็นจุดเริ่มต้นเวลาไล่ security advisory
- นี่ไม่ใช่ build ทางการของ Yarn และไม่มี source map กลับไปที่ซอร์สต้นฉบับ
  (สร้างชั่วคราวเพื่อ debug ได้ด้วย `node build.mjs --sourcemap`)
- License: BSD-2-Clause ของ Yarn (ดู `LICENSE`)
