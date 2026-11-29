# Архитектура FitApp

```mermaid
flowchart LR
    Web["Веб-клиент · React"] --> Nginx["Nginx"]
    Nginx --> Gateway["API Gateway · NestJS"]
    Mobile["Мобильный клиент · Expo"] --> Gateway
    Gateway --> Auth["Auth Service"]
    Gateway --> User["User Service"]
    Gateway --> Nutrition["Nutrition Service"]
    Gateway --> Workout["Workout Service"]
    Gateway --> AI["AI Assistant"]
    Auth --> Pg[("PostgreSQL")]
    User --> Pg
    Nutrition --> Pg
    Workout --> Pg
    AI --> Redis[("Redis")]
    AI --> Yandex["YandexGPT"]
    Rabbit[("RabbitMQ")] --> Notification["Notification Service"]
```

API Gateway проверяет JWT на маршрутах, требующих входа, и передаёт запросы сервисам по HTTP. Nginx обслуживает веб-клиент и проксирует запросы `/api/*` на шлюз. Мобильный клиент обращается к шлюзу напрямую.

| Компонент | Ответственность |
| --- | --- |
| [`api-gateway`](../services/api-gateway/) | Маршрутизация и проверка токенов |
| [`auth-service`](../services/auth-service/) | Регистрация, вход, выдача и обновление токенов |
| [`user-service`](../services/user-service/) | Чтение и обновление профиля |
| [`nutrition-service`](../services/nutrition-service/) | Каталог продуктов, дневник и расчёт нормы КБЖУ |
| [`workout-service`](../services/workout-service/) | Каталог упражнений, программы и сессии тренировок |
| [`ai-assistant`](../services/ai-assistant/) | YandexGPT, потоковые ответы и история чата в Redis |
| [`notification-service`](../services/notification-service/) | Обработчик очереди `user.registered` и отправка писем через SMTP |

Auth, User, Nutrition и Workout используют отдельные базы внутри одного экземпляра PostgreSQL. Обработчик уведомлений включает подписку на очередь при запуске. Для отправки письма нужны событие от внешнего издателя и настройки SMTP.

## Основные маршруты API

В таблице указаны пути API Gateway. При обращении через веб-приложение добавьте префикс `/api`. Маршруты профиля, питания, тренировок и чата принимают токен в заголовке `Authorization: Bearer <accessToken>`.

| Метод и путь | Действие |
| --- | --- |
| `POST /auth/register`, `POST /auth/login` | Создать учётную запись или войти |
| `POST /auth/refresh` | Обновить токены |
| `GET /users/profile`, `PUT /users/profile` | Получить или обновить профиль |
| `GET /nutrition/calculator/daily-norm` | Рассчитать суточную норму КБЖУ |
| `GET /nutrition/products` | Найти продукты |
| `POST /nutrition/meal-logs`, `GET /nutrition/meal-logs/summary` | Добавить запись о приёме пищи или получить сводку |
| `GET /workout/exercises` | Посмотреть упражнения |
| `GET /workout/programs`, `POST /workout/programs` | Посмотреть или создать программу |
| `POST /workout/sessions`, `PUT /workout/sessions/:id/complete` | Начать или завершить тренировку |
| `POST /ai/chat/message`, `GET /ai/chat/history` | Отправить сообщение с ответом в SSE или получить историю |
