# 📋 KanbanFlow - Sistema de Gerenciamento de Tarefas com JWT Auth

> Um aplicativo completo de gerenciamento de tarefas no estilo **Kanban**, desenvolvido 100% com **HTML5, CSS3 e JavaScript Vanilla**, sem frameworks ou dependências externas, agora com **sistema de autenticação JWT simulado no client-side**.

![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)
![Tecnologia](https://img.shields.io/badge/tecnologia-Vanilla%20JS%20ES6%2B-yellow.svg)
![SubtleCrypto](https://img.shields.io/badge/seguran%C3%A7a-Web%20Crypto%20API-green.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

---

## 🌟 Funcionalidades Principais

- 🔐 **Sistema de Autenticação (Login/Cadastro):**
  - Cadastro de usuários com validação de e-mail único e confirmação de senha.
  - Hashing seguro de senhas com **SHA-256 via SubtleCrypto (Web Crypto API)** antes de salvar no JSON.
  - Geração de **Token JWT simulado** (`header.payload.signature`) com assinatura **HMAC-SHA256**.
  - Expiração automática de sessão em 2 horas (`exp`).
  - Proteção de rotas: o acesso à UI e aos quadros é totalmente bloqueado se o token não for válido.
- 👤 **Multi-usuário e Isolamento de Dados:** Cada Kanban salvo possui um vínculo com o `ownerId` do usuário autenticado, garantindo que cada usuário veja e gerencie apenas os seus próprios projetos.
- 📂 **Múltiplos Kanbans (Projetos):** Crie e gerencie quadros independentes com nome, cor e ícones personalizados.
- 📌 **Colunas Fixas e Customizadas:** Quadros com 3 colunas fixas (*A Fazer*, *Fazendo* e *Feitas*) e criação/exclusão de colunas personalizadas.
- ✋ **Drag and Drop Nativo:** Arraste e solte tarefas entre colunas via API nativa HTML5 Drag and Drop.
- 🚨 **Regras de Prazos e Indicadores de Cores:** Destaques visuais por cores (Vermelho para Atrasadas, Verde para Concluídas no Prazo e Laranja para Concluídas Atrasadas).
- 🕒 **Registro Automático de Conclusão:** Registro da data/hora exata ao mover tarefas para *Feitas*.
- 📊 **Dashboard Analítico em `<canvas>`:** Gráficos interativos (Donut, Barras e Linha) desenhados puramente com a API 2D nativa do Canvas.
- 🔔 **Sino de Notificações com Atalho:** Alertas visuais e atalho direto para localizar tarefas atrasadas no quadro.
- 💾 **Persistência em JSON Local & Backup:** Armazenamento via `localStorage` com suporte para exportar e importar backups JSON.

---

## 🔒 Aviso Importante de Segurança (JWT Client-Side Simulado)

> [!WARNING]
> **Limitação de Segurança:** Este projeto gera e valida os tokens JWT inteiramente no navegador (*client-side*) utilizando a **Web Crypto API (SubtleCrypto)** para fins de demonstração, arquitetura modular e estudos. Em uma aplicação de produção real, a assinatura e validação do token JWT **devem ser executadas exclusivamente no servidor/backend**, pois a chave secreta de assinatura HMAC em código client-side pode ser inspecionada pelo usuário final.

---

## 🛠️ Tecnologias Utilizadas

- **HTML5:** Estrutura semântica e acessível.
- **CSS3:** Variáveis de design (CSS Custom Properties), Glassmorphism, temas Dark UI, Flexbox e CSS Grid.
- **JavaScript (ES6+ Módulos Nativos):** `AuthModule`, `StorageService`, `KanbanModule`, `ColumnsModule`, `TasksModule`, `DragDropModule`, `ChartsModule`, `NotificationsModule` e `AppModule`.
- **Web Crypto API (`window.crypto.subtle`):** Hashing SHA-256 e assinaturas HMAC-SHA256.
- **HTML5 Canvas API:** Renderização vetorial dos gráficos.

---

## 📁 Estrutura do Projeto

```
Kanban v1/
├── index.html              # Interface principal, modais e tela de login/cadastro
├── README.md               # Documentação do repositório
├── css/
│   ├── main.css            # Estilos globais e variáveis de tema
│   ├── auth.css            # Estilos do modal de login/cadastro e avatar do usuário
│   ├── kanban.css          # Estilos do quadro, colunas e cards
│   ├── modal.css           # Estilos de diálogos e formulários
│   ├── dashboard.css       # Layout das métricas e containers de canvas
│   └── notifications.css   # Sino e dropdown de tarefas atrasadas
└── js/
    ├── auth.js             # Módulo de Autenticação JWT e Web Crypto API
    ├── storage.js          # Persistência JSON e filtro por ownerId
    ├── kanban.js           # Gerenciamento de múltiplos projetos por usuário
    ├── columns.js          # Colunas fixas e personalizadas
    ├── tasks.js            # Ciclo de vida das tarefas e regras de cores
    ├── dragdrop.js         # Manipuladores da API Drag & Drop HTML5
    ├── charts.js           # Desenho dos gráficos em Canvas 2D
    ├── notifications.js    # Sino e central de alertas de prazos
    └── app.js              # Inicializador global e proteção de rotas
```

---

## 🚀 Como Executar o Projeto

1. Clone o repositório ou baixe os arquivos da pasta `Kanban v1`.
2. Abra o arquivo **`index.html`** em qualquer navegador moderno.
3. Clique na aba **"Criar Conta"** na tela inicial de login para registrar seu primeiro usuário (ex: `admin@kanbanflow.com` com senha `admin123`).
4. Faça login para desbloquear o acesso aos seus quadros e dashboard.

---

## 📜 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
