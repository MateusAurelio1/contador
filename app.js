/* ══════════════════════════════════════════════════════════════
   app.js — Lógica do Aplicativo Contador
   Responsável por: estado, animações, abas, salvar e renderizar
   ══════════════════════════════════════════════════════════════ */


// ══ ESTADO GLOBAL ══════════════════════════════════════════════

let valor     = 0;          // Valor atual do contador
let ops       = 0;          // Total de operações realizadas
let registros = JSON.parse(localStorage.getItem('registros') || '[]');
  // Registros são persistidos no localStorage para sobreviver ao fechar o app


// ══ ABAS ═══════════════════════════════════════════════════════

/**
 * Troca a aba visível (Contagem ↔ Registros).
 * @param {number} idx  - 0 = Contagem, 1 = Registros
 * @param {Element} btn - Botão clicado (para ativar o estilo)
 */
function trocarAba(idx, btn) {
  // Atualiza o estilo dos botões de aba
  document.querySelectorAll('.tab-btn').forEach((b, i) =>
    b.classList.toggle('active', i === idx)
  );

  // Mostra/oculta os painéis
  document.getElementById('pane-cnt').classList.toggle('active', idx === 0);
  document.getElementById('pane-reg').classList.toggle('active', idx === 1);

  // Renderiza a lista ao abrir a aba de Registros
  if (idx === 1) renderRegistros();
}


// ══ CONTADOR ═══════════════════════════════════════════════════

/**
 * Atualiza o valor do contador, dispara animação e muda visual.
 * @param {number} novoValor - Valor destino
 */
function atualizar(novoValor) {
  const antigo = valor;
  valor = novoValor;
  ops++;

  // Atualiza o contador de operações
  document.getElementById('ops-badge').textContent = `OPS: ${ops}`;

  // Anima o número e muda as cores da caixa
  animarNumero(antigo, novoValor);
  atualizarVisual(novoValor);
}

/**
 * Interpola o número exibido de `de` até `para` em 8 passos,
 * criando o efeito de "contador rolando".
 */
function animarNumero(de, para) {
  const el    = document.getElementById('val-num');
  const steps = 8;
  const delay = 16; // ms entre cada passo (~60fps)
  let step    = 1;

  // Efeito de "pop" no tamanho — remove e reaplica a classe para reiniciar
  el.classList.remove('num-pop');
  void el.offsetWidth;          // força reflow para reiniciar a animação CSS
  el.classList.add('num-pop');

  const tick = () => {
    if (step > steps) { el.textContent = para; return; }
    el.textContent = Math.round(de + (para - de) * step / steps);
    step++;
    setTimeout(tick, delay);
  };
  tick();
}

/**
 * Atualiza as cores da caixa do número e do badge de status
 * conforme o sinal do valor (positivo / negativo / neutro).
 */
function atualizarVisual(v) {
  const box = document.getElementById('val-box');
  const bar = document.getElementById('val-bar');
  const num = document.getElementById('val-num');
  const st  = document.getElementById('status-badge');

  if (v > 0) {
    // Verde — valor positivo
    box.style.background  = 'var(--green-dim)';
    box.style.borderColor = '#00804A';
    bar.style.background  = 'var(--green)';
    num.style.color       = 'var(--green)';
    st.style.color        = 'var(--green)';
    st.textContent        = '▲ POSITIVO';
  } else if (v < 0) {
    // Vermelho — valor negativo
    box.style.background  = 'var(--red-dim)';
    box.style.borderColor = '#8B1A2A';
    bar.style.background  = 'var(--red)';
    num.style.color       = 'var(--red)';
    st.style.color        = 'var(--red)';
    st.textContent        = '▼ NEGATIVO';
  } else {
    // Ciano — neutro (zero)
    box.style.background  = 'var(--cyan-glow)';
    box.style.borderColor = 'var(--cyan-dim)';
    bar.style.background  = 'var(--cyan)';
    num.style.color       = 'var(--cyan)';
    st.style.color        = 'var(--text-3)';
    st.textContent        = '● NEUTRO';
  }
}

// Ações dos botões de controle
function incrementar(e) { ripple(e); atualizar(valor + 1); }
function decrementar(e) { ripple(e); atualizar(valor - 1); }
function resetar(e)     { ripple(e); atualizar(0); }


// ══ SALVAR REGISTRO ════════════════════════════════════════════

/**
 * Lê o nome digitado, cria um registro com valor e timestamp,
 * persiste no localStorage e navega para a aba de Registros.
 */
