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
