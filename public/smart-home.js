let modalScrollAbort;
function initSmartHomePresentation(container, signal) {
  container.querySelectorAll('[data-sh-mode]').forEach(button => button.addEventListener('click', () => {
    container.querySelectorAll('[data-sh-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    container.querySelectorAll('[data-sh-screen]').forEach(item => { item.hidden = item.dataset.shScreen !== button.dataset.shMode; });
  }, { signal }));
  const dialog = document.createElement('dialog');
  dialog.className = 'sh-image-dialog';
  dialog.setAttribute('aria-label', 'Увеличенный экран проекта');
  dialog.innerHTML = '<button type="button">Закрыть ×</button><img alt="">';
  container.append(dialog);
  dialog.querySelector('button').addEventListener('click', () => dialog.close(), { signal });
  container.querySelectorAll('[data-sh-enlarge]').forEach(button => button.addEventListener('click', () => {
    const source = button.querySelector('img');
    const target = dialog.querySelector('img');
    target.src = source.src; target.alt = source.alt;
    dialog.showModal();
  }, { signal }));
  signal?.addEventListener('abort', () => { if (dialog.open) dialog.close(); dialog.remove(); }, { once:true });
}
export function initSmartHomeInteractiveFeatures(container, signal) {
  if (!container) return;
  modalScrollAbort = { signal };
  initSmartHomePresentation(container, signal);

  initSmartHomeNodeCanvas(container);
  initSmartHomeFloorplan(container);
  initSmartHomeWatch3D(container);
  initSmartHomeNodeDeck(container);
  initSmartHomeCarousels(container);
}

// 1. Live Node Builder Canvas with Drag, Bezier wires, Category Library & Drag-Wiring
function initSmartHomeNodeCanvas(container) {
  const workspace = container.querySelector('#sh-canvas-workspace');
  const svgLayer = container.querySelector('#sh-canvas-svg-layer');
  if (!workspace || !svgLayer) return;

  const graphPanel = document.createElement('div');
  graphPanel.className = 'sh-graph-panel';
  workspace.before(graphPanel);
  graphPanel.innerHTML = `<div class="sh-graph-tools" aria-label="Масштаб графа">
    <button type="button" data-zoom="fit">Начало графа</button>
    <button type="button" data-zoom="out" aria-label="Уменьшить граф">−</button>
    <button type="button" data-zoom="in" aria-label="Увеличить граф">+</button>
    <button type="button" data-zoom="actual">100%</button><output aria-live="polite"></output>
    </div><div class="sh-graph-scroll" tabindex="0" aria-label="Полотно сценария. Прокрутите для перемещения по графу"><div class="sh-graph-plane"></div></div>`;
  const graphScroll = graphPanel.querySelector('.sh-graph-scroll');
  const graphPlane = graphPanel.querySelector('.sh-graph-plane');
  graphPlane.append(workspace);
  const GRAPH_BASE_WIDTH = 1100;
  const GRAPH_HEIGHT = 430;
  const NODE_WIDTH = 210;
  const NODE_PORT_Y = 43;
  let graphScale = 1;
  let fitGraph = true;
  function updateGraphScale() {
    const viewportWidth = Math.max(320, graphScroll.clientWidth - 2);
    if (fitGraph) graphScale = 1;
    graphScale = Math.max(.15, Math.min(1.5, graphScale));
    const logicalWidth = Math.max(GRAPH_BASE_WIDTH, Math.ceil(viewportWidth / graphScale));
    workspace.style.width = `${logicalWidth}px`;
    workspace.style.height = `${GRAPH_HEIGHT}px`;
    workspace.style.transform = `scale(${graphScale})`;
    graphPlane.style.width = `${Math.max(viewportWidth, logicalWidth * graphScale)}px`;
    graphPlane.style.height = `${GRAPH_HEIGHT * graphScale}px`;
    graphPanel.querySelector('output').textContent = `${Math.round(graphScale * 100)}%`;
  }
  graphPanel.querySelectorAll('[data-zoom]').forEach(button => {
    button.addEventListener('click', () => {
      const action = button.dataset.zoom;
      fitGraph = action === 'fit';
      if (fitGraph) graphScroll.scrollTo(0, 0);
      if (action === 'actual') graphScale = 1;
      if (action === 'in') graphScale += .15;
      if (action === 'out') graphScale -= .15;
      updateGraphScale();
    });
  });
  const graphResize = new ResizeObserver(updateGraphScale);
  graphResize.observe(graphScroll);
  modalScrollAbort?.signal?.addEventListener('abort', () => graphResize.disconnect(), { once: true });
  updateGraphScale();

  const simBtn = container.querySelector('#sh-sim-btn');
  const resetBtn = container.querySelector('#sh-reset-btn');
  const searchInput = container.querySelector('#sh-node-search');
  const catTabs = container.querySelectorAll('.sh-cat-tab');
  const pillsList = container.querySelector('#sh-node-pills-list');
  const quickPills = container.querySelectorAll('.sh-pill-btn');
  const statusMsg = container.querySelector('#sh-scenario-status-msg');

  function setEditorStatus(message, tone = 'info') {
    if (!statusMsg) return;
    const colors = { info: '#c8d3cc', success: '#10b981', error: '#ef4444' };
    statusMsg.style.color = colors[tone] || colors.info;
    statusMsg.textContent = message;
  }

  // Available node catalog library
  const nodeCatalog = [
    { id: 'voice', name: 'Голосовая команда', cat: 'conditions', type: 'source', desc: 'Фраза: «Я вернулся»' },
    { id: 'time', name: 'В указанное время', cat: 'conditions', type: 'source', desc: 'Расписание: 08:00' },
    { id: 'motion', name: 'Датчик движения', cat: 'conditions', type: 'source', desc: 'Зона: холл' },
    { id: 'door', name: 'Открытие двери', cat: 'conditions', type: 'source', desc: 'Входная дверь открыта' },
    { id: 'leak', name: 'Датчик протечки', cat: 'conditions', type: 'source', desc: 'Обнаружена вода' },
    { id: 'location', name: 'Зона квартиры', cat: 'conditions', type: 'condition', desc: 'Гостиная' },
    { id: 'temp-low', name: 'Температура ниже', cat: 'conditions', type: 'condition', desc: 'Порог: 20°C' },
    { id: 'temp-high', name: 'Температура выше', cat: 'conditions', type: 'condition', desc: 'Порог: 26°C' },
    { id: 'humidity', name: 'Влажность выше', cat: 'conditions', type: 'condition', desc: 'Порог: 70%' },
    { id: 'presence', name: 'Кто-то дома', cat: 'conditions', type: 'condition', desc: 'Присутствие подтверждено' },

    { id: 'and', name: 'И — все условия', cat: 'logic', type: 'and', desc: 'Продолжить, когда истинны все входы', minInputs: 2 },
    { id: 'or', name: 'ИЛИ — любое условие', cat: 'logic', type: 'or', desc: 'Продолжить, когда истинен любой вход', minInputs: 2 },
    { id: 'delay', name: 'Задержка', cat: 'logic', type: 'logic', desc: 'Подождать 5 минут' },
    { id: 'time-window', name: 'Интервал времени', cat: 'logic', type: 'condition', desc: 'Только с 18:00 до 23:00' },

    { id: 'floor', name: 'Включить тёплый пол', cat: 'actions', type: 'action', desc: 'Целевая температура: 24°C' },
    { id: 'heating', name: 'Включить отопление', cat: 'actions', type: 'action', desc: 'Целевая температура: 22°C' },
    { id: 'ventilation', name: 'Запустить вентиляцию', cat: 'actions', type: 'action', desc: 'Режим 2: проветривание' },
    { id: 'notify', name: 'Отправить уведомление', cat: 'actions', type: 'action', desc: 'Push-уведомление владельцу' },
    { id: 'delay-off', name: 'Выключить через время', cat: 'actions', type: 'action', desc: 'Автовыключение через 30 минут' },

    { id: 'lamp', name: 'Умная лампа', cat: 'devices', type: 'action', desc: 'Включить, яркость 80%' },
    { id: 'kettle', name: 'Умный чайник', cat: 'devices', type: 'action', desc: 'Нагреть и поддерживать 60°C' },
    { id: 'lock', name: 'Замок прихожей', cat: 'devices', type: 'action', desc: 'Заблокировать дверь' },
    { id: 'relay', name: 'Силовое реле', cat: 'devices', type: 'action', desc: 'Включить канал 1' },
    { id: 'curtains', name: 'Умные шторы', cat: 'devices', type: 'action', desc: 'Открыть на 70%' },
    { id: 'climate', name: 'Кондиционер', cat: 'devices', type: 'action', desc: 'Охлаждение до 23°C' }
  ];

  const templateById = (id) => nodeCatalog.find(item => item.id === id);
  const nodeHasInput = (node) => node.type !== 'source';
  const nodeHasOutput = (node) => node.type !== 'action';
  const nodeMinInputs = (node) => node.minInputs || (nodeHasInput(node) ? 1 : 0);
  const nodeMaxInputs = (node) => (node.type === 'and' || node.type === 'or' ? Infinity : 1);

  let currentCategory = 'conditions';

  // Render node library pills based on category/search
  function renderNodeLibrary() {
    if (!pillsList) return;
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = nodeCatalog.filter(item => {
      const matchCat = item.cat === currentCategory;
      const matchQuery = !query || item.name.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    let html = '';
    filtered.forEach(item => {
      html += `<button type="button" class="sh-node-pill" data-template-id="${item.id}"><span aria-hidden="true">+</span><span>${item.name}</span></button>`;
    });
    pillsList.innerHTML = html || '<span class="sh-node-library-empty">Ничего не найдено</span>';

    // Click pill to spawn node
    pillsList.querySelectorAll('.sh-node-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const template = templateById(pill.getAttribute('data-template-id'));
        if (template) spawnNode(template);
      });
    });
  }

  // Category Tab switching
  catTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      catTabs.forEach(t => t.className = 'sh-cat-tab');
      const cat = tab.getAttribute('data-cat');
      currentCategory = cat;
      tab.classList.add(`active-${cat}`);
      renderNodeLibrary();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', renderNodeLibrary);
  }

  quickPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const preset = pill.getAttribute('data-preset');
      if (preset === 'time') {
        spawnNode(templateById('time'));
      } else if (preset === 'voice') {
        spawnNode(templateById('voice'));
      } else if (preset === 'temp') {
        spawnNode(templateById('temp-low'));
      }
    });
  });

  function createNode(id, templateId, x, y, overrides = {}) {
    const template = templateById(templateId);
    return {
      id,
      templateId,
      name: template.name,
      type: template.type,
      minInputs: template.minInputs,
      x,
      y,
      desc: template.desc,
      ...overrides
    };
  }

  const defaultNodes = [
    createNode('node-1', 'voice', 35, 170),
    createNode('node-2', 'location', 255, 170, { name: 'Зона квартиры', desc: 'Гостиная' }),
    createNode('node-3', 'temp-low', 475, 170),
    createNode('node-4', 'floor', 745, 60),
    createNode('node-5', 'heating', 745, 280)
  ];
  const defaultConnections = [
    { from: 'node-1', to: 'node-2' },
    { from: 'node-2', to: 'node-3' },
    { from: 'node-3', to: 'node-4' },
    { from: 'node-3', to: 'node-5' }
  ];
  const cloneGraph = (items) => items.map(item => ({ ...item }));
  let nodes = cloneGraph(defaultNodes);
  let connections = cloneGraph(defaultConnections);

  let activeDragWire = null; // Temp wire while dragging mouse from port

  function spawnNode(template) {
    const newNodeId = `node-${Date.now()}-${nodes.length}`;
    const columnByType = { source: 45, condition: 300, and: 545, or: 545, logic: 545, action: 820 };
    const newX = columnByType[template.type] || 300;
    const sameColumnCount = nodes.filter(node => (columnByType[node.type] || 300) === newX).length;
    const newY = 45 + (sameColumnCount % 5) * 100;
    nodes.push(createNode(newNodeId, template.id, newX, newY));
    renderNodes();
    renderSVGConnections();
    setEditorStatus('Нода добавлена. Соедините её выход с подходящим входом.', 'info');
  }

  function renderSVGConnections(activeConnections = new Set()) {
    let svgHTML = '';
    connections.forEach((conn, index) => {
      const fromNode = nodes.find(n => n.id === conn.from);
      const toNode = nodes.find(n => n.id === conn.to);
      if (!fromNode || !toNode) return;

      const x1 = fromNode.x + NODE_WIDTH;
      const y1 = fromNode.y + NODE_PORT_Y;
      const x2 = toNode.x;
      const y2 = toNode.y + NODE_PORT_Y;

      const dx = Math.abs(x2 - x1) * 0.5;
      const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      const connectionKey = `${conn.from}->${conn.to}`;
      const isActive = activeConnections instanceof Set && activeConnections.has(connectionKey);

      svgHTML += `<path class="sh-conn-line${isActive ? ' sh-conn-line-active' : ''}" data-conn-index="${index}" d="${pathD}" stroke="${isActive ? '#10b981' : 'rgba(242, 227, 148, 0.45)'}" stroke-width="${isActive ? 4 : 3}" fill="none" stroke-dasharray="${isActive ? 'none' : '4 4'}" style="cursor:pointer;" />`;
    });

    if (activeDragWire) {
      const dx = Math.abs(activeDragWire.x2 - activeDragWire.x1) * 0.5;
      const dragD = `M ${activeDragWire.x1} ${activeDragWire.y1} C ${activeDragWire.x1 + dx} ${activeDragWire.y1}, ${activeDragWire.x2 - dx} ${activeDragWire.y2}, ${activeDragWire.x2} ${activeDragWire.y2}`;
      svgHTML += `<path d="${dragD}" stroke="#f2e394" stroke-width="3.5" fill="none" stroke-dasharray="6 6" filter="drop-shadow(0 0 10px #f2e394)" />`;
    }

    svgLayer.innerHTML = svgHTML;

    // Click wire line to remove connection
    svgLayer.querySelectorAll('.sh-conn-line').forEach(path => {
      path.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-conn-index'), 10);
        if (!isNaN(idx)) {
          connections.splice(idx, 1);
          renderNodes();
          renderSVGConnections();
          setEditorStatus('Связь удалена. Проверьте целостность сценария.', 'info');
        }
      });
    });
  }

  function pathExists(startId, targetId) {
    const visited = new Set();
    const stack = [startId];
    while (stack.length) {
      const current = stack.pop();
      if (current === targetId) return true;
      if (visited.has(current)) continue;
      visited.add(current);
      connections.filter(conn => conn.from === current).forEach(conn => stack.push(conn.to));
    }
    return false;
  }

  function canConnect(fromId, toId) {
    const fromNode = nodes.find(node => node.id === fromId);
    const toNode = nodes.find(node => node.id === toId);
    if (!fromNode || !toNode) return { ok: false, reason: 'Одна из нод больше не существует.' };
    if (fromId === toId) return { ok: false, reason: 'Ноду нельзя соединить саму с собой.' };
    if (!nodeHasOutput(fromNode)) return { ok: false, reason: 'У действия нет выходного порта.' };
    if (!nodeHasInput(toNode)) return { ok: false, reason: 'У стартового события нет входного порта.' };
    if (connections.some(conn => conn.from === fromId && conn.to === toId)) {
      return { ok: false, reason: 'Такая связь уже существует.' };
    }
    const inputCount = connections.filter(conn => conn.to === toId).length;
    if (inputCount >= nodeMaxInputs(toNode)) {
      return { ok: false, reason: 'Этот вход уже занят. Удалите существующую линию или используйте ноду «И/ИЛИ».' };
    }
    if (pathExists(toId, fromId)) return { ok: false, reason: 'Связь создаёт цикл. Сценарий должен выполняться слева направо.' };
    return { ok: true };
  }

  const wiring = document.createElement('div');
  wiring.className = 'sh-graph-tools sh-wiring-tools';
  wiring.innerHTML = '<p>Событие → условие → действие. Выберите две ноды для связи; стрелки перемещают выбранную ноду. Это симулятор, команды устройствам не отправляются.</p><label>Откуда <select data-from></select></label><label>Куда <select data-to></select></label><button type="button" data-connect>Соединить</button><button type="button" data-disconnect>Удалить связь</button>';
  graphPanel.after(wiring);
  const updateChoices = () => {
    for (const [name, test] of [['from', nodeHasOutput], ['to', nodeHasInput]]) {
      const select = wiring.querySelector('[data-' + name + ']'); const previous = select.value;
      select.replaceChildren(...nodes.filter(test).map(node => new Option(node.name, node.id)));
      if ([...select.options].some(option => option.value === previous)) select.value = previous;
    }
  };
  wiring.querySelector('[data-connect]').addEventListener('click', () => {
    const from = wiring.querySelector('[data-from]').value, to = wiring.querySelector('[data-to]').value;
    const check = canConnect(from, to);
    if (!check.ok) return setEditorStatus(check.reason, 'error');
    connections.push({ from, to }); renderSVGConnections(); setEditorStatus('Связь добавлена.', 'success');
  });
  wiring.querySelector('[data-disconnect]').addEventListener('click', () => {
    const from = wiring.querySelector('[data-from]').value, to = wiring.querySelector('[data-to]').value;
    connections = connections.filter(connection => connection.from !== from || connection.to !== to);
    renderSVGConnections(); setEditorStatus('Выбранная связь удалена.', 'info');
  });
  function renderNodes() {
    updateChoices();
    workspace.querySelectorAll('.sh-node').forEach(el => el.remove());

    nodes.forEach(nodeData => {
      const el = document.createElement('div');
      el.className = 'sh-node';
      el.id = nodeData.id;
      el.tabIndex = 0;
      el.setAttribute('aria-label', `${nodeData.name}. Стрелки перемещают ноду.`);
      el.addEventListener('keydown', event => {
        if (event.target !== el || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        nodeData.x = Math.max(10, Math.min(workspace.clientWidth - NODE_WIDTH - 12, nodeData.x + (event.key === 'ArrowRight' ? 10 : event.key === 'ArrowLeft' ? -10 : 0)));
        nodeData.y = Math.max(10, Math.min(GRAPH_HEIGHT - 90, nodeData.y + (event.key === 'ArrowDown' ? 10 : event.key === 'ArrowUp' ? -10 : 0)));
        el.style.left = `${nodeData.x}px`; el.style.top = `${nodeData.y}px`; renderSVGConnections();
      });
      el.style.left = `${nodeData.x}px`;
      el.style.top = `${nodeData.y}px`;

      el.innerHTML = `
        <button type="button" class="sh-node-delete-btn" aria-label="Удалить ноду «${nodeData.name}»" title="Удалить ноду">✕</button>
        <div class="sh-node-header">
          <span>${nodeData.name}</span>
          <span class="sh-node-status">● ГОТОВА</span>
        </div>
        <div class="sh-node-body">${nodeData.desc}</div>
        ${nodeHasInput(nodeData) ? `<div class="sh-port sh-port-in" data-node="${nodeData.id}" title="Входной порт"></div>` : ''}
        ${nodeHasOutput(nodeData) ? `<div class="sh-port sh-port-out" data-node="${nodeData.id}" title="Протяните связь к входу другой ноды"></div>` : ''}
      `;

      workspace.appendChild(el);

      // Delete Node Button
      const delBtn = el.querySelector('.sh-node-delete-btn');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          nodes = nodes.filter(n => n.id !== nodeData.id);
          connections = connections.filter(c => c.from !== nodeData.id && c.to !== nodeData.id);
          renderNodes();
          renderSVGConnections();
          setEditorStatus('Нода удалена. Проверьте оставшиеся связи.', 'info');
        });
      }

      // DRAG-TO-CONNECT WIRING FROM PORT OUT
      const outPort = el.querySelector('.sh-port-out');
      if (outPort) {
        outPort.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();

          const rect = workspace.getBoundingClientRect();
          const startX = nodeData.x + NODE_WIDTH;
          const startY = nodeData.y + NODE_PORT_Y;

          activeDragWire = { x1: startX, y1: startY, x2: startX, y2: startY };
          renderSVGConnections();

          const onWireMove = (moveEv) => {
            const currentX = (moveEv.clientX - rect.left) / graphScale;
            const currentY = (moveEv.clientY - rect.top) / graphScale;
            activeDragWire.x2 = currentX;
            activeDragWire.y2 = currentY;
            renderSVGConnections();
          };

          const onWireUp = (upEv) => {
            document.removeEventListener('pointermove', onWireMove);
            document.removeEventListener('pointerup', onWireUp);
            document.removeEventListener('pointercancel', onWireUp);

            // Check if dropped over another node's input port
            const targetEl = document.elementFromPoint(upEv.clientX, upEv.clientY);
            if (upEv.type !== 'pointercancel' && targetEl && targetEl.classList.contains('sh-port-in')) {
              const targetNodeId = targetEl.getAttribute('data-node');
              if (targetNodeId && targetNodeId !== nodeData.id) {
                const connectionCheck = canConnect(nodeData.id, targetNodeId);
                if (connectionCheck.ok) {
                  connections.push({ from: nodeData.id, to: targetNodeId });
                  setEditorStatus('Связь добавлена. Можно проверить сценарий.', 'success');
                } else {
                  setEditorStatus(connectionCheck.reason, 'error');
                }
              }
            }

            activeDragWire = null;
            renderSVGConnections();
          };

          document.addEventListener('pointermove', onWireMove);
          document.addEventListener('pointerup', onWireUp);
          document.addEventListener('pointercancel', onWireUp);
        });
      }

      // Drag node position on canvas
      let isDragging = false;
      let startX, startY, initialNodeX, initialNodeY;

      el.addEventListener('pointerdown', (e) => {
        if (e.target.classList.contains('sh-port') || e.target.classList.contains('sh-node-delete-btn')) return;
        e.preventDefault();
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialNodeX = nodeData.x;
        initialNodeY = nodeData.y;
        el.style.zIndex = 20;

        const onMouseMove = (moveEv) => {
          if (!isDragging) return;
          const dx = (moveEv.clientX - startX) / graphScale;
          const dy = (moveEv.clientY - startY) / graphScale;
          nodeData.x = Math.max(10, Math.min(workspace.clientWidth - NODE_WIDTH - 12, initialNodeX + dx));
          nodeData.y = Math.max(10, Math.min(workspace.clientHeight - 90, initialNodeY + dy));
          el.style.left = `${nodeData.x}px`;
          el.style.top = `${nodeData.y}px`;
          renderSVGConnections();
        };

        const onMouseUp = () => {
          isDragging = false;
          el.style.zIndex = 5;
          document.removeEventListener('pointermove', onMouseMove);
          document.removeEventListener('pointerup', onMouseUp);
          document.removeEventListener('pointercancel', onMouseUp);
        };

        document.addEventListener('pointermove', onMouseMove);
        document.addEventListener('pointerup', onMouseUp);
        document.addEventListener('pointercancel', onMouseUp);
      });
    });
  }

  renderNodeLibrary();
  renderNodes();
  renderSVGConnections();

  function validateGraph() {
    const errors = new Map(nodes.map(node => [node.id, []]));
    const addError = (id, message) => {
      if (errors.has(id) && !errors.get(id).includes(message)) errors.get(id).push(message);
    };
    if (!nodes.length) return { valid: false, errors, order: [], summary: 'На холсте нет нод.' };

    const nodeIds = new Set(nodes.map(node => node.id));
    const incoming = new Map(nodes.map(node => [node.id, []]));
    const outgoing = new Map(nodes.map(node => [node.id, []]));
    connections.forEach(conn => {
      if (!nodeIds.has(conn.from) || !nodeIds.has(conn.to)) return;
      outgoing.get(conn.from).push(conn.to);
      incoming.get(conn.to).push(conn.from);
    });

    const sources = nodes.filter(node => node.type === 'source');
    const actions = nodes.filter(node => node.type === 'action');
    nodes.forEach(node => {
      const inCount = incoming.get(node.id).length;
      const outCount = outgoing.get(node.id).length;
      if (inCount < nodeMinInputs(node)) {
        addError(node.id, nodeMinInputs(node) > 1 ? `Нужно минимум ${nodeMinInputs(node)} входа.` : 'Не подключён вход.');
      }
      if (inCount > nodeMaxInputs(node)) addError(node.id, 'Подключено слишком много входов.');
      if (nodeHasOutput(node) && outCount === 0) addError(node.id, 'Не подключён выход.');
      if (!nodeHasOutput(node) && outCount > 0) addError(node.id, 'Действие не может иметь выход.');
      if (!nodeHasInput(node) && inCount > 0) addError(node.id, 'Стартовое событие не может иметь вход.');
    });

    const indegree = new Map(nodes.map(node => [node.id, incoming.get(node.id).length]));
    const queue = nodes.filter(node => indegree.get(node.id) === 0).map(node => node.id);
    const order = [];
    while (queue.length) {
      const current = queue.shift();
      order.push(current);
      outgoing.get(current).forEach(next => {
        indegree.set(next, indegree.get(next) - 1);
        if (indegree.get(next) === 0) queue.push(next);
      });
    }
    if (order.length !== nodes.length) {
      nodes.filter(node => indegree.get(node.id) > 0).forEach(node => addError(node.id, 'Обнаружена циклическая связь.'));
    }

    const reachableFromSource = new Set();
    const sourceQueue = sources.map(node => node.id);
    while (sourceQueue.length) {
      const current = sourceQueue.shift();
      if (reachableFromSource.has(current)) continue;
      reachableFromSource.add(current);
      outgoing.get(current).forEach(next => sourceQueue.push(next));
    }
    nodes.forEach(node => {
      if (!reachableFromSource.has(node.id)) addError(node.id, 'Нода недостижима от стартового события.');
    });

    const reachesAction = new Set();
    const actionQueue = actions.map(node => node.id);
    while (actionQueue.length) {
      const current = actionQueue.shift();
      if (reachesAction.has(current)) continue;
      reachesAction.add(current);
      incoming.get(current).forEach(previous => actionQueue.push(previous));
    }
    nodes.forEach(node => {
      if (!reachesAction.has(node.id)) addError(node.id, 'Ветка не приводит ни к одному действию.');
    });

    const invalidNodes = nodes.filter(node => errors.get(node.id).length);
    let summary = '';
    if (!sources.length) summary = 'Добавьте хотя бы одно стартовое событие.';
    else if (!actions.length) summary = 'Добавьте хотя бы одно действие или устройство.';
    else if (invalidNodes.length) summary = errors.get(invalidNodes[0].id)[0];

    return {
      valid: sources.length > 0 && actions.length > 0 && invalidNodes.length === 0 && order.length === nodes.length,
      errors,
      order,
      summary
    };
  }

  function applyValidationState(result) {
    nodes.forEach(node => {
      const nodeEl = workspace.querySelector(`#${node.id}`);
      if (!nodeEl) return;
      const nodeErrors = result.errors.get(node.id) || [];
      const badge = nodeEl.querySelector('.sh-node-status');
      nodeEl.classList.remove('sh-node-success', 'sh-node-error', 'sh-node-active');
      if (nodeErrors.length) {
        nodeEl.classList.add('sh-node-error');
        nodeEl.title = nodeErrors.join(' ');
        if (badge) badge.textContent = '✖ ОШИБКА';
      } else {
        nodeEl.classList.add('sh-node-success');
        nodeEl.removeAttribute('title');
        if (badge) badge.textContent = '● ВАЛИДНО';
      }
    });
  }

  let animTimer = null;
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      if (animTimer) clearInterval(animTimer);
      const validation = validateGraph();
      applyValidationState(validation);
      renderSVGConnections();

      if (!validation.valid) {
        setEditorStatus(`Ошибка сценария: ${validation.summary || 'проверьте подсвеченные ноды.'}`, 'error');
        return;
      }

      setEditorStatus('Сценарий корректен. Выполняю цепочку по порядку…', 'success');
      const visited = new Set();
      const activeConnections = new Set();
      let step = 0;
      animTimer = setInterval(() => {
        if (!workspace.isConnected || document.hidden || modalScrollAbort?.signal?.aborted) { clearInterval(animTimer); animTimer = null; return; }
        const nodeId = validation.order[step];
        if (!nodeId) {
          clearInterval(animTimer);
          animTimer = null;
          setEditorStatus(`Сценарий выполнен: обработано ${validation.order.length} нод.`, 'success');
          return;
        }
        visited.add(nodeId);
        const nodeEl = workspace.querySelector(`#${nodeId}`);
        if (nodeEl) nodeEl.classList.add('sh-node-active');
        connections.forEach(conn => {
          if (conn.to === nodeId && visited.has(conn.from)) activeConnections.add(`${conn.from}->${conn.to}`);
        });
        renderSVGConnections(activeConnections);
        step += 1;
      }, 320);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (animTimer) clearInterval(animTimer);
      animTimer = null;
      nodes = cloneGraph(defaultNodes);
      connections = cloneGraph(defaultConnections);
      activeDragWire = null;
      fitGraph = true;
      updateGraphScale();
      graphScroll.scrollTo({ left: 0, top: 0 });
      renderNodes();
      renderSVGConnections();
      setEditorStatus('Демонстрационный сценарий восстановлен.', 'info');
    });
  }
}

