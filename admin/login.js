document.getElementById('f').onsubmit = async function(e) {
  e.preventDefault();
  var r = await fetch('/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: document.getElementById('pw').value })
  });
  if (r.ok) { location.reload(); }
  else {
    var err = document.getElementById('err');
    err.textContent = r.status === 429 ? 'Tentativas demais. Espere 15 minutos.' : 'Senha incorreta.';
    err.style.display = 'block';
  }
};
