// =====================================================
// Gerador de chaveiros com nome - NuRIA
// Versão 26
//
// vermelho = corte
// azul     = gravação vetorial
// preto    = preenchimento opcional
//
// V26:
// - versão da ferramenta exibida na interface
// - limite físico da peça: 80 mm de largura × 50 mm de altura
// - redução proporcional automática quando o limite é excedido
//
// V25:
// - identificação opcional do autor
// - autor em azul, 5 mm abaixo do chaveiro
// - arquivo normal: chaveiro-felix.svg
// - dupla camada: dois arquivos separados:
//   chaveiro-felix-1.svg = chaveiro completo
//   chaveiro-felix-2.svg = somente contorno das letras em vermelho
// =====================================================




// =====================================================
// INTERFACE
// =====================================================


const inputTexto =
    document.getElementById("texto");


const selectFonte =
    document.getElementById("fonte");


const inputEngrossar =
    document.getElementById("engrossar");


const valorEngrossar =
    document.getElementById("valorEngrossar");


const inputEspacamentoLetras =
    document.getElementById("espacamentoLetras");


const valorEspacamentoLetras =
    document.getElementById("valorEspacamentoLetras");


const selectCapitalizacao =
    document.getElementById("capitalizacao");


const inputTamanho =
    document.getElementById("tamanho");


const inputBorda =
    document.getElementById("borda");


const inputFuro =
    document.getElementById("furo");


const inputEspessuraArgola =
    document.getElementById("espessuraArgola");


const inputPosicaoArgola =
    document.getElementById("posicaoArgola");


const valorPosicaoArgola =
    document.getElementById("valorPosicaoArgola");


const inputAlturaFinal =
    document.getElementById("alturaFinal");


const versaoFerramenta =
    document.getElementById("versaoFerramenta");


const inputIdentificarAutor =
    document.getElementById("identificarAutor");


const inputNomeAutor =
    document.getElementById("nomeAutor");


const inputIncluirPreenchimento =
    document.getElementById("incluirPreenchimento");


const botaoBaixar =
    document.getElementById("baixar");


const botaoBaixarDuplaCamada =
    document.getElementById("baixarDuplaCamada");


const dimensoesFinais =
    document.getElementById("dimensoesFinais");


const mensagem =
    document.getElementById("mensagem");


const mesaMedicao =
    document.getElementById("mesaMedicao");


const reguaHorizontal =
    document.getElementById("reguaHorizontal");


const reguaVertical =
    document.getElementById("reguaVertical");


const areaMedicao =
    document.getElementById("areaMedicao");


const pecaPreview =
    document.getElementById("pecaPreview");


const medidasPreview =
    document.getElementById("medidasPreview");




// =====================================================
// CONFIGURAÇÕES
// =====================================================


const ESCALA_CLIPPER = 1000;


const PX_POR_MM = 7;


const LARGURA_REGUA_VERTICAL = 38;
const ALTURA_REGUA_HORIZONTAL = 30;


const MARGEM_PRANCHETA_MM = 7;
const MARGEM_SVG_DOWNLOAD_MM = 2;


const VERSAO_FERRAMENTA = "26";
const LARGURA_MAX_CHAVEIRO_MM = 80;
const ALTURA_MAX_CHAVEIRO_MM = 50;


const ESPESSURA_CORTE_MM = 0.15;
const ESPESSURA_GRAVACAO_MM = 0.15;


const TAMANHO_AUTOR_MM = 2.82;
const TAMANHO_MIN_AUTOR_MM = 1.8;
const DISTANCIA_AUTOR_CORTE_MM = 5;
const MARGEM_AUTOR_LATERAL_MM = 2;




// =====================================================
// ESTADO
// =====================================================


let svgGerado = "";
let svgGeradoCamada2 = "";


let frameAtualizacao = null;
let geracaoAtual = 0;


const cacheFontes = new Map();
const fontesEmCarregamento = new Map();




// =====================================================
// MENSAGENS
// =====================================================


function definirMensagem(
    texto,
    erro = false
) {
    mensagem.textContent =
        texto;


    mensagem.style.color =
        erro
            ? "#a22"
            : "#666";
}




// =====================================================
// NOMES DE ARQUIVO
// =====================================================


function normalizarNomeArquivo(
    texto
) {
    return String(texto || "")
        .trim()
        .normalize("NFD")
        .replace(
            /[\u0300-\u036f]/g,
            ""
        )
        .toLowerCase()
        .replace(
            /[^a-z0-9]+/g,
            "-"
        )
        .replace(
            /-{2,}/g,
            "-"
        )
        .replace(
            /^-+|-+$/g,
            ""
        );
}




function nomeBaseDownload() {
    const texto =
        aplicarCapitalizacao(
            inputTexto.value
        );


    return (
        normalizarNomeArquivo(
            texto
        ) ||
        "sem-nome"
    );
}




function nomeArquivoNormal() {
    return (
        `chaveiro-${
            nomeBaseDownload()
        }.svg`
    );
}




function nomeArquivoDuplo1() {
    return (
        `chaveiro-${
            nomeBaseDownload()
        }-1.svg`
    );
}




function nomeArquivoDuplo2() {
    return (
        `chaveiro-${
            nomeBaseDownload()
        }-2.svg`
    );
}




// =====================================================
// AUTOR
// =====================================================


function escaparXml(
    texto
) {
    return String(texto || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}




function obterNomeAutor() {
    if (
        !inputIdentificarAutor.checked
    ) {
        return "";
    }


    return inputNomeAutor.value
        .trim()
        .replace(
            /\s+/g,
            " "
        );
}




function validarAutor() {
    if (
        inputIdentificarAutor.checked &&
        !obterNomeAutor()
    ) {
        throw new Error(
            "Digite o nome do autor."
        );
    }
}




const canvasMedicaoTexto =
    document.createElement(
        "canvas"
    );


const contextoMedicaoTexto =
    canvasMedicaoTexto.getContext(
        "2d"
    );




function calcularFonteAutor(
    texto,
    larguraDisponivelMm
) {
    if (
        !texto ||
        larguraDisponivelMm <= 0
    ) {
        return TAMANHO_AUTOR_MM;
    }


    const fontePx =
        8 * 96 / 72;


    contextoMedicaoTexto.font =
        `${fontePx}px Arial, Helvetica, sans-serif`;


    const larguraPx =
        contextoMedicaoTexto
            .measureText(texto)
            .width;


    const larguraMm =
        larguraPx *
        25.4 /
        96;


    if (
        larguraMm <=
        larguraDisponivelMm
    ) {
        return TAMANHO_AUTOR_MM;
    }


    const escala =
        larguraDisponivelMm /
        larguraMm;


    return Math.max(
        TAMANHO_MIN_AUTOR_MM,
        TAMANHO_AUTOR_MM *
        escala
    );
}




function dadosAutor(
    boundsPeca
) {
    const nome =
        obterNomeAutor();


    if (!nome) {
        return null;
    }


    const larguraDisponivel =
        Math.max(
            1,
            boundsPeca.width -
            MARGEM_AUTOR_LATERAL_MM *
            2
        );


    const tamanhoFonte =
        calcularFonteAutor(
            nome,
            larguraDisponivel
        );


    return {
        nome,
        x:
            boundsPeca.minX +
            boundsPeca.width /
            2,
        y:
            boundsPeca.maxY +
            DISTANCIA_AUTOR_CORTE_MM,
        tamanhoFonte
    };
}




function markupAutor(
    boundsPeca
) {
    const dados =
        dadosAutor(
            boundsPeca
        );


    if (!dados) {
        return "";
    }


    return `
    <text
        id="autor"
        x="${dados.x.toFixed(4)}"
        y="${dados.y.toFixed(4)}"
        fill="#0000FF"
        stroke="none"
        font-family="Arial, Helvetica, sans-serif"
        font-size="${dados.tamanhoFonte.toFixed(4)}"
        text-anchor="middle"
        dominant-baseline="hanging"
    >${escaparXml(dados.nome)}</text>
    `.trim();
}




function boundsVisuais(
    boundsPeca
) {
    const autor =
        dadosAutor(
            boundsPeca
        );


    if (!autor) {
        return {
            ...boundsPeca
        };
    }


    const maxY =
        Math.max(
            boundsPeca.maxY,
            autor.y +
            autor.tamanhoFonte *
            1.35
        );


    return {
        minX:
            boundsPeca.minX,
        minY:
            boundsPeca.minY,
        maxX:
            boundsPeca.maxX,
        maxY,
        width:
            boundsPeca.width,
        height:
            maxY -
            boundsPeca.minY
    };
}




// =====================================================
// CAPITALIZAÇÃO
// =====================================================


function aplicarCapitalizacao(
    texto
) {
    const valor =
        String(texto || "");


    switch (
        selectCapitalizacao.value
    ) {
        case "upper":
            return valor.toUpperCase();


        case "lower":
            return valor.toLowerCase();


        case "capitalize":
            return valor.replace(
                /(^|\s|-)(\p{L})/gu,
                (
                    _,
                    prefixo,
                    letra
                ) =>
                    prefixo +
                    letra.toUpperCase()
            );


        default:
            return valor;
    }
}




// =====================================================
// CARREGAMENTO DE FONTES
// =====================================================


function carregarFonte(
    caminho
) {
    if (
        cacheFontes.has(
            caminho
        )
    ) {
        return Promise.resolve(
            cacheFontes.get(
                caminho
            )
        );
    }


    if (
        fontesEmCarregamento.has(
            caminho
        )
    ) {
        return fontesEmCarregamento.get(
            caminho
        );
    }


    definirMensagem(
        "Carregando fonte..."
    );


    const promessa =
        new Promise(
            (
                resolve,
                reject
            ) => {
                opentype.load(
                    caminho,
                    (
                        erro,
                        fonte
                    ) => {
                        fontesEmCarregamento.delete(
                            caminho
                        );


                        if (erro) {
                            reject(
                                new Error(
                                    "Erro ao carregar a fonte. Verifique se a pasta fonts está no projeto."
                                )
                            );
                            return;
                        }


                        cacheFontes.set(
                            caminho,
                            fonte
                        );


                        resolve(
                            fonte
                        );
                    }
                );
            }
        );


    fontesEmCarregamento.set(
        caminho,
        promessa
    );


    return promessa;
}




// =====================================================
// PATH DE TEXTO COM ESPAÇAMENTO
// =====================================================


function criarPathTexto(
    fonte,
    texto,
    tamanho,
    espacamentoPercentual
) {
    const glyphs =
        fonte.stringToGlyphs(
            texto
        );


    const path =
        new opentype.Path();


    const escalaFonte =
        tamanho /
        fonte.unitsPerEm;


    const espacamentoExtra =
        tamanho *
        (
            espacamentoPercentual /
            100
        ) *
        0.22;


    let x = 0;


    for (
        let i = 0;
        i < glyphs.length;
        i++
    ) {
        const glyph =
            glyphs[i];


        const glyphPath =
            glyph.getPath(
                x,
                0,
                tamanho
            );


        path.commands.push(
            ...glyphPath.commands
        );


        const advance =
            (
                glyph.advanceWidth ||
                fonte.unitsPerEm *
                0.5
            ) *
            escalaFonte;


        let kerning = 0;


        if (
            i + 1 <
            glyphs.length
        ) {
            kerning =
                fonte.getKerningValue(
                    glyph,
                    glyphs[
                        i + 1
                    ]
                ) *
                escalaFonte;
        }


        x +=
            advance +
            kerning +
            espacamentoExtra;
    }


    return path;
}




// =====================================================
// CURVAS → POLÍGONOS
// =====================================================


function pontoQuadratico(
    p0,
    p1,
    p2,
    t
) {
    const mt =
        1 - t;


    return {
        x:
            mt * mt * p0.x +
            2 * mt * t * p1.x +
            t * t * p2.x,


        y:
            mt * mt * p0.y +
            2 * mt * t * p1.y +
            t * t * p2.y
    };
}




function pontoCubico(
    p0,
    p1,
    p2,
    p3,
    t
) {
    const mt =
        1 - t;


    return {
        x:
            mt * mt * mt * p0.x +
            3 * mt * mt * t * p1.x +
            3 * mt * t * t * p2.x +
            t * t * t * p3.x,


        y:
            mt * mt * mt * p0.y +
            3 * mt * mt * t * p1.y +
            3 * mt * t * t * p2.y +
            t * t * t * p3.y
    };
}




function pathParaPoligonos(
    path
) {
    const poligonos = [];


    let atual = [];
    let pontoAtual = null;


    const segmentosCurva = 20;


    function finalizar() {
        if (
            atual.length >= 3
        ) {
            poligonos.push(
                atual
            );
        }


        atual = [];
        pontoAtual = null;
    }


    for (
        const cmd
        of path.commands
    ) {
        if (
            cmd.type === "M"
        ) {
            if (
                atual.length >= 3
            ) {
                finalizar();
            }


            pontoAtual = {
                x: cmd.x,
                y: cmd.y
            };


            atual.push({
                ...pontoAtual
            });
        }


        else if (
            cmd.type === "L"
        ) {
            pontoAtual = {
                x: cmd.x,
                y: cmd.y
            };


            atual.push({
                ...pontoAtual
            });
        }


        else if (
            cmd.type === "Q"
        ) {
            if (!pontoAtual) {
                continue;
            }


            const inicio = {
                ...pontoAtual
            };


            const controle = {
                x: cmd.x1,
                y: cmd.y1
            };


            const fim = {
                x: cmd.x,
                y: cmd.y
            };


            for (
                let i = 1;
                i <= segmentosCurva;
                i++
            ) {
                atual.push(
                    pontoQuadratico(
                        inicio,
                        controle,
                        fim,
                        i /
                        segmentosCurva
                    )
                );
            }


            pontoAtual =
                fim;
        }


        else if (
            cmd.type === "C"
        ) {
            if (!pontoAtual) {
                continue;
            }


            const inicio = {
                ...pontoAtual
            };


            const controle1 = {
                x: cmd.x1,
                y: cmd.y1
            };


            const controle2 = {
                x: cmd.x2,
                y: cmd.y2
            };


            const fim = {
                x: cmd.x,
                y: cmd.y
            };


            for (
                let i = 1;
                i <= segmentosCurva;
                i++
            ) {
                atual.push(
                    pontoCubico(
                        inicio,
                        controle1,
                        controle2,
                        fim,
                        i /
                        segmentosCurva
                    )
                );
            }


            pontoAtual =
                fim;
        }


        else if (
            cmd.type === "Z"
        ) {
            if (
                atual.length >= 3
            ) {
                finalizar();
            }
        }
    }


    if (
        atual.length >= 3
    ) {
        finalizar();
    }


    return poligonos;
}




// =====================================================
// CLIPPER
// =====================================================


function converterParaClipper(
    poligonos
) {
    return poligonos.map(
        poligono =>
            poligono.map(
                ponto => ({
                    X:
                        Math.round(
                            ponto.x *
                            ESCALA_CLIPPER
                        ),


                    Y:
                        Math.round(
                            ponto.y *
                            ESCALA_CLIPPER
                        )
                })
            )
    );
}




function unirPaths(
    paths
) {
    const validos =
        paths.filter(
            path =>
                Array.isArray(path) &&
                path.length >= 3
        );


    if (!validos.length) {
        return [];
    }


    const clipper =
        new ClipperLib.Clipper();


    clipper.AddPaths(
        validos,
        ClipperLib.PolyType.ptSubject,
        true
    );


    const resultado =
        [];


    clipper.Execute(
        ClipperLib.ClipType.ctUnion,
        resultado,
        ClipperLib.PolyFillType.pftNonZero,
        ClipperLib.PolyFillType.pftNonZero
    );


    return resultado;
}




function offsetPaths(
    paths,
    distancia
) {
    if (!paths.length) {
        return [];
    }


    if (
        Math.abs(distancia) <
        0.000001
    ) {
        return unirPaths(
            paths
        );
    }


    const offset =
        new ClipperLib.ClipperOffset(
            2,
            0.25 *
            ESCALA_CLIPPER
        );


    offset.AddPaths(
        paths,
        ClipperLib.JoinType.jtRound,
        ClipperLib.EndType.etClosedPolygon
    );


    const resultado =
        [];


    offset.Execute(
        resultado,
        distancia *
        ESCALA_CLIPPER
    );


    return unirPaths(
        resultado
    );
}




function estaDentro(
    poligono,
    outro
) {
    if (
        !poligono.length ||
        !outro.length
    ) {
        return false;
    }


    return (
        ClipperLib.Clipper
            .PointInPolygon(
                poligono[0],
                outro
            ) !== 0
    );
}




function areaPath(
    path
) {
    let area = 0;


    for (
        let i = 0;
        i < path.length;
        i++
    ) {
        const p1 =
            path[i];


        const p2 =
            path[
                (
                    i + 1
                ) %
                path.length
            ];


        area +=
            p1.X *
            p2.Y -
            p2.X *
            p1.Y;
    }


    return area / 2;
}




function apenasContornosExternos(
    paths
) {
    return paths.filter(
        (
            path,
            indice
        ) => {
            const areaAtual =
                Math.abs(
                    areaPath(
                        path
                    )
                );


            for (
                let i = 0;
                i < paths.length;
                i++
            ) {
                if (
                    i === indice
                ) {
                    continue;
                }


                const areaOutro =
                    Math.abs(
                        areaPath(
                            paths[i]
                        )
                    );


                if (
                    areaOutro >
                        areaAtual &&
                    estaDentro(
                        path,
                        paths[i]
                    )
                ) {
                    return false;
                }
            }


            return true;
        }
    );
}




function selecionarContornoPrincipal(
    paths
) {
    if (!paths.length) {
        return null;
    }


    let principal =
        paths[0];


    let maiorArea =
        Math.abs(
            areaPath(
                principal
            )
        );


    for (
        let i = 1;
        i < paths.length;
        i++
    ) {
        const area =
            Math.abs(
                areaPath(
                    paths[i]
                )
            );


        if (
            area >
            maiorArea
        ) {
            maiorArea =
                area;


            principal =
                paths[i];
        }
    }


    return principal;
}




// =====================================================
// 0% DA ARGOLA COMEÇA NA ESQUERDA
// =====================================================


function iniciarPathPelaEsquerda(
    path
) {
    if (
        !path ||
        !path.length
    ) {
        return path;
    }


    let minX = Infinity;
    let minY = Infinity;
    let maxY = -Infinity;


    for (
        const p
        of path
    ) {
        minX =
            Math.min(
                minX,
                p.X
            );


        minY =
            Math.min(
                minY,
                p.Y
            );


        maxY =
            Math.max(
                maxY,
                p.Y
            );
    }


    const centroY =
        (
            minY +
            maxY
        ) /
        2;


    const tolerancia =
        1.5 *
        ESCALA_CLIPPER;


    let indice = 0;
    let melhorDistancia =
        Infinity;


    for (
        let i = 0;
        i < path.length;
        i++
    ) {
        const p =
            path[i];


        if (
            p.X <=
            minX +
            tolerancia
        ) {
            const distancia =
                Math.abs(
                    p.Y -
                    centroY
                );


            if (
                distancia <
                melhorDistancia
            ) {
                melhorDistancia =
                    distancia;


                indice = i;
            }
        }
    }


    return [
        ...path.slice(
            indice
        ),
        ...path.slice(
            0,
            indice
        )
    ];
}




// =====================================================
// PERÍMETRO / POSIÇÃO DA ARGOLA
// =====================================================


function normalizarVetor(
    x,
    y
) {
    const modulo =
        Math.hypot(
            x,
            y
        );


    if (
        modulo <= 0
    ) {
        return null;
    }


    return {
        x:
            x /
            modulo,
        y:
            y /
            modulo
    };
}




function construirPerimetro(
    path
) {
    const segmentos =
        [];


    let comprimentoTotal =
        0;


    for (
        let i = 0;
        i < path.length;
        i++
    ) {
        const p1 =
            path[i];


        const p2 =
            path[
                (
                    i + 1
                ) %
                path.length
            ];


        const comprimento =
            Math.hypot(
                p2.X -
                p1.X,
                p2.Y -
                p1.Y
            );


        if (
            comprimento <= 0
        ) {
            continue;
        }


        segmentos.push({
            p1,
            p2,
            inicio:
                comprimentoTotal,
            fim:
                comprimentoTotal +
                comprimento,
            comprimento
        });


        comprimentoTotal +=
            comprimento;
    }


    return {
        segmentos,
        comprimentoTotal
    };
}




function pontoNaDistancia(
    segmentos,
    comprimentoTotal,
    distancia
) {
    if (
        comprimentoTotal <= 0
    ) {
        return null;
    }


    let d =
        distancia %
        comprimentoTotal;


    if (
        d < 0
    ) {
        d +=
            comprimentoTotal;
    }


    for (
        const segmento
        of segmentos
    ) {
        if (
            d <=
            segmento.fim
        ) {
            const t =
                (
                    d -
                    segmento.inicio
                ) /
                segmento.comprimento;


            return {
                X:
                    segmento.p1.X +
                    (
                        segmento.p2.X -
                        segmento.p1.X
                    ) *
                    t,


                Y:
                    segmento.p1.Y +
                    (
                        segmento.p2.Y -
                        segmento.p1.Y
                    ) *
                    t
            };
        }
    }


    return {
        ...segmentos[
            segmentos.length - 1
        ].p2
    };
}




function pontoNoPerimetro(
    path,
    percentual
) {
    if (
        !path ||
        path.length < 2
    ) {
        return null;
    }


    const {
        segmentos,
        comprimentoTotal
    } =
        construirPerimetro(
            path
        );


    if (
        comprimentoTotal <= 0
    ) {
        return null;
    }


    let fracao =
        percentual /
        100;


    if (
        fracao >= 1
    ) {
        fracao = 0;
    }


    if (
        fracao < 0
    ) {
        fracao = 0;
    }


    const distanciaAtual =
        comprimentoTotal *
        fracao;


    const pontoAtual =
        pontoNaDistancia(
            segmentos,
            comprimentoTotal,
            distanciaAtual
        );


    if (!pontoAtual) {
        return null;
    }


    const janelaBase =
        Math.min(
            10 *
            ESCALA_CLIPPER,
            Math.max(
                3 *
                ESCALA_CLIPPER,
                comprimentoTotal *
                0.012
            )
        );


    function calcularTangente(
        distanciaJanela
    ) {
        const anterior =
            pontoNaDistancia(
                segmentos,
                comprimentoTotal,
                distanciaAtual -
                distanciaJanela
            );


        const posterior =
            pontoNaDistancia(
                segmentos,
                comprimentoTotal,
                distanciaAtual +
                distanciaJanela
            );


        if (
            !anterior ||
            !posterior
        ) {
            return null;
        }


        return normalizarVetor(
            posterior.X -
                anterior.X,
            posterior.Y -
                anterior.Y
        );
    }


    const curta =
        calcularTangente(
            janelaBase *
            0.35
        );


    const media =
        calcularTangente(
            janelaBase *
            0.70
        );


    const longa =
        calcularTangente(
            janelaBase
        );


    if (
        !curta ||
        !media ||
        !longa
    ) {
        return null;
    }


    const tangente =
        normalizarVetor(
            curta.x *
                0.45 +
            media.x *
                0.35 +
            longa.x *
                0.20,


            curta.y *
                0.45 +
            media.y *
                0.35 +
            longa.y *
                0.20
        );


    if (!tangente) {
        return null;
    }


    const area =
        areaPath(
            path
        );


    const normalExterna =
        area > 0
            ? {
                x:
                    tangente.y,
                y:
                    -tangente.x
            }
            : {
                x:
                    -tangente.y,
                y:
                    tangente.x
            };


    return {
        x:
            pontoAtual.X /
            ESCALA_CLIPPER,


        y:
            pontoAtual.Y /
            ESCALA_CLIPPER,


        tangente,
        normal:
            normalExterna
    };
}




// =====================================================
// ARGOLA
// =====================================================


function criarCirculo(
    cx,
    cy,
    raio,
    segmentos = 96
) {
    const path = [];


    for (
        let i = 0;
        i < segmentos;
        i++
    ) {
        const angulo =
            2 *
            Math.PI *
            i /
            segmentos;


        path.push({
            X:
                Math.round(
                    (
                        cx +
                        raio *
                        Math.cos(
                            angulo
                        )
                    ) *
                    ESCALA_CLIPPER
                ),


            Y:
                Math.round(
                    (
                        cy +
                        raio *
                        Math.sin(
                            angulo
                        )
                    ) *
                    ESCALA_CLIPPER
                )
        });
    }


    return path;
}




function criarConectorOrientado(
    ponto,
    centro,
    tangente,
    largura
) {
    const metade =
        largura /
        2;


    const tx =
        tangente.x *
        metade;


    const ty =
        tangente.y *
        metade;


    return [
        {
            X:
                Math.round(
                    (
                        ponto.x -
                        tx
                    ) *
                    ESCALA_CLIPPER
                ),
            Y:
                Math.round(
                    (
                        ponto.y -
                        ty
                    ) *
                    ESCALA_CLIPPER
                )
        },


        {
            X:
                Math.round(
                    (
                        ponto.x +
                        tx
                    ) *
                    ESCALA_CLIPPER
                ),
            Y:
                Math.round(
                    (
                        ponto.y +
                        ty
                    ) *
                    ESCALA_CLIPPER
                )
        },


        {
            X:
                Math.round(
                    (
                        centro.x +
                        tx
                    ) *
                    ESCALA_CLIPPER
                ),
            Y:
                Math.round(
                    (
                        centro.y +
                        ty
                    ) *
                    ESCALA_CLIPPER
                )
        },


        {
            X:
                Math.round(
                    (
                        centro.x -
                        tx
                    ) *
                    ESCALA_CLIPPER
                ),
            Y:
                Math.round(
                    (
                        centro.y -
                        ty
                    ) *
                    ESCALA_CLIPPER
                )
        }
    ];
}




// =====================================================
// BOUNDS / TRANSFORMAÇÃO
// =====================================================


function boundingBoxClipper(
    paths
) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;


    for (
        const path
        of paths
    ) {
        for (
            const ponto
            of path
        ) {
            const x =
                ponto.X /
                ESCALA_CLIPPER;


            const y =
                ponto.Y /
                ESCALA_CLIPPER;


            minX =
                Math.min(
                    minX,
                    x
                );


            minY =
                Math.min(
                    minY,
                    y
                );


            maxX =
                Math.max(
                    maxX,
                    x
                );


            maxY =
                Math.max(
                    maxY,
                    y
                );
        }
    }


    if (
        !Number.isFinite(
            minX
        )
    ) {
        return {
            minX: 0,
            minY: 0,
            maxX: 0,
            maxY: 0,
            width: 0,
            height: 0
        };
    }


    return {
        minX,
        minY,
        maxX,
        maxY,
        width:
            maxX -
            minX,
        height:
            maxY -
            minY
    };
}




function escalarPathsClipper(
    paths,
    escala
) {
    return paths.map(
        path =>
            path.map(
                ponto => ({
                    X:
                        Math.round(
                            ponto.X *
                            escala
                        ),
                    Y:
                        Math.round(
                            ponto.Y *
                            escala
                        )
                })
            )
    );
}




function escalarPathClipper(
    path,
    escala
) {
    return path.map(
        ponto => ({
            X:
                Math.round(
                    ponto.X *
                    escala
                ),
            Y:
                Math.round(
                    ponto.Y *
                    escala
                )
        })
    );
}




// =====================================================
// CLIPPER → SVG
// =====================================================


function numeroSvg(
    valor
) {
    return Number(
        valor
    ).toFixed(4)
        .replace(
            /\.?0+$/,
            ""
        );
}




function clipperParaSvg(
    paths
) {
    let d = "";


    for (
        const path
        of paths
    ) {
        if (
            !path.length
        ) {
            continue;
        }


        d +=
            `M ${
                numeroSvg(
                    path[0].X /
                    ESCALA_CLIPPER
                )
            } ${
                numeroSvg(
                    path[0].Y /
                    ESCALA_CLIPPER
                )
            } `;


        for (
            let i = 1;
            i < path.length;
            i++
        ) {
            d +=
                `L ${
                    numeroSvg(
                        path[i].X /
                        ESCALA_CLIPPER
                    )
                } ${
                    numeroSvg(
                        path[i].Y /
                        ESCALA_CLIPPER
                    )
                } `;
        }


        d += "Z ";
    }


    return d.trim();
}




