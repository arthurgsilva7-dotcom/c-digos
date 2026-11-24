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
('Processador Ryzen 5 5600', 'Processador de 6 núcleos', 'Gemini_Generated_Image_p7yekep7yekep7ye.jpg', 699.90, 10, 1),
('Placa de Vídeo RTX 4060', 'Placa de vídeo com 8GB', 'Gemini_Generated_Image_pvg25ppvg25ppvg2.jpg', 1899.90, 5, 1),
('Memória RAM 16GB DDR4', 'Memória RAM para computadores', 'Gemini_Generated_Image_pfj44fpfj44fpfj4.jpg', 299.90, 15, 2),
('SSD NVMe 1TB', 'Armazenamento de alta velocidade', 'Gemini_Generated_Image_ogmg2togmg2togmg.jpg', 449.90, 8, 2),
('Fonte 650W', 'Fonte de alimentação para PC', 'Gemini_Generated_Image_l2zrtml2zrtml2zr.jpg', 399.90, 7, 3),
('Placa-mãe B550', 'Placa-mãe para processadores AMD', 'Gemini_Generated_Image_15kjk415kjk415kj.jpg', 599.90, 6, 1);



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

SELECT
    (SELECT COUNT(*) FROM produtos) AS total_produtos,
    (SELECT COUNT(*) FROM categorias) AS total_categorias,
    (SELECT COUNT(*) FROM usuarios) AS total_usuarios,
    (SELECT COUNT(*) FROM usuarios WHERE status = 'ativo') AS usuarios_ativos,
    (
        SELECT COALESCE(SUM(quantidade_atual), 0)
        FROM estoque
    ) AS unidades_estoque,
    (
        SELECT COUNT(*)
        FROM estoque
        WHERE quantidade_atual <= quantidade_minima
    ) AS itens_estoque_baixo,
    (
        SELECT COUNT(*)
        FROM produtos p
        LEFT JOIN estoque e ON e.id_produto = p.id_produto
        WHERE e.id_estoque IS NULL
    ) AS produtos_sem_estoque,
    (
        SELECT COALESCE(
            json_agg(
                json_build_object(
                    'id_produto', lista.id_produto,
                    'nome', lista.nome,
                    'quantidade_atual', lista.quantidade_atual,
                    'quantidade_minima', lista.quantidade_minima
                )
                ORDER BY lista.quantidade_atual, lista.nome
            ),
            '[]'::json
        )
        FROM (
            SELECT
                p.id_produto,
                p.nome,
                e.quantidade_atual,
                e.quantidade_minima
            FROM estoque e
            JOIN produtos p ON p.id_produto = e.id_produto
            WHERE e.quantidade_atual <= e.quantidade_minima
            ORDER BY e.quantidade_atual, p.nome
            LIMIT 5
        ) AS lista
    ) AS produtos_estoque_baixo;



