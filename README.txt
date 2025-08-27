
LEATHERWORK — PRO+ сборка
=========================

Функции:
- Редактирование контента в админке (Decap CMS) + предпросмотры.
- Каталог: публикация, наличие, SKU, категория, метки, скидка, вес, галерея.
- Поиск/фильтры/сортировка, RU/EN.
- Заказ: Telegram + (опционально) Formspree.
- Оплата: Stripe / YooKassa / CloudPayments (при наличии ключей).
- Доставка: оценка (или реальный CDEK при ключах).
- SEO: динамические мета, JSON-LD Product, sitemap/robots.
- Безопасность: заголовки, кэш ассетов.
- Политика/Условия как редактируемые HTML.
- 404 страница.

Netlify ENV:
- TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
- STRIPE_SECRET, STRIPE_PRICE_DEFAULT
- YOOKASSA_SHOP_ID, YOOKASSA_SECRET_KEY
- CP_PUBLIC_ID, CP_SECRET
- (опционально) CDEK_CLIENT_ID, CDEK_CLIENT_SECRET

Formspree:
  Вставьте перед <script src="script.js">:
  <script>window.FORMSPREE_ENDPOINT="https://formspree.io/f/XXXXXX"; window.SUBSCRIBE_ENDPOINT="https://formspree.io/f/YYYYYY";</script>

Публикация:
- Import from Git на Netlify, build: пусто, publish: /
- Identity → Invite only + Git Gateway, пригласить свой e‑mail.
- /admin — вход и правки.
