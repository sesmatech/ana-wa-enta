# أنا وإنت

تطبيق ويب عربي (RTL) بيعمل قراءة في العلاقة بين شخصين، من إجاباتهم هما الاتنين. كل واحد بيجاوب أسئلة لوحده، والقراءة بتظهر لما الاتنين يجاوبوا. كل الحساب بيحصل في المتصفح، والقراءات بتتحفظ على جهازك انت.

<p align="center">
  <img src="docs/screenshots/01-welcome.png" width="240" alt="شاشة البداية" />
  <img src="docs/screenshots/04-quiz.png" width="240" alt="شاشة الأسئلة" />
  <img src="docs/screenshots/06-result.png" width="240" alt="شاشة القراءة" />
</p>

## إيه اللي بيعمله

- كل واحد بيختار نوع العلاقة من ناحيته هو. لو الاتنين شايفينها حاجة واحدة، الأسئلة بتتظبط على النوع ده. ولو مختلفين، القراءة بتقول الاختلاف ده الأول، بلطف ومن غير ما تحمّل حد مسؤولية.
- كل واحد بيجاوب الأسئلة المشتركة اللي النوعين بيدعموها، عشان محدش يتسأل سؤال مالوش معنى بالنسبة له.
- القراءة بتطلع: أقرب حاجة بينكم، وأكتر حاجة محتاجة كلام، خريطة إجاباتكم محور بمحور، حاجات بتجمعكم، حاجات محتاجة كلام، و«روشتة» فيها حاجتين أو تلاتة عملية.
- تحت القراءة: «احفظ القراءة كصورة»، «حفظ PDF» (مستند A4)، و«ابعت القراءة دي للطرف التاني» بكود أو بلينك.
- **اللينك بيفتح عند الطرف التاني بالكود متكتوب.** يختار نوع علاقته ويجاوب على طول، من غير نسخ ولا لصق.
- **كل قراءة خلصتوها بتتسجل على الجهاز**، وتلاقوها في «قراءاتي» بنوع العلاقة والتاريخ وعدد الحاجات اللي بتتفقوا فيها، وتقدروا تفتحوها تاني أو تمسحوها.
- في قسم لوحده اسمه «الرمز والتراث»: البرج، العنصر، رقم الميلاد، والبرج الصيني.

<p align="center">
  <img src="docs/screenshots/02-type.png" width="200" alt="نوع العلاقة" />
  <img src="docs/screenshots/03-details.png" width="200" alt="بياناتك" />
  <img src="docs/screenshots/05-code.png" width="200" alt="الكود" />
  <img src="docs/screenshots/07-result-sections.png" width="200" alt="أقسام القراءة" />
  <img src="docs/screenshots/08-saved.png" width="200" alt="قراءاتي" />
</p>

## القراءة دي إيه، ومش إيه

- **القراءة كلها من إجاباتكم انتوا الاتنين.** مش من تاريخ الميلاد، ومش من الأسماء.
- **قسم «الرمز والتراث» رمز وتراث، مش جزء من القراءة.** البرج والعنصر ورقم الميلاد والبرج الصيني بيتعرضوا في قسم منفصل، ومش بيدخلوا في القراءة ولا في ترتيبها ولا في روشتتها. هو جزء من التراث اللي الناس بتحبه، وترفيه، وخلاص.
- **دي مش تشخيص.** القراءة وصف لإجاباتكم، مش حكم على علاقتكم ولا على حد فيكم.
- **مفيش نسبة نجاح ومفيش درجة.** مفيش «توافق 87%» ولا ترتيب. الاختلاف بيتعرض كحاجة تستاهل كلام، مش كخطأ.
- **مش بديل عن متخصص.** لو فيه ضيق شديد أو خطر، متخصص أو خط مساعدة بيساعد أكتر من أي تطبيق.
- **والتطبيق نفسه بيقولها.** على أول شاشة، وفي المستند المطبوع، وفي الصورة اللي بتتحفظ، مكتوب: «القراءة دي من إجاباتكم انتوا، مش تشخيص ومش بديل عن متخصص. ولو اللي بينكم أكبر من كده، متخصص هيساعد أكتر.»

## الخصوصية والتخزين

