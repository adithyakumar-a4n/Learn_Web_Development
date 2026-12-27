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

CREATE TABLE IF NOT EXISTS orders (
    id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email           text    NOT NULL,
    status          text    NOT NULL DEFAULT 'waiting'
                    CHECK (status IN ('waiting', 'paid', 'cancelled', 'needs-refund')),
    total           integer NOT NULL DEFAULT 0,
    idempotency_key text    NOT NULL UNIQUE,
    request_hash    text    NOT NULL,
    created         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
    order_id   integer NOT NULL REFERENCES orders ON DELETE CASCADE,
    product_id integer NOT NULL REFERENCES products,
    quantity   integer NOT NULL CHECK (quantity > 0),
    price      integer NOT NULL, -- the price on the day of the order
    PRIMARY KEY (order_id, product_id)
);

CREATE TABLE IF NOT EXISTS payment_events (
    id       text PRIMARY KEY,
    received timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS jobs (
    id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind     text    NOT NULL,
    data     jsonb   NOT NULL,
    attempts integer NOT NULL DEFAULT 0,
    failed   boolean NOT NULL DEFAULT false,
    run_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS jobs_waiting ON jobs (run_at) WHERE NOT failed;
