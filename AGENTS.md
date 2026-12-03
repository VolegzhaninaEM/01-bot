# Правила разработки 01-bot

## Именование

- Имена папок слоёв начинаются со строчной буквы: `presentation`, `application`, `adapter`.
- Имена файлов модулей пишутся в `kebab-case` (строчные буквы, слова разделены дефисом) с расширением `.mjs`. Точка входа называется `index.mjs`.
- Имена объектов и методов в JavaScript пишутся в `camelCase`. Имя объекта отражает его назначение, например `telegramPollingServer`, `echoMessageUseCase` или `telegramApiClient`.

## Архитектура

При каждом изменении соблюдай принцип разделения ответственности (Separation of Concerns) и границы слоёв чистой архитектуры. Размещай правила сценария в Application, управление входящими событиями и запуском сценариев в Presentation, а детали взаимодействия с внешним API в Adapter. Проверяй, что изменение затрагивает те слои, чьи обязанности действительно меняются.

Различай задержку эхо-ответа и интервал опроса. Пять секунд до отправки ответа — правило сценария в Application. Частота получения апдейтов — настройка опроса в Presentation.

Для кода, который следует трёхслойной архитектуре, используй `03-3-layered-architecture` как образец. Порядок чтения слоёв: Presentation → Application → Adapter.

```text
03-3-layered-architecture/
├── index.mjs
├── presentation/
│   └── telegram-polling-server.mjs
├── application/
│   └── echo-message-use-case.mjs
└── adapter/
    └── telegram-api-client.mjs
```

- **Presentation**. `telegramPollingServer` запускает опрос, хранит `offset` и получает апдейты через `telegramApiClient.getUpdates()`. Для каждого сообщения он вызывает `echoMessageUseCase.execute({ chatId, text })`, обрабатывает ошибки и продолжает опрос, пока готовится ответ.
- **Application**. `echoMessageUseCase.execute()` проверяет текст, ждёт срабатывания `setTimeout` с задержкой `REPLY_DELAY_MS`, затем задаёт содержание эхо-ответа и вызывает `telegramApiClient.sendMessage()`.
- **Adapter**. `telegramApiClient` выполняет запросы к Telegram Bot API через `getUpdates()` и `sendMessage()`. Имена полей Telegram, формат JSON и ограничения длины сообщения обрабатываются здесь.

В учебной версии используй упрощённую трёхслойную архитектуру с прямыми импортами и вызовами методов. Объявляй компоненты как литералы объектов. Сохраняй три слоя без классов, фабрик компонентов и инверсии зависимостей. В `index.mjs` оставляй импорт и вызов `telegramPollingServer.start()`.

Передавай между слоями данные, нужные текущему сценарию. Для эхо-ответа достаточно `chatId` и `text`. Добавляй `threadId`, когда появится поддержка тем Telegram.
