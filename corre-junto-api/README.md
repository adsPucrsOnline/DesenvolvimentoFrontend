# corre-junto-api

API REST de apoio à Fase 2 do projeto prático de **Desenvolvimento de Sistemas Frontend** (grupo de corrida Corre Junto — cidade fictícia de Greenbow).

A API apenas armazena os dados. As regras de negócio e os cálculos (ritmo, volume semanal, alerta de sobrecarga, bloqueio de conflito de horários) são responsabilidade da aplicação frontend.

> Todos os dados são **fictícios**. Não registre dados reais de saúde.

## Como executar

```bash
cd corre-junto-api
npm install
npm start
```

A API ficará disponível em `http://localhost:5000`.

Na primeira execução, o `npm start` gera automaticamente o arquivo `db.json` com dados de exemplo, **com datas relativas ao dia de hoje**: oito semanas de treinos anteriores e as próximas sessões coletivas. Assim, o painel de evolução sempre terá dados para exibir.

Para apagar os dados atuais e gerar novamente os dados de exemplo:

```bash
npm run reset
```

## Recursos

| Recurso | Descrição | Campos |
|---|---|---|
| `/treinos` | treinos registrados no diário | `data`, `tipo`, `distanciaKm`, `duracao` (hh:mm:ss), `esforco` (0–10), `fcMedia` (ou `null`), `dor` (true/false), `localDor`, `observacoes` |
| `/sessoes` | treinos coletivos da agenda | `data`, `horario`, `local`, `nivel`, `distanciaPrevistaKm`, `vagas` |

O `id` de cada registro é gerado automaticamente pela API no `POST`.

## Rotas (substitua `recurso` por `treinos` ou `sessoes`)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/recurso` | lista os registros |
| GET | `/recurso/:id` | devolve um registro por id |
| POST | `/recurso` | cadastra um registro |
| PUT | `/recurso/:id` | atualiza um registro |
| DELETE | `/recurso/:id` | remove um registro |

Filtros simples também funcionam, por exemplo: `GET /sessoes?nivel=iniciante`.

## Situações já presentes nos dados de exemplo

- Volumes semanais de 10, 11, 12, 13, 14, **18**, 12 e 13 km: a semana de 18 km supera em mais de 10% a anterior e deve gerar **alerta de sobrecarga**.
- Um treino com **dor registrada** (joelho direito).
- Duas sessões no **mesmo dia e horário** (para testar a detecção/bloqueio de conflito de horário na agenda).
