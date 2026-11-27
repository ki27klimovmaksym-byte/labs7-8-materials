# Лабораторна робота 8 — MVP «Особистий бюджет»

Локальний інтерактивний прототип у стилі dashboard: пошук і фільтр, створення, редагування, видалення записів із підтвердженням. CRUD перевірено вручну у браузері. Дані зберігаються в `localStorage`; запуск — відкрити `index.html` або локальний вебсервер. Це автономна демонстраційна реалізація, не експорт із Lovable.

## Початковий промпт

«Створи вебзастосунок “Особистий бюджет” для студентів. Екрани: огляд з балансом, доходами та витратами; список транзакцій; форма створення/редагування. Сутність Transaction має id, user_id, amount, category, date, description, created_at. Мінімалістична адаптивна панель, бокова навігація, українська локаль.»

## Ітеративні промпти

1. «Зроби меню темно-фіолетовим sidebar, використай світле тло, компактні картки підсумків та чітку типографіку; збережи адаптивність.»
2. «Додай створення транзакції через форму з сумою, категорією, датою й описом; перевір обов'язкові поля та показуй повідомлення після збереження.»
3. «Додай пошук за описом і фільтр за категорією. Дозволь редагувати існуючий запис без дублювання та видаляти його після підтвердження.»
4. «Для локальної демонстрації зберігай записи в localStorage. У production використовуй Supabase з таблицею transactions та RLS, обмеженою auth.uid().»

## CRUD та архітектурний план

У цьому прототипі функції `draw`, form submit, `edit` і `removeItem` реалізують CRUD у браузерному сховищі. Для Supabase експортованої архітектури варто винести запити у `src/hooks/useTransactions.ts`, форму в `src/components/TransactionDialog.tsx`, список у `src/components/TransactionList.tsx`, маршрути в `src/pages`, а клієнт — у `src/integrations/supabase/client.ts`. Доступ користувача має забезпечуватися RLS у базі, а не лише фільтром у React.

SQL-ескіз для реального підключення (потребує створення проєкту Supabase та перевірки міграції):

```sql
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12,2) not null,
  category text not null,
  date date not null,
  description text not null,
  created_at timestamptz not null default now()
);
alter table public.transactions enable row level security;
create policy "read own transactions" on public.transactions for select using (user_id = auth.uid());
create policy "insert own transactions" on public.transactions for insert with check (user_id = auth.uid());
create policy "update own transactions" on public.transactions for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own transactions" on public.transactions for delete using (user_id = auth.uid());
```

## Cloud-проєкт Lovable

У Lovable створено проєкт «Мій Бюджет» з ID `57a745d3-cb59-4ccd-b217-bd5fa28ecd1d`. Генератор повідомив, що Cloud і email/password вхід налаштовані та записи обмежені користувачем. Фактичний framework використовує TanStack Router замість запитаного React Router. Дизайн-ітерацію та фільтри (тип операції, категорія, пошук і порожній стан) внесено; Lovable повідомив, що перевірив їх тестовим акаунтом і перевірку типів.

Ітерація CRUD вимагала перевірки обов’язкових полів, додатної суми, дати, редагування без дубліката та підтвердження видалення. Lovable повідомив, що виконав create → edit → delete під тимчасовим тестовим акаунтом, TypeScript без помилок, усі 17 тестів пройшли.

## Обмеження та наступні кроки

Cloud-конфігурацію підтверджено повідомленням Lovable, але незалежну перевірку таблиць і RLS у Table Editor та GitHub-експорт ще не виконано. SQL вище — ескіз, а не застосована міграція. Щоб повторити наскрізний Cloud-тест, використати власний email, підтвердити його та перевірити ізоляцію записів двома акаунтами. Локальне демо не підключене до Cloud.
