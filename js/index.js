"use strict";
const KEY = 'radam_estoque_v1';
const UBS = {
  matinha: { nome:'UBS Matinha', end:'Rua Iracema, nº 76, bairro Matinha (esquina com a Rua Tupã, CEP 68030-014 / 68030-080)',
    mapa:'UBS Matinha, Rua Iracema, 76, Matinha, Santarém - PA' },
  ipanema: { nome:'UBS Ipanema', end:'Rua São João Batista, bairro Ipanema (entre a Travessa Cruzeiro do Sul e a Rua Cruzeiro do Sul, CEP 68043-210)',
    mapa:'UBS Ipanema, Rua São João Batista, Ipanema, Santarém - PA' },
};

// Lista de exemplo: [nome, apresentação, qtd Matinha, qtd Ipanema]
const EXEMPLO = [
  ['Losartana 50 mg','Comprimido',740,340], ['Hidroclorotiazida 25 mg','Comprimido',420,0],
  ['Enalapril 10 mg','Comprimido',0,1090], ['Anlodipino 5 mg','Comprimido',310,280],
  ['Captopril 25 mg','Comprimido',150,90], ['Metformina 850 mg','Comprimido',900,610],
  ['Glibenclamida 5 mg','Comprimido',0,0], ['Insulina NPH 100 UI/mL','Frasco 10 mL',24,12],
  ['Insulina regular 100 UI/mL','Frasco 10 mL',6,0], ['Sinvastatina 20 mg','Comprimido',380,410],
  ['AAS 100 mg','Comprimido',500,120], ['Levotiroxina 50 mcg','Comprimido',160,0],
  ['Omeprazol 20 mg','Cápsula',300,450], ['Amoxicilina 500 mg','Cápsula',210,0],
  ['Amoxicilina 250 mg/5 mL','Suspensão oral',0,14], ['Azitromicina 500 mg','Comprimido',0,30],
  ['Cefalexina 500 mg','Cápsula',120,200], ['Albendazol 400 mg','Comprimido',60,45],
  ['Dipirona 500 mg','Comprimido',800,650], ['Dipirona gotas 500 mg/mL','Frasco 10 mL',40,22],
  ['Paracetamol 500 mg','Comprimido',600,0], ['Paracetamol gotas 200 mg/mL','Frasco 15 mL',18,30],
  ['Ibuprofeno 600 mg','Comprimido',250,190], ['Prednisona 20 mg','Comprimido',90,140],
  ['Loratadina 10 mg','Comprimido',110,0], ['Salbutamol spray 100 mcg','Aerossol',8,15],
  ['Sulfato ferroso 40 mg','Comprimido',300,280], ['Ácido fólico 5 mg','Comprimido',0,160],
  ['Sais de reidratação oral','Envelope',70,55], ['Fluoxetina 20 mg','Cápsula',240,180],
  ['Sertralina 50 mg','Comprimido',0,95], ['Clonazepam 2 mg','Comprimido',130,100],
];

let meds;
function carregar() {
  try { 
    meds = JSON.parse(localStorage.getItem(KEY)); 
  } 
  catch(e) {}
  if (!Array.isArray(meds)) { meds = EXEMPLO.map(m => (
    { 
      nome:m[0], apres:m[1], qtd:
    { 
      matinha:m[2], ipanema:m[3] 
    } 
  }
  )); 
  salvar(); 
  }
}

function salvar() { 
  localStorage.setItem(KEY, JSON.stringify(meds)); 
  localStorage.setItem(KEY + '_data', new Date().toISOString()); 
}
// Dispensações: cada registro guarda data, UBS, paciente, medicamento e quantidade.
const lerDisp = () => { 
  try { 
    return JSON.parse(localStorage.getItem(KEY + '_disp')) || []; 
  } 
  catch(e) 
  { 
    return []; 
  } 
};
const gravarDisp = l => localStorage.setItem(KEY + '_disp', JSON.stringify(l));

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ordenados = () => meds.map((m, i) => ({ ...m, i })).sort((a, b) => norm(a.nome).localeCompare(norm(b.nome)));

const dataAtualizacao = () => { 
  const d = localStorage.getItem(KEY + '_data'); 
  return d ? new Date(d).toLocaleDateString('pt-BR') : '—'; 
};
// Logo: usa a imagem da pasta img/; se ainda não existir, mostra um espaço reservado.
// Link do Google Maps (formato oficial "Maps URLs", não precisa de chave).
const linkMapa = u => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(u.mapa);
const logo = (arq, txt) => `<img src="img/${arq}" alt="${txt}" onerror="this.outerHTML='<div class=&quot;ph&quot;>${txt}<br>(img/${arq})</div>'">`;

