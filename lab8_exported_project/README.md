# Мій Бюджет

Створи україномовний вебзастосунок «Особистий бюджет» для студентів. Потрібні Dashboard з місячним балансом, доходами та витратами; сторінка транзакцій із пошуком і фільтром за категорією; форма додавання та редагування запису; підтвердження видалення. Сутність transactions: id UUID, user_id UUID, amount numeric, category text, date date, description text, created_at timestamptz. Використай React, TypeScript, Tailwind CSS, React Router і Supabase. Додай email/password автентифікацію; користувач має бачити лише власні записи. Реалізуй CRUD через Supabase client, оброби loading/empty/error стани. Створи адаптивний сучасний інтерфейс із темною фіолетовою sidebar-навігацією, світлим тлом і картками підсумків. Не вигадуй фактичні конфігураційні ключі; познач, якщо потрібне підключення Supabase.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/57a745d3-cb59-4ccd-b217-bd5fa28ecd1d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Локальна розробка

Потрібен Node.js сумісної версії та pnpm. Перед запуском створи `.env` на основі `.env.example` і вкажи URL Supabase та publishable key свого Cloud-проєкту.

```sh
pnpm install
pnpm dev
```

Для перевірок використовуються `pnpm lint`, `pnpm test`, `pnpm build` і `pnpm exec tsc --noEmit`. Якщо macOS блокує завантаження нативного модуля Rolldown через підпис, перевстанови сумісну версію Node.js і залежності у своєму середовищі.