function salvar(e) {
  if (e) ripple(e);

  const inp  = document.getElementById('save-input');
  const nome = inp.value.trim();

  // Campo vazio: agita o input e aborta
  if (!nome) { inp.focus(); shake(inp); return; }

  // Monta o objeto de registro
  const agora = new Date();
  registros.push({
    nome,
    valor,
    data: agora.toLocaleDateString('pt-BR') + '  ' +
          agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  });

  // Persiste no localStorage
  localStorage.setItem('registros', JSON.stringify(registros));

  // Limpa o campo de nome
  inp.value = '';

  // Navega para a aba de Registros
  trocarAba(1, document.querySelectorAll('.tab-btn')[1]);
}


// ══ RENDERIZAR REGISTROS ═══════════════════════════════════════

/**
 * Redesenha toda a lista de cards de registro.
 * Chamado ao abrir a aba ou após salvar / apagar.
 */
function renderRegistros() {
  const cont  = document.getElementById('cards-container');
  const count = document.getElementById('reg-count');

  // Atualiza o contador de registros no cabeçalho
  count.textContent = `${registros.length} registro${registros.length !== 1 ? 's' : ''}`;

  // Lista vazia — exibe estado vazio
  if (registros.length === 0) {
    cont.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-text">
          Nenhum registro ainda.<br>Salve uma contagem na aba anterior!
        </div>
      </div>`;
    return;
  }

  // Gera os cards dinamicamente
  cont.innerHTML = '<div class="cards-wrap">' +
    registros.map((r, i) => {
      const v   = r.valor;
      const cor = v > 0 ? 'var(--green)' : v < 0 ? 'var(--red)' : 'var(--text-2)';
      const si  = v > 0 ? '+' : '';
      return `
        <div class="card">
          <div class="card-bar" style="background:${cor}"></div>
          <div class="card-body">
            <div class="card-name">${escHtml(r.nome)}</div>
            <div class="card-date">🕐 ${r.data}</div>
          </div>
          <div class="card-right">
            <div class="card-value" style="color:${cor}">${si}${v}</div>
            <button class="btn-del" onclick="apagarRegistro(${i})" title="Apagar">✕</button>
          </div>
        </div>`;
    }).join('') +
  '</div>';
}

/**
 * Apaga um registro pelo índice após confirmação do usuário.
 * @param {number} i - Índice do registro na lista
 */
function apagarRegistro(i) {
  if (confirm('Apagar este registro?')) {
    registros.splice(i, 1);
    localStorage.setItem('registros', JSON.stringify(registros));
    renderRegistros();
  }
}

/**
 * Apaga todos os registros após confirmação.
 */
function limparTudo() {
  if (!registros.length) return;
  if (confirm('Apagar todos os registros?')) {
    registros = [];
    localStorage.setItem('registros', JSON.stringify(registros));
    renderRegistros();
  }
}


// ══ EFEITOS VISUAIS ════════════════════════════════════════════

/**
 * Cria um efeito de onda (ripple) no ponto do toque/clique.
 * @param {Event} e - Evento de clique ou toque
 */
function ripple(e) {
  const btn  = e.currentTarget;
  const r    = document.createElement('span');
  const d    = Math.max(btn.offsetWidth, btn.offsetHeight);
  const rect = btn.getBoundingClientRect();
  const cx   = e.touches ? e.touches[0].clientX : e.clientX;
  const cy   = e.touches ? e.touches[0].clientY : e.clientY;

  r.className = 'ripple';
  r.style.cssText = `width:${d}px; height:${d}px; left:${cx - rect.left - d/2}px; top:${cy - rect.top - d/2}px`;
  btn.appendChild(r);
  setTimeout(() => r.remove(), 450);
}

/**
 * Agita horizontalmente o campo de input quando o nome está vazio,
 * sinalizando ao usuário que o campo precisa ser preenchido.
 */
function shake(el) {
  const wrap = el.closest('.input-wrap');
  let x = 0, n = 0;

  wrap.style.borderColor = 'var(--red)';

  const go = () => {
    if (n++ > 6) {
      el.style.transform  = '';
      wrap.style.borderColor = '';
      return;
    }
    x = x === -6 ? 6 : -6;
    el.style.transform = `translateX(${x}px)`;
    setTimeout(go, 50);
  };
  go();
}

/**
 * Escapa caracteres HTML para evitar injeção de código nos cards.
 * @param {string} s - String a ser escapada
 * @returns {string}
 */
function escHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


// ══ INICIALIZAÇÃO ══════════════════════════════════════════════

// Aplica o visual inicial (neutro) ao carregar a página
atualizarVisual(0);
