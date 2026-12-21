if (!window.wcEnviar) {
/* Envio de formulário para o e-mail (FormSubmit) com plano B.
   1) tenta o envio rápido (AJAX) por até 8 s;
   2) se não responder, reenvia por formulário oculto (sem esperar resposta).
   Retorna true quando o pedido saiu do navegador. */
window.wcEnviar = async function (email, dados) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + email, { method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dados) });
    clearTimeout(tm);
    if (r.ok) return true;
  } catch (e) { clearTimeout(tm); }
  // plano B: POST clássico num iframe oculto
  return await new Promise(res => {
    const nome = 'wcfs' + Date.now();
    const ifr = document.createElement('iframe'); ifr.name = nome; ifr.style.display = 'none'; document.body.appendChild(ifr);
    const f = document.createElement('form'); f.method = 'POST'; f.action = 'https://formsubmit.co/' + email; f.target = nome; f.style.display = 'none';
    Object.entries(Object.assign({ _captcha: 'false', _template: 'table' }, dados)).forEach(([k, v]) => {
      const i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = v; f.appendChild(i);
    });
    document.body.appendChild(f);
    let feito = false; const fim = () => { if (!feito) { feito = true; res(true); } };
    ifr.onload = fim; setTimeout(fim, 5000);
    f.submit();
  });
};
}
/* Formulário "Prefiro que entre em contato"
   O cliente deixa nome e WhatsApp; os dados chegam por e-mail (FormSubmit).
   Uso: abrirContato({ motivo: 'texto' }) */
