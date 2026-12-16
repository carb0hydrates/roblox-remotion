# Roblox Remotion — Конвейер 3D Roblox Shorts (`9:16`)

Готовый конструктор для сборки и рендера вертикальных **3D Roblox Shorts (`1080×1920`, `30 fps`, `45–60 сек`)** в **Remotion + Three.js** с озвучкой **Kokoro TTS (`am_adam` — гелиевый ускоренный голос)**, панорамными облачными скайбоксами (день / ночь / закат) и шумовыми PBR-материалами.

---

## Быстрый старт (как собрать новый ролик из промпта)

В проекте записан локальный скилл [`.agents/skills/roblox-short-factory/SKILL.md`](.agents/skills/roblox-short-factory/SKILL.md) и правила [`AGENTS.md`](AGENTS.md). Просто напиши идею/закон для нового ролика, например:
> *"Сделай Short: In this town, каждому при рождении выдают 100 шагов в день — если шаги кончатся, ты замерзаешь до рассвета. Добавь локацию ночной спальни и школьного коридора."*

Агент сам:
1. Напишет сценарий в `stories/<slug>.json` (16–20 фраз, 45–60 сек).
2. Озвучит его голосом **`am_adam` (гелиевый + ускоренный)** через `scripts/generate-kokoro-tts.py` → `public/soundtrack.wav` + `public/kokoro-cues.json`.
3. Соберёт персонажей как конструктор через `<RobloxSeedCharacter />` (тело + причёска + эмоция + поза).
4. Использует `RobloxTown` или создаст новую 3D-локацию в `src/locations/` с `<RobloxSkybox />` и `<NoiseMaterial />`.
5. Проверит ключевые кадры (`remotion still`) и отрендерит финальный `.mp4`.

---

## Команды

```powershell
# 1. Сгенерировать озвучку (am_adam, гелиевый pitch_factor=1.35, base_speed=1.02) + SFX + субтитры
python scripts/generate-kokoro-tts.py --script stories/smile-law.json

# 2. Открыть интерактивное превью в Remotion Studio
npm.cmd run dev

# 3. Проверить TypeScript
npm.cmd run typecheck

# 4. Отрендерить контрольный кадр PNG
npx.cmd remotion still src/index.ts SmileLawShort out/preview.png --frame=90 --gl=angle

# 5. Отрендерить финальное видео 9:16 @ 30fps
npx.cmd remotion render src/index.ts SmileLawShort out/in-this-town-smile-law.mp4 --gl=angle --concurrency=4
```

---

## Озвучка (Kokoro TTS — `am_adam` Helium)

| Параметр | Значение по умолчанию | Описание |
| :--- | :--- | :--- |
| `voice` | `am_adam` | Локальная модель `models/kokoro-v1.0.onnx` |
| `--base-speed` | `1.02` | Базовая скорость речи до ресемплинга |
| `--pitch-factor` | `1.35` | Подъём тона (`+5.2` полутона, гелиевый «бурундук» без потери чёткости) + ускорение |

Подстроить высоту/скорость можно флагами:
```powershell
python scripts/generate-kokoro-tts.py --script stories/smile-law.json --pitch-factor 1.38 --base-speed 1.04
```

---

## Что нового (GitHub Actions, ИИ-модели, 18 локаций и счётчики)

- **Анти-повтор и ротация жанров в GitHub Actions**: [`scripts/generate-daily-story.mjs`](scripts/generate-daily-story.mjs) ведёт историю в [`stories/history.json`](stories/history.json) и чередует 6 жанров (`scp_containment`, `celestial_war`, `cyber_sci_fi`, `abyss_fantasy`, `superhero_clash`, `teen_outsmart`), чтобы подряд идущие ролики не повторяли жанр, стартовую локацию и актёров. В [`.github/workflows/daily-reels.yml`](.github/workflows/daily-reels.yml) добавлены ручные параметры запуска (`genre`, `start_location`, `force_nonhuman`) и авто-коммит `stories/history.json` (`[skip ci]`), который также не даёт GitHub отключать `cron` за неактивность.
- **ИИ-конструктор персонажей и скруглённые руки-сквирклы**:
  - В [`RobloxSeedCharacter.tsx`](src/components/RobloxSeedCharacter.tsx) добавлены мягкие руки-сквирклы (`RoundedBoxGeometry`), вариации роста людей (`heightScale`), поддержка 26 шляп (`hatPath`) и уникальных сидов массовки (`bgSeedBase`) для каждого ролика.
  - В [`CustomCharacterRig.tsx`](src/components/CustomCharacterRig.tsx) добавлены архетипы `scp_anomaly` и `cyborg` (в дополнение к `angel`, `demon`, `robot`, `shadow_entity`, `beast`, `superhero`), а Gemini может задавать собственный `customAnatomy` (крылья, нимб, рога, когти, несколько глаз, щупальца, плащ, кольцо ауры, ошейник сдерживания и пропорции).
- **18 3D-локаций, модульные пропы и числа над головой**:
  - В [`DynamicStoryShort.tsx`](src/scenes/DynamicStoryShort.tsx) и [`scripts/location-presets.mjs`](scripts/location-presets.mjs) подключены все **18 локаций**, включая 3 новые: `SCPContainmentLab`, `CyberNeonArena` и `ShadowForest`.
  - Добавлены [`ModularSceneProps.tsx`](src/components/ModularSceneProps.tsx) (порталы, капсулы сдерживания, монолиты, лазерные сетки, алтари) и [`FloatingHeadNumber.tsx`](src/components/FloatingHeadNumber.tsx) (парящие 3D-числа/счётчики над головой персонажа, например оставшаяся ложь).

---

## Структура проекта

```text
roblox-remotion/
├── .agents/skills/roblox-short-factory/SKILL.md   # Локальный скилл-конвейер проекта
├── .github/workflows/daily-reels.yml              # Авто-генерация, рендер и публикация Shorts/Reels
├── AGENTS.md                                      # Инструкция для ИИ-агентов в корне проекта
├── scripts/
│   ├── generate-daily-story.mjs                   # ИИ-генератор сценариев, моделей, пропов и истории
│   ├── location-presets.mjs                       # Пресеты камер и слотов для 18 3D-локаций
│   └── generate-kokoro-tts.py                     # Генератор озвучки (am_adam helium), BGM, SFX и таймингов
├── stories/
│   ├── history.json                               # История выпусков для защиты от повторов
│   └── smile-law.json                             # Пример сценария-чертежа для конструктора
├── public/
│   ├── soundtrack.wav / kokoro-cues.json          # Сгенерированная дорожка и пословные субтитры
│   └── assets/
│       ├── catalog-index.json                     # Полный машиночитаемый индекс всех ассетов
│       ├── outfits/                               # 20 ригнутых R6-тел с UV-одеждой (без лиц и волос)
│       ├── hairstyles/                            # 6 нормализованных +Z причёсок (.glb)
│       ├── faces/emotions/                        # 111 чистых прозрачных PNG-эмоций
│       ├── accessories/hats/                      # 30 отдельных шляп (.glb)
│       ├── skyboxes/                              # 360° облачные скайбоксы: day / night / sunset
│       └── characters/                            # 13 готовых R6/R15 моделей (.glb + .rbxm)
└── src/
    ├── assets/catalog.ts                          # Типизированный TS-каталог + createCharacterFromSeed()
    ├── animation/poses.ts                         # 8 процедурных поз (idle, walk, run, talk, wave, shocked, point, sit)
    ├── materials/robloxMaterials.tsx              # Процедурные шумовые PBR-текстуры + bump (NoiseMaterial)
    ├── components/
    │   ├── RobloxSeedCharacter.tsx                # Сборка персонажа (тело + волосы + лицо + шляпа + руки-сквирклы)
    │   ├── CustomCharacterRig.tsx                 # Процедурные риги (Angel, SCP, Demon, Robot, Cyborg, Beast)
    │   ├── ModularSceneProps.tsx                  # Модульные 3D-пропы (порталы, капсулы, лазеры, монолиты)
    │   ├── FloatingHeadNumber.tsx                 # Парящие 3D-числа/счётчики над головой персонажа
    │   ├── RobloxSkybox.tsx                       # 360° скайбокс с облаками + освещение (day/night/sunset/alert)
    │   ├── RuleProps.tsx                          # 3D-бейджи, сканер, таблички и сюжетные пропы
    │   └── ShortsHUD.tsx                          # Чистые 9:16 пословные субтитры
    ├── scene/RobloxTown.tsx                       # 3D-город (Мэрия, Больница, Полиция, Школа, дома, деревья, фонари)
    ├── locations/                                 # 17+ кастомных 3D-локаций (вкл. SCPContainmentLab, CyberNeonArena, ShadowForest)
    └── scenes/
        ├── DynamicStoryShort.tsx                  # Динамическая сцена для GitHub Actions (18 локаций + ИИ-модели)
        ├── SmileLawShort.tsx                      # Готовый 59-сек Short "The Smile Law"
        └── RobloxShowcase.tsx                     # Демо-сцена с переключением дня/ночи и сидов
```
