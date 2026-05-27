// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profesion: { type: mongoose.Schema.Types.ObjectId, ref: 'Profession' },
    
    // REVISA ESTA PARTE EXACTAMENTE:
    checklist_personal: [
        {
            tarea: String,
            tipo: { type: String, default: 'diaria' },
            completado: { type: Boolean, default: false },
            fecha_inicio: { type: String } // <-- ASEGÚRATE DE QUE ESTA LÍNEA EXISTA
        }
    ],
    portafolio: [
        {
            titulo: String,
            url_archivo: String,
            fecha_subida: { type: Date, default: Date.now }
        }
    ]
});

module.exports = mongoose.model('User', UserSchema);