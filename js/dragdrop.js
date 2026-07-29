/**
 * js/dragdrop.js - Módulo de Arrastar e Soltar (Drag and Drop Native HTML5)
 * Gerencia a movimentação de tarefas entre colunas e a atualização no armazenamento JSON.
 */

const DragDropModule = {
  draggedTaskId: null,

  /**
   * Associa os eventos dragstart e dragend aos cards de tarefa
   */
  bindTaskCardEvents(cardElement) {
    cardElement.addEventListener('dragstart', (e) => {
      this.draggedTaskId = cardElement.dataset.taskId;
      cardElement.classList.add('dragging');
      e.dataTransfer.setData('text/plain', this.draggedTaskId);
      e.dataTransfer.effectAllowed = 'move';
    });

    cardElement.addEventListener('dragend', () => {
      cardElement.classList.remove('dragging');
      this.draggedTaskId = null;
      this.removeAllColumnHighlights();
    });
  },

  /**
   * Inicializa os ouvintes de evento nas colunas de destino do quadro
   */
  initColumnListeners() {
    const columnCards = document.querySelectorAll('.column-card');

    columnCards.forEach(col => {
      const colId = col.dataset.columnId;

      col.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        col.classList.add('drag-over');
      });

      col.addEventListener('dragenter', (e) => {
        e.preventDefault();
        col.classList.add('drag-over');
      });

      col.addEventListener('dragleave', (e) => {
        if (!col.contains(e.relatedTarget)) {
          col.classList.remove('drag-over');
        }
      });

      col.addEventListener('drop', async (e) => {
        e.preventDefault();
        col.classList.remove('drag-over');

        const taskId = e.dataTransfer.getData('text/plain') || this.draggedTaskId;
        if (!taskId) return;

        await this.handleTaskDrop(taskId, colId);
      });
    });
  },

  /**
   * Processa a queda da tarefa em uma nova coluna e atualiza o estado
   */
  async handleTaskDrop(taskId, targetColumnId) {
    const activeKanbanId = await StorageService.getActiveKanbanId();
    const tasks = await StorageService.getTasks(activeKanbanId);
    const task = tasks.find(t => t.id === taskId);

    if (!task) return;
    if (task.columnId === targetColumnId) return; // Nenhuma mudança de coluna

    const columns = await StorageService.getColumns(activeKanbanId);
    const targetColumn = columns.find(c => c.id === targetColumnId);

    // Atualiza a coluna da tarefa
    task.columnId = targetColumnId;

    // Regra de Negócio 5: Ao mover a tarefa para a coluna "Feitas", registra automaticamente a data de conclusão
    const isFeitasColumn = targetColumn && targetColumn.title.toLowerCase().includes('feita');
    
    if (isFeitasColumn) {
      if (!task.completedAt) {
        task.completedAt = new Date().toISOString();
      }
    } else {
      // Se for tirada da coluna "Feitas", limpa a data de conclusão
      task.completedAt = null;
    }

    // Persiste a alteração no armazenamento JSON
    await StorageService.saveTask(task);

    // Atualiza a interface
    await ColumnsModule.render();

    // Atualiza estatísticas do sino de notificações e gráficos
    if (window.NotificationsModule) NotificationsModule.updateBadge();
  },

  /**
   * Remove destaques visuais de todas as colunas
   */
  removeAllColumnHighlights() {
    document.querySelectorAll('.column-card').forEach(col => {
      col.classList.remove('drag-over');
    });
  }
};
