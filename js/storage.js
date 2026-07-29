/**
 * js/storage.js - Módulo de Persistência de Dados
 * Simula um banco de dados local com estrutura JSON e métodos assíncronos (Promises).
 * Preparado para fácil migração para uma API REST / Backend no futuro.
 */

const STORAGE_KEY = 'kanban_app_data_v1';

// Estrutura de dados padrão de demonstração (Seed Data)
const DEFAULT_DATA = {
  activeKanbanId: 'k1',
  kanbans: [
    { id: 'k1', name: '🚀 Projeto Web App', icon: '🚀', color: '#6366f1' },
    { id: 'k2', name: '📚 Estudos e Cursos', icon: '📚', color: '#10b981' }
  ],
  columns: [
    // Colunas do Kanban k1
    { id: 'col_1_k1', kanbanId: 'k1', title: 'A Fazer', isFixed: true, order: 0 },
    { id: 'col_2_k1', kanbanId: 'k1', title: 'Fazendo', isFixed: true, order: 1 },
    { id: 'col_3_k1', kanbanId: 'k1', title: 'Em Revisão', isFixed: false, order: 2 },
    { id: 'col_4_k1', kanbanId: 'k1', title: 'Feitas', isFixed: true, order: 3 },
    
    // Colunas do Kanban k2
    { id: 'col_1_k2', kanbanId: 'k2', title: 'A Fazer', isFixed: true, order: 0 },
    { id: 'col_2_k2', kanbanId: 'k2', title: 'Fazendo', isFixed: true, order: 1 },
    { id: 'col_3_k2', kanbanId: 'k2', title: 'Feitas', isFixed: true, order: 2 }
  ],
  tasks: [
    {
      id: 'task_1',
      kanbanId: 'k1',
      columnId: 'col_1_k1',
      title: 'Desenvolver protótipo das telas',
      description: 'Criar wireframes e design no Figma para o novo módulo.',
      dueDate: new Date(Date.now() - 86400000 * 2).toISOString(), // Atrasada há 2 dias
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      completedAt: null
    },
    {
      id: 'task_2',
      kanbanId: 'k1',
      columnId: 'col_2_k1',
      title: 'Implementar modulo de Drag and Drop',
      description: 'Adicionar escutadores nativos de evento dragover e drop em JS.',
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), // Vence em 3 dias
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      completedAt: null
    },
    {
      id: 'task_3',
      kanbanId: 'k1',
      columnId: 'col_4_k1',
      title: 'Estruturação do Banco em JSON',
      description: 'Definir schemas e relacionamentos entre kanbans, colunas e tarefas.',
      dueDate: new Date(Date.now() - 86400000 * 1).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      completedAt: new Date(Date.now() - 86400000 * 2).toISOString() // Concluída no prazo
    },
    {
      id: 'task_4',
      kanbanId: 'k2',
      columnId: 'col_1_k2',
      title: 'Estudar Algoritmos de Ordenação',
      description: 'Revisar QuickSort, MergeSort e complexidade Big-O.',
      dueDate: new Date(Date.now() - 86400000 * 3).toISOString(), // Atrasada
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
      completedAt: null
    }
  ]
};