function pathClipperParaSvg(
    path
) {
    return clipperParaSvg(
        [
            path
        ]
    );
}




// =====================================================
// OPEN TYPE PATH → SVG ESCALADO
// =====================================================


function openTypePathParaSvg(
    path,
    escala
) {
    const partes = [];


    for (
        const cmd
        of path.commands
    ) {
        if (
            cmd.type === "M" ||
            cmd.type === "L"
        ) {
            partes.push(
                `${
                    cmd.type
                } ${
                    numeroSvg(
                        cmd.x *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.y *
                        escala
                    )
                }`
            );
        }


        else if (
            cmd.type === "Q"
        ) {
            partes.push(
                `Q ${
                    numeroSvg(
                        cmd.x1 *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.y1 *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.x *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.y *
                        escala
                    )
                }`
            );
        }


        else if (
            cmd.type === "C"
        ) {
            partes.push(
                `C ${
                    numeroSvg(
                        cmd.x1 *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.y1 *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.x2 *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.y2 *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.x *
                        escala
                    )
                } ${
                    numeroSvg(
                        cmd.y *
                        escala
                    )
                }`
            );
        }


        else if (
            cmd.type === "Z"
        ) {
            partes.push(
                "Z"
            );
        }
    }


    return partes.join(
        " "
    );
}




