ALTER TABLE public.transactions
  ADD CONSTRAINT transactions_amount_valid CHECK (abs(amount) > 0 AND abs(amount) <= 9999999999.99) NOT VALID,
  ADD CONSTRAINT transactions_category_valid CHECK (char_length(btrim(category)) BETWEEN 1 AND 100) NOT VALID,
  ADD CONSTRAINT transactions_description_valid CHECK (char_length(description) <= 200) NOT VALID,
  ADD CONSTRAINT transactions_date_valid CHECK (date >= DATE '0001-01-01' AND date <= DATE '9999-12-31') NOT VALID;