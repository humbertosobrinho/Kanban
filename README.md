# 📋 KanbanFlow - Sistema de Gerenciamento de Tarefas
> Um aplicativo completo de gerenciamento de tarefas no estilo **Kanban**, desenvolvido 100% com **HTML5, CSS3 e JavaScript Vanilla**, sem frameworks ou dependências externas.
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)
![Tecnologia](https://img.shields.io/badge/tecnologia-Vanilla%20JS-yellow.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
---
## 🌟 Funcionalidades Principais
- 📂 **Múltiplos Kanbans (Projetos):** Crie e gerencie quadros independentes para diferentes projetos, com nome, cor e ícones personalizados.
- 📌 **Colunas Fixas e Customizadas:** Cada Kanban conta com 3 colunas fixas não-removíveis (*A Fazer*, *Fazendo* e *Feitas*) e permite criar colunas personalizadas que podem ser renomeadas ou excluídas.
- ✋ **Drag and Drop Nativo:** Arraste e solte tarefas suavemente entre colunas via API nativa HTML5 Drag and Drop.
- 🚨 **Regras de Prazos e Indicadores de Cores:**
  - **Atrasadas (Borda Vermelha):** Tarefas pendentes com prazo de vencimento expirado.
  - **Concluídas no Prazo (Borda Verde):** Tarefas finalizadas dentro da data limite.
  - **Concluídas com Atraso (Borda Laranja):** Tarefas entregues após o prazo.
- 🕒 **Registro Automático de Conclusão:** Ao mover qualquer tarefa para a coluna *Feitas*, a data e hora exatas de conclusão são salvas automaticamente.
- 📊 **Dashboard Analítico em `<canvas>`:** Gráficos interativos (Donut, Barras e Linha de evolução temporal) desenhados puramente com a API 2D nativa do Canvas, sem bibliotecas externas.
- 🔔 **Sino de Notificações com Atalho:** Badge contador de pendências atrasadas e dropdown interativo que localiza e destaca a tarefa diretamente no quadro.
- 💾 **Persistência em JSON Local & Backup:** Armazenamento via `localStorage` com simulação de API assíncrona (`Promises`), além de botões para **Exportar** e **Importar** backups em arquivos JSON.
---
## 🛠️ Tecnologias Utilizadas
- **HTML5:** Estrutura semântica e acessível.
- **CSS3:** Variáveis de design (CSS Custom Properties), Glassmorphism, temas Dark UI, Flexbox e CSS Grid.
- **JavaScript (ES6+):** Código modularizado em módulos nativos (Storage, Kanban, Columns, Tasks, Drag & Drop, Charts, Notifications e App).
- **HTML5 Canvas API:** Renderização vetorial dos gráficos do Dashboard.
---
## 📁 Estrutura do Projeto
```
Kanban v1/
├── index.html              # Interface principal e modais
├── README.md               # Documentação do repositório
├── css/
│   ├── main.css            # Estilos globais e variáveis de tema
│   ├── kanban.css          # Estilos do quadro, colunas e cards
│   ├── modal.css           # Estilos de diálogos e formulários
│   ├── dashboard.css       # Layout das métricas e containers de canvas
│   └── notifications.css   # Sino e dropdown de tarefas atrasadas
└── js/
    ├── storage.js          # Persistência JSON e métodos CRUD assíncronos
    ├── kanban.js           # Gerenciamento de múltiplos projetos
    ├── columns.js          # Colunas fixas e personalizadas
    ├── tasks.js            # Ciclo de vida das tarefas e regras de cores
    ├── dragdrop.js         # Manipuladores da API Drag & Drop HTML5
    ├── charts.js           # Desenho dos gráficos em Canvas 2D
    ├── notifications.js    # Sino e central de alertas de prazos
    └── app.js              # Inicializador global e gerenciador de abas
```
---
## 🚀 Como Executar o Projeto
Não é necessária a instalação de Node.js, compiladores ou gerenciadores de pacote (`npm`/`yarn`).
1. **Clone este repositório:**
   ```bash
   git clone https://github.com/seu-usuario/kanban-flow.git
   ```
2. **Navegue até a pasta do projeto:**
   ```bash
   cd kanban-flow
   ```
3. **Abra o arquivo `index.html`** diretamente no seu navegador de preferência (Chrome, Firefox, Edge, Safari).
---
## 🔮 Preparado para Migração para Backend (Supabase / REST API)
O módulo [`js/storage.js`](js/storage.js) foi desenhado com métodos assíncronos que retornam `Promises`, permitindo substituir facilmente o armazenamento local por requisições HTTP REST ou SDKs como o **Supabase**.
---
## 📜 Licença
Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
---
<p center="align">Desenvolvido com ☕ e Vanilla JavaScript Puro.</p>