// 2. Interactive Architectural Floorplan Device Pins
function initSmartHomeFloorplan(container) {
  const floorplanWrap = container.querySelector('#sh-floorplan-app');
  if (!floorplanWrap) return;

  const roomTitle = floorplanWrap.querySelector('#sh-room-title');
  const roomTemp = floorplanWrap.querySelector('#sh-room-temp');
  const roomStatus = floorplanWrap.querySelector('#sh-room-status');

  const deviceData = {
    'lock': { title: 'Умный Замок (Прихожая)', temp: 'ЗАБЛОКИРОВАНО', status: 'Статус: Дверь закрыта • Защитный контур активирован' },
    'camera': { title: 'Камера Наблюдения (Холл)', temp: 'LIVE HD 1080p', status: 'Статус: Запись активна • Движения не обнаружено' },
    'thermostat': { title: 'Термостат (Гостиная)', temp: '22.0°C', status: 'Статус: Отопление включено • Целевая 22°C • Режим Авто' },
    'lamps': { title: 'Умное Освещение (Гостиная)', temp: '800 лм (80%)', status: 'Статус: Включено • Цветовая температура 4000K Warm' },
    'kettle': { title: 'Умный Чайник (Кухня)', temp: 'Вода 35% / 60°C', status: 'Статус: Режим поддержания температуры 60°C активен' }
  };

  const devicePins = floorplanWrap.querySelectorAll('.sh-device-pin');
  devicePins.forEach(pin => {
    pin.addEventListener('click', () => {
      const devKey = pin.getAttribute('data-device');
      const data = deviceData[devKey];
      if (data && roomTitle && roomTemp && roomStatus) {
        roomTitle.textContent = data.title;
        roomTemp.textContent = data.temp;
        roomStatus.textContent = data.status;
      }
    });
  });
}