// =====================================================
// RÉGUAS
// =====================================================


function gerarReguaHorizontal(
    larguraMm
) {
    reguaHorizontal.innerHTML =
        "";


    reguaHorizontal.style.width =
        `${
            larguraMm *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= larguraMm;
        mm++
    ) {
        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-horizontal";


        if (
            mm %
            10 === 0
        ) {
            marca.classList.add(
                "maior"
            );


            const label =
                document.createElement(
                    "span"
                );


            label.className =
                "label";


            label.textContent =
                mm;


            marca.appendChild(
                label
            );
        }


        else if (
            mm %
            5 === 0
        ) {
            marca.classList.add(
                "medio"
            );
        }


        marca.style.left =
            `${
                mm *
                PX_POR_MM
            }px`;


        reguaHorizontal.appendChild(
            marca
        );
    }
}




function gerarReguaVertical(
    alturaMm
) {
    reguaVertical.innerHTML =
        "";


    reguaVertical.style.height =
        `${
            alturaMm *
            PX_POR_MM
        }px`;


    for (
        let mm = 0;
        mm <= alturaMm;
        mm++
    ) {
        const marca =
            document.createElement(
                "div"
            );


        marca.className =
            "tick-vertical";


        if (
            mm %
            10 === 0
        ) {
            marca.classList.add(
                "maior"
            );


            const label =
                document.createElement(
                    "span"
                );


            label.className =
                "label";


            label.textContent =
                mm;


            marca.appendChild(
                label
            );
        }


        else if (
            mm %
            5 === 0
        ) {
            marca.classList.add(
                "medio"
            );
        }


        marca.style.top =
            `${
                mm *
                PX_POR_MM
            }px`;


        reguaVertical.appendChild(
            marca
        );
    }
}




// =====================================================
// PRANCHETA
// =====================================================


function atualizarPrancheta(
    svgPreview,
    visualBounds,
    boundsPeca
) {
    const larguraPranchetaMm =
        Math.max(
            60,
            Math.ceil(
                (
                    visualBounds.width +
                    MARGEM_PRANCHETA_MM *
                    2
                ) /
                10
            ) *
            10
        );


    const alturaPranchetaMm =
        Math.max(
            60,
            Math.ceil(
                (
                    visualBounds.height +
                    MARGEM_PRANCHETA_MM *
                    2
                ) /
                10
            ) *
            10
        );


    const larguraPx =
        larguraPranchetaMm *
        PX_POR_MM;


    const alturaPx =
        alturaPranchetaMm *
        PX_POR_MM;


    mesaMedicao.style.width =
        `${
            larguraPx +
            LARGURA_REGUA_VERTICAL
        }px`;


    mesaMedicao.style.height =
        `${
            alturaPx +
            ALTURA_REGUA_HORIZONTAL
        }px`;


    areaMedicao.style.width =
        `${larguraPx}px`;


    areaMedicao.style.height =
        `${alturaPx}px`;


    areaMedicao.style.setProperty(
        "--grid-1",
        `${PX_POR_MM}px`
    );


    areaMedicao.style.setProperty(
        "--grid-5",
        `${
            PX_POR_MM *
            5
        }px`
    );


    areaMedicao.style.setProperty(
        "--grid-10",
        `${
            PX_POR_MM *
            10
        }px`
    );


    const pecaWidth =
        visualBounds.width *
        PX_POR_MM;


    const pecaHeight =
        visualBounds.height *
        PX_POR_MM;


    pecaPreview.style.width =
        `${pecaWidth}px`;


    pecaPreview.style.height =
        `${pecaHeight}px`;


    pecaPreview.style.left =
        `${
            (
                larguraPx -
                pecaWidth
            ) /
            2
        }px`;


    pecaPreview.style.top =
        `${
            (
                alturaPx -
                pecaHeight
            ) /
            2
        }px`;


    pecaPreview.innerHTML =
        svgPreview;


    medidasPreview.textContent =
        `↔ ${
            boundsPeca.width
                .toFixed(1)
        } mm   ↕ ${
            boundsPeca.height
                .toFixed(1)
        } mm`;


    gerarReguaHorizontal(
        larguraPranchetaMm
    );


    gerarReguaVertical(
        alturaPranchetaMm
    );
}




// =====================================================
// SVG MARKUP
// =====================================================


function markupChaveiroCompleto({
    pathBase,
    pathFuro,
    pathTexto,
    preencher,
    autorMarkup
}) {
    return `
    <!-- VERMELHO = CORTE EXTERNO -->
    <path
        id="corte-chaveiro"
        d="${pathBase}"
        fill="none"
        stroke="#FF0000"
        stroke-width="${ESPESSURA_CORTE_MM}"
        stroke-linejoin="round"
        stroke-linecap="round"
    />


    <!-- VERMELHO = FURO -->
    <path
        id="furo-chaveiro"
        d="${pathFuro}"
        fill="none"
        stroke="#FF0000"
        stroke-width="${ESPESSURA_CORTE_MM}"
        stroke-linejoin="round"
        stroke-linecap="round"
    />


    <!-- AZUL = GRAVAÇÃO / PRETO = PREENCHIMENTO OPCIONAL -->
    <path
        id="letras-chaveiro"
        d="${pathTexto}"
        fill="${
            preencher
                ? "#000000"
                : "none"
        }"
        stroke="#0000FF"
        stroke-width="${ESPESSURA_GRAVACAO_MM}"
        stroke-linejoin="round"
        stroke-linecap="round"
        fill-rule="evenodd"
    />


    ${
        autorMarkup ||
        ""
    }
    `.trim();
}




function criarSvgDocumento(
    markup,
    bounds
) {
    const viewX =
        bounds.minX -
        MARGEM_SVG_DOWNLOAD_MM;


    const viewY =
        bounds.minY -
        MARGEM_SVG_DOWNLOAD_MM;


    const viewW =
        bounds.width +
        MARGEM_SVG_DOWNLOAD_MM *
        2;


    const viewH =
        bounds.height +
        MARGEM_SVG_DOWNLOAD_MM *
        2;


    return `
<svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="${
        numeroSvg(
            viewX
        )
    } ${
        numeroSvg(
            viewY
        )
    } ${
        numeroSvg(
            viewW
        )
    } ${
        numeroSvg(
            viewH
        )
    }"
    width="${
        viewW.toFixed(3)
    }mm"
    height="${
        viewH.toFixed(3)
    }mm"
    preserveAspectRatio="xMinYMin meet"
    shape-rendering="geometricPrecision"
>
    ${markup}
</svg>
    `.trim();
}




// =====================================================
// GERAÇÃO
// =====================================================


async function gerarSvg() {
    const meuId =
        ++geracaoAtual;


    const inicioTotal =
        performance.now();


    botaoBaixar.disabled =
        true;


    botaoBaixarDuplaCamada.disabled =
        true;


    svgGerado =
        "";


    svgGeradoCamada2 =
        "";


    try {
        const textoEntrada =
            inputTexto.value.trim();


        const texto =
            aplicarCapitalizacao(
                textoEntrada
            );


        const tamanho =
            Number(
                inputTamanho.value
            );


        const borda =
            Number(
                inputBorda.value
            );


        const diametroFuro =
            Number(
                inputFuro.value
            );


        const espessuraArgola =
            Number(
                inputEspessuraArgola.value
            );


        const posicaoArgola =
            Number(
                inputPosicaoArgola.value
            );


        let alturaFinal =
            Number(
                inputAlturaFinal.value
            );


        let limiteDimensionalAplicado =
            false;


        const engrossarPercentual =
            Number(
                inputEngrossar.value
            );


        const espacamentoPercentual =
            Number(
                inputEspacamentoLetras.value
            );


        const incluirPreenchimento =
            inputIncluirPreenchimento.checked;


        valorPosicaoArgola.textContent =
            `${
                posicaoArgola
                    .toFixed(1)
            }%`;


        valorEngrossar.textContent =
            `${
                engrossarPercentual
                    .toFixed(0)
            }%`;


        valorEspacamentoLetras.textContent =
            `${
                espacamentoPercentual
                    .toFixed(0)
            }%`;


        if (!texto) {
            throw new Error(
                "Digite um texto."
            );
        }


        if (
            !Number.isFinite(
                tamanho
            ) ||
            tamanho <= 0
        ) {
            throw new Error(
                "Tamanho da fonte inválido."
            );
        }


        if (
            !Number.isFinite(
                borda
            ) ||
            borda <= 0
        ) {
            throw new Error(
                "Borda inválida."
            );
        }


        if (
            !Number.isFinite(
                diametroFuro
            ) ||
            diametroFuro <= 0
        ) {
            throw new Error(
                "Diâmetro do furo inválido."
            );
        }


        if (
            !Number.isFinite(
                espessuraArgola
            ) ||
            espessuraArgola <= 0
        ) {
            throw new Error(
                "Espessura da argola inválida."
            );
        }


        if (
            !Number.isFinite(
                alturaFinal
            ) ||
            alturaFinal <= 0
        ) {
            throw new Error(
                "Altura final inválida."
            );
        }


        if (
            alturaFinal >
            ALTURA_MAX_CHAVEIRO_MM
        ) {
            alturaFinal =
                ALTURA_MAX_CHAVEIRO_MM;


            inputAlturaFinal.value =
                ALTURA_MAX_CHAVEIRO_MM;


            limiteDimensionalAplicado =
                true;
        }


        validarAutor();


        const fonte =
            await carregarFonte(
                selectFonte.value
            );


        if (
            meuId !==
            geracaoAtual
        ) {
            return;
        }


        // =========================================
        // TEXTO
        // =========================================


        const pathTextoOriginal =
            criarPathTexto(
                fonte,
                texto,
                tamanho,
                espacamentoPercentual
            );


        const poligonosTexto =
            pathParaPoligonos(
                pathTextoOriginal
            );


        if (
            !poligonosTexto.length
        ) {
            throw new Error(
                "Não foi possível gerar as letras."
            );
        }


        let textoClipper =
            unirPaths(
                converterParaClipper(
                    poligonosTexto
                )
            );


        if (
            !textoClipper.length
        ) {
            throw new Error(
                "Não foi possível converter as letras para geometria."
            );
        }


        // Ajuste de espessura. O percentual é intencionalmente
        // suave para preservar os formatos das fontes.
        const deltaEngrossar =
            tamanho *
            (
                engrossarPercentual /
                100
            ) *
            0.06;


        if (
            Math.abs(
                deltaEngrossar
            ) >
            0.000001
        ) {
            const ajustado =
                offsetPaths(
                    textoClipper,
                    deltaEngrossar
                );


            if (
                ajustado.length
            ) {
                textoClipper =
                    ajustado;
            }
        }


        // =========================================
        // CONTORNO DA BASE
        // =========================================


        let contorno =
            offsetPaths(
                textoClipper,
                borda
            );


        contorno =
            apenasContornosExternos(
                contorno
            );


        if (
            !contorno.length
        ) {
            throw new Error(
                "Não foi possível gerar o contorno do chaveiro."
            );
        }


        // =========================================
        // ARGOLA
        // =========================================


        let contornoPrincipal =
            selecionarContornoPrincipal(
                contorno
            );


        contornoPrincipal =
            iniciarPathPelaEsquerda(
                contornoPrincipal
            );


        const posicao =
            pontoNoPerimetro(
                contornoPrincipal,
                posicaoArgola
            );


        if (!posicao) {
            throw new Error(
                "Não foi possível calcular a posição da argola."
            );
        }


        const raioFuro =
            diametroFuro /
            2;


        const raioExterno =
            raioFuro +
            espessuraArgola;


        const sobreposicao =
            Math.max(
                1.5,
                espessuraArgola *
                0.7
            );


        const distanciaCentro =
            raioExterno -
            sobreposicao;


        const centroArgola = {
            x:
                posicao.x +
                posicao.normal.x *
                distanciaCentro,


            y:
                posicao.y +
                posicao.normal.y *
                distanciaCentro
        };


        const circuloExterno =
            criarCirculo(
                centroArgola.x,
                centroArgola.y,
                raioExterno
            );


        const larguraConector =
            raioExterno *
            1.25;


        const conector =
            criarConectorOrientado(
                posicao,
                centroArgola,
                posicao.tangente,
                larguraConector
            );


        let baseCompleta =
            unirPaths([
                ...contorno,
                circuloExterno,
                conector
            ]);


        baseCompleta =
            apenasContornosExternos(
                baseCompleta
            );


        if (
            !baseCompleta.length
        ) {
            throw new Error(
                "Não foi possível unir a argola ao chaveiro."
            );
        }


        const furo =
            criarCirculo(
                centroArgola.x,
                centroArgola.y,
                raioFuro
            );


        // =========================================
        // ESCALA FINAL PARA MILÍMETROS
        // =========================================


        const bboxDesign =
            boundingBoxClipper(
                baseCompleta
            );


        if (
            bboxDesign.width <= 0 ||
            bboxDesign.height <= 0
        ) {
            throw new Error(
                "A geometria final possui dimensões inválidas."
            );
        }


        const escalaPorAlturaSolicitada =
            alturaFinal /
            bboxDesign.height;


        const escalaPorLarguraMaxima =
            LARGURA_MAX_CHAVEIRO_MM /
            bboxDesign.width;


        const escalaPorAlturaMaxima =
            ALTURA_MAX_CHAVEIRO_MM /
            bboxDesign.height;


        const escalaFinal =
            Math.min(
                escalaPorAlturaSolicitada,
                escalaPorLarguraMaxima,
                escalaPorAlturaMaxima
            );


        if (
            escalaFinal <
            escalaPorAlturaSolicitada -
            0.000001
        ) {
            limiteDimensionalAplicado =
                true;
        }


        const baseMm =
            escalarPathsClipper(
                baseCompleta,
                escalaFinal
            );


        const furoMm =
            escalarPathClipper(
                furo,
                escalaFinal
            );


        const textoMmClipper =
            escalarPathsClipper(
                textoClipper,
                escalaFinal
            );


        const boundsPeca =
            boundingBoxClipper(
                baseMm
            );


        const boundsTexto =
            boundingBoxClipper(
                textoMmClipper
            );


        const pathBase =
            clipperParaSvg(
                baseMm
            );


        const pathFuro =
            pathClipperParaSvg(
                furoMm
            );


        let pathTexto;


        if (
            Math.abs(
                deltaEngrossar
            ) <
            0.000001
        ) {
            pathTexto =
                openTypePathParaSvg(
                    pathTextoOriginal,
                    escalaFinal
                );
        }


        else {
            pathTexto =
                clipperParaSvg(
                    textoMmClipper
                );
        }


        const autorMarkup =
            markupAutor(
                boundsPeca
            );


        const visualBounds =
            boundsVisuais(
                boundsPeca
            );


        dimensoesFinais.textContent =
            `Dimensões finais: ${
                boundsPeca.width
                    .toFixed(1)
            } × ${
                boundsPeca.height
                    .toFixed(1)
            } mm`;


        const completoMarkup =
            markupChaveiroCompleto({
                pathBase,
                pathFuro,
                pathTexto,
                preencher:
                    incluirPreenchimento,
                autorMarkup
            });


        // =========================================
        // PREVIEW
        // =========================================


        const svgPreview =
            `
<svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="${
        numeroSvg(
            visualBounds.minX
        )
    } ${
        numeroSvg(
            visualBounds.minY
        )
    } ${
        numeroSvg(
            visualBounds.width
        )
    } ${
        numeroSvg(
            visualBounds.height
        )
    }"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid meet"
    shape-rendering="geometricPrecision"
>
    ${completoMarkup}
</svg>
            `.trim();


        // =========================================
        // ARQUIVO 1 / NORMAL
        // =========================================


        svgGerado =
            criarSvgDocumento(
                completoMarkup,
                visualBounds
            );


        // =========================================
        // ARQUIVO 2 DA DUPLA CAMADA
        // Somente o contorno do NOME em vermelho.
        // Sem base, sem argola, sem autor e sem preto.
        // =========================================


        const camada2Markup =
            `
    <!-- SOMENTE O CONTORNO DAS LETRAS = CORTE -->
    <path
        id="letras-corte"
        d="${pathTexto}"
        fill="none"
        stroke="#FF0000"
        stroke-width="${ESPESSURA_CORTE_MM}"
        stroke-linejoin="round"
        stroke-linecap="round"
        fill-rule="evenodd"
    />
            `.trim();


        svgGeradoCamada2 =
            criarSvgDocumento(
                camada2Markup,
                boundsTexto
            );


        if (
            meuId !==
            geracaoAtual
        ) {
            return;
        }


        atualizarPrancheta(
            svgPreview,
            visualBounds,
            boundsPeca
        );


        botaoBaixar.disabled =
            false;


        botaoBaixarDuplaCamada.disabled =
            false;


        const avisoLimite =
            limiteDimensionalAplicado
                ? " Limite de 80 × 50 mm aplicado automaticamente."
                : "";


        definirMensagem(
            `Pronto em ${
                (
                    performance.now() -
                    inicioTotal
                ).toFixed(0)
            } ms. Arquivo: ${
                nomeArquivoNormal()
            }.${avisoLimite}`
        );
    }


    catch (
        erro
    ) {
        console.error(
            erro
        );


        if (
            meuId ===
            geracaoAtual
        ) {
            svgGerado =
                "";


            svgGeradoCamada2 =
                "";


            botaoBaixar.disabled =
                true;


            botaoBaixarDuplaCamada.disabled =
                true;


            definirMensagem(
                "Erro: " +
                erro.message,
                true
            );
        }
    }
}




// =====================================================
// DOWNLOAD
// =====================================================


function baixarConteudoSvg(
    svg,
    nomeArquivo
) {
    if (!svg) {
        return;
    }


    const conteudo =
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        svg;


    const blob =
        new Blob(
            [
                conteudo
            ],
            {
                type:
                    "image/svg+xml;charset=utf-8"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;


    link.download =
        nomeArquivo;


    document.body.appendChild(
        link
    );


    link.click();


    link.remove();


    setTimeout(
        () =>
            URL.revokeObjectURL(
                url
            ),
        1000
    );
}




function baixarSvg() {
    if (!svgGerado) {
        return;
    }


    try {
        validarAutor();
    }


    catch (
        erro
    ) {
        definirMensagem(
            erro.message,
            true
        );


        inputNomeAutor.focus();


        return;
    }


    baixarConteudoSvg(
        svgGerado,
        nomeArquivoNormal()
    );
}




function baixarDuplaCamada() {
    if (
        !svgGerado ||
        !svgGeradoCamada2
    ) {
        return;
    }


    try {
        validarAutor();
    }


    catch (
        erro
    ) {
        definirMensagem(
            erro.message,
            true
        );


        inputNomeAutor.focus();


        return;
    }


    // Duas descargas disparadas pela mesma ação do usuário.
    // Alguns navegadores podem solicitar autorização
    // para múltiplos downloads na primeira utilização.
    baixarConteudoSvg(
        svgGerado,
        nomeArquivoDuplo1()
    );


    baixarConteudoSvg(
        svgGeradoCamada2,
        nomeArquivoDuplo2()
    );


    definirMensagem(
        `Gerados: ${
            nomeArquivoDuplo1()
        } e ${
            nomeArquivoDuplo2()
        }`
    );
}




// =====================================================
// ATUALIZAÇÃO
// =====================================================


function solicitarAtualizacao() {
    botaoBaixar.disabled =
        true;


    botaoBaixarDuplaCamada.disabled =
        true;


    if (
        frameAtualizacao !==
        null
    ) {
        return;
    }


    frameAtualizacao =
        requestAnimationFrame(
            () => {
                frameAtualizacao =
                    null;


                gerarSvg();
            }
        );
}




// =====================================================
// EVENTOS
// =====================================================


[
    inputTexto,
    selectFonte,
    inputTamanho,
    inputBorda,
    inputFuro,
    inputEspessuraArgola,
    inputAlturaFinal
]
.forEach(
    elemento => {
        const evento =
            elemento.tagName ===
            "SELECT"
                ? "change"
                : "input";


        elemento.addEventListener(
            evento,
            solicitarAtualizacao
        );
    }
);




inputEngrossar.addEventListener(
    "input",
    () => {
        valorEngrossar.textContent =
            `${
                Number(
                    inputEngrossar.value
                ).toFixed(0)
            }%`;


        solicitarAtualizacao();
    }
);




inputEspacamentoLetras.addEventListener(
    "input",
    () => {
        valorEspacamentoLetras.textContent =
            `${
                Number(
                    inputEspacamentoLetras.value
                ).toFixed(0)
            }%`;


        solicitarAtualizacao();
    }
);




selectCapitalizacao.addEventListener(
    "change",
    solicitarAtualizacao
);




inputPosicaoArgola.addEventListener(
    "input",
    () => {
        valorPosicaoArgola.textContent =
            `${
                Number(
                    inputPosicaoArgola.value
                ).toFixed(1)
            }%`;


        solicitarAtualizacao();
    }
);




inputIncluirPreenchimento.addEventListener(
    "change",
    solicitarAtualizacao
);




inputIdentificarAutor.addEventListener(
    "change",
    () => {
        if (versaoFerramenta) {
            versaoFerramenta.textContent =
                `v${VERSAO_FERRAMENTA}`;
        }


        inputNomeAutor.disabled =
            !inputIdentificarAutor.checked;


        if (
            inputIdentificarAutor.checked
        ) {
            inputNomeAutor.focus();
        }


        solicitarAtualizacao();
    }
);




inputNomeAutor.addEventListener(
    "input",
    () => {
        inputNomeAutor.value =
            inputNomeAutor.value
                .replace(
                    /[\r\n]+/g,
                    " "
                );


        solicitarAtualizacao();
    }
);




botaoBaixar.addEventListener(
    "click",
    baixarSvg
);




botaoBaixarDuplaCamada.addEventListener(
    "click",
    baixarDuplaCamada
);




// =====================================================
// INICIALIZAÇÃO
// =====================================================


window.addEventListener(
    "load",
    () => {
        inputNomeAutor.disabled =
            !inputIdentificarAutor.checked;


        valorEngrossar.textContent =
            `${
                Number(
                    inputEngrossar.value
                ).toFixed(0)
            }%`;


        valorEspacamentoLetras.textContent =
            `${
                Number(
                    inputEspacamentoLetras.value
                ).toFixed(0)
            }%`;


        valorPosicaoArgola.textContent =
            `${
                Number(
                    inputPosicaoArgola.value
                ).toFixed(1)
            }%`;


        solicitarAtualizacao();
    }
);