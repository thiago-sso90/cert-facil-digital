// WhatsApp oficial informado pelo cliente em 23/12/2026.
var WHATSAPP = "5585996868964";
var ids = ["prod","nome","doc","email","tel","renovacao","cnh"];
function valor(id){ return document.getElementById(id).value.trim(); }
function mensagem(){
  var h = new Date().getHours();
  var saud = h < 12 ? "Bom dia" : (h < 18 ? "Boa tarde" : "Boa noite");
  return saud + "! Gostaria de fazer meu certificado digital.\n\n" +
    "*Certificado:* " + (valor("prod") || "-") + "\n" +
    "*Nome:* " + (valor("nome") || "-") + "\n" +
    "*CPF/CNPJ:* " + (valor("doc") || "-") + "\n" +
    "*E-mail:* " + (valor("email") || "-") + "\n" +
    "*Telefone:* " + (valor("tel") || "-") + "\n" +
    "*Endereço:* " + (valor("endereco") || "-") + ", " + (valor("numero") || "-") + (valor("complemento") ? " - " + valor("complemento") : "") + "\n" +
    "*Bairro:* " + (valor("bairro") || "-") + " · " + (valor("cidade") || "-") + " · CEP " + (valor("cep") || "-") + "\n" +
    "*Renovação:* " + (valor("renovacao") || "-") + "\n" +
    "*Possui CNH:* " + (valor("cnh") || "-") + "\n\n" +
    "Aguardo as orientações para pagamento e atendimento. Obrigado!";
}

document.querySelectorAll('a[href^="#"]').forEach(function(a){
  a.addEventListener("click", function(e){
    var alvo = document.getElementById(a.getAttribute("href").slice(1));
    if(alvo){ e.preventDefault(); alvo.scrollIntoView({behavior:"smooth", block:"start"}); }
  });
});
function escolher(produto){
  document.getElementById("prod").value = produto;
  document.getElementById("solicitar").scrollIntoView({behavior:"smooth"});
}

function soDigitos(s){ return s.replace(/\D/g,""); }
function mascaraDoc(v){
  // CNPJ alfanumerico: 12 primeiros caracteres podem ter letras, 2 ultimos sao digitos.
  var limpo = v.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,14);
  if(!/[A-Z]/.test(limpo) && limpo.length <= 11){
    return limpo.replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d)/,"$1.$2").replace(/(\d{3})(\d{1,2})$/,"$1-$2");
  }
  return limpo.replace(/^(.{2})(.)/,"$1.$2").replace(/^(.{2}\..{3})(.)/,"$1.$2").replace(/^(.{2}\..{3}\..{3})(.)/,"$1/$2").replace(/^(.{2}\..{3}\..{3}\/.{4})(.{1,2})$/,"$1-$2");
}
function mascaraTel(v){
  v = soDigitos(v).slice(0,11);
  if(v.length === 0) return "";
  if(v.length <= 2) return "(" + v;
  if(v.length <= 6) return "(" + v.slice(0,2) + ") " + v.slice(2);
  if(v.length <= 10) return "(" + v.slice(0,2) + ") " + v.slice(2,6) + "-" + v.slice(6);
  return "(" + v.slice(0,2) + ") " + v.slice(2,7) + "-" + v.slice(7);
}
function mascaraCep(v){
  v = soDigitos(v).slice(0,8);
  return v.length > 5 ? v.slice(0,5) + "-" + v.slice(5) : v;
}
function validarDoc(v){
  var d = soDigitos(v);
  if(/^(\d)\1+$/.test(d)) return false;
  if(d.length === 11){
    var soma = 0, i, resto;
    for(i=0;i<9;i++) soma += parseInt(d[i]) * (10-i);
    resto = (soma*10) % 11; if(resto === 10) resto = 0;
    if(resto !== parseInt(d[9])) return false;
    soma = 0;
    for(i=0;i<10;i++) soma += parseInt(d[i]) * (11-i);
    resto = (soma*10) % 11; if(resto === 10) resto = 0;
    return resto === parseInt(d[10]);
  }
  var cnpj = v.toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(cnpj.length === 14){
    if(!/^\d{2}$/.test(cnpj.slice(12))) return false;
    if(/^(.)\1+$/.test(cnpj)) return false;
    var pesos1 = [5,4,3,2,9,8,7,6,5,4,3,2], pesos2 = [6,5,4,3,2,9,8,7,6,5,4,3,2], s = 0, j, r;
    // Valor de cada caractere: codigo ASCII - 48 (0-9 = 0-9, A = 17, B = 18, ...)
    for(j=0;j<12;j++) s += (cnpj.charCodeAt(j) - 48) * pesos1[j];
    r = s % 11; var dv1 = r < 2 ? 0 : 11 - r;
    if(dv1 !== parseInt(cnpj[12])) return false;
    s = 0;
    for(j=0;j<13;j++) s += (cnpj.charCodeAt(j) - 48) * pesos2[j];
    r = s % 11; var dv2 = r < 2 ? 0 : 11 - r;
    return dv2 === parseInt(cnpj[13]);
  }
  return false;
}
document.getElementById("doc").addEventListener("input", function(e){ e.target.value = mascaraDoc(e.target.value); });
document.getElementById("tel").addEventListener("input", function(e){ e.target.value = mascaraTel(e.target.value); });
function preencherEndereco(d){
  if(!d || d.erro) return false;
  var rua = d.logradouro || d.street;
  var bairro = d.bairro || d.neighborhood;
  var cidade = d.localidade || d.city;
  var uf = d.uf || d.state;
  if(rua) document.getElementById("endereco").value = rua;
  if(bairro) document.getElementById("bairro").value = bairro;
  if(cidade) document.getElementById("cidade").value = cidade + (uf ? " - " + uf : "");
  if(rua || bairro || cidade){ document.getElementById("numero").focus(); return true; }
  return false;
}
function buscarCep(cep){
  // 1) BrasilAPI (fetch com CORS liberado)
  fetch("https://brasilapi.com.br/api/cep/v2/" + cep)
    .then(function(r){ return r.json(); })
    .then(function(d){ if(!preencherEndereco(d)) buscarCepViaCep(cep); })
    .catch(function(){ buscarCepViaCep(cep); });
}
function buscarCepViaCep(cep){
  // 2) ViaCEP via JSONP (funciona tambem abrindo o arquivo direto)
  var cb = "viacepCb" + Date.now();
  window[cb] = function(d){ preencherEndereco(d); delete window[cb]; };
  var s = document.createElement("script");
  s.src = "https://viacep.com.br/ws/" + cep + "/json/?callback=" + cb;
  s.onerror = function(){
    fetch("https://viacep.com.br/ws/" + cep + "/json/")
      .then(function(r){ return r.json(); }).then(preencherEndereco).catch(function(){});
  };
  document.body.appendChild(s);
}
document.getElementById("cep").addEventListener("input", function(e){
  e.target.value = mascaraCep(e.target.value);
  var cep = soDigitos(e.target.value);
  if(cep.length === 8) buscarCep(cep);
});
document.getElementById("cep").addEventListener("blur", function(e){
  var cep = soDigitos(e.target.value);
  if(cep.length === 8 && !document.getElementById("endereco").value) buscarCep(cep);
});
document.getElementById("form").addEventListener("submit", function(e){
  e.preventDefault();
  var erro = document.getElementById("erro");
  if(!valor("nome") || !valor("doc") || !valor("email") || !valor("tel") || !valor("cep") || !valor("endereco") || !valor("numero") || !valor("bairro") || !valor("cidade")){
    erro.textContent = "Preencha todos os campos obrigatórios para enviar.";
    return;
  }
  if(!validarDoc(valor("doc"))){
    erro.textContent = "Confira o CPF/CNPJ informado: ele não é válido.";
    return;
  }
  if(valor("tel").replace(/\D/g,"").length < 10){
    erro.textContent = "Confira o telefone com DDD.";
    return;
  }
  if(valor("cep").replace(/\D/g,"").length !== 8){
    erro.textContent = "Confira o CEP informado.";
    return;
  }
  if(valor("email").indexOf("@") < 0){
    erro.textContent = "Confira o e-mail informado.";
    return;
  }
  erro.textContent = "";
  window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensagem()), "_blank");
});
