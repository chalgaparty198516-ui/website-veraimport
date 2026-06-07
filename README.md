# SevaImport

Одностраничный маркетплейс косметики и средств по уходу за кожей. Без сборки и зависимостей — всё в одном файле `index.html` (HTML + CSS + JS + i18n).

## Возможности

- **Каталог** из 20 товаров + добавление товаров продавцами
- **Поиск** в шапке с live-фильтрацией
- **9 категорий** в виде овальных пилюль (Уход за лицом, Очищение, Декоративная косметика, Волосы, Тело, SPF, Мужская линейка, Распродажа, Все)
- **Корзина** на `localStorage` (qty-степпер, итого, очистка)
- **Аккаунт**: регистрация / вход / профиль / редактирование
- **Мои заказы** с возможностью отмены заказа
- **Стать продавцом**: договор с комиссией 8%, акцепт условий, Telegram-бот для связи
- **Магазин продавца**: добавление и удаление своих товаров (попадают в общий каталог)
- **Чекаут** с выбором оплаты (карта / при получении)
- **3 языка**: 🇷🇺 Русский · 🇺🇿 O'zbekcha · 🇬🇧 English
- **Валюта**: UZS (сум / so'm) с автоконвертацией в USD для английского
- **Адаптивный** дизайн (десктоп / планшет / мобильный)

## Запуск локально

Откройте `index.html` через любой HTTP-сервер (двойной клик в проводнике может не сработать из-за инлайн-скриптов и file://):

```bash
# Python
python -m http.server 5173
# → http://localhost:5173

# Node.js
npx serve .
```

Или поставьте расширение **Live Server** в VS Code и нажмите «Go Live».

## Деплой на Vercel

1. Запушьте репозиторий на GitHub (уже сделано).
2. Откройте https://vercel.com и войдите через GitHub.
3. **Add New → Project** → выберите репозиторий `website-veraimport`.
4. Framework Preset: **Other** (это статический сайт).
5. Root Directory: оставьте по умолчанию.
6. Build Command: оставьте пустым.
7. Output Directory: оставьте пустым (или `.`).
8. **Deploy**.

Vercel автоматически отдаст `index.html`. После деплоя получите ссылку вида `your-project.vercel.app`. Любой push в `main` будет триггерить новый деплой.

## Что нужно настроить под себя

В начале `<script>` в `index.html` есть два конфига:

```js
const PAYMENT_CONFIG = {
  stripePaymentLinkUrl: '',  // Stripe Payment Link для онлайн-оплаты
  telegramBotToken: '',      // Telegram bot token для приёма заказов
  telegramChatId: ''         // ваш chat id
};

const CONTRACT_CONFIG = {
  commissionPct: 8,                              // комиссия с продаж
  minPayoutUzs: 600000,                          // минимальный вывод
  telegramBotUrl: 'https://t.me/sevaimport_bot'  // бот для связи с продавцами
};
```

### Telegram-бот для заказов (через Vercel Serverless Function)

Заказы шлёт фронт на `/api/order` — это Vercel-функция [api/order.js](api/order.js). Токен бота лежит в env-переменных Vercel, **в коде его нет**.

1. `@BotFather` в Telegram → `/newbot` → получите токен.
2. Напишите боту что-нибудь, затем `@userinfobot` → ваш chat id.
3. Vercel → ваш проект → **Settings → Environment Variables** → добавьте:
   - `TELEGRAM_BOT_TOKEN` = токен от BotFather
   - `TELEGRAM_CHAT_ID` = ваш chat id
   - (опционально) `ALLOWED_ORIGIN` = `https://имя-проекта.vercel.app` — чтобы функцию могли дёргать только с вашего домена.
4. Redeploy (или просто запушьте любой коммит — Vercel пересоберёт).

Локально функция не запускается (Python-сервер раздаёт только статику); тестировать `/api/order` нужно либо через `vercel dev`, либо после деплоя.

### Stripe Payment Link

1. Stripe Dashboard → **Payment Links** → создайте ссылку.
2. Вставьте URL в `stripePaymentLinkUrl`. При выборе «Картой онлайн» клиент будет редиректиться на Stripe.

## Структура

```
.
├── index.html      ← всё здесь: разметка, стили, скрипты, переводы, товары
├── README.md
└── .gitignore
```

## Лицензия

Код ваш. Фото товаров — Unsplash CDN (свободны для коммерческого использования).
