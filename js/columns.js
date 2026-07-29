/**
 * js/columns.js - Gerenciamento de Quadros / Colunas do Kanban
 * Trata da renderização de colunas fixas e customizadas e suas ações.
 */

const ColumnsModule = {
  /**
   * Renderiza todas as colunas do Kanban ativo na interface
   */
  async render() {
    const activeId = await StorageService.getActiveKanbanId();
    if (!activeId) return;

    const columns = await StorageService.getColumns(activeId);
    const tasks = await StorageService.getTasks(activeId);

    const container = document.getElementById('boardColumnsContainer');
    container.innerHTML = '';

    // Atualiza resumo total na toolbar
    document.getElementById('taskStatsSummary').textContent = `${tasks.length} Tarefa${tasks.length === 1 ? '' : 's'}`;

    columns.forEach(col => {
      const colTasks = tasks.filter(t => t.columnId === col.id);
      const colEl = this.createColumnElement(col, colTasks);
      container.appendChild(colEl);
    });

    // Registra os manipuladores de Drag and Drop para as colunas recém-geradas
    DragDropModule.initColumnListeners();

    // Atualiza opções de coluna no modal de tarefas
    TasksModule.populateColumnSelectOptions(columns);
  },

  /**
   * Constrói o elemento DOM da coluna e de suas tarefas
   */
  createColumnElement(column, tasks) {
    const colDiv = document.createElement('div');
    colDiv.className = 'column-card';
    colDiv.dataset.columnId = column.id;

    // Cabeçalho da Coluna
    const headerDiv = document.createElement('div');
    headerDiv.className = 'column-header';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'column-title-group';

    const h3 = document.createElement('h3');
    h3.textContent = column.title;

    const countBadge = document.createElement('span');
    countBadge.className = 'column-task-count';
    countBadge.textContent = tasks.length;

    titleGroup.appendChild(h3);
    titleGroup.appendChild(countBadge);

    const actionsGroup = document.createElement('div');
    actionsGroup.className = 'column-actions';

    if (column.isFixed) {
      const fixedTag = document.createElement('span');
      fixedTag.className = 'badge-fixed';
      fixedTag.textContent = 'Fixa';
      actionsGroup.appendChild(fixedTag);
    } else {
      // Botão Editar Coluna Customizada
      const btnEdit = document.createElement('button');
      btnEdit.className = 'btn-icon-action';
      btnEdit.innerHTML = '✏️';
      btnEdit.title = 'Renomear Coluna';
      btnEdit.onclick = () => this.openColumnModal(column);

      // Botão Excluir Coluna Customizada
      const btnDel = document.createElement('button');
      btnDel.className = 'btn-icon-action';
      btnDel.innerHTML = '🗑️';
      btnDel.title = 'Excluir Coluna';
      btnDel.onclick = () => this.deleteColumn(column);

      actionsGroup.appendChild(btnEdit);
      actionsGroup.appendChild(btnDel);
    }

    headerDiv.appendChild(titleGroup);
    headerDiv.appendChild(actionsGroup);

    // Lista de Tarefas da Coluna
    const tasksListDiv = document.createElement('div');
    tasksListDiv.className = 'column-tasks-list';
    tasksListDiv.dataset.columnId = column.id;

    if (tasks.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'empty-column-msg';
      emptyMsg.textContent = 'Nenhuma tarefa nesta coluna';
      tasksListDiv.appendChild(emptyMsg);
    } else {
      tasks.forEach(t => {
        const taskCard = TasksModule.createTaskCardElement(t);
        tasksListDiv.appendChild(taskCard);
      });
    }

    // Botão inferior Rápido para Adicionar Tarefa nesta coluna
    const btnAddTask = document.createElement('button');
    btnAddTask.className = 'btn-add-task-col';
    btnAddTask.innerHTML = '<span>+ Adicionar Tarefa</span>';
    btnAddTask.onclick = () => TasksModule.openTaskModal(null, column.id);

    colDiv.appendChild(headerDiv);
    colDiv.appendChild(tasksListDiv);
    colDiv.appendChild(btnAddTask);

    return colDiv;
  },

  /**
   * Associa eventos de abertura de modal e formulário de coluna
   */
  bindEvents() {
    document.getElementById('btnAddColumn').addEventListener('click', () => {
      this.openColumnModal();
    });

    document.getElementById('columnForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const activeKanbanId = await StorageService.getActiveKanbanId();
      const id = document.getElementById('columnId').value;
      const title = document.getElementById('columnTitle').value.trim();

      if (!title || !activeKanbanId) return;

      await StorageService.saveColumn({
        id: id || undefined,
        kanbanId: activeKanbanId,
        title
      });

      AppModule.closeModal('columnModal');
      await this.render();
    });
  },

  /**
   * Abre o modal para adição ou edição de coluna customizada
   */
  openColumnModal(column = null) {
    const modalTitle = document.getElementById('columnModalTitle');
    const form = document.getElementById('columnForm');
    form.reset();

    if (column) {
      modalTitle.textContent = 'Editar Coluna Customizada';
      document.getElementById('columnId').value = column.id;
      document.getElementById('columnTitle').value = column.title;
    } else {
      modalTitle.textContent = 'Nova Coluna Customizada';
      document.getElementById('columnId').value = '';
    }

    AppModule.openModal('columnModal');
  },

  /**
   * Solicita confirmação e remove coluna customizada
   */
  deleteColumn(column) {
    AppModule.showConfirmModal(
      'Excluir Coluna',
      `Tem certeza que deseja excluir a coluna "${column.title}"? Todas as tarefas contidas nela serão automaticamente movidas para a coluna "A Fazer".`,
      async () => {
        try {
          await StorageService.deleteColumn(column.id);
          await this.render();
          if (window.NotificationsModule) NotificationsModule.updateBadge();
        } catch (err) {
          alert(err.message);
        }
      }
    );
  }
};
