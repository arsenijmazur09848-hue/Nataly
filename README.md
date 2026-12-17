# Натали, тебе письмо

Интерактивная открытка к 19-летию, полностью статический сайт для GitHub Pages.

## Варианты

**Открытка:** https://arsenijmazur09848-hue.github.io/Nataly/

## Структура

```
index.html            основная открытка
a.html                дружеский вариант
assets/
  app.js · style.css · theme.js
  audio/              theme.mp3, purr.mp3
  images/             cake.webp, kitten.webp, hawkins.webp
  photos/             1.jpg–8.jpg, SOURCES.md
versions/             старые версии
```

`a.html` использует общие `assets/app.js`, `assets/style.css` и `assets/theme.js`. Для локального просмотра со звуком запусти `python3 -m http.server 8000` и перейти по `http://localhost:8000/`. Для микрофона требуется HTTPS (или localhost) и разрешение пользователя. Свечи можно гасить обычными касаниями.

## Музыка и звуки

- **Twilight Echo** — Scott Buckley, CC BY 4.0 ([оригинал](https://www.scottbuckley.com.au/library/twilight-echo/), [лицензия](https://creativecommons.org/licenses/by/4.0/)). В открытке используется локальный 80-секундный фрагмент с коротким затуханием в конце. Он начинает играть с первой лампочкой, становится тише на торте, плавно сменяется на спокойную фоновую музыку в финале. При ошибке загрузки работает встроенная оригинальная композиция.
- **Purring Cat – Bertie** — Jim Mowatt (jim_mowatt), общественное достояние ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Purring_cat_bertie.ogg)). Запись реального кота, конвертирована в MP3 и слегка обработана по громкости и частотам. Мурчание плавно появляется при поглаживании и затихает после него; музыка приглушается.

Кнопка ♪ выключает весь звук. Для замены трека достаточно заменить `assets/audio/theme.mp3` на другой файл, на который есть необходимые права, и обновить атрибуцию.

## Изображения

- `assets/images/kitten.webp` — изображение кота, предоставленное автором.
- `assets/images/cake.webp` и `hawkins.webp` — новые оригинальные иллюстрации для открытки.
- `assets/photos/1.jpg`–`8.jpg` — кадры из Stranger Things, права принадлежат их владельцам. Источники и ссылки в `assets/photos/SOURCES.md`. Использовать с учётом необходимых прав на публикацию.

Фото хранятся локально и не загружаются с внешних сайтов во время просмотра открытки.