/* ---------------- Tela pública ---------------- */
function telaConsulta() {
  $('#app').innerHTML = `
  <div class="cartao">
    <div class="esq">
      <div class="marca"><h1>Matinha/Ipanema</h1><p>Acompanhamento de Medicamentos</p></div>
      <form onsubmit="return consultar(event)">
        <input id="busca" class="campo" placeholder="Nome do remédio..." required autocomplete="off" aria-label="Nome do remédio">
        <button class="btn">Consultar Estoque <span aria-hidden="true">→</span></button>
      </form>
      <div id="res" class="res" hidden></div>
      <div class="lei"><b>LEI Nº 14.654/2023:</b> Os estoques possuem atualização <strong>quinzenal</strong> para garantir a transparência ao cidadão.
        <div style="margin-top:6px;font-size:.8rem">Última atualização: <strong>${dataAtualizacao()}</strong></div></div>
      <button class="btn2" onclick="especializados()">Como obter medicamentos especializados? <span aria-hidden="true">›</span></button>
      <button class="btn2" onclick="unidades()">Onde ficam as unidades de retirada? <span aria-hidden="true">›</span></button>
    </div>
    <div class="dir guia">
      <h2>O que é necessário?</h2>
      <h3>Documentos necessários</h3>
      <div class="caixa"><ul>
        <li>Receita válida (2 vias)</li><li>Cartão do SUS ou CPF</li><li>Identidade com foto</li><li>Menores: Certidão</li>
      </ul></div>
      <h3>Regras específicas</h3>
      <div class="caixa">
        <p><b>Terceiros:</b> Documento oficial e CNS do titular e do procurador.</p>
        <p><b>Insulinas:</b> Obrigatório levar embalagem térmica com gelo.</p>
        <p><b>Controle Especial:</b> Programas específicos exigem cadastro prévio.</p>
      </div>
    </div>
    <div class="equipe">
      <b>Equipe da farmácia</b>
      <nav aria-label="Equipe da farmácia">
        <a href="#dispensar"><span aria-hidden="true">💊</span> Dispensar medicamento</a>
        <a href="#estoque"><span aria-hidden="true">📦</span> Atualizar estoque</a>
      </nav>
    </div>
  </div>`;
  $('#rod').innerHTML = '';
  $('#busca').focus();
}

function consultar(e) {
  if (e) e.preventDefault();
  const q = norm($('#busca').value).trim();
  const l = ordenados().filter(m => norm(m.nome + ' ' + m.apres).includes(q));
  mostrar(l, `${l.length} resultado(s) para “${esc($('#busca').value.trim())}”`);
  $('#busca').oninput = () => { if ($('#busca').value.trim()) consultar(); };
  return false;

} 

function verTodos() { 
  mostrar(ordenados(), `Todos os medicamentos (${meds.length})`); 
}

function mostrar(l, titulo) {
  const r = $('#res'); r.hidden = false;
  r.innerHTML = `<div class="cab"><span>${titulo}</span><button onclick="verTodos()">Ver lista completa</button></div>` + (l.length
    ? l.map(m => `<div class="item"><b>${esc(m.nome)}</b><span class="ap">${esc(m.apres)}</span>
        <div class="onde">${Object.entries(UBS).map(([k, u]) => m.qtd[k] > 0
          ? `<div class="ubs sim">${u.nome}<span>✓ DISPONÍVEL</span></div>`
          : `<div class="ubs nao">${u.nome}<span>✕ EM FALTA</span></div>`).join('')}</div></div>`).join('')
    : `<div class="vazio">Nenhum medicamento encontrado com esse nome.<br>Ele pode não fazer parte da lista das UBSs — procure a unidade para orientação.</div>`);
}

function especializados() {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<div class="modal" role="dialog" aria-label="Medicamentos especializados">
    <h2>Medicamentos especializados</h2>
    <p>Medicamentos do Componente Especializado (alto custo) não ficam nas UBSs. Eles são solicitados com laudo médico (LME), receita e documentos pessoais, e liberados pela Assistência Farmacêutica do Estado.</p>
    <p style="color:var(--muted);font-size:.85rem">Texto provisório — a Secretaria de Saúde deve informar aqui onde e como fazer a solicitação no município.</p>
    <button class="btn" onclick="this.closest('.ov').remove()">Entendi</button></div>`;
  o.addEventListener('click', e => { if (e.target === o) o.remove(); });
  document.body.appendChild(o);
}

function unidades() {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<div class="modal" role="dialog" aria-label="Unidades para retirada">
    <h2>Unidades para retirada</h2>
    ${Object.values(UBS).map(u => `<div class="item"><b>${u.nome}</b><span class="ap">${esc(u.end)}</span><br>
      <a class="mapa" href="${esc(linkMapa(u))}" target="_blank" rel="noopener" aria-label="Ver ${u.nome} no Google Maps (abre em nova aba)">📍 Ver no mapa ↗</a></div>`).join('')}
    <button class="btn" onclick="this.closest('.ov').remove()">Fechar</button></div>`;
  o.addEventListener('click', e => { if (e.target === o) o.remove(); });
  document.body.appendChild(o);
}

