const imagensProdutos = [
    { produto: 'Processador Ryzen 5 5600', url: 'Gemini_Generated_Image_p7yekep7yekep7ye.jpg' },
    { produto: 'Placa de Vídeo RTX 4060', url: 'Gemini_Generated_Image_pvg25ppvg25ppvg2.jpg' },
    { produto: 'Memória RAM 16GB DDR4', url: 'Gemini_Generated_Image_pfj44fpfj44fpfj4.jpg' },
    { produto: 'SSD NVMe 1TB', url: 'Gemini_Generated_Image_ogmg2togmg2togmg.jpg' },
    { produto: 'Placa-Mãe B550', url: 'Gemini_Generated_Image_15kjk415kjk415kj.jpg' },
    { produto: 'Fonte 650W', url: 'Gemini_Generated_Image_l2zrtml2zrtml2zr.jpg' }
];

const urlsImagensPermitidas = new Set(imagensProdutos.map((imagem) => imagem.url));

function normalizarImagem(url) {
    if (typeof url !== 'string' || !url.trim()) {
        return null;
    }

    const nomeArquivo = url
        .trim()
        .replace(/\\/g, '/')
        .split('/')
        .filter(Boolean)
        .pop();

    if (!nomeArquivo || !/^[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|gif|webp)$/i.test(nomeArquivo)) {
        return null;
    }

    return nomeArquivo;
}

function caminhoImagem(url) {
    const nomeArquivo = normalizarImagem(url);
    return nomeArquivo ? `/img/${nomeArquivo}` : null;
}

module.exports = {
    imagensProdutos,
    urlsImagensPermitidas,
    normalizarImagem,
    caminhoImagem
};