// 3. 3D Smartwatch Simulator Module
function initSmartHomeWatch3D(container) {
  const watchApp = container.querySelector('#sh-watch-simulator-app');
  if (!watchApp) return;

  const displayContainer = watchApp.querySelector('#sh-watch-screen-display');
  const watchCounter = watchApp.querySelector('#sh-watch-counter');
  const watchTitle = watchApp.querySelector('#sh-watch-title-text');
  const watchDesc = watchApp.querySelector('#sh-watch-desc-text');
  const bezel = watchApp.querySelector('#sh-watch-bezel');
  const prevBtn = watchApp.querySelector('#sh-watch-prev');
  const nextBtn = watchApp.querySelector('#sh-watch-next');
  const galleryGrid = container.querySelector('#sh-watch-gallery-grid');

  const watchScreens = [
    {
      num: 1,
      badge: 'НАГРЕВ ЧАЙНИКА',
      badgeColor: '#f2e394',
      val: '60°C',
      sub: 'Целевой нагрев чайника',
      accent: '#f2e394',
      progress: 60,
      footer: 'Уровень воды: 35%',
      title: '01. Выбор целевой температуры нагрева (40°C–100°C)',
      desc: 'Сегментное колесо калибровки целевого нагрева чайника от 0°C до 100°C с быстрыми метками 40°C, 60°C, 80°C и 100°C.'
    },
    {
      num: 2,
      badge: 'ДАТЧИК ВОДЫ',
      badgeColor: '#10b981',
      val: '21°C',
      sub: 'Текущая температура',
      accent: '#10b981',
      progress: 35,
      footer: 'Заполнение: 35% • ГОТОВ',
      title: '02. Уровень воды (35%) и запуск нагрева',
      desc: 'Дисплей индикации заполненности чайника (35% воды), температура 21°C и запуск кипячения.'
    },
    {
      num: 3,
      badge: 'СЦЕНАРИЙ',
      badgeColor: '#f2e394',
      val: 'Я Вернулся',
      valSize: '1.25rem',
      sub: 'Прихожая • Освещение',
      accent: '#10b981',
      progress: 100,
      footer: '● АКТИВИРОВАНО',
      title: '03. Быстрый запуск сценарного пресета',
      desc: 'Активация режима «Я вернулся» в одно касание к смарт-часам.'
    },
    {
      num: 4,
      badge: 'ТЕРМОСТАТ',
      badgeColor: '#f2e394',
      val: '22.5°C',
      sub: 'Гостиная зона',
      accent: '#f2e394',
      progress: 75,
      footer: 'Тёплый пол: Вкл (ON)',
      title: '04. Быстрый статус климат-контроля',
      desc: 'Удаленный мониторинг температуры в квартире с возможностью регулировки.'
    },
    {
      num: 5,
      badge: 'ПОДОГРЕВ',
      badgeColor: '#10b981',
      val: '60°C',
      sub: 'Поддержание тепла',
      accent: '#10b981',
      progress: 60,
      footer: 'Эко-режим активен',
      title: '05. Режим поддержания тепла (60°C)',
      desc: 'Статус поддержания заданной температуры 60°C с индикатором импульса.'
    },
    {
      num: 6,
      badge: 'НАГРЕВ ВОДЫ',
      badgeColor: '#f2e394',
      val: '80°C',
      sub: 'Горячая вода',
      accent: '#f2e394',
      progress: 80,
      footer: 'Уровень воды: 35%',
      title: '06. Горячая вода (80°C) и уровень 35%',
      desc: 'Контроль температуры текущего нагрева 80°C при 35% заполнения чайника.'
    },
    {
      num: 7,
      badge: 'КИПЯЧЕНИЕ',
      badgeColor: '#ef4444',
      val: '100°C',
      sub: 'Максимальный нагрев',
      accent: '#ef4444',
      progress: 100,
      footer: '🔥 Идёт кипячение...',
      title: '07. Режим мгновенного доведения до кипения',
      desc: 'Автоматическое доведение воды до кипения 100°C с уведомлением на запястье.'
    },
    {
      num: 8,
      badge: 'ПРЕДУПРЕЖДЕНИЕ',
      badgeColor: '#ef4444',
      val: '⚠️ МАЛО',
      valSize: '1.35rem',
      sub: 'Уровень воды < 15%',
      accent: '#ef4444',
      progress: 15,
      footer: 'Долейте воду в чайник',
      title: '08. Индикация порогового уровня воды',
      desc: 'Предупреждение о необходимости долива воды перед безопасным включением.'
    },
    {
      num: 9,
      badge: 'БЕЗОПАСНОСТЬ',
      badgeColor: '#10b981',
      val: '🔒 ЗАКРЫТО',
      valSize: '1.25rem',
      sub: 'Входная дверь',
      accent: '#10b981',
      progress: 100,
      footer: 'Охрана: АКТИВНА',
      title: '09. Статус умного замка прихожей',
      desc: 'Проверка защиты квартиры и блокировки дверей через смарт-часы.'
    },
    {
      num: 10,
      badge: 'ОСВЕЩЕНИЕ',
      badgeColor: '#f2e394',
      val: '800 лм',
      sub: 'Яркость света',
      accent: '#f2e394',
      progress: 80,
      footer: 'Тёплый свет 4000K',
      title: '10. Быстрая регулировка света на руке',
      desc: 'Управление плавной диммируемой подсветкой в одно движение.'
    },
    {
      num: 11,
      badge: 'МИКРОКЛИМАТ',
      badgeColor: '#10b981',
      val: '24.0°C',
      sub: 'Спальня',
      accent: '#10b981',
      progress: 70,
      footer: 'Ночной сценарий',
      title: '11. Мониторинг температуры спальни',
      desc: 'Автоматическое поддержание комфортных 24°C для здорового сна.'
    },
    {
      num: 12,
      badge: 'ПРЕСЕТ ВЕЧЕР',
      badgeColor: '#f2e394',
      val: 'ВЕЧЕР',
      valSize: '1.4rem',
      sub: 'Режим отдыха',
      accent: '#f2e394',
      progress: 100,
      footer: 'Свет: 15% • TV: ON',
      title: '12. Итоговый пульт управления Wearable UI',
      desc: 'Быстрый пульт бытового контроля умным домом на запястье.'
    }
  ];

  let currentIndex = 0;

  function renderWatchScreen(item) {
    if (!displayContainer) return;
    const dasharray = 515;
    const dashoffset = dasharray - (dasharray * item.progress) / 100;
    const fontStyle = item.valSize ? `font-size: ${item.valSize};` : '';

    displayContainer.innerHTML = `
      <div class="sh-watch-ui-display">
        <svg class="sh-watch-ui-svg" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="82" fill="none" stroke="rgba(242, 227, 148, 0.12)" stroke-width="7" />
          <circle cx="100" cy="100" r="82" fill="none" stroke="${item.accent}" stroke-width="7" 
            stroke-linecap="round"
            stroke-dasharray="${dasharray}"
            stroke-dashoffset="${dashoffset}"
            transform="rotate(-90 100 100)"
            style="transition: stroke-dashoffset 0.4s ease, stroke 0.4s ease;" />
        </svg>
        <div class="sh-watch-ui-content">
          <div class="sh-watch-ui-badge" style="color: ${item.badgeColor}">${item.badge}</div>
          <div class="sh-watch-ui-val" style="color: ${item.accent}; ${fontStyle}">${item.val}</div>
          <div class="sh-watch-ui-sub">${item.sub}</div>
          <div class="sh-watch-ui-footer" style="color: ${item.accent}">${item.footer}</div>
        </div>
      </div>
    `;
  }

  function updateWatchDisplay(idx) {
    currentIndex = (idx + watchScreens.length) % watchScreens.length;
    const item = watchScreens[currentIndex];
    
    renderWatchScreen(item);

    if (watchCounter) watchCounter.textContent = `Экран ${item.num} / 12`;
    if (watchTitle) watchTitle.textContent = item.title;
    if (watchDesc) watchDesc.textContent = item.desc;
    if (bezel) bezel.style.transform = `rotate(${currentIndex * 30}deg)`;

    if (galleryGrid) {
      const cards = galleryGrid.querySelectorAll('.sh-watch-gallery-card');
      cards.forEach((card, i) => {
        card.setAttribute('aria-pressed', String(i === currentIndex));
        if (i === currentIndex) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      });
    }
  }

  // Populate gallery grid: raw rectangular mockup images with rounded corners
  if (galleryGrid) {
    galleryGrid.innerHTML = '';
    watchScreens.forEach((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.setAttribute('aria-label', item.title);
      card.className = `sh-watch-gallery-card${index === 0 ? ' active' : ''}`;
      card.innerHTML = `
        <img src="/media/smart-home-watch-${item.num}.webp" alt="Экран ${item.num}" loading="lazy" class="sh-watch-gallery-img">
      `;
      card.addEventListener('click', () => updateWatchDisplay(index));
      galleryGrid.appendChild(card);
    });
  }

  // Initial render
  updateWatchDisplay(0);

  if (prevBtn) prevBtn.addEventListener('click', () => updateWatchDisplay(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => updateWatchDisplay(currentIndex + 1));
  if (bezel) {
    bezel.tabIndex = 0; bezel.setAttribute('role', 'button'); bezel.setAttribute('aria-label', 'Безель часов. Следующий экран; стрелка влево — предыдущий.');
    bezel.addEventListener('click', () => updateWatchDisplay(currentIndex + 1));
    bezel.addEventListener('keydown', event => {
      if (['Enter', ' ', 'ArrowRight', 'ArrowLeft'].includes(event.key)) {
        event.preventDefault(); updateWatchDisplay(currentIndex + (event.key === 'ArrowLeft' ? -1 : 1));
      }
    });
  }
}

// 4. 18-Node Component 3D Floating Stage (Individual Card Cursor Tracking)
function initSmartHomeNodeDeck(container) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = container.querySelector('#sh-3d-floating-stage');
  if (!stage) return;

  const floatCards = stage.querySelectorAll('.sh-3d-float-card');

  stage.addEventListener('mousemove', (e) => {
    floatCards.forEach(card => {
      const cardInner = card.querySelector('.sh-card-inner');
      if (!cardInner) return;

      const rect = card.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      const cardCenterY = rect.top + rect.height / 2;

      const dx = e.clientX - cardCenterX;
      const dy = e.clientY - cardCenterY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 320;

      if (dist < maxDist) {
        const factor = 1 - dist / maxDist;
        const tiltX = Math.max(-20, Math.min(20, (dy / 8) * -factor));
        const tiltY = Math.max(-20, Math.min(20, (dx / 8) * factor));
        cardInner.style.setProperty('--tilt-x', `${tiltX}deg`);
        cardInner.style.setProperty('--tilt-y', `${tiltY}deg`);
        cardInner.style.setProperty('--tilt-scale', `${1 + 0.12 * factor}`);
      } else {
        cardInner.style.setProperty('--tilt-x', '0deg');
        cardInner.style.setProperty('--tilt-y', '0deg');
        cardInner.style.setProperty('--tilt-scale', '1');
      }
    });
  });

  stage.addEventListener('mouseleave', () => {
    floatCards.forEach(card => {
      const cardInner = card.querySelector('.sh-card-inner');
      if (cardInner) {
        cardInner.style.setProperty('--tilt-x', '0deg');
        cardInner.style.setProperty('--tilt-y', '0deg');
        cardInner.style.setProperty('--tilt-scale', '1');
      }
    });
  });
}

// 5. Interactive Image Carousels for Section 06
function initSmartHomeCarousels(container) {
  const carousels = container.querySelectorAll('.sh-carousel-container');
  carousels.forEach((carousel) => {
    const track = carousel.querySelector('.sh-carousel-track');
    const slides = carousel.querySelectorAll('.sh-carousel-slide');
    const prevBtn = carousel.querySelector('.sh-carousel-prev');
    const nextBtn = carousel.querySelector('.sh-carousel-next');
    const dots = carousel.querySelectorAll('.sh-dot');

    if (!track || slides.length === 0) return;

    let currentIndex = 0;

    function goToSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      currentIndex = index;

      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      dots.forEach((dot, idx) => {
        if (idx === currentIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    if (prevBtn) {
      prevBtn.onclick = (e) => {
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      };
    }

    if (nextBtn) {
      nextBtn.onclick = (e) => {
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      };
    }

    dots.forEach((dot) => {
      dot.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(idx)) goToSlide(idx);
      };
    });
  });
}

