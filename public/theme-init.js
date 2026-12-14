// Aplica o tema salvo antes da página aparecer (evita "piscar" claro → escuro).
// Fica num arquivo separado (e não dentro do index.html) para a política de segurança (CSP)
// poder bloquear qualquer script embutido na página.
;(function () {
  try {
    if (localStorage.getItem('nw-theme') === 'dark') document.documentElement.classList.add('dark')
  } catch (e) {}
})()
