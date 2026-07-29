/**
 * js/app.js - Inicializador da Aplicação
 * Coordena a inicialização dos módulos, navegação de abas, modais genéricos e backup JSON.
 */

const AppModule = {
  confirmCallback: null,

  async init() {
    console.log('🚀 Inicializando KanbanFlow App...');

    // 1. Inicializa o módulo de Kanban (Projetos)
    await KanbanModule.init();

    // 2. Renderiza as colunas e tarefas do Kanban ativo
    await ColumnsModule.render();

    // 3. Registra os ouvintes de formulário e modal de tarefas
    TasksModule.bindEvents();

    // 4. Registra os ouvintes de formulário de colunas
    ColumnsModule.bindEvents();

    // 5. Inicializa a central de notificações
    NotificationsModule.init();

    // 6. Configura a navegação por abas e backups JSON
    this.bindGlobalEvents();

    console.log('✅ Aplicação carregada com sucesso!');
  },

  /**
   * Configura eventos globais da interface (Abas, Teclado, Modais, Export/Import JSON)
   */
  bindGlobalEvents() {
    // Navegação por Abas (Quadro Kanban vs Dashboard Analítico)
    const tabKanban = document.getElementById('tabKanban');
    const tabDashboard = document.getElementById('tabDashboard');

    tabKanban.addEventListener('click', () => this.switchTab('kanban'));
    tabDashboard.addEventListener('click', () => this.switchTab('dashboard'));

    // Botão Exportar dados em JSON
    document.getElementById('btnExportJson').addEventListener('click', async () => {
      await StorageService.exportJSON();
    });

    // Input de Importar arquivo JSON
    document.getElementById('inputImportJson').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const importedData = JSON.parse(event.target.result);
          await StorageService.importJSON(importedData);
          alert('✅ Dados importados com sucesso!');
          await KanbanModule.refreshKanbanList();
          await ColumnsModule.render();
          NotificationsModule.updateBadge();
        } catch (err) {
          alert('❌ Falha ao importar JSON: ' + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = ''; // Reseta input
    });

    // Fechamento de modais ao clicar no botão X ou fora do card
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close');
        this.closeModal(modalId);
      });
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.add('hidden');
        }
      });
    });

    // Tecla ESC fecha modais abertos
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(modal => {
          modal.classList.add('hidden');
        });
      }
    });

    // Confirm Modal Ok
    document.getElementById('btnConfirmOk').addEventListener('click', () => {
      if (typeof this.confirmCallback === 'function') {
        this.confirmCallback();
      }
      this.closeModal('confirmModal');
    });

    document.getElementById('btnConfirmCancel').addEventListener('click', () => {
      this.closeModal('confirmModal');
    });

    // Redimensionamento da janela re-desenha os gráficos
    window.addEventListener('resize', () => {
      const dashboardView = document.getElementById('dashboardView');
      if (dashboardView.classList.contains('active')) {
        ChartsModule.updateDashboard();
      }
    });
  },

  /**
   * Alterna a visualização entre o Quadro Kanban e o Dashboard Analítico
   */
  async switchTab(tabName) {
    const tabKanban = document.getElementById('tabKanban');
    const tabDashboard = document.getElementById('tabDashboard');
    const kanbanView = document.getElementById('kanbanView');
    const dashboardView = document.getElementById('dashboardView');
    const toolbar = document.getElementById('kanbanToolbar');

    if (tabName === 'kanban') {
      tabKanban.classList.add('active');
      tabDashboard.classList.remove('active');
      
      kanbanView.classList.add('active');
      kanbanView.classList.remove('hidden');
      
      dashboardView.classList.remove('active');
      dashboardView.classList.add('hidden');
      
      toolbar.classList.remove('hidden');
    } else if (tabName === 'dashboard') {
      tabDashboard.classList.add('active');
      tabKanban.classList.remove('active');

      dashboardView.classList.add('active');
      dashboardView.classList.remove('hidden');

      kanbanView.classList.remove('active');
      kanbanView.classList.add('hidden');

      toolbar.classList.add('hidden');

      // Atualiza e desenha os gráficos em canvas
      await ChartsModule.updateDashboard();
    }
  },

  /**
   * Utilitário global para abrir modais
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('hidden');
    }
  },

  /**
   * Utilitário global para fechar modais
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('hidden');
    }
  },

  /**
   * Exibe caixa de diálogo de confirmação estilizada
   */
  showConfirmModal(title, message, onConfirm) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    this.confirmCallback = onConfirm;
    this.openModal('confirmModal');
  }
};

// Inicializa a aplicação assim que a página é carregada
document.addEventListener('DOMContentLoaded', () => {
  AppModule.init();
});
