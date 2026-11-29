# FitApp

Дипломный проект для учёта питания и тренировок. Веб-приложение и мобильный клиент работают с одним REST API, поэтому профиль, дневник и история тренировок доступны с обоих клиентов.

- **Питание.** Поиск продуктов, дневник приёмов пищи и расчёт суточной нормы калорий, белков, жиров и углеводов.
- **Тренировки.** Библиотека упражнений, готовые и пользовательские программы, запуск и завершение тренировок.
- **Прогресс.** Сводка на главном экране и графики питания и тренировок в веб-клиенте.
- **ИИ-ассистент.** Чат о питании и тренировках с YandexGPT. Веб-клиент выводит ответ по мере поступления через SSE.

## Интерфейс

![Главный экран веб-приложения со сводкой питания и тренировок](docs/screenshots/web-dashboard.png)

<p>
  <img src="docs/screenshots/mobile-nutrition.png" alt="Дневник питания в мобильном приложении" width="245">
  <img src="docs/screenshots/mobile-workouts.png" alt="Список программ тренировок в мобильном приложении" width="245">
</p>

[Экран тренировок в веб-приложении](docs/screenshots/web-workouts.png) · [Архитектура и API](docs/architecture.md)

## Структура репозитория

| Каталог | Содержимое |
| --- | --- |
| [`frontend/`](frontend/) | Веб-клиент на React, TypeScript, Vite, Ant Design и Redux Toolkit |
| [`mobile/`](mobile/) | Мобильный клиент на React Native, Expo SDK 54 и Redux Toolkit |
| [`services/`](services/) | API Gateway и шесть сервисов на NestJS |
| [`scripts/`](scripts/) | Инициализация баз PostgreSQL |
| [`docs/`](docs/) | Схема архитектуры, основные маршруты API и скриншоты |

## Локальный запуск

Понадобится Docker с Compose. Откройте терминал в корне репозитория.

```bash
cp .env.example .env
```

В PowerShell используйте `Copy-Item .env.example .env`. В `.env` задайте два разных случайных значения для `JWT_SECRET` и `JWT_REFRESH_SECRET`.

```bash
docker compose up --build -d
```

Откройте [веб-приложение](http://localhost:8080) и создайте учётную запись. API Gateway доступен на `http://localhost:3000`. Для остановки используйте `docker compose down`. Записи в PostgreSQL сохраняются между запусками.

Чтобы включить ответы модели, заполните `YANDEX_GPT_API_KEY` и `YANDEX_GPT_FOLDER_ID` в корневом `.env` и перезапустите сервис командой `docker compose up -d ai-assistant`. Без этих переменных чат показывает сообщение о настройке интеграции.

## Мобильный клиент

Запустите сервер как описано выше. Для клиента понадобятся Node.js 22 и [Expo Go для Android с поддержкой SDK 54](https://expo.dev/go?device=true&platform=android&sdkVersion=54).

```bash
cd mobile
npm ci
npm start
```

- **Android Emulator.** Нажмите `a` в терминале Expo. Клиент по умолчанию обращается к `http://10.0.2.2:3000`.
- **Android-телефон.** Подключите телефон и компьютер к одной Wi-Fi сети. В корневом `.env` задайте `API_BIND_HOST=0.0.0.0` и примените изменение через `docker compose up -d` из корня. Создайте `mobile/.env` по примеру `mobile/.env.example` и укажите в `EXPO_PUBLIC_API_URL` IPv4-адрес компьютера с портом 3000. Перезапустите Expo и отсканируйте QR-код. Терминал продолжит показывать адрес и состояние Metro.

## Сборка клиентов

Из соответствующих каталогов после `npm ci` запустите `npm run build` для веб-клиента и `npx expo export --platform android` для Android-бандла.
