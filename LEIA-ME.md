# Portal de Exportação · Nexa Comex × Sumig

Três módulos, sem servidor (igual ao EMS): **Embarques**, **Documentos** e **Materiais**.

## Publicar
Suba a pasta inteira (mantendo a estrutura) para o GitHub Pages, ao lado ou separada do EMS, e abra `index.html`.

```
index.html          casca: menu, logos, botões Carregar ZSALR / ZSD04
embarques.html      visão por OV (somente leitura + etapa da Nexa)
documentos.html     seletor de NFs, informações básicas, packing, invoice, clientes
materiais.html      o mesmo módulo do EMS, sem alteração
nx-common.js        leitura da ZSALR/ZSD04 e banco local (IndexedDB "nexa_exp")
nx-docs.js          textos por idioma, layout dos documentos, exportação Excel
nx.css  nx-logos.js lib/ (xlsx e exceljs)
```

## Primeiro uso no navegador da Nexa
1. **Carregar ZSALR** e **Carregar ZSD04** (botões no topo). A ZSALR substitui a carga anterior; a ZSD04 é acumulativa.
2. **Materiais → Importar Excel**: importe a base já corrigida no EMS (pesos e traduções). Sem isso a Nexa vê a base original de 02/11/2026.
3. **Documentos → Cadastro de clientes → Importar Excel** (botão *Modelo* baixa a planilha).
4. **Documentos → ⚙ Configurações**: emitente, assinatura e **canais bancários** (cole o texto das instruções de pagamento; ele não vem embutido no código).

## Regras dos documentos
- Itens, quantidade, preço e valor vêm da NF (ZSD04) e não são editáveis. Descrição e pedido são editáveis; um item pode ser tirado dos dois documentos.
- Packing: peso líquido do item = peso líquido unitário do cadastro × quantidade (3 casas, arredondado por linha). Item sem peso no cadastro (0,001 ou zero) fica em branco e gera aviso. Só o **peso bruto** é digitado (total do documento).
- Código exibido = código antigo do material (ex.: 0500.1119); se não existir, o código SAP.
- Descrição no idioma do documento (es/en/fr/pt). Sem tradução salva, o portal gera uma e marca "gerada – revisar".
- Excel exportado tem fórmulas (subtotal, total, peso por linha e total). PDF = botão PDF → "Salvar como PDF" na janela de impressão.

## Dados
Tudo fica no IndexedDB do navegador. Faça backup em ⚙ Configurações → *Baixar backup* (clientes, configurações e etapas). Limpar dados do navegador apaga as cargas e o cadastro.
