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