/* ---------------- Tela de atualização ---------------- */
function telaEstoque() {
  $('#app').innerHTML = `
  <div class="adm">
    ${abas('estoque')}
    <h1>Atualizar estoque</h1>
    <p>Digite a quantidade de cada medicamento nas duas UBSs. Quantidade 0 aparece como “em falta” na consulta.</p>
    <div style="overflow:auto"><table>
      <thead><tr><th>Medicamento</th><th>Matinha</th><th>Ipanema</th><th></th></tr></thead>
      <tbody>${ordenados().map(m => `<tr>
        <td><b>${esc(m.nome)}</b><div style="font-size:.82rem;color:var(--muted)">${esc(m.apres)}</div></td>
        ${Object.keys(UBS).map(k => `<td><input type="number" min="0" step="1" value="${m.qtd[k]}" aria-label="${esc(m.nome)} — ${UBS[k].nome}" onchange="mudarQtd(${m.i},'${k}',this.value)"></td>`).join('')}
        <td><button class="del" title="Remover" aria-label="Remover ${esc(m.nome)}" onclick="remover(${m.i})">✕</button></td></tr>`).join('')}
      </tbody></table></div>
    <form class="add" onsubmit="return adicionar(event)">
      <input id="nn" required placeholder="Nome e dosagem (ex.: Atenolol 50 mg)" aria-label="Nome e dosagem">
      <input id="na" required placeholder="Apresentação (ex.: Comprimido)" aria-label="Apresentação">
      <button class="btn">Adicionar</button>
    </form>
  </div>`;
  $('#rod').innerHTML = `<a href="#">← Voltar para a consulta</a> · <a href="#" onclick="restaurar();return false">Restaurar dados de exemplo</a>`;
}

function mudarQtd(i, k, v) { 
  meds[i].qtd[k] = Math.max(0, parseInt(v, 10) || 0); salvar(); 
}

function remover(i) { 
  if (confirm(`Remover "${meds[i].nome}" da lista?`)) { meds.splice(i, 1); salvar(); telaEstoque(); } 
} 

function adicionar(e) { 
  e.preventDefault(); 
  meds.push({ nome:$('#nn').value.trim(), apres:$('#na').value.trim(), qtd:{ matinha:0, ipanema:0 } }); 
  salvar(); 
  telaEstoque(); 
  return false; 
}

function restaurar() { 
  if (confirm('Voltar para os dados de exemplo? Quantidades e dispensações registradas serão apagadas.')) 
    { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '_disp'); carregar(); telaEstoque(); 

    } 
  }
const abas = atual => `<nav class="abas"><a href="#dispensar" class="${atual === 'dispensar' ? 'on' : ''}">Dispensar</a><a href="#estoque" class="${atual === 'estoque' ? 'on' : ''}">Atualizar estoque</a></nav>`;

