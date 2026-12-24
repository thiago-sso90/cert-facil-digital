# Cert Facil Digital

Landing page de certificado digital ICP-Brasil (e-CPF e e-CNPJ, A1, A3 e A3 em nuvem).

O cliente escolhe o produto, preenche o formulário e os dados são enviados
para o WhatsApp da empresa com uma mensagem pronta. Pagamento via Pix ou
cartão de crédito parcelado, combinado no atendimento.

## Tecnologia

- HTML, CSS e JavaScript puro, sem framework e sem backend
- Consulta de CEP via ViaCEP
- Máscaras e validação de CPF/CNPJ e telefone no navegador

## Como rodar

Abra o `index.html` no navegador ou publique a pasta em qualquer
hospedagem estática (Vercel, Netlify, GitHub Pages).

## Estrutura

- `index.html` — estrutura e conteúdo da página
- `style.css` — todo o visual: cores, cards, botões e layout responsivo
- `script.js` — toda a lógica: máscaras, validações, busca de CEP e envio pelo WhatsApp
- `img/` — artes dos produtos
