require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors()); // LIBERA CORS
app.use(express.json());

app.use('/auth', require('./routes/auth'));
app.use('/armarios', require('./routes/armarios'));
app.use('/admin', require('./routes/admin'));

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});