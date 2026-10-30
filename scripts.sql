CREATE TABLE usuarios (
id_usuario SERIAL PRIMARY KEY,
nome VARCHAR(100) NOT NULL,
email VARCHAR(100) NOT NULL UNIQUE,
senha VARCHAR(255) NOT NULL,
status VARCHAR(20) NOT NULL DEFAULT 'ativo'
);


INSERT INTO usuarios (nome, email, senha, status)
VALUES
('João Silva', 'joao@gmail.com', '123456', 'ativo'),
('Maria Souza', 'maria@gmail.com', '654321', 'ativo'),
('Pedro Santos', 'pedro@gmail.com', '987654', 'inativo');




CREATE TABLE categorias (
id_categoria SERIAL PRIMARY KEY,
nome VARCHAR(100) NOT NULL UNIQUE,
descricao VARCHAR(255)
);


INSERT INTO categorias (nome, descricao)
VALUES
('Eletrônicos', 'Produtos eletrônicos'),
('Informática', 'Produtos de informática'),
('Acessórios', 'Acessórios diversos');


CREATE TABLE produtos (
    id_produto SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(255),
    url VARCHAR(255),
    preco DECIMAL(10,2) NOT NULL,
    quantidade INTEGER NOT NULL DEFAULT 0,
    id_categoria INTEGER NOT NULL,

    FOREIGN KEY (id_categoria)
    REFERENCES categorias (id_categoria)
); 


	INSERT INTO produtos
(nome, descricao, url, preco, quantidade, id_categoria)
VALUES
('Processador Ryzen 5 5600', 'Processador de 6 núcleos', 'Gemini_Generated_Image_15kjk415kjk415kj.jpg', 699.90, 10, 1),
('Placa de Vídeo RTX 4060', 'Placa de vídeo com 8GB', 'Gemini_Generated_Image_l2zrtml2zrtml2zr.jpg', 1899.90, 5, 1),
('Memória RAM 16GB DDR4', 'Memória RAM para computadores', 'Gemini_Generated_Image_ogmg2togmg2togmg.jpg', 299.90, 15, 2),
('SSD NVMe 1TB', 'Armazenamento de alta velocidade', 'Gemini_Generated_Image_p7yekep7yekep7ye.jpg', 449.90, 8, 2),
('Fonte 650W', 'Fonte de alimentação para PC', 'Gemini_Generated_Image_pfj44fpfj44fpfj4.jpg', 399.90, 7, 3),
('Placa-mãe B550', 'Placa-mãe para processadores AMD', 'Gemini_Generated_Image_pvg25ppvg25ppvg2.jpg', 599.90, 6, 1);



CREATE TABLE estoque (
id_estoque SERIAL PRIMARY KEY,
id_produto INTEGER NOT NULL UNIQUE,
quantidade_atual INTEGER NOT NULL DEFAULT 0,
quantidade_minima INTEGER NOT NULL DEFAULT 0,
FOREIGN KEY (id_produto)
REFERENCES produtos (id_produto)
);



INSERT INTO estoque
(id_produto, quantidade_atual, quantidade_minima)
VALUES
(1, 10, 3),
(2, 5, 2),
(3, 15, 5),
(4, 8, 3),
(5, 7, 2),
(6, 6, 2)



CREATE TABLE login (
id_login SERIAL PRIMARY KEY,
id_usuario INTEGER NOT NULL,
email VARCHAR(100) NOT NULL,
senha VARCHAR(255) NOT NULL,
FOREIGN KEY (id_usuario)
REFERENCES usuarios (id_usuario)
);



INSERT INTO login (id_usuario, email, senha)
VALUES
(1, 'joao@gmail.com', '123456'),
(2, 'maria@gmail.com', '654321'),
(3, 'pedro@gmail.com', '987654');




SELECT 
	id_produto, nome, descricao, url, quantidade
FROM produtos;