- **القراءات بتتحفظ على جهازك انت.** آخر 40 قراءة بتتسجل في مخزن المتصفح على الجهاز اللي بتستخدمه (`localStorage`)، ومحدش بيشوفها غيرك، لأن مفيش سيرفر أصلاً.
- **مفيش أي حاجة بتتبعت لأي سيرفر.** مفيش تحليلات، ولا تتبع، ولا كوكيز، ولا حساب.
- **اللينك بيشيل الكود في الجزء اللي بعد `#`.** الجزء ده مبيتبعتش للسيرفر اللي بيقدم الصفحة، ومبيظهرش في الـ referrer، وده اللي بيخلي اللينك يفتح عند الطرف التاني بالكود متكتوب. ومع كده، اللي معاه الكود أو اللينك يقدر يقرا الإجابات اللي جواه، فابعته للطرف التاني وبس.
- **مسح بيانات المتصفح أو تغيير الموبايل بيمسح النسخ المحفوظة.** الكود أو اللينك هو اللي بيحفظ نسخة في مكان تاني.
- **جوه صفحة الملف المستضافة (الفريم) التخزين بيكون مقفول**، لأن الصفحة sandboxed. التطبيق بيكمل شغل عادي في الجلسة دي، والقراءات بتتحفظ لما تفتح اللينك في تاب لوحده.
- **فيه «امسح» لكل قراءة، و«امسح كل القراءات» للمسح الكامل**، والمسح بيشيلها من الجهاز نهائي.

## الحساب

- **البرج**: من تاريخ الميلاد على تواريخ الأبراج الشائعة (ممكن تفرق يوم في بعض السنين). قسم الرمز والتراث بس.
- **العنصر**: من البرج، والتوافق من جدول العناصر التقليدي. قسم الرمز والتراث بس.
- **رقم الميلاد**: مجموع أرقام التاريخ كاملة، بينزل لرقم من 1 لـ9. قسم الرمز والتراث بس.
- **البرج الصيني**: السنة بتتغير في رأس السنة الصينية، والجدول في `src/logic/data.ts` بيغطي 1900 لـ2099، فالميلاد في يناير أو أول فبراير بيتحسب على السنة اللي قبلها. قسم الرمز والتراث بس.
- **الأسئلة**: لكل نوع علاقة مجموعة أسئلة، وبينهم سبعة أسئلة أساسية. القراءة بتتبني من الأسئلة المشتركة بس. الخطوة الواحدة بين الإجابتين بتخلي المحور «قريب» أو «محتاج كلام».
- **الأسماء** (اختياري، ومقفول من الأول): حساب الجُمّل العربي للحروف العربية، وقيم فيثاغورس للحروف اللاتينية. اختياري بالكامل.
- **الطالع وبرج القمر**: مش محسوبين. حسابهم الصح محتاج وقت ميلاد دقيق ومكان بإحداثياته وحساب فلكي مفصّل، والتطبيق بيعرض ملاحظة بده بدل أرقام تقريبية.

## التشغيل على جهازك

محتاج Node.js 18 أو أحدث.

```bash
npm install
npm run dev       # بيفتح على http://localhost:5173
```

ولو عايز النسخة المبنية:

```bash
npm run build     # بيطلع الموقع كله في dist/
npm run preview   # بيعرض dist/ على جهازك
```

مفيش أي إعداد تاني، ولا مفتاح API، ولا متغيرات بيئة.

## النشر على GitHub Pages

الموقع بيتبني وينشر لوحده مع كل push على `main`، عن طريق الـ workflow اللي في `.github/workflows/pages.yml`. الخطوات أول مرة:

1. اعمل ريبو على GitHub وارفع الملفات عليه (الفرع `main`).
2. من الريبو: **Settings → Pages**، وتحت **Build and deployment** اختار **Source: GitHub Actions**.
3. أي push على `main` بعد كده بيبني الموقع وينشره. تقدر تشغّله بإيدك من تبويب **Actions → Deploy to GitHub Pages → Run workflow**.

اللينك بيطلع على شكل `https://USERNAME.github.io/ana-wa-enta/`.

المسارات في `vite.config.ts` نسبية (`base: './'`)، فالبناء نفسه بيشتغل على project page زي `/ana-wa-enta/`، وعلى user page، وعلى دومين خاص، ومن غير ما تغيّر أي حاجة لو غيّرت اسم الريبو. لو بتفضّل مسارات مطلقة، حط `base: '/ana-wa-enta/'` وخليها متطابقة مع اسم الريبو.

### الطريقة اليدوية (فرع gh-pages)

لو مش عايز تستخدم GitHub Actions، أو عايز ترفع نسخة مبنية بإيدك:

```bash
npm run deploy
```

الأمر ده بيبني الموقع وبعدين يرفعه على فرع `gh-pages` جوه نفس الريبو (بيستخدم حزمة `gh-pages` اللي بتتنزل مع `npm install`، وبيحتاج إن `origin` يكون متظبط).

وبعدها من **Settings → Pages** اختار **Source: Deploy from a branch**، والفرع `gh-pages`، والمجلد `/ (root)`.

الملف `public/.nojekyll` بيتنقل لـ `dist` مع البناء، فمجلدات زي `assets` مش هتتجاهل على الفرع ده.

## Firebase — لتخزين البيانات بس

**مش للاستضافة.** الموقع بيتنشر من GitHub Pages، وفايربيز هنا لمشروع بيانات بس.

القراءات في النسخة دي بتتخزن على الجهاز بس (`localStorage`)، ومفيش أي كود فايربيز فيها، فالتطبيق شغال تمام من غيره. القسم ده استعداد للمرحلة اللي بعدها، لو البيانات هتتخزن في مكان مشترك بين الأجهزة.

### إنشاء المشروع

1. من [console.firebase.google.com](https://console.firebase.google.com) اعمل مشروع جديد بالاسم `ana-w-enta`.
2. جوه المشروع، من **Build → Firestore Database** اعمل قاعدة بيانات. اختار المكان الأقرب لك، وابدأ في **Production mode** (يعني مقفولة من الأول).
3. من **Project settings → Your apps** ضيف تطبيق ويب، وهيديك كائن إعدادات شكله كده:

```js
const firebaseConfig = {
  apiKey: "…",
  authDomain: "….firebaseapp.com",
  projectId: "ana-w-enta",
  storageBucket: "….appspot.com",
  messagingSenderId: "…",
  appId: "…"
};
```

**الإعدادات دي مش سر.** الكائن ده بيبان في أي تطبيق ويب منشور، ووجوده مع حد مش بيخلي حد يقرا بياناتك. اللي بيحمي البيانات هو الـ security rules، مش إخفاء الإعدادات. اللي **مش** ينفع يتحط في الريبو أبدًا هو حاجة زي service account JSON أو مفاتيح الـ Admin SDK، ودي أسرار بجد.

**مكان الكائن**: في ملف تهيئة فايربيز اللي طبقة البيانات بتحطه في الكود. النسخة الحالية من التطبيق مفيهاش الملف ده لأنها مش بتستخدم فايربيز، فالمكان هيتحدد لما الطبقة تتحط. الكائن نفسه بيتحط زي ما هو، ومفيش داعي تخزنه في مكان سري.

**معرّف المشروع**: الـ project id هو اللي فايربيز بيطلعه، ولو الاسم `ana-w-enta` مش متاح ممكن يزود عليه حاجة. اللي يهم هو اللي مكتوب في الـ console، وهو نفس اللي في `projectId` جوه الإعدادات. حطه في `.firebaserc` (انسخ `.firebaserc.example` وغيّر القيمة)، وده المكان الوحيد في الريبو اللي بيتحط فيه معرّف مشروع.

### القواعد (لازم تتنشر قبل أي تخزين)

الملف `firestore.rules` في الريبو بيقفل كل حاجة:

```
match /{document=**} {
  allow read, write: if false;
}
```

انشره الأول، قبل أي كتابة:

```bash
npm install -g firebase-tools
firebase login
firebase use --add          # اختار مشروع ana-w-enta
firebase deploy --only firestore:rules
```

بالقواعد دي محدش يقدر يقرا ولا يكتب أي حاجة من المتصفح. لما طبقة البيانات تتحط، هتيجي معاها المجموعات اللي بتكتب فيها، وكل مجموعة محتاجة قاعدة ضيقة ليها في نفس الملف: مين يقرا، مين يكتب، وإيه الحقول والأحجام المسموحة. الملف فيه مثال معلّق يوضح الشكل، مش نسخة تتلصق زي ما هي. ولو فتحت المجموعات قبل ما تحط قواعدها، البيانات بتتحط مفتوحة للكل.

## هيكل المشروع

| الملف | إيه اللي فيه |
| --- | --- |
| `src/App.tsx` | الواجهة كلها: البداية، نوع العلاقة، البيانات، الأسئلة، الكود، القراءة |
| `src/PrintDoc.tsx` | مستند A4 اللي بيطلع من «حفظ PDF» |
| `src/logic/data.ts` | الأبراج والعناصر والأرقام والحيوانات الصينية، نصوص الشرح، الأسئلة، وجدول رأس السنة الصينية |
| `src/logic/score.ts` | البرج من التاريخ، رقم الميلاد، البرج الصيني، حساب الجُمّل، وتجميع النتيجة |
| `src/logic/reading.ts` | بناء القراءة من إجابتي الطرفين |
| `src/logic/card.ts` | رسم «القراءة كصورة» |
| `src/logic/code.ts` | ترميز وفك الكود اللي بينقل الإجابات |
| `src/logic/storage.ts` | حفظ القراءات على الجهاز، ومسحها |
| `src/style.css` | التنسيق (الألوان والخطوط والحركة) |
| `src/brand/wordmark.tsx` | الشعار، مرسوم كـ SVG |
| `src/filekit.tsx` | بديل محلي صغير لمكونات الصفحة اللي التطبيق بيستخدمها (شوف تحت) |
| `public/.nojekyll` | بيمنع GitHub Pages من تجاهل مجلدات معينة |
| `.github/workflows/pages.yml` | بيبني الموقع وينشره على GitHub Pages مع كل push على `main` |
| `firestore.rules` | قواعد فايربيز، مقفولة من الأول |
| `firebase.json` | بيربط النشر بقواعد Firestore بس، مفيهوش استضافة |
| `docs/screenshots/` | صور التطبيق اللي في الـ README |

## ملاحظات على الكود

- التطبيق اتكتب في الأصل على مكتبة مكونات صفحات اسمها `@instinct/files` (وهي مش منشورة). المشروع هنا فيه بديل محلي صغير في `src/filekit.tsx` بيعمل نفس الأربع مكونات اللي التطبيق بيستخدمها (`FileRouter`, `FileCard`, `Group`, `Closing`) بنفس الـ markup والـ classes، فالملفات الأصلية زي ما هي بالحرف. الربط بينهم سطر واحد: alias في `vite.config.ts`، ونفس المسار في `tsconfig.json`. لو حطيت المكتبة الكاملة، غيّر الـ alias وامسح `src/filekit.tsx`.
- الخطوط: النسخة المنشورة في الأصل كانت بتستخدم خطوط مرخّصة (KMR Melange Grotesk وAime) مش جزء من المشروع. هنا التطبيق بيقع على خطوط عربية من النظام (`Noto Sans Arabic` و`Noto Naskh Arabic`)، فالشكل قريب ومش نسخة طبق الأصل.
- مفيش أي مفاتيح، ولا كلمات سر، ولا مسارات محلية، ولا حاجة مربوطة بحساب حد.

## الرخصة

MIT — شوف [LICENSE](LICENSE). © 2026 Hussein Bannona.

---

# أنا وإنت — English

An Arabic (RTL) web app that reads a relationship from the two people's own answers. Each person answers the questions alone, and the reading appears once both have answered. Everything is computed in the browser, and readings are saved on your own device.

## What it does

- Each person picks what the relationship is from their own side. If the two answers differ, the reading says so first, plainly and without blaming anyone.
- Each person answers the questions both descriptions support, so nobody is asked something that doesn't apply to them.
- The reading shows the closest ground between them, the one thing that most needs talking about, a per-topic map of the answers, what they share, what needs talking about, and a short prescription of two or three practical steps.
- Below it: save the reading as an image, save as an A4 PDF, or send the reading to the other person as a code or a link.
- **The link opens on the other person's device with the code already in place.** They pick their own side of the relationship and answer straight away, with nothing to copy or paste.
- **Every reading you finish is saved on the device**, and listed under «قراءاتي» (my readings) with the relationship type, the date and how much you agreed on, where you can open it again or delete it.
- A separate section, "الرمز والتراث" (symbol and heritage), shows each person's sign, element, birth number and Chinese year animal.

## What the reading is, and what it is not

- **The reading comes only from the two people's answers.** Not from birth dates, not from names.
- **The sign / element / birth number / Chinese animal section is symbolism and heritage. It is not part of the reading** and does not change it. It sits in its own section, and it is there because people enjoy it.
- **It is not a diagnosis.** The reading describes answers, not people.
- **There is no score and no percentage.** Differences are shown as something worth talking about, not as a fault.
- **It is not a substitute for a professional.** If something is heavy or unsafe, a professional or a helpline helps more than any app.
- **The app says this itself.** On its first screen, in the printed document and in the saved image: "This reading comes from your answers. It is not a diagnosis, and it is not a substitute for a specialist. And if what is between you is bigger than that, a specialist will help more."

## Privacy and storage

- **Readings are saved on your own device.** The last 40 readings go into the browser's local storage on the device you are using (`localStorage`), and nobody else sees them, because there is no server at all.
- **Nothing is sent to any server.** No analytics, no tracking, no cookies, no account.
- **The link carries the code in the part after `#`.** That part is never sent to the server that serves the page and never appears in a referrer, which is what lets the link open with the code already filled in. Even so, anyone holding the code or the link can read the answers inside it, so send it to the other person and nobody else.
- **Clearing browser data or changing phone removes the saved copies.** The code or the link is what keeps a copy somewhere else.
- **Inside the hosted File page (the frame) storage is blocked**, because that page is sandboxed. The app keeps working for that session, and readings are saved once the link is opened in its own tab.
- **There is a delete button on each reading, and a delete-all.** Deleting removes them from the device.

## Run it

Requires Node.js 18 or newer.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # writes the production site to dist/
npm run preview   # serves dist/ locally
```

No API keys, no environment variables, no other setup.

## Deploy to GitHub Pages

The site builds and deploys itself on every push to `main`, using `.github/workflows/pages.yml`. First time:

1. Create the repo on GitHub and push these files to `main`.
2. In the repo: **Settings → Pages**, and under **Build and deployment** set **Source: GitHub Actions**.
3. Every push to `main` then builds and deploys. You can also run it by hand from **Actions → Deploy to GitHub Pages → Run workflow**.

The site lands at `https://USERNAME.github.io/ana-wa-enta/`.

Asset paths in `vite.config.ts` are relative (`base: './'`), so the same build works on a project page such as `/ana-wa-enta/`, on a user page, on a custom domain, and if you rename the repo. If you would rather use absolute URLs, set `base: '/ana-wa-enta/'` and keep it in step with the repo name.

### The manual route (a gh-pages branch)

If you would rather not use GitHub Actions, or you want to publish a build you made yourself:

```bash
npm run deploy
```

That builds the site and pushes it to a `gh-pages` branch in the same repo. It uses the `gh-pages` package that `npm install` already brings in, and it needs `origin` set up.

Then in **Settings → Pages** choose **Source: Deploy from a branch**, branch `gh-pages`, folder `/ (root)`.

`public/.nojekyll` is copied into `dist` by the build, so folders like `assets` are not ignored on a branch deploy.

## Firebase — for data only

**Not for hosting.** The site is served by GitHub Pages; Firebase is here for the data project only.

Readings in this version are stored on the device only (`localStorage`), and there is no Firebase code in it, so the app runs fine without Firebase. This section is preparation for a later stage, if data is ever to be shared between devices.

### Create the project

1. At [console.firebase.google.com](https://console.firebase.google.com), create a project named `ana-w-enta`.
2. In the project, open **Build → Firestore Database** and create a database. Pick the region closest to you, and start in **Production mode** (locked down).
3. In **Project settings → Your apps**, add a web app. It gives you a config object like this:

```js
const firebaseConfig = {
  apiKey: "…",
  authDomain: "….firebaseapp.com",
  projectId: "ana-w-enta",
  storageBucket: "….appspot.com",
  messagingSenderId: "…",
  appId: "…"
};
```

**That config is not a secret.** It is visible in any deployed web app, and having it does not let anyone read your data. What protects the data is the security rules, not hiding the config. What must **never** go into the repo is something like a service account JSON or Admin SDK key. Those are real secrets.

**Where it goes:** in the Firebase init file that the data layer adds to the code. This version of the app has no such file because it does not use Firebase, so the path is set when that layer lands. The object itself is pasted as it is, and there is no need to store it somewhere private.

**The project id** is whatever Firebase shows, and if `ana-w-enta` is taken it may carry a suffix. What matters is the id in the console, the same one in `projectId` inside the config. Put it in `.firebaserc` (copy `.firebaserc.example` and change the value); that is the only place in the repo a project id goes.

### Rules (publish them before anything is stored)

`firestore.rules` in the repo closes everything:

```
match /{document=**} {
  allow read, write: if false;
}
```

Publish it first, before any write:

```bash
npm install -g firebase-tools
firebase login
firebase use --add          # pick the ana-w-enta project
firebase deploy --only firestore:rules
```

With these rules nobody can read or write anything from a browser. When the data layer lands it comes with the collections it writes, and each one needs its own narrow rule in the same file: who may read, who may write, which fields and sizes are allowed. The file carries a commented pattern that shows the shape, not a copy-paste rule. Opening collections before their rules are in place is what leaves data open.

## Notes on the code

- The app was written against a page component kit called `@instinct/files`, which is not published. This repo includes a small local stand-in, `src/filekit.tsx`, that provides the four components the app uses (`FileRouter`, `FileCard`, `Group`, `Closing`) with the same markup and class names, so the app's own source files are untouched. The only link between them is the `@instinct/files` alias in `vite.config.ts` and the matching path in `tsconfig.json`.
- The originally hosted version used licensed fonts (KMR Melange Grotesk, Aime) that are not part of this project. Here the app falls back to system Arabic fonts, so it looks close but not identical.
- No keys, no credentials, no local paths, nothing tied to any account.

## License

MIT, see [LICENSE](LICENSE). © 2026 Hussein Bannona.
