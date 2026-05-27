// models/Profession.js
const mongoose = require('mongoose');

const ProfessionSchema = new mongoose.Schema({
    nombre: { type: String, required: true }, // Ej: "Informático", "Arquitecto"
    modulos_activos: [{ type: String }], // Ej: ["kanban", "repositorio"]
    checklist_default: [
        {
            tarea: String,
            tipo: { type: String, enum: ['diaria', 'semanal', 'mensual'] }
        }
    ]
});

module.exports = mongoose.model('Profession', ProfessionSchema);