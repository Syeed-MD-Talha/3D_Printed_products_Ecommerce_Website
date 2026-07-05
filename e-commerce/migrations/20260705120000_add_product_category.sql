ALTER TABLE products
ADD COLUMN IF NOT EXISTS category VARCHAR(100) NOT NULL DEFAULT 'Custom / On-Demand Prints';

UPDATE products
SET category = 'Desk & Office Organizers'
WHERE LOWER(name) LIKE '%pen%' 
   OR LOWER(name) LIKE '%holder%' 
   OR LOWER(name) LIKE '%desk%' 
   OR LOWER(name) LIKE '%office%';

UPDATE products
SET category = 'Fashion & Accessories'
WHERE LOWER(name) LIKE '%glass%' 
   OR LOWER(name) LIKE '%frame%' 
   OR LOWER(name) LIKE '%fashion%' 
   OR LOWER(name) LIKE '%accessory%';

UPDATE products
SET category = 'Home Decor / Gadget Stands'
WHERE LOWER(name) LIKE '%stand%' 
   OR LOWER(name) LIKE '%decor%' 
   OR LOWER(name) LIKE '%home%' 
   OR LOWER(name) LIKE '%gadget%';
