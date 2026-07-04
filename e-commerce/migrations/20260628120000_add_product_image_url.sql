ALTER TABLE products
ADD COLUMN IF NOT EXISTS image_url TEXT;

UPDATE products
SET image_url = CASE
    WHEN image_url IS NOT NULL AND image_url <> '' THEN image_url
    WHEN name = 'Laptop' THEN 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80'
    WHEN name = 'Keyboard' THEN 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80'
    ELSE 'https://placehold.co/1200x800?text=Product'
END;

ALTER TABLE products
ALTER COLUMN image_url SET NOT NULL;
