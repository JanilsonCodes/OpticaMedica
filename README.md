# OpticaMedica — catálogo demonstrativo

Projeto estático em HTML, CSS, JavaScript e JSON.

## Executar

Não abra `index.html` diretamente com `file://`, porque o navegador bloqueia `fetch()` dos JSON. Na pasta do projeto execute:

```bash
python -m http.server 8000
```

Depois abra http://localhost:8000.

## Dados

- `data/produtos.json`: catálogo de modelos.
- `data/lojas.json`: lojas, contactos e coordenadas.
- `data/reservas.json`: ficheiro inicial vazio; nesta versão o navegador não o altera.
- As reservas demonstrativas são guardadas no `localStorage` do navegador.

## QR Code

O QR Code é gerado com a mesma identidade visual e logótipo para cada reserva. O conteúdo é único por reserva e segue o formato `https://www.opticamedica.cv/ID-DO-OCULOS/CONTACTO`.

**Atenção:** a rota e a validação reais precisam de backend no domínio. O protótipo apenas gera o URL e guarda a reserva no dispositivo; não confirma stock em tempo real nem permite à loja validar centralmente o QR Code.

## Personalização

Substitua os produtos e lojas de demonstração nos JSON, atualize contactos, moradas, coordenadas, preços e fotografias antes de publicar.


## Atualização visual e reservas
- Formulário com nome, morada, telefone e email opcional.
- QR Code com identidade visual OpticaMedica e opção de descarregar em PNG.
- Carteira local de reservas acessível no cabeçalho.
- Animações de entrada ao percorrer a página e efeitos nas fotografias.
- Reservas guardadas no localStorage deste navegador.
