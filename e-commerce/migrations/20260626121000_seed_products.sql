INSERT INTO products (name, price, description)
SELECT 'Laptop', 999.99, 'Gaming laptop'
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Laptop'
);

INSERT INTO products (name, price, description)
SELECT 'Keyboard', 59.99, 'Mechanical keyboard'
WHERE NOT EXISTS (
    SELECT 1 FROM products WHERE name = 'Keyboard'
);
