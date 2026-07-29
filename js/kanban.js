/**
 * js/kanban.js - Gerenciamento de Projetos/Kanbans
 * Controla a criação, edição, seleção e exclusão de múltiplos quadros.
 */

const KanbanModule = {
  activeKanban: null,

  /**
   * Inicializa o seletor de Kanbans e carrega o Kanban ativo
   */
  async init() {
    await this.refreshKanbanList();
    this.bindEvents();
  },

  /**
   * Recarrega a lista de Kanbans no seletor HTML e atualiza o estado atual
   */
  async refreshKanbanList() {
    const kanbans = await StorageService.getKanbans();
    const activeId = await StorageService.getActiveKanbanId();
    
    const selectEl = document.getElementById('kanbanSelect');
    selectEl.innerHTML = '';

    kanbans.forEach(k => {
      const option = document.createElement('option');
      option.value = k.id;
      option.textContent = `${k.icon || '📁'} ${k.name}`;
      if (k.id === activeId) {
        option.selected = true;
      }
      selectEl.appendChild(option);
    });

    const active = kanbans.find(k => k.id === activeId) || kanbans[0];
    if (active) {
      this.activeKanban = active;
      await StorageService.setActiveKanbanId(active.id);
      this.updateToolbarUI(active);
    }
  },

  /**
   * Atualiza as informações visuais da barra de ferramentas do Kanban
   */
  updateToolbarUI(kanban) {
    document.getElementById('currentKanbanIcon').textContent = kanban.icon || '📁';
    document.getElementById('currentKanbanTitle').textContent = kanban.name;
    document.getElementById('currentKanbanTitle').style.borderLeft = `4px solid ${kanban.color || '#6366f1'}`;
    document.getElementById('currentKanbanTitle').style.paddingLeft = '0.5rem';
  },

  /**
   * Associa os eventos de clique e submissão dos modais de Kanban
   */
  bindEvents() {
    const selectEl = document.getElementById('kanbanSelect');
    selectEl.addEventListener('change', async (e) => {
      const selectedId = e.target.value;
      await StorageService.setActiveKanbanId(selectedId);
      await this.refreshKanbanList();
      await ColumnsModule.render();
      if (window.NotificationsModule) NotificationsModule.updateBadge();
    });

    // Abrir Modal de Novo Kanban
    document.getElementById('btnNewKanban').addEventListener('click', () => {
      this.openKanbanModal();
    });

    // Abrir Modal para Editar Kanban Atual
    document.getElementById('btnEditKanban').addEventListener('click', () => {
      if (this.activeKanban) {
        this.openKanbanModal(this.activeKanban);
      }
    });

    // Excluir Kanban Atual
    document.getElementById('btnDeleteKanban').addEventListener('click', () => {
      if (!this.activeKanban) return;

      AppModule.showConfirmModal(
        'Excluir Kanban',
        `Tem certeza que deseja excluir o Kanban "${this.activeKanban.name}"? Todas as colunas e tarefas deste projeto serão apagadas.`,
        async () => {
          try {
            await StorageService.deleteKanban(this.activeKanban.id);
            await this.refreshKanbanList();
            await ColumnsModule.render();
            if (window.NotificationsModule) NotificationsModule.updateBadge();
          } catch (err) {
            alert(err.message);
          }
        }
      );
    });

    // Submissão do Formulário de Kanban
    document.getElementById('kanbanForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('kanbanId').value;
      const name = document.getElementById('kanbanName').value.trim();
      const icon = document.getElementById('kanbanIcon').value;
      const color = document.getElementById('kanbanColor').value;

      if (!name) return;

      const kanbanData = { id: id || undefined, name, icon, color };
      const saved = await StorageService.saveKanban(kanbanData);
      
      await StorageService.setActiveKanbanId(saved.id);
      AppModule.closeModal('kanbanModal');
      await this.refreshKanbanList();
      await ColumnsModule.render();
    });
  },

  /**
   * Abre o modal preenchido para inclusão ou edição
   */
  openKanbanModal(kanban = null) {
    const modal = document.getElementById('kanbanModal');
    const titleEl = document.getElementById('kanbanModalTitle');
    const form = document.getElementById('kanbanForm');

    form.reset();

    if (kanban) {
      titleEl.textContent = 'Editar Kanban';
      document.getElementById('kanbanId').value = kanban.id;
      document.getElementById('kanbanName').value = kanban.name;
      document.getElementById('kanbanIcon').value = kanban.icon || '🚀';
      document.getElementById('kanbanColor').value = kanban.color || '#6366f1';
    } else {
      titleEl.textContent = 'Novo Projetos / Kanban';
      document.getElementById('kanbanId').value = '';
    }

    AppModule.openModal('kanbanModal');
  }
};
