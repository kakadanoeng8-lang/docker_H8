CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    image VARCHAR(500)
);

INSERT INTO products (name, price, quantity, image)
VALUES
('Laptop', 500, 57, ''),
('Mouse', 15, 20, ''),
('Keyboard', 25, 10, '');