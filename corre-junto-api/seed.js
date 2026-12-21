// Gera o arquivo db.json com dados FICTÍCIOS, com datas relativas ao dia de hoje,
// para que o painel "últimas 8 semanas" sempre tenha dados.
//   node seed.js              -> recria o db.json (apaga os dados atuais)
//   node seed.js --se-ausente -> cria o db.json somente se ele ainda não existir
const fs = require('fs');
const path = require('path');

const arquivo = path.join(__dirname, 'db.json');
if (process.argv.includes('--se-ausente') && fs.existsSync(arquivo)) {
  process.exit(0);
}

const DIA = 24 * 60 * 60 * 1000;
const hoje = new Date();
hoje.setHours(12, 0, 0, 0);

// segunda-feira da semana atual
const diaSemana = (hoje.getDay() + 6) % 7; // 0 = segunda
const segundaAtual = new Date(hoje.getTime() - diaSemana * DIA);

const iso = (d) => d.toISOString().slice(0, 10);
const dataDaSemana = (semanasAtras, diaDaSemana) =>
  new Date(segundaAtual.getTime() - semanasAtras * 7 * DIA + diaDaSemana * DIA);

const duracao = (km, paceSeg) => {
  const total = Math.round(km * paceSeg);
  const h = String(Math.floor(total / 3600)).padStart(2, '0');
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

// Plano de 8 semanas concluídas (8 a 1 semanas atrás) + semana atual (0).
// [tipo, km, pace em segundos/km, esforço 0-10, local da dor (opcional)]
// Volumes semanais: 10, 11, 12, 13, 14, 18, 12, 13 km.
// A semana 3 (18 km) supera em mais de 10% a semana 4 (14 km) e deve gerar alerta de sobrecarga;
// a semana 2 tem um treino com dor registrada.
const plano = [
  { s: 8, treinos: [['caminhada', 4, 540, 3], ['rodagem leve', 3, 450, 4], ['rodagem leve', 3, 448, 4]] },
  { s: 7, treinos: [['rodagem leve', 3, 445, 4], ['regenerativo', 4, 470, 3], ['rodagem leve', 4, 440, 5]] },
  { s: 6, treinos: [['rodagem leve', 4, 435, 5], ['regenerativo', 4, 468, 3], ['rodagem leve', 4, 430, 5]] },
  { s: 5, treinos: [['rodagem leve', 4, 425, 5], ['intervalado', 4, 400, 8], ['longão', 5, 445, 6]] },
  { s: 4, treinos: [['rodagem leve', 4, 420, 5], ['intervalado', 4, 395, 8], ['longão', 6, 440, 6]] },
  { s: 3, treinos: [['rodagem leve', 5, 418, 6], ['intervalado', 5, 390, 8], ['longão', 8, 438, 7]] },
  { s: 2, treinos: [['rodagem leve', 4, 425, 6], ['intervalado', 4, 400, 9, 'joelho direito'], ['regenerativo', 4, 465, 3]] },
  { s: 1, treinos: [['caminhada', 4, 530, 2], ['rodagem leve', 4, 430, 5], ['longão', 5, 445, 6]] },
  { s: 0, treinos: [['rodagem leve', 4, 425, 5]] },
];
const diasDoTreino = [1, 3, 5]; // terça, quinta, sábado

const treinos = [];
let id = 1;
for (const semana of plano) {
  semana.treinos.forEach(([tipo, km, pace, esforco, localDor], i) => {
    const data = dataDaSemana(semana.s, diasDoTreino[i]);
    if (data > hoje) return; // nunca gerar treino no futuro
    treinos.push({
      id: id++,
      data: iso(data),
      tipo,
      distanciaKm: km,
      duracao: duracao(km, pace),
      esforco,
      fcMedia: tipo === 'caminhada' ? null : 140 + esforco * 4,
      dor: Boolean(localDor),
      localDor: localDor || '',
      observacoes: localDor ? 'Senti desconforto no final do treino.' : '',
    });
  });
}

// Próximas sessões coletivas (sábados) em Greenbow
const proximoSabado = new Date(segundaAtual.getTime() + 5 * DIA + (hoje > new Date(segundaAtual.getTime() + 5 * DIA) ? 7 * DIA : 0));
const sabado = (n) => iso(new Date(proximoSabado.getTime() + n * 7 * DIA));
const sessoes = [
  { id: 1, data: sabado(0), horario: '07:00', local: 'Parque Central de Greenbow', nivel: 'iniciante', distanciaPrevistaKm: 4, vagas: 20 },
  { id: 2, data: sabado(0), horario: '07:00', local: 'Trilha do Lago Verde', nivel: 'intermediário', distanciaPrevistaKm: 8, vagas: 15 },
  { id: 3, data: sabado(0), horario: '08:30', local: 'Orla do Bosque', nivel: 'avançado', distanciaPrevistaKm: 12, vagas: 10 },
  { id: 4, data: sabado(1), horario: '07:00', local: 'Parque Central de Greenbow', nivel: 'iniciante', distanciaPrevistaKm: 5, vagas: 15 },
];

const db = { treinos, sessoes };
fs.writeFileSync(arquivo, JSON.stringify(db, null, 2), 'utf8');
console.log(`db.json gerado com ${treinos.length} treinos e ${sessoes.length} sessões (dados fictícios).`);
