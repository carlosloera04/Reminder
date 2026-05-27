// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const path = require('path');
// Middlewares
app.use(cors());
app.use(express.json()); // Para poder recibir JSON en el body

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Conexión a MongoDB (Asegúrate de tener tu string de conexión en un archivo .env)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/agendaProfesiones';

mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado a MongoDB exitosamente'))
    .catch(err => console.error('Error conectando a MongoDB:', err));

const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// Rutas de prueba
app.get('/', (req, res) => {
    res.send('API de la Agenda Personalizada funcionando 🚀');
});


// Arrancar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});