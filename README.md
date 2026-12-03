# GameVault - Console-Inspired Game Discovery Hub

Каталог видеоигр и трекер прохождений в стилистике PlayStation 5 на **Vanilla JavaScript (ES6+)**, **HTML5** и **Tailwind CSS v4** (без фреймворков).

- **Live Demo:** https://lelyaler.github.io/GameVault/
- **Stack:** JavaScript (ES6+), HTML5, Tailwind CSS v4, Vite, Vitest

## Основные возможности

- Динамический полноэкранный фон (Backdrop) и карточка активной игры с рейтингом Metacritic, жанрами и временем прохождения.
- Каталог из 36 игр (`src/data/games.json`) с поиском и фильтрацией по жанрам.
- Трекер статуса прохождения (`Играю`, `В бэклоге`, `Пройдено`) с сохранением в `localStorage`.
- Модальное окно с детальным описанием, платформами и галереей скриншотов.

## Запуск и тесты

```bash
npm install
npm test
npm run build
```
