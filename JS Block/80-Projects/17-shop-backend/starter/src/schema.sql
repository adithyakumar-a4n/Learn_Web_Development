-- The server and the worker may start together. The second one waits here.
SELECT pg_advisory_xact_lock(1);

-- Prices are whole paise: 12000 means ₹120.00.
CREATE TABLE IF NOT EXISTS products (
    id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name  text    NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
    price integer NOT NULL CHECK (price > 0),
    stock integer NOT NULL CHECK (stock >= 0),
    photo text
);

-- Step 1: add the tables orders, order_items, payment_events and jobs.
