/**
 * js/tasks.js - Gerenciamento de Tarefas e Regras de Prazos
 * Trata da criação, edição, exclusão, formatação de datas e regras de cores de prazos.
 */

const TasksModule = {
  /**
   * Constrói e retorna o elemento DOM do card da tarefa
   */
  createTaskCardElement(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.id = `task-card-${task.id}`;
    card.dataset.taskId = task.id;
    card.draggable = true;

    // Determina a situação de prazo e aplica as classes CSS de cores
    const statusInfo = this.getTaskDeadlineStatus(task);
    if (statusInfo.className) {
      card.classList.add(statusInfo.className);
    }

    // Cabeçalho do Card
    const header = document.createElement('div');
    header.className = 'task-card-header';

    const title = document.createElement('h4');
    title.className = 'task-title';
    title.textContent = task.title;

    const actions = document.createElement('div');
    actions.className = 'task-card-actions';

    const btnEdit = document.createElement('button');
    btnEdit.className = 'btn-icon-action';
    btnEdit.innerHTML = '✏️';
    btnEdit.title = 'Editar Tarefa';
    btnEdit.onclick = (e) => {
      e.stopPropagation();
      this.openTaskModal(task);
    };

    const btnDel = document.createElement('button');
    btnDel.className = 'btn-icon-action';
    btnDel.innerHTML = '🗑️';
    btnDel.title = 'Excluir Tarefa';
    btnDel.onclick = (e) => {
      e.stopPropagation();
      this.deleteTask(task);
    };

    actions.appendChild(btnEdit);
    actions.appendChild(btnDel);
    header.appendChild(title);
    header.appendChild(actions);

    // Descrição
    const desc = document.createElement('p');
    desc.className = 'task-description';
    desc.textContent = task.description || 'Sem descrição.';

    // Rodapé com Metadados (Datas e Prazos)
    const footer = document.createElement('div');
    footer.className = 'task-card-footer';

    const metaRow1 = document.createElement('div');
    metaRow1.className = 'task-meta-row';

    const dateCreated = document.createElement('span');
    dateCreated.className = 'task-date-created';
    dateCreated.textContent = `Criada: ${this.formatDateShort(task.createdAt)}`;

    const deadlineBadge = document.createElement('span');
    deadlineBadge.className = 'task-deadline-badge';
    deadlineBadge.innerHTML = statusInfo.badgeHTML;

    metaRow1.appendChild(dateCreated);
    metaRow1.appendChild(deadlineBadge);
    footer.appendChild(metaRow1);

    // Se estiver concluída, exibe a data de conclusão gravada automaticamente
    if (task.completedAt) {
      const metaRow2 = document.createElement('div');
      metaRow2.className = 'task-meta-row';

      const completedBadge = document.createElement('span');
      completedBadge.className = 'task-completed-badge';
      completedBadge.innerHTML = `<span>✓ Concluída em ${this.formatDateTime(task.completedAt)}</span>`;
      
      metaRow2.appendChild(completedBadge);
      footer.appendChild(metaRow2);
    }

    card.appendChild(header);
    card.appendChild(desc);
    card.appendChild(footer);

    // Registra os eventos de arrastar para este card
    DragDropModule.bindTaskCardEvents(card);

    return card;
  },

  /**
   * Avalia a regra de prazo e retorna a classe CSS e texto do badge
   * 1. Tarefa Atrasada (vencida e não concluída): Destaque Vermelho
   * 2. Tarefa Concluída no Prazo: Destaque Verde
   * 3. Tarefa Concluída Atrasada: Destaque Laranja/Amarelo
   */
  getTaskDeadlineStatus(task) {
    const now = new Date();
    const dueDate = new Date(task.dueDate);
    const isCompleted = Boolean(task.completedAt);

    if (isCompleted) {
      const completedDate = new Date(task.completedAt);
      if (completedDate <= dueDate) {
        return {
          className: 'status-ontime',
          badgeHTML: `⏰ Prazo: ${this.formatDateTime(task.dueDate)}`
        };
      } else {
        return {
          className: 'status-completed-late',
          badgeHTML: `⚠️ Entregue com Atraso`
        };
      }
    } else {
      if (now > dueDate) {
        return {
          className: 'status-overdue',
          badgeHTML: `🚨 Atrasada (${this.formatDateTime(task.dueDate)})`
        };
      } else {
        return {
          className: '',
          badgeHTML: `⏰ Vence: ${this.formatDateTime(task.dueDate)}`
        };
      }
    }
  },

  /**
   * Preenche o seletor de colunas no modal de tarefas
   */
  populateColumnSelectOptions(columns) {
    const select = document.getElementById('taskColumnSelect');
    select.innerHTML = '';

    columns.forEach(col => {
      const opt = document.createElement('option');
      opt.value = col.id;
      opt.textContent = col.title;
      select.appendChild(opt);
    });
  },

  /**
   * Abre o modal para inclusão ou edição de tarefas
   */
  async openTaskModal(task = null, defaultColumnId = null) {
    const modalTitle = document.getElementById('taskModalTitle');
    const form = document.getElementById('taskForm');
    form.reset();

    const activeId = await StorageService.getActiveKanbanId();
    const columns = await StorageService.getColumns(activeId);
    this.populateColumnSelectOptions(columns);

    if (task) {
      modalTitle.textContent = 'Editar Tarefa';
      document.getElementById('taskId').value = task.id;
      document.getElementById('taskTitle').value = task.title;
      document.getElementById('taskDescription').value = task.description || '';
      
      // Formata data ISO para datetime-local input
      if (task.dueDate) {
        document.getElementById('taskDueDate').value = this.toDatetimeLocalString(new Date(task.dueDate));
      }

      document.getElementById('taskColumnSelect').value = task.columnId;
    } else {
      modalTitle.textContent = 'Nova Tarefa';
      document.getElementById('taskId').value = '';
      
      // Prazo padrão: amanhã no mesmo horário
      const tomorrow = new Date(Date.now() + 86400000);
      document.getElementById('taskDueDate').value = this.toDatetimeLocalString(tomorrow);

      if (defaultColumnId) {
        document.getElementById('taskColumnSelect').value = defaultColumnId;
      }
    }

    AppModule.openModal('taskModal');
  },

  /**
   * Associa o submit do formulário de tarefas
   */
  bindEvents() {
    document.getElementById('btnNewTask').addEventListener('click', () => {
      this.openTaskModal();
    });

    document.getElementById('taskForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const activeKanbanId = await StorageService.getActiveKanbanId();
      const id = document.getElementById('taskId').value;
      const title = document.getElementById('taskTitle').value.trim();
      const description = document.getElementById('taskDescription').value.trim();
      const dueDateVal = document.getElementById('taskDueDate').value;
      const columnId = document.getElementById('taskColumnSelect').value;

      if (!title || !dueDateVal || !columnId) return;

      const columns = await StorageService.getColumns(activeKanbanId);
      const targetColumn = columns.find(c => c.id === columnId);
      
      // Verifica se é a coluna "Feitas"
      const isFeitas = targetColumn && targetColumn.title.toLowerCase().includes('feita');

      let taskData = {
        id: id || undefined,
        kanbanId: activeKanbanId,
        columnId,
        title,
        description,
        dueDate: new Date(dueDateVal).toISOString()
      };

      if (id) {
        // Se editando tarefa existente, recupera os dados anteriores
        const existingTasks = await StorageService.getTasks(activeKanbanId);
        const prev = existingTasks.find(t => t.id === id);
        if (prev) {
          taskData.createdAt = prev.createdAt;
          taskData.completedAt = prev.completedAt;
        }
      }

      // Atualização automática da data de conclusão ao mover para Feitas
      if (isFeitas && !taskData.completedAt) {
        taskData.completedAt = new Date().toISOString();
      } else if (!isFeitas) {
        taskData.completedAt = null;
      }

      await StorageService.saveTask(taskData);
      AppModule.closeModal('taskModal');
      await ColumnsModule.render();

      if (window.NotificationsModule) NotificationsModule.updateBadge();
    });
  },

  /**
   * Confirma e exclui uma tarefa
   */
  deleteTask(task) {
    AppModule.showConfirmModal(
      'Excluir Tarefa',
      `Tem certeza que deseja excluir a tarefa "${task.title}"?`,
      async () => {
        await StorageService.deleteTask(task.id);
        await ColumnsModule.render();
        if (window.NotificationsModule) NotificationsModule.updateBadge();
      }
    );
  },

  /**
   * Utilitário para formatar a data/hora para o campo input datetime-local
   */
  toDatetimeLocalString(date) {
    const pad = (n) => (n < 10 ? '0' + n : n);
    const YYYY = date.getFullYear();
    const MM = pad(date.getMonth() + 1);
    const DD = pad(date.getDate());
    const hh = pad(date.getHours());
    const mm = pad(date.getMinutes());
    return `${YYYY}-${MM}-${DD}T${hh}:${mm}`;
  },

  formatDateShort(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  },

  formatDateTime(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  }
};
