/**
 * js/charts.js - Módulo de Gráficos Analíticos em <canvas> com JavaScript Puro
 * Desenha artesanalmente via Context2D os gráficos de Donut, Barras e Linha sem bibliotecas.
 */

const ChartsModule = {
  /**
   * Atualiza todo o Dashboard Analítico (métricas numéricas e renderização de 3 gráficos)
   */
  async updateDashboard() {
    const activeKanbanId = await StorageService.getActiveKanbanId();
    const tasks = await StorageService.getTasks(activeKanbanId);
    const columns = await StorageService.getColumns(activeKanbanId);

    // 1. Atualização dos Cards de Métricas numéricas
    this.updateMetricsSummary(tasks);

    // 2. Renderização do Gráfico 1: Distribuição por Colunas (Donut / Rosca)
    this.renderStatusDonutChart('chartStatusDonut', tasks, columns);

    // 3. Renderização do Gráfico 2: Desempenho de Prazos (Barras)
    this.renderDeadlineBarChart('chartDeadlineBars', tasks);

    // 4. Renderização do Gráfico 3: Evolução Temporal de Conclusões (Linha)
    this.renderEvolutionLineChart('chartEvolutionLine', tasks);
  },

  /**
   * Calcula e preenche as métricas dos cards numéricos no topo do dashboard
   */
  updateMetricsSummary(tasks) {
    const total = tasks.length;
    const now = new Date();

    let onTimeCount = 0;
    let overdueCount = 0;

    tasks.forEach(t => {
      const isCompleted = Boolean(t.completedAt);
      const dueDate = new Date(t.dueDate);

      if (isCompleted) {
        const completedDate = new Date(t.completedAt);
        if (completedDate <= dueDate) {
          onTimeCount++;
        } else {
          overdueCount++;
        }
      } else {
        if (now > dueDate) {
          overdueCount++;
        }
      }
    });

    const efficiencyRate = total > 0 ? Math.round((onTimeCount / total) * 100) : 0;

    document.getElementById('metricTotalTasks').textContent = total;
    document.getElementById('metricOnTimeTasks').textContent = onTimeCount;
    document.getElementById('metricOverdueTasks').textContent = overdueCount;
    document.getElementById('metricEfficiencyRate').textContent = `${efficiencyRate}%`;
  },

  /**
   * Ajusta e escala a resolução do Canvas para telas High-DPI (Retina)
   */
  setupCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const parent = canvas.parentElement;
    const rect = parent.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.resetTransform();
    ctx.scale(dpr, dpr);
    return { ctx, width: rect.width, height: rect.height };
  },

  /**
   * GRÁFICO 1: Donut (Rosca) - Distribuição por Status/Colunas
   */
  renderStatusDonutChart(canvasId, tasks, columns) {
    const canvasObj = this.setupCanvas(canvasId);
    if (!canvasObj) return;
    const { ctx, width, height } = canvasObj;

    ctx.clearRect(0, 0, width, height);

    if (tasks.length === 0) {
      this.drawEmptyState(ctx, width, height, 'Sem tarefas cadastradas');
      return;
    }

    // Agrupa contagem por coluna
    const colors = ['#6366f1', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'];
    const colStats = columns.map((c, i) => {
      const count = tasks.filter(t => t.columnId === c.id).length;
      return {
        title: c.title,
        count,
        color: colors[i % colors.length]
      };
    }).filter(s => s.count > 0);

    const total = tasks.length;
    const centerX = width * 0.35;
    const centerY = height * 0.5;
    const outerRadius = Math.min(width, height) * 0.35;
    const innerRadius = outerRadius * 0.6;

    let startAngle = -Math.PI / 2;

    colStats.forEach(stat => {
      const sliceAngle = (stat.count / total) * (Math.PI * 2);
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = stat.color;
      ctx.fill();

      startAngle = endAngle;
    });

    // Texto no centro do Donut
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, centerX, centerY - 6);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('Tarefas', centerX, centerY + 14);

    // Legenda no lado direito
    const legendX = width * 0.65;
    let legendY = height * 0.25;

    colStats.forEach(stat => {
      // Quadrado de cor
      ctx.fillStyle = stat.color;
      ctx.fillRect(legendX, legendY, 12, 12);

      // Texto do rótulo
      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const pct = Math.round((stat.count / total) * 100);
      ctx.fillText(`${stat.title}: ${stat.count} (${pct}%)`, legendX + 20, legendY - 1);

      legendY += 24;
    });
  },

  /**
   * GRÁFICO 2: Barras - Desempenho de Prazos
   */
  renderDeadlineBarChart(canvasId, tasks) {
    const canvasObj = this.setupCanvas(canvasId);
    if (!canvasObj) return;
    const { ctx, width, height } = canvasObj;

    ctx.clearRect(0, 0, width, height);

    if (tasks.length === 0) {
      this.drawEmptyState(ctx, width, height, 'Sem tarefas cadastradas');
      return;
    }

    const now = new Date();
    let onTime = 0;
    let completedLate = 0;
    let pendingOverdue = 0;
    let pendingOnTime = 0;

    tasks.forEach(t => {
      const isCompleted = Boolean(t.completedAt);
      const dueDate = new Date(t.dueDate);

      if (isCompleted) {
        const completedDate = new Date(t.completedAt);
        if (completedDate <= dueDate) onTime++;
        else completedLate++;
      } else {
        if (now > dueDate) pendingOverdue++;
        else pendingOnTime++;
      }
    });

    const categories = [
      { label: 'Feita no Prazo', count: onTime, color: '#10b981' },
      { label: 'Feita Atrasada', count: completedLate, color: '#f59e0b' },
      { label: 'Atrasada Pendente', count: pendingOverdue, color: '#ef4444' },
      { label: 'Em Dia (Pendente)', count: pendingOnTime, color: '#3b82f6' }
    ];

    const maxCount = Math.max(...categories.map(c => c.count), 1);
    const paddingLeft = 40;
    const paddingBottom = 40;
    const paddingTop = 20;
    const chartWidth = width - paddingLeft - 20;
    const chartHeight = height - paddingBottom - paddingTop;

    // Linha de base X
    ctx.beginPath();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.moveTo(paddingLeft, height - paddingBottom);
    ctx.lineTo(width - 20, height - paddingBottom);
    ctx.stroke();

    const barWidth = Math.min(50, (chartWidth / categories.length) * 0.6);
    const gap = chartWidth / categories.length;

    categories.forEach((cat, idx) => {
      const x = paddingLeft + idx * gap + (gap - barWidth) / 2;
      const barH = (cat.count / maxCount) * chartHeight;
      const y = height - paddingBottom - barH;

      // Desenha a barra com cantos superiores arredondados
      ctx.fillStyle = cat.color;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barH, [4, 4, 0, 0]);
      ctx.fill();

      // Valor no topo da barra
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cat.count, x + barWidth / 2, y - 6);

      // Legenda do eixo X
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px Inter, sans-serif';
      ctx.fillText(cat.label, x + barWidth / 2, height - paddingBottom + 18);
    });
  },

  /**
   * GRÁFICO 3: Linha - Evolução Temporal de Conclusões
   */
  renderEvolutionLineChart(canvasId, tasks) {
    const canvasObj = this.setupCanvas(canvasId);
    if (!canvasObj) return;
    const { ctx, width, height } = canvasObj;

    ctx.clearRect(0, 0, width, height);

    // Agrupa tarefas concluídas nos últimos 7 dias
    const daysMap = {};
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      daysMap[key] = { label: `${d.getDate()}/${d.getMonth() + 1}`, count: 0 };
    }

    tasks.forEach(t => {
      if (t.completedAt) {
        const key = t.completedAt.slice(0, 10);
        if (daysMap[key]) {
          daysMap[key].count++;
        }
      }
    });

    const points = Object.values(daysMap);
    const maxVal = Math.max(...points.map(p => p.count), 3);

    const paddingLeft = 40;
    const paddingBottom = 35;
    const paddingTop = 25;
    const chartW = width - paddingLeft - 30;
    const chartH = height - paddingBottom - paddingTop;

    // Grade de fundo suave
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = height - paddingBottom - (i / 3) * chartH;
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(width - 30, y);
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round((maxVal / 3) * i), paddingLeft - 8, y + 3);
    }

    const stepX = chartW / (points.length - 1);

    // Área preenchida sob a linha
    ctx.beginPath();
    points.forEach((p, idx) => {
      const x = paddingLeft + idx * stepX;
      const y = height - paddingBottom - (p.count / maxVal) * chartH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.lineTo(paddingLeft + (points.length - 1) * stepX, height - paddingBottom);
    ctx.lineTo(paddingLeft, height - paddingBottom);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, paddingTop, 0, height - paddingBottom);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.4)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Linha principal
    ctx.beginPath();
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 3;
    points.forEach((p, idx) => {
      const x = paddingLeft + idx * stepX;
      const y = height - paddingBottom - (p.count / maxVal) * chartH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Desenha pontos e rótulos
    points.forEach((p, idx) => {
      const x = paddingLeft + idx * stepX;
      const y = height - paddingBottom - (p.count / maxVal) * chartH;

      // Círculo externo
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#6366f1';
      ctx.fill();

      // Círculo interno
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Data eixo X
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, x, height - paddingBottom + 18);
    });
  },

  drawEmptyState(ctx, width, height, text) {
    ctx.fillStyle = '#64748b';
    ctx.font = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);
  }
};
