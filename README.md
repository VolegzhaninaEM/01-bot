# Telegram-бот Week 1

Бот получает обновления через вебхук Hono, показывает текущую погоду по данным WeatherAPI и конвертирует суммы между валютами по курсу Frankfurter.

## Запуск

1. Выполни `pnpm install --frozen-lockfile` в корне проекта.
2. Если в корне проекта ещё нет `.env`, скопируй шаблон [`.env.example`](.env.example) в `.env`. Заполни `TELEGRAM_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` и `WEATHER_API_KEY`.
3. Выполни `pnpm run tunnel` в отдельном терминале. Скопируй публичный HTTPS-адрес, который выведет Cloudflare.
4. Сохрани публичный HTTPS-адрес туннеля в `.env.local` как `PUBLIC_URL`. Бот добавит путь `/telegram/webhook` при регистрации.

   ```dotenv
   PUBLIC_URL=https://example.trycloudflare.com
   ```

5. Запусти `pnpm start` из корня проекта. При смене туннеля обнови `PUBLIC_URL` в `.env.local` и перезапусти бота.

`pnpm start` загружает `.env`, затем `.env.local`. Переменные процесса имеют приоритет над обоими файлами. Для запуска заполни `TELEGRAM_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `PUBLIC_URL`, `WEATHER_API_KEY` и `PORT`. Если переменная отсутствует или пуста, приложение завершится до запуска сервера. При деплое задай `PUBLIC_URL` как базовый HTTPS-адрес приложения в окружении сервиса. В шаблоне указан `PORT=3002`, на этот порт направляет запросы скрипт `pnpm run tunnel`.

## Команды

| Команда | Ответ |
| --- | --- |
| `/start` | Приветствие с примерами команд |
| `/weather <город>` | Текущая погода, например `/weather Нижний Новгород` |
| `/convert <сумма> <из валюты> <в валюту>` | Пересчёт суммы с курсом и его датой, например `/convert 100 USD EUR` |
| `/joke [категория]` | Случайная шутка на английском, например `/joke programming` |
| `/dog` | Случайное фото собаки |

`/joke` и `/joke any` выбирают шутку на любую тему. Команда работает без ключа API. Все темы перечислены в [ТЗ `/joke`](docs/specs/03-joke.md#допустимые-категории).

`/dog` получает случайное фото собаки из Dog CEO и отправляет его в чат без подписи. Для этой команды ключ API не нужен. [Документация Dog CEO API](https://dog.ceo/dog-api/documentation/random).

В личном чате ответы на `/convert`, `/weather` и `/joke` без аргументов могут содержать кнопку «Заполнить команду». Она подставляет пример в поле ввода. Отредактируй параметры и отправь команду.

Сценарий [знакомства с ботом](docs/use-cases/user/uc-start.puml) начинается с `/start`. В [подсказке после нераспознанного запроса](docs/use-cases/user/uc-get-command-help.puml) приведены команды для дальнейшей работы.

## Диалог с ботом

![Ответы бота в Telegram на /start, /weather London и /convert 100 EUR](docs/telegram-dialog.png)

## Архитектура

Точка входа `src/index.mjs` запускает Hono. Роутер в `presentation` разбирает команду и передаёт поля сценарию из `application`. Сценарий проверяет входные данные, выбирает ответ и получателя. Presenter оформляет текст, а адаптер Telegram Bot API отправляет ответ в чат.

C4-диаграммы с пометкой «Целевое состояние» показывают архитектуру с учётом ТЗ [`/joke`](docs/specs/03-joke.md) и [`/dog`](docs/specs/04-dog.md).

- [C4 · Контекст](docs/c4/context.puml)
- [C4 · Контейнеры · Продакшен](docs/c4/container.puml)
- [C4 · Компоненты](docs/c4/component.puml)
  - [Конвертация валют](docs/c4/component-convert.puml)
  - [Текущая погода](docs/c4/component-weather.puml)
  - [Приветствие и подсказка](docs/c4/component-simple-replies.puml)
  - [Случайная шутка](docs/c4/component-joke.puml)
  - [Случайное фото собаки](docs/c4/component-dog.puml)
- [C4 · Развёртывание · Продакшен на Render](docs/c4/deployment-production.puml)
- [C4 · Развёртывание · Локальная разработка](docs/c4/deployment-development.puml)
