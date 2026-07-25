const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'database', 'projects.json');
const projects = JSON.parse(fs.readFileSync(filePath, 'utf8'));

const cobra = projects.find(p => p.id === 'project-cobra-3d-pipeline');

if (!cobra) {
  console.error('Project Cobra not found');
  process.exit(1);
}

// Stage 01 (index 1)
cobra.blocks[1].value = `<div class="cobra-stage-split-row">
  <div class="cobra-stage-card-text">
    <div class="cobra-blob cobra-blob-1"></div>
    <div class="cobra-stage-header">
      <span class="cobra-stage-number">ЭТАП 01</span>
      <h3 class="cobra-stage-title">ГЕНЕРАЦИЯ МОДЕЛИ</h3>
      <span class="cobra-stage-subtitle">AI MODELING &amp; SCAN</span>
    </div>
    <p class="cobra-stage-desc">
      Использование нейросетевых алгоритмов и AI-генерации для первичного формирования высокополигональной 3D-модели персонажа.
    </p>
    <ul class="cobra-feature-list">
      <li class="cobra-feature-item">
        <span class="cobra-feature-icon">✓</span>
        <span>Глубокий анализ органических форм и пластики кобры</span>
      </li>
      <li class="cobra-feature-item">
        <span class="cobra-feature-icon">✓</span>
        <span>Точное соблюдение анатомических пропорций головы и капюшона</span>
      </li>
      <li class="cobra-feature-item">
        <span class="cobra-feature-icon">✓</span>
        <span>Генерация первичного High-Poly скульпта с высокой плотностью деталей</span>
      </li>
    </ul>
  </div>
  <div class="cobra-stage-card-media hoverable">
    <span class="cobra-img-badge">01. AI SCAN / HIGH-POLY</span>
    <img src="/uploads/проект кобра/1. генерация модели.png" alt="Генерация модели кобры" loading="lazy">
    <div class="cobra-img-caption">Первичный AI-скульпт и базовая геометрия модели</div>
  </div>
</div>`;

// Stage 02 (index 2)
cobra.blocks[2].value = `<div class="cobra-stage-split-row reversed">
  <div class="cobra-stage-card-media hoverable">
    <span class="cobra-img-badge">02. RETOPOLOGY / 4586 POLYS</span>
    <img src="/uploads/проект кобра/2. ремеш и разрезы.png" alt="Ремеш и разрезы топологии" loading="lazy">
    <div class="cobra-img-caption">Оптимизированный Low-Poly меш и нарезка UV-швов</div>
  </div>
  <div class="cobra-stage-card-text">
    <div class="cobra-blob cobra-blob-2"></div>
    <div class="cobra-stage-header">
      <span class="cobra-stage-number">ЭТАП 02</span>
      <h3 class="cobra-stage-title">ОПТИМИЗАЦИЯ СЕТКИ</h3>
      <span class="cobra-stage-subtitle">RETOPOLOGY &amp; UV CUTS</span>
    </div>
    <p class="cobra-stage-desc">
      Преобразование хаотичной сетки в чистую топологию (Quads), пригодную для анимации и физических деформаций.
    </p>
    <div style="background: rgba(0, 255, 136, 0.08); border-left: 4px solid #00ff88; padding: 16px 20px; border-radius: 8px; margin-bottom: 20px;">
      <div style="font-family: var(--font-mono); font-size: 1.4rem; font-weight: 800; color: #00ff88;">4 586 ПОЛИГОНОВ</div>
      <div style="font-size: 0.95rem; color: rgba(255, 255, 255, 0.85); margin-top: 4px;">Идеальный баланс между высокой детализацией формы и максимальной производительностью в реальном времени.</div>
    </div>
    <ul class="cobra-feature-list">
      <li class="cobra-feature-item">
        <span class="cobra-feature-icon">✓</span>
        <span>Равномерное распределение квадов по всей длине тела</span>
      </li>
      <li class="cobra-feature-item">
        <span class="cobra-feature-icon">✓</span>
        <span>Нарезка UV-развертки с минимальными потяжками текстур</span>
      </li>
    </ul>
  </div>
</div>`;

// Stage 04 (index 4)
cobra.blocks[4].value = `<div class="cobra-stage-split-row">
  <div class="cobra-stage-card-text">
    <div class="cobra-blob cobra-blob-1"></div>
    <div class="cobra-stage-header">
      <span class="cobra-stage-number">ЭТАП 04</span>
      <h3 class="cobra-stage-title">СКЕЛЕТ И МЕХАНИКА РИГГИНГА</h3>
      <span class="cobra-stage-subtitle">ARMATURE STRUCTURE &amp; RIG MECHANICS</span>
    </div>
    <p class="cobra-stage-desc">
      Разработка скелетной структуры и иерархии костей (Armature). Скелет спроектирован специальным образом для точной передачи волнообразного движения змеи.
    </p>
    <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 20px;">
      <div style="background: rgba(15, 20, 17, 0.9); border: 1px solid rgba(0, 255, 136, 0.25); padding: 18px; border-radius: 12px;">
        <div style="font-family: var(--font-mono); font-weight: 700; color: #00ff88; font-size: 0.95rem; text-transform: uppercase; margin-bottom: 6px;">УПРАВЛЕНИЕ ТЕЛОМ</div>
        <div style="font-size: 0.98rem; color: #e2ece6; line-height: 1.5;">Всё движение персонажа осуществляется за счет одной главной кости головы. Тело автоматически следует за траекторией ведущего элемента.</div>
      </div>
      <div style="background: rgba(15, 20, 17, 0.9); border: 1px solid rgba(0, 255, 136, 0.25); padding: 18px; border-radius: 12px;">
        <div style="font-family: var(--font-mono); font-weight: 700; color: #00ff88; font-size: 0.95rem; text-transform: uppercase; margin-bottom: 6px;">КАПЮШОН (HOOD MECHANISM)</div>
        <div style="font-size: 0.98rem; color: #e2ece6; line-height: 1.5;">Раскрывание реализовано через 2 дополнительные кости, привязанные к контроллеру Null Object.</div>
      </div>
    </div>
  </div>
  <div class="cobra-stage-card-media hoverable">
    <span class="cobra-img-badge">04. ARMATURE / RIG</span>
    <img src="/uploads/проект кобра/4.риг.png" alt="Скелет и риг кобры" loading="lazy">
    <div class="cobra-img-caption">Иерархия костей и контроллеров скелета (Blender Armature)</div>
  </div>
</div>`;

// Stage 05 (index 5)
cobra.blocks[5].value = `<div class="cobra-stage-split-row">
  <div class="cobra-stage-card-text">
    <div class="cobra-blob cobra-blob-2"></div>
    <div class="cobra-stage-header">
      <span class="cobra-stage-number">ЭТАП 05</span>
      <h3 class="cobra-stage-title">АНИМАЦИЯ И ПОЗОВАЯ ДИНАМИКА</h3>
      <span class="cobra-stage-subtitle">POSE-BASED MOTION &amp; TONGUE ANIMATION</span>
    </div>
    <p class="cobra-stage-desc">
      Создание плавных естественных переходов между ключевыми позами (Keyframes) в Graph Editor. Использование IK-цепей для автоматизации изгибов тела и точной настройки параметров анимации языка.
    </p>
    <div style="background: rgba(0, 255, 136, 0.08); border-left: 4px solid #00ff88; padding: 16px 20px; border-radius: 8px; margin-top: 12px;">
      <div style="font-family: var(--font-mono); font-size: 1.1rem; font-weight: 800; color: #00ff88; white-space: nowrap;">GRAPH EDITOR &amp; IK CHAINS</div>
      <div style="font-size: 0.95rem; color: rgba(255, 255, 255, 0.85); margin-top: 4px;">Точная настройка амплитуды и фазы колебаний языка персонажа с использованием Bezier-кривых.</div>
    </div>
  </div>
  <div class="cobra-stage-card-media hoverable">
    <span class="cobra-img-badge">05. TONGUE ANIMATION</span>
    <img src="/uploads/проект кобра/5. анимация языка.png" alt="Анимация языка кобры" loading="lazy">
    <div class="cobra-img-caption">Траектории и сплайны движения языка персонажа (полный вид)</div>
  </div>
</div>`;

fs.writeFileSync(filePath, JSON.stringify(projects, null, 2), 'utf8');
console.log('Successfully updated database/projects.json with separate cards layout!');