(function () {
  const EMAIL_DESTINO = 'sistemas.wc01@gmail.com';
  const ENDPOINT = 'https://formsubmit.co/ajax/' + EMAIL_DESTINO;

  const CFG = Object.assign({ empresa: 'Nome da oficina (opcional)', titulo: '📲 Prefere conversar pelo WhatsApp?', texto: 'Deixe seu nome e WhatsApp que a gente te chama para conversar, sem compromisso.', assunto: 'Novo contato pelo site' }, window.CT_CFG || {});
  const css = `
  .ct-bg{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;padding:16px}
  .ct-bg.on{display:flex}
  .ct{background:#141418;border:1px solid #2a2a32;border-radius:22px;padding:24px 20px;max-width:440px;width:100%;color:#f4f4f6;font-family:inherit;max-height:94vh;overflow:auto;animation:ctS .25s ease-out}
  @keyframes ctS{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}
  .ct h3{font-size:22px;margin:0 0 4px;line-height:1.25}
  .ct p.s{color:#cfcfd6;font-size:15px;margin:0 0 16px}
  .ct label{display:block;font-size:14px;color:#cfcfd6;margin:0 0 4px;font-weight:600}
  .ct input,.ct select,.ct textarea{width:100%;background:#0f0f13;border:1px solid #2a2a32;border-radius:12px;color:#f4f4f6;padding:12px 13px;font:inherit;font-size:16px;margin:0 0 12px}
  .ct textarea{min-height:76px;resize:vertical}
  .ct input:focus,.ct select:focus,.ct textarea:focus{outline:2px solid #e10600;border-color:transparent}
  .ct .lgpd{font-size:12px;color:#8f8f99;margin:2px 0 14px;line-height:1.4}
  .ct button{width:100%;border:0;border-radius:14px;padding:15px;font-weight:800;font-size:17px;cursor:pointer;margin-bottom:8px}
  .ct .env{background:linear-gradient(90deg,#ff3b30,#c8102e);color:#fff}
  .ct .env:disabled{opacity:.6;cursor:wait}
  .ct .fe{background:transparent;color:#cfcfd6;border:1px solid #3a3a44}
  .ct .erro{color:#ff8a82;font-size:14px;margin:-4px 0 10px;display:none}
  .ct .ok{text-align:center;padding:10px 0}
  .ct .ok div{font-size:48px}
  .ct-hp{position:absolute;left:-9999px}`;

  const html = `
  <div class="ct-bg" id="ctBg"><div class="ct" role="dialog" aria-modal="true" aria-labelledby="ctTit">
    <form id="ctForm" novalidate>
      <h3 id="ctTit">${CFG.titulo}</h3>
      <p class="s">${CFG.texto}</p>
      <label for="ctNome">Seu nome *</label>
      <input id="ctNome" name="nome" autocomplete="name" required>
      <label for="ctZap">WhatsApp com DDD *</label>
      <input id="ctZap" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="(14) 99999-9999" required>
      <label for="ctOf">${CFG.empresa}</label>
      <input id="ctOf" name="oficina" autocomplete="organization">
      <label for="ctHora">Melhor horário para falar</label>
      <select id="ctHora" name="horario"><option>Qualquer horário</option><option>Manhã</option><option>Tarde</option><option>Noite</option></select>
      <label for="ctMsg">Quer adiantar alguma coisa? (opcional)</label>
      <textarea id="ctMsg" name="mensagem" placeholder="Ex.: quero saber se dá para emitir nota fiscal…"></textarea>
      <input class="ct-hp" name="_honey" tabindex="-1" autocomplete="off">
      <p class="lgpd">Ao enviar, você autoriza a WC Solutions a entrar em contato pelo WhatsApp informado só para falar sobre o sistema. Seus dados não são compartilhados.</p>
      <p class="erro" id="ctErro"></p>
      <button type="submit" class="env" id="ctEnv">Quero que entrem em contato</button>
      <button type="button" class="fe" id="ctFe">Fechar</button>
    </form>
    <div class="ok" id="ctOk" style="display:none">
      <div>✅</div><h3>Recebemos seu contato!</h3>
      <p class="s" style="margin-top:6px">Em breve alguém da WC Solutions te chama no WhatsApp <b id="ctOkNum"></b>.</p>
      <button type="button" class="fe" id="ctFe2">Fechar</button>
    </div>
  </div></div>`;

  function montar() {
    if (document.getElementById('ctBg')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    document.body.insertAdjacentHTML('beforeend', html);
    const bg = document.getElementById('ctBg'), f = document.getElementById('ctForm'), zap = document.getElementById('ctZap');
    const fechar = () => bg.classList.remove('on');
    document.getElementById('ctFe').onclick = fechar; document.getElementById('ctFe2').onclick = fechar;
    bg.addEventListener('click', e => { if (e.target === bg) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
    zap.addEventListener('input', () => {
      const d = zap.value.replace(/\D/g, '').slice(0, 11);
      zap.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
    });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const erro = document.getElementById('ctErro'), env = document.getElementById('ctEnv');
      const nome = f.nome.value.trim(), dig = f.whatsapp.value.replace(/\D/g, '');
      erro.style.display = 'none';
      if (nome.length < 2) { erro.textContent = 'Informe seu nome.'; erro.style.display = 'block'; f.nome.focus(); return; }
      if (dig.length < 10) { erro.textContent = 'Informe o WhatsApp com DDD.'; erro.style.display = 'block'; zap.focus(); return; }
      if (f._honey.value) return;
      const dados = {
        _subject: '📲 ' + CFG.assunto + ' — ' + nome,
        _template: 'table', _captcha: 'false',
        Nome: nome, WhatsApp: f.whatsapp.value, 'Link para chamar': 'https://wa.me/55' + dig,
        Empresa: f.oficina.value.trim() || '—', 'Melhor horário': f.horario.value,
        Mensagem: f.mensagem.value.trim() || '—',
        Motivo: bg.dataset.motivo || '—', Página: location.href, Data: new Date().toLocaleString('pt-BR')
      };
      env.disabled = true; env.textContent = 'Enviando…';
      try {
        const ok = await wcEnviar(EMAIL_DESTINO, dados);
        if (!ok) throw new Error('falhou');
        try { window.fbq && fbq('track', 'Lead', { content_name: bg.dataset.motivo || 'contato' }); } catch (x) {}
        document.getElementById('ctOkNum').textContent = f.whatsapp.value;
        f.style.display = 'none'; document.getElementById('ctOk').style.display = 'block';
        try { sessionStorage.setItem('wc_deixou_contato', '1'); } catch (x) {}
        f.reset();
      } catch (err) {
        erro.innerHTML = 'Não conseguimos enviar agora. Tente de novo ou mande um e-mail para <a href="mailto:' + EMAIL_DESTINO + '" style="color:#fff">' + EMAIL_DESTINO + '</a>.';
        erro.style.display = 'block';
      } finally { env.disabled = false; env.textContent = 'Quero que entrem em contato'; }
    });
  }

  window.abrirContato = function (opts = {}) {
    montar();
    const bg = document.getElementById('ctBg');
    bg.dataset.motivo = opts.motivo || '';
    document.getElementById('ctForm').style.display = ''; document.getElementById('ctOk').style.display = 'none';
    bg.classList.add('on');
    setTimeout(() => document.getElementById('ctNome').focus(), 60);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-contato]');
    if (b) { e.preventDefault(); window.abrirContato({ motivo: b.dataset.contato }); }
  });
})();
