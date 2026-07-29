/**
 * js/notifications.js - Módulo do Sino e Central de Notificações de Prazos Vencidos
 * Controla a contagem de tarefas atrasadas, menu suspenso e rota para os cards.
 */

const NotificationsModule = {
  init() {
    this.bindEvents();
    this.updateBadge();
  },

  /**
   * Atualiza a contagem no badge vermelho do sino de notificações
   */
  async updateBadge() {
    const allTasks = await StorageService.getTasks();
    const allKanbans = await StorageService.getKanbans();
    const now = new Date();

    // Filtra apenas tarefas pendentes que ultrapassaram o prazo
    const overdueTasks = allTasks.filter(t => {
      const isCompleted = Boolean(t.completedAt);
      const isOverdue = new Date(t.dueDate) < now;
      return !isCompleted && isOverdue;
    });

    const badgeEl = document.getElementById('notificationBadge');
    const countTextEl = document.getElementById('notificationCountText');

    if (overdueTasks.length > 0) {
      badgeEl.textContent = overdueTasks.length;
      badgeEl.classList.remove('hidden');
      countTextEl.textContent = `${overdueTasks.length} atrasada${overdueTasks.length === 1 ? '' : 's'}`;
    } else {
      badgeEl.classList.add('hidden');
      countTextEl.textContent = 'Nenhuma pendência';
    }

    this.renderNotificationList(overdueTasks, allKanbans);
  },

  /**
   * Renderiza os itens na caixa suspensa de notificações
   */
  renderNotificationList(overdueTasks, kanbans) {
    const listEl = document.getElementById('notificationList');
    listEl.innerHTML = '';

    if (overdueTasks.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'notification-empty';
      emptyDiv.textContent = '🎉 Nenhuma tarefa em atraso! Parabéns!';
      listEl.appendChild(emptyDiv);
      return;
    }

    overdueTasks.forEach(t => {
      const kanban = kanbans.find(k => k.id === t.kanbanId);
      const kanbanName = kanban ? `${kanban.icon || '📁'} ${kanban.name}` : 'Kanban';

      const itemDiv = document.createElement('div');
      itemDiv.className = 'notification-item';

      const titleRow = document.createElement('div');
      titleRow.className = 'notif-title-row';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'notif-title';
      titleSpan.textContent = t.title;

      const kanbanTag = document.createElement('span');
      kanbanTag.className = 'notif-kanban-tag';
      kanbanTag.textContent = kanbanName;

      titleRow.appendChild(titleSpan);
      titleRow.appendChild(kanbanTag);

      const dueSpan = document.createElement('span');
      dueSpan.className = 'notif-due';
      dueSpan.innerHTML = `🚨 Venceu em: ${TasksModule.formatDateTime(t.dueDate)}`;

      const actionSpan = document.createElement('span');
      actionSpan.className = 'notif-action';
      actionSpan.textContent = '➔ Ir para o quadro e localizar tarefa';

      itemDiv.appendChild(titleRow);
      itemDiv.appendChild(dueSpan);
      itemDiv.appendChild(actionSpan);

      // Ao clicar na notificação, abre o Kanban correspondente e destaca o card
      itemDiv.onclick = async () => {
        this.toggleDropdown(false);
        await this.jumpToTask(t.kanbanId, t.id);
      };

      listEl.appendChild(itemDiv);
    });
  },

  /**
   * Navega para o Kanban da tarefa e aplica animação de destaque no card
   */
  async jumpToTask(kanbanId, taskId) {
    // 1. Muda para a aba Kanban se estiver no Dashboard
    AppModule.switchTab('kanban');

    // 2. Alterna o Kanban ativo se necessário
    const currentActive = await StorageService.getActiveKanbanId();
    if (currentActive !== kanbanId) {
      await StorageService.setActiveKanbanId(kanbanId);
      await KanbanModule.refreshKanbanList();
      await ColumnsModule.render();
    }

    // 3. Aguarda a renderização do DOM e rola até o card
    setTimeout(() => {
      const cardEl = document.getElementById(`task-card-${taskId}`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        cardEl.style.boxShadow = '0 0 20px #ef4444';
        cardEl.style.transform = 'scale(1.03)';
        
        setTimeout(() => {
          cardEl.style.boxShadow = '';
          cardEl.style.transform = '';
        }, 2000);
      }
    }, 150);
  },

  bindEvents() {
    const btnNotif = document.getElementById('btnNotifications');
    const dropdown = document.getElementById('notificationDropdown');

    btnNotif.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = dropdown.classList.contains('hidden');
      this.toggleDropdown(isHidden);
    });

    // Oculta dropdown se clicar fora
    document.addEventListener('click', (e) => {
      if (!btnNotif.contains(e.target) && !dropdown.contains(e.target)) {
        this.toggleDropdown(false);
      }
    });
  },

  toggleDropdown(show) {
    const dropdown = document.getElementById('notificationDropdown');
    if (show) {
      dropdown.classList.remove('hidden');
    } else {
      dropdown.classList.add('hidden');
    }
  }
};