const StorageService = {
  /**
   * Obtém todo o objeto de dados do LocalStorage (ou carrega os dados padrão)
   */
  async loadAll() {
    try {
      const rawData = localStorage.getItem(STORAGE_KEY);
      if (!rawData) {
        await this.saveAll(DEFAULT_DATA);
        return JSON.parse(JSON.stringify(DEFAULT_DATA));
      }
      return JSON.parse(rawData);
    } catch (error) {
      console.error('Erro ao carregar dados do localStorage:', error);
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  },

  /**
   * Salva o objeto completo de dados no LocalStorage
   */
  async saveAll(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Erro ao salvar dados no localStorage:', error);
      return false;
    }
  },

  /**
   * Obtém o ID do Kanban atualmente selecionado
   */
  async getActiveKanbanId() {
    const data = await this.loadAll();
    return data.activeKanbanId || (data.kanbans[0] ? data.kanbans[0].id : null);
  },

  /**
   * Define o Kanban ativo
   */
  async setActiveKanbanId(kanbanId) {
    const data = await this.loadAll();
    data.activeKanbanId = kanbanId;
    await this.saveAll(data);
  },

  /**
   * Lista todos os Kanbans registrados
   */
  async getKanbans() {
    const data = await this.loadAll();
    return data.kanbans || [];
  },

  /**
   * Adiciona ou atualiza um Kanban
   */
  async saveKanban(kanban) {
    const data = await this.loadAll();
    if (!kanban.id) {
      kanban.id = 'k_' + Date.now();
      data.kanbans.push(kanban);
      
      // Cria automaticamente as 3 colunas fixas para o novo Kanban
      data.columns.push(
        { id: `col_1_${kanban.id}`, kanbanId: kanban.id, title: 'A Fazer', isFixed: true, order: 0 },
        { id: `col_2_${kanban.id}`, kanbanId: kanban.id, title: 'Fazendo', isFixed: true, order: 1 },
        { id: `col_3_${kanban.id}`, kanbanId: kanban.id, title: 'Feitas', isFixed: true, order: 2 }
      );
    } else {
      const index = data.kanbans.findIndex(k => k.id === kanban.id);
      if (index !== -1) {
        data.kanbans[index] = { ...data.kanbans[index], ...kanban };
      }
    }
    await this.saveAll(data);
    return kanban;
  },

  /**
   * Exclui um Kanban e todas as suas colunas e tarefas
   */
  async deleteKanban(kanbanId) {
    const data = await this.loadAll();
    // Impede a exclusão se for o único Kanban restante
    if (data.kanbans.length <= 1) {
      throw new Error('Você deve manter ao menos um Kanban ativo.');
    }

    data.kanbans = data.kanbans.filter(k => k.id !== kanbanId);
    data.columns = data.columns.filter(c => c.kanbanId !== kanbanId);
    data.tasks = data.tasks.filter(t => t.kanbanId !== kanbanId);

    if (data.activeKanbanId === kanbanId) {
      data.activeKanbanId = data.kanbans[0].id;
    }

    await this.saveAll(data);
    return data.activeKanbanId;
  },

  /**
   * Retorna as colunas de um determinado Kanban
   */
  async getColumns(kanbanId) {
    const data = await this.loadAll();
    return data.columns
      .filter(c => c.kanbanId === kanbanId)
      .sort((a, b) => a.order - b.order);
  },

  /**
   * Adiciona ou edita uma coluna customizada
   */
  async saveColumn(column) {
    const data = await this.loadAll();
    if (!column.id) {
      column.id = 'col_' + Date.now();
      const existingCols = data.columns.filter(c => c.kanbanId === column.kanbanId);
      column.order = existingCols.length;
      column.isFixed = false;
      data.columns.push(column);
    } else {
      const index = data.columns.findIndex(c => c.id === column.id);
      if (index !== -1) {
        // Impede alterar status de coluna fixa
        data.columns[index].title = column.title;
      }
    }
    await this.saveAll(data);
    return column;
  },

  /**
   * Exclui uma coluna customizada e move suas tarefas para a primeira coluna ("A Fazer")
   */
  async deleteColumn(columnId) {
    const data = await this.loadAll();
    const targetCol = data.columns.find(c => c.id === columnId);
    if (!targetCol) return;

    if (targetCol.isFixed) {
      throw new Error('As colunas fixas ("A Fazer", "Fazendo" e "Feitas") não podem ser removidas.');
    }

    // Encontra a coluna principal "A Fazer" do mesmo kanban
    const defaultCol = data.columns.find(c => c.kanbanId === targetCol.kanbanId && c.isFixed && c.order === 0);

    // Mover tarefas da coluna excluída para a primeira coluna fixa
    data.tasks.forEach(t => {
      if (t.columnId === columnId) {
        t.columnId = defaultCol ? defaultCol.id : data.columns.find(c => c.kanbanId === targetCol.kanbanId).id;
      }
    });

    data.columns = data.columns.filter(c => c.id !== columnId);
    await this.saveAll(data);
  },

  /**
   * Retorna todas as tarefas de um Kanban específico (ou todas do sistema)
   */
  async getTasks(kanbanId = null) {
    const data = await this.loadAll();
    if (kanbanId) {
      return data.tasks.filter(t => t.kanbanId === kanbanId);
    }
    return data.tasks;
  },

  /**
   * Adiciona ou atualiza uma tarefa
   */
  async saveTask(task) {
    const data = await this.loadAll();
    if (!task.id) {
      task.id = 'task_' + Date.now();
      task.createdAt = new Date().toISOString();
      task.completedAt = null;
      data.tasks.push(task);
    } else {
      const index = data.tasks.findIndex(t => t.id === task.id);
      if (index !== -1) {
        data.tasks[index] = { ...data.tasks[index], ...task };
      }
    }
    await this.saveAll(data);
    return task;
  },

  /**
   * Exclui uma tarefa
   */
  async deleteTask(taskId) {
    const data = await this.loadAll();
    data.tasks = data.tasks.filter(t => t.id !== taskId);
    await this.saveAll(data);
  },

  /**
   * Exporta os dados completos em formato de arquivo JSON para download
   */
  async exportJSON() {
    const data = await this.loadAll();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `kanban_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  },

  /**
   * Importa e valida uma estrutura de dados JSON vinda de um arquivo local
   */
  async importJSON(jsonData) {
    if (!jsonData.kanbans || !jsonData.columns || !jsonData.tasks) {
      throw new Error('Formato do arquivo JSON inválido. É necessário conter kanbans, columns e tasks.');
    }
    await this.saveAll(jsonData);
    return true;
  }
};
