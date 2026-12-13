# Telegram-бот Week 1

Бот получает обновления через вебхук Hono, показывает текущую погоду по данным WeatherAPI и конвертирует суммы между валютами по курсу Frankfurter.

## Запуск

1. Выполни `pnpm install --frozen-lockfile` в корне проекта.
2. Укажи `TELEGRAM_TOKEN` в локальном файле `token.mjs` по образцу `token.example.mjs`. Задай `TELEGRAM_WEBHOOK_SECRET` и `WEATHER_API_KEY` через переменные окружения или добавь их в этот файл как именованные экспорты.
3. Выполни `pnpm run tunnel` в отдельном терминале. Скопируй публичный HTTPS-адрес, который выведет Cloudflare.
4. Добавь к HTTPS-адресу путь `/telegram/webhook` и сохрани полный URL в локальном `token.mjs`.

   ```js
   export const TELEGRAM_WEBHOOK_URL = "https://example.trycloudflare.com/telegram/webhook";
   ```

5. Запусти `pnpm start` из корня проекта. При смене туннеля обнови значение в `token.mjs` перед запуском.

Для регистрации вебхука нужны `TELEGRAM_WEBHOOK_URL` и `TELEGRAM_WEBHOOK_SECRET`. Переменная окружения `TELEGRAM_WEBHOOK_URL` имеет приоритет над значением из файла.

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
