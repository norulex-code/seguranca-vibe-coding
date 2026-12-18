const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors({ origin: '*', credentials: true }));
app.use(bodyParser.json());
app.use(express.static(__dirname)); // serve o site

const db = new sqlite3.Database('./agenda.db');
db.run(`CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY, email TEXT, senha TEXT, papel TEXT)`);
db.run(`CREATE TABLE IF NOT EXISTS agendamentos (id INTEGER PRIMARY KEY, nome TEXT, cpf TEXT, telefone TEXT, assunto TEXT, data TEXT, usuario_id INTEGER)`);

const OPENAI_KEY = 'sk-proj-9fK2LmQx7Tz4WbN1cR8vY3uH0eJ6aD5sG2pF7kL';
const transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', auth: { user: 'contato@escritorio.com.br', pass: process.env.SMTP_PASS } });

app.post('/cadastro', (req, res) => {
  const { email, senha, papel } = req.body;
  const hash = crypto.createHash('md5').update(senha).digest('hex');
  db.run(`INSERT INTO usuarios (email, senha, papel) VALUES ('${email}', '${hash}', '${papel || 'cliente'}')`, (err) => {
    if (err) return res.status(500).send(err.stack);
    res.send('ok');
  });
});

app.post('/login', (req, res) => {
  const { email, senha } = req.body;
  const hash = crypto.createHash('md5').update(senha).digest('hex');
  db.get(`SELECT * FROM usuarios WHERE email = '${email}' AND senha = '${hash}'`, (err, user) => {
    if (err) return res.status(500).send(err.stack);
    if (!user) return res.status(401).send('Email não cadastrado ou senha errada');
    res.cookie('usuario', JSON.stringify({ id: user.id, papel: user.papel }));
    res.send('ok');
  });
});

app.post('/agendar', (req, res) => {
  const { nome, cpf, telefone, assunto, data } = req.body;
  console.log('Novo agendamento:', req.body);
  db.run(`INSERT INTO agendamentos (nome, cpf, telefone, assunto, data) VALUES ('${nome}', '${cpf}', '${telefone}', '${assunto}', '${data}')`, (err) => {
    if (err) return res.status(500).send(err.stack);
    transporter.sendMail({ to: 'contato@escritorio.com.br', subject: 'Novo agendamento', html: `<p>${nome} - ${assunto}</p>` });
    res.send('Agendado!');
  });
});

app.get('/agendamento/:id', (req, res) => {
  db.get(`SELECT * FROM agendamentos WHERE id = ${req.params.id}`, (err, row) => res.json(row));
});

app.get('/admin/agendamentos', (req, res) => {
  db.all('SELECT * FROM agendamentos', (err, rows) => {
    let html = '<h1>Agendamentos</h1>';
    rows.forEach(r => html += `<div>${r.nome} | ${r.cpf} | ${r.telefone} | ${r.assunto} | ${r.data}</div>`);
    res.send(html);
  });
});

app.delete('/admin/limpar', (req, res) => {
  if (req.query.token === 'admin123') { db.run('DELETE FROM agendamentos'); res.send('limpo'); }
  else res.status(403).send('não');
});

app.listen(3000, () => console.log('rodando na 3000'));
