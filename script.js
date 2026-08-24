
if (window.location.pathname.endsWith('index.html') && !localStorage.getItem('token')) {
    window.location.href = 'login.html';
}
function abrirTab(index) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    document.querySelectorAll('.tab-content')[index].classList.add('active');
    document.querySelectorAll('.tab-btn')[index].classList.add('active');

    if (index === 0) {
        listarProdutos();
    }
}

function formatarResposta(resultado) {
    if (resultado.erro) {
        return `
            <div style="
                color: #721c24;
                padding: 15px;
                background: #f8d7da;
                border: 1px solid #f5c6cb;
                border-radius: 5px;
                font-weight: bold;
            ">
                ⚠️ Erro: ${resultado.erro}
            </div>
        `;
    }

    let html = `
        <div style="
            padding: 15px;
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
            border-radius: 5px;
        ">
            <h3 style="
                margin-top: 0;
                margin-bottom: 15px;
                border-bottom: 1px solid #c3e6cb;
                padding-bottom: 5px;
            ">
                ✅ Sucesso
            </h3>

            <ul style="
                list-style-type: none;
                padding-left: 0;
                margin: 0;
            ">
    `;

    for (const [key, value] of Object.entries(resultado)) {

        let label = key.charAt(0).toUpperCase() + key.slice(1);

        if (key.toLowerCase() === "imc") {
            label = "IMC";
        }

        // Se for o objeto produto, mostra apenas o nome
        if (key === "produto" && typeof value === "object") {
            html += `
                <li style="margin-bottom: 8px; font-size: 16px;">
                    <strong style="color: #0b2e13;">
                        Produto:
                    </strong>
                    ${value.nome || "Sem nome"}
                </li>
            `;
        } else {
            html += `
                <li style="margin-bottom: 8px; font-size: 16px;">
                    <strong style="color: #0b2e13;">
                        ${label}:
                    </strong>
                    ${value}
                </li>
            `;
        }
    }

    html += `
            </ul>
        </div>
    `;

    return html;
}

async function cadastrarProduto() {
    const dados = {
        caracteristica: document.getElementById("caracteristica").value,
        nome: document.getElementById("produto_nome").value,
        preco: document.getElementById("preco").value,
        quantidade: document.getElementById("quantidade").value
    };

    try {
        const res = await fetch("http://localhost:3000/produtos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        });

        const resultado = await res.json();

        const resultadoElemento = document.getElementById("resultadoProduto");

        resultadoElemento.innerHTML = formatarResposta(resultado);

        setTimeout(() => {
            resultadoElemento.innerHTML = "";
        }, 5000);

    } catch (erro) {

        const resultadoElemento = document.getElementById("resultadoProduto");

        resultadoElemento.innerHTML = formatarResposta({
            erro: "Falha na comunicação com o servidor."
        });

        setTimeout(() => {
            resultadoElemento.innerHTML = "";
        }, 5000);
    }
}

async function login() {
    const dados = {
        user: document.getElementById("user").value,
        senha: document.getElementById("senha").value
    }

    try {
        const res = await fetch("http://localhost:3000/login ", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        });

        const resultado = await res.json();
        if (resultado.token) {
            localStorage.setItem("token", resultado.token);
            window.location.href = "index.html";
        } else {
            alert("Login inválido!");
        }
    } catch (erro) {
        alert("Falha na comunicação com o servidor.");
    }
}

async function cadastrarUsuario() {
    const dados = {
        nome: document.getElementById("nome").value,
        email: document.getElementById("email").value,
        senha: document.getElementById("senha").value
    }

    try {
        const res = await fetch("http://localhost:3000/usuarios", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        });

        const resultado = await res.json();
        if (resultado.token) {
            localStorage.setItem("token", resultado.token);
            window.location.href = "index.html";
        } else {
            alert("Cadastro inválido!");
        }
    } catch (erro) {
        alert("Falha na comunicação com o servidor.");
    }
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
}

async function listarProdutos() {
    // Limpar o input de busca
    const buscaInput = document.getElementById("busca_caracteristica");
    if (buscaInput) buscaInput.value = "";

    try {
        const res = await fetch("http://localhost:3000/produtos");
        const produtos = await res.json();
        renderizarProdutos(produtos);
    } catch (erro) {
        const container = document.getElementById("listaProdutos");
        if (container) {
            container.innerHTML = `<div style="color: #721c24; padding: 15px; background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px;">⚠️ Falha ao carregar clientes do servidor.</div>`;
        }
    }
}

async function buscarProdutos() {
    const campoBusca = document.getElementById("busca_caracteristica");
    const termo = campoBusca.value.trim().toLowerCase();

    console.log("Termo pesquisado:", termo);

    if (!termo) {
        listarProdutos();
        return;
    }

    try {
        const res = await fetch("http://localhost:3000/produtos");
        const produtos = await res.json();

        console.log("Produtos recebidos:", produtos);

        const filtrados = produtos.filter(produto => {
            const nome = String(produto.nome || "").toLowerCase();
            const caracteristica = String(produto.caracteristica || "").toLowerCase();

            return nome.includes(termo) || caracteristica.includes(termo);
        });

        console.log("Produtos encontrados:", filtrados);

        renderizarProdutos(filtrados);

    } catch (erro) {
        console.error("Erro na busca:", erro);

        const container = document.getElementById("listaProdutos");

        if (container) {
            container.innerHTML = `
                <div style="color: #721c24; padding: 15px; background: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px;">
                    ⚠️ Falha ao buscar produto.
                </div>
            `;
        }
    }
}

function renderizarProdutos(produtos) {
    const container = document.getElementById("listaProdutos");
    if (!container) return;

    if (!produtos || produtos.length === 0) {
        container.innerHTML = `<div class="no-clients">Nenhum produto encontrado.</div>`;
        return;
    }

    let html = "";
    produtos.forEach(produto => {
        html += `
            <div class="client-card">
                <h3>${produto.nome || 'Sem Nome'}</h3>
                <p><strong>caracteristica:</strong> ${produto.caracteristica || '-'}</p>
                <p><strong>nome:</strong> ${produto.nome || '-'}</p>
                <p><strong>preço:</strong> ${produto.preco || '-'}</p>
                <p><strong>quantidade:</strong> ${produto.quantidade || '-'}</p>
            </div>
        `;
    });
    container.innerHTML = html;
}

// Carregar lista de clientes automaticamente ao abrir index.html
if (window.location.pathname.endsWith('index.html') && localStorage.getItem('token')) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', listarProdutos);
    } else {
        listarProdutos();
    }
}
// 3. Lógica do JavaScript
const botao = document.getElementById('botao-tema');

// Verifica se o usuário já visitou o site antes e tinha escolhido o modo escuro
if (localStorage.getItem('tema-salvo') === 'escuro') {
    document.body.classList.add('dark');
}

// Escuta o clique do botão
botao.addEventListener('click', () => {
    // Adiciona a classe se não existir, ou remove se já existir
    document.body.classList.toggle('dark');

    // Salva a escolha atual no navegador para lembrar na próxima visita
    if (document.body.classList.contains('dark')) {
        localStorage.setItem('tema-salvo', 'escuro');
    } else {
        localStorage.setItem('tema-salvo', 'claro');
    }
});