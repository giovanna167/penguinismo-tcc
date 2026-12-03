// migrar-senhas.js
// Converte para bcrypt todas as senhas que ainda estão em texto puro no banco.
// Rode UMA vez:  node migrar-senhas.js
// (O login também converte sozinho, mas este script garante que nenhuma fique para trás.)

require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function migrar() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'db_pinguinismo'
  });

  const tabelas = [
    { nome: 'Usuarios', id: 'id_usuario' },
    { nome: 'Especialistas', id: 'id_especialista' }
  ];

  let total = 0;
  for (const tabela of tabelas) {
    const [linhas] = await db.query(
      `SELECT ${tabela.id} AS id, senha_acesso FROM ${tabela.nome}
       WHERE senha_acesso NOT LIKE '$2%' AND senha_acesso <> 'CONTA_BLOQUEADA'`
    );
    for (const linha of linhas) {
      const hash = await bcrypt.hash(linha.senha_acesso, 10);
      await db.query(`UPDATE ${tabela.nome} SET senha_acesso = ? WHERE ${tabela.id} = ?`, [hash, linha.id]);
      total++;
    }
  }

  console.log(`✅ ${total} senha(s) convertida(s) para bcrypt.`);
  await db.end();
}

migrar().catch(erro => {
  console.error('❌ Erro:', erro.code || '', erro.message);
  process.exit(1);
});
