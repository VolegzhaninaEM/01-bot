# Telegram-бот Week 1

Бот получает обновления через вебхук Hono, показывает текущую погоду по данным WeatherAPI и конвертирует суммы между валютами по курсу Frankfurter.

## Запуск

1. Выполни `pnpm install --frozen-lockfile` в корне проекта.
2. Если в корне проекта ещё нет `.env`, скопируй шаблон [`.env.example`](.env.example) в `.env`. Заполни `TELEGRAM_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` и `WEATHER_API_KEY`.
3. Выполни `pnpm run tunnel` в отдельном терминале. Скопируй публичный HTTPS-адрес, который выведет Cloudflare.
4. Добавь к HTTPS-адресу путь `/telegram/webhook` и сохрани полный URL в `.env` как `TELEGRAM_WEBHOOK_URL`.

   ```dotenv
   TELEGRAM_WEBHOOK_URL=https://example.trycloudflare.com/telegram/webhook
   ```

5. Запусти `pnpm start` из корня проекта. При смене туннеля обнови `TELEGRAM_WEBHOOK_URL` в `.env` и перезапусти бота.

`pnpm start` загружает `.env`, а `token.mjs` экспортирует настройки как именованные константы. Значения, уже заданные в окружении, имеют приоритет над `.env`. Для регистрации вебхука нужны `TELEGRAM_WEBHOOK_URL` и `TELEGRAM_WEBHOOK_SECRET`. Сервер читает `PORT` и по умолчанию слушает порт `3002`. Скрипт `pnpm run tunnel` направляет запросы на `127.0.0.1:3002`.

## Команды

| Команда | Ответ |
| --- | --- |
| `/start` | Приветствие с примерами команд |
| `/weather <город>` | Текущая погода, например `/weather Нижний Новгород` |
| `/convert <сумма> <из валюты> <в валюту>` | Пересчёт суммы с курсом и его датой, например `/convert 100 USD EUR` |
| `/dog` | Случайное фото собаки |

`/dog` получает случайное фото из Dog CEO и отправляет его в чат. Для этой команды ключ API не нужен.

Сценарий [знакомства с ботом](docs/use-cases/user/uc-start.puml) начинается с `/start`. В [подсказке после нераспознанного запроса](docs/use-cases/user/uc-get-command-help.puml) приведены команды для дальнейшей работы.

## Диалог с ботом

![Ответы бота в Telegram на /start, /weather London и /convert 100 EUR](docs/telegram-dialog.png)

## Архитектура

Точка входа `src/index.mjs` запускает Hono. Роутер в `presentation` разбирает команду и передаёт поля сценарию из `application`. Сценарий проверяет входные данные, выбирает ответ и получателя. Presenter оформляет текст, а адаптер Telegram Bot API отправляет ответ в чат.

- [C4 · Контекст](docs/c4/context.puml)
- [C4 · Контейнеры](docs/c4/container.puml)
- [C4 · Компоненты](docs/c4/component.puml)
  - [Конвертация валют](docs/c4/component-convert.puml)
  - [Текущая погода](docs/c4/component-weather.puml)
  - [Приветствие и подсказка](docs/c4/component-simple-replies.puml)
- [C4 · Развёртывание](docs/c4/deployment.puml)