/* ---------------- Tela de dispensação ---------------- */
let ubsDisp = 'matinha', aviso = '';
function telaDispensar() {
  const hojeStr = new Date().toLocaleDateString('pt-BR');
  const deHoje = lerDisp().filter(d => d.ubs === ubsDisp && new Date(d.data).toLocaleDateString('pt-BR') === hojeStr);
  const comSaldo = ordenados().filter(m => m.qtd[ubsDisp] > 0);
  $('#app').innerHTML = `
  <div class="adm">
    ${abas('dispensar')}
    <h1>Dispensar medicamento</h1>
    <p>Registre a entrega ao paciente. A quantidade é descontada do estoque da UBS escolhida.</p>
    ${aviso}
    <form onsubmit="return dispensar(event)">
      <div class="form">
        <div class="larga"><label for="du">UBS</label>
          <select id="du" onchange="ubsDisp=this.value;aviso='';telaDispensar()">${Object.entries(UBS).map(([k, u]) => `<option value="${k}" ${k === ubsDisp ? 'selected' : ''}>${u.nome}</option>`).join('')}</select></div>
        <div><label for="dn">Nome do paciente</label><input id="dn" required autocomplete="off" value="${esc(sessionStorage.getItem('radam_pac_nome') || '')}"></div>
        <div><label for="dc">Cartão SUS ou CPF</label><input id="dc" required inputmode="numeric" autocomplete="off" value="${esc(sessionStorage.getItem('radam_pac_doc') || '')}"></div>
        <div class="larga"><label for="dm">Medicamento</label>
          <select id="dm" required onchange="mostrarSaldo()"><option value="">Selecione…</option>
          ${comSaldo.map(m => `<option value="${m.i}">${esc(m.nome)} — ${esc(m.apres)}</option>`).join('')}</select>
          <div class="saldo" id="ds"></div></div>
        <div><label for="dq">Quantidade</label><input id="dq" type="number" min="1" step="1" required></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn" style="width:auto;margin:0;padding:13px 24px">Registrar dispensação</button>
        <button type="button" class="btn2" style="width:auto;margin:0;padding:11px 18px" onclick="novoPaciente()">Novo paciente</button>
      </div>
      <p style="font-size:.82rem;color:var(--muted)">Só aparecem os medicamentos com saldo nesta UBS. Para entregar mais de um medicamento ao mesmo paciente, registre um de cada vez: os dados do paciente continuam preenchidos.</p>
    </form>
    <h2 class="sub">Dispensações de hoje — ${UBS[ubsDisp].nome}</h2>
    ${deHoje.length ? `<div style="overflow:auto"><table><thead><tr><th>Hora</th><th>Paciente</th><th>Medicamento</th><th>Qtd.</th></tr></thead><tbody>
      ${deHoje.map(d => `<tr><td>${new Date(d.data).toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' })}</td><td>${esc(d.paciente)}<div style="font-size:.8rem;color:var(--muted)">${esc(d.doc)}</div></td><td>${esc(d.med)}</td><td>${d.qtd}</td></tr>`).join('')}
    </tbody></table></div>` : '<p style="color:var(--muted);font-size:.9rem">Nenhuma dispensação registrada hoje nesta UBS.</p>'}
  </div>`;
  $('#rod').innerHTML = `<a href="#">← Voltar para a consulta</a>`;
  aviso = '';
  ($('#dn').value ? $('#dm') : $('#dn')).focus();
}

function mostrarSaldo() {
  const i = $('#dm').value;
  $('#ds').textContent = i === '' ? '' : `Em estoque na ${UBS[ubsDisp].nome}: ${meds[i].qtd[ubsDisp]}`;
  if (i !== '') $('#dq').max = meds[i].qtd[ubsDisp];
}

function dispensar(e) {
  e.preventDefault();
  const m = meds[$('#dm').value], q = parseInt($('#dq').value, 10);
  const nome = $('#dn').value.trim(), doc = $('#dc').value.replace(/\D/g, '');
  if (doc.length !== 11 && doc.length !== 15) { aviso = '<div class="aviso erro">Cartão SUS tem 15 dígitos e CPF tem 11. Confira o número.</div>'; return lembrarETela(nome, $('#dc').value); }
  if (!m || !(q > 0)) return false;
  if (q > m.qtd[ubsDisp]) { aviso = `<div class="aviso erro">Saldo insuficiente: há apenas ${m.qtd[ubsDisp]} na ${UBS[ubsDisp].nome}.</div>`; return lembrarETela(nome, doc); }
  m.qtd[ubsDisp] -= q; salvar();
  const l = lerDisp(); l.unshift({ data:new Date().toISOString(), ubs:ubsDisp, paciente:nome, doc, med:`${m.nome} — ${m.apres}`, qtd:q }); gravarDisp(l);
  aviso = `<div class="aviso ok">✓ Dispensado: ${q} × ${esc(m.nome)} para ${esc(nome)}. Restam ${m.qtd[ubsDisp]} na ${UBS[ubsDisp].nome}${m.qtd[ubsDisp] === 0 ? ' — <b>agora aparece como em falta na consulta</b>' : ''}.</div>`;
  return lembrarETela(nome, doc);
}

function lembrarETela(nome, doc) { 
  sessionStorage.setItem('radam_pac_nome', nome); 
  sessionStorage.setItem('radam_pac_doc', doc); 
  telaDispensar(); 
  return false; 
}

function novoPaciente() { 
  sessionStorage.removeItem('radam_pac_nome'); 
  sessionStorage.removeItem('radam_pac_doc'); 
  aviso = ''; telaDispensar(); 
}

function rota() { 
  carregar(); 
  const h = location.hash; h === '#estoque' ? telaEstoque() : h === '#dispensar' ? telaDispensar() : telaConsulta(); 
  window.scrollTo(0, 0); 
}

window.addEventListener('hashchange', rota);
rota();
