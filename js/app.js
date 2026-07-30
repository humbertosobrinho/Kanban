/**
 * js/app.js - Inicializador da Aplicação e Proteção de Rotas com Autenticação
 * Coordena a checagem de token JWT, telas de Login/Cadastro, navegação e modais.
 */

const AppModule = {
  confirmCallback: null,
  tokenCheckInterval: null,

  async init() {
    console.log('🚀 Inicializando KanbanFlow App com Autenticação JWT...');

    // Registra os ouvintes de evento globais e dos módulos apenas UMA vez
    this.bindAuthEvents();
    this.bindGlobalEvents();
    TasksModule.bindEvents();
    ColumnsModule.bindEvents();

    // Checa se o usuário está autenticado com token válido
    await this.checkAuthAndRender();

    // Verificação periódica de expiração do token (a cada 30 segundos)
    if (this.tokenCheckInterval) clearInterval(this.tokenCheckInterval);
    this.tokenCheckInterval = setInterval(() => {
      if (!AuthModule.isTokenValid() && !document.getElementById('authOverlay').classList.contains('hidden') === false) {
        alert('⏰ Sua sessão de 2 horas expirou. Faça login novamente.');
        this.handleLogout();
      }
    }, 30000);
  },

  /**
   * Verifica o status de autenticação e alterna entre a tela de Login e a UI do Kanban
   */
  async checkAuthAndRender() {
    const isValid = AuthModule.isTokenValid();
    const authOverlay = document.getElementById('authOverlay');
    const userProfileWidget = document.getElementById('userProfileWidget');

    if (!isValid) {
      authOverlay.classList.remove('hidden');
      userProfileWidget.classList.add('hidden');
      return;
    }

    // Usuário autenticado
    authOverlay.classList.add('hidden');
    
    const user = AuthModule.getCurrentUser();
    if (user) {
      userProfileWidget.classList.remove('hidden');
      document.getElementById('userNameDisplay').textContent = user.name;
      document.getElementById('userAvatar').textContent = user.name.charAt(0).toUpperCase();
    }

    // Carrega e renderiza a aplicação
    await KanbanModule.init();
    await ColumnsModule.render();
    NotificationsModule.init();
  },

  /**
   * Associa os eventos dos formulários de Login e Cadastro
   */
  bindAuthEvents() {
    const tabLogin = document.getElementById('tabAuthLogin');
    const tabRegister = document.getElementById('tabAuthRegister');
    const formLogin = document.getElementById('formLogin');
    const formRegister = document.getElementById('formRegister');
    const subtitle = document.getElementById('authSubtitle');
    const errorMsg = document.getElementById('authErrorMsg');
    const errorText = document.getElementById('authErrorText');

    const showError = (msg) => {
      errorText.textContent = msg;
      errorMsg.classList.remove('hidden');
    };

    const hideError = () => {
      errorMsg.classList.add('hidden');
    };

    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      formLogin.classList.remove('hidden');
      formRegister.classList.add('hidden');
      subtitle.textContent = 'Entre na sua conta para acessar seus quadros';
      hideError();
    });

    tabRegister.addEventListener('click', () => {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      formRegister.classList.remove('hidden');
      formLogin.classList.add('hidden');
      subtitle.textContent = 'Crie uma conta gratuita para gerenciar seus projetos';
      hideError();
    });

    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideError();

      const email = document.getElementById('loginEmail').value;
      const pass = document.getElementById('loginPassword').value;

      try {
        await AuthModule.loginUser(email, pass);
        formLogin.reset();
        await this.checkAuthAndRender();
      } catch (err) {
        showError(err.message);
      }
    });

    formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideError();

      const name = document.getElementById('regName').value;
      const email = document.getElementById('regEmail').value;
      const pass = document.getElementById('regPassword').value;
      const confirmPass = document.getElementById('regConfirmPassword').value;

      if (pass !== confirmPass) {
        showError('A senha e a confirmação de senha não coincidem.');
        return;
      }

      try {
        await AuthModule.registerUser(name, email, pass);
        formRegister.reset();
        await this.checkAuthAndRender();
      } catch (err) {
        showError(err.message);
      }
    });

    document.getElementById('btnLogout').addEventListener('click', () => {
      this.handleLogout();
    });
  },

  async handleLogout() {
    await AuthModule.logoutUser();
    document.getElementById('boardColumnsContainer').innerHTML = '';
    await this.checkAuthAndRender();
  },

  bindGlobalEvents() {
    const tabKanban = document.getElementById('tabKanban');
    const tabDashboard = document.getElementById('tabDashboard');

    tabKanban.addEventListener('click', () => this.switchTab('kanban'));
    tabDashboard.addEventListener('click', () => this.switchTab('dashboard'));

    document.getElementById('btnExportJson').addEventListener('click', async () => {
      await StorageService.exportJSON();
    });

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
      e.target.value = '';
    });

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

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay:not(.hidden)').forEach(modal => {
          modal.classList.add('hidden');
        });
      }
    });

    document.getElementById('btnConfirmOk').addEventListener('click', () => {
      if (typeof this.confirmCallback === 'function') {
        this.confirmCallback();
      }
      this.closeModal('confirmModal');
    });

    document.getElementById('btnConfirmCancel').addEventListener('click', () => {
      this.closeModal('confirmModal');
    });

    window.addEventListener('resize', () => {
      const dashboardView = document.getElementById('dashboardView');
      if (dashboardView.classList.contains('active')) {
        ChartsModule.updateDashboard();
      }
    });
  },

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

      await ChartsModule.updateDashboard();
    }
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('hidden');
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('hidden');
    }
  },

  showConfirmModal(title, message, onConfirm) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    this.confirmCallback = onConfirm;
    this.openModal('confirmModal');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  AppModule.init();
});
