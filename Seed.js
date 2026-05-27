// seed.js
const mongoose = require('mongoose');
const Profession = require('./models/Profession');

// Conexión a tu base de datos local
mongoose.connect('mongodb://localhost:27017/agendaProfesiones');

const profesiones = [
    {
        nombre: "Informático",
        modulos_activos: ["calendario_sprints", "repositorio_archivos", "kanban"],
        checklist_default: [
            { tarea: "Revisión de logs y monitoreo de servidores", tipo: "diaria" },
            { tarea: "Refactorización de código espagueti", tipo: "semanal" },
            { tarea: "Actualización de dependencias y despliegue", tipo: "mensual" }
        ]
    },
    {
        nombre: "Arquitecto",
        modulos_activos: ["gestor_presupuestos", "visor_planos", "repositorio_archivos"],
        checklist_default: [
            { tarea: "Revisión de avances en obra y firma de bitácora", tipo: "diaria" },
            { tarea: "Junta con contratistas y revisión de cotizaciones", tipo: "semanal" },
            { tarea: "Entrega de avances e informes a clientes", tipo: "mensual" }
        ]
    },
    {
        nombre: "Abogado",
        modulos_activos: ["calendario_audiencias", "repositorio_archivos"],
        checklist_default: [
            { tarea: "Revisión de notificaciones en el boletín judicial", tipo: "diaria" },
            { tarea: "Redacción y revisión de amparos o demandas", tipo: "diaria" },
            { tarea: "Citas de seguimiento con clientes", tipo: "semanal" },
            { tarea: "Revisión y archivo de expedientes concluidos", tipo: "mensual" }
        ]
    },
    {
        nombre: "Psicólogo",
        modulos_activos: ["notas_clinicas", "repositorio_archivos"],
        checklist_default: [
            { tarea: "Preparación de expedientes del día y confirmación de citas", tipo: "diaria" },
            { tarea: "Redacción de reportes post-terapia y notas clínicas", tipo: "diaria" },
            { tarea: "Lectura y actualización en técnicas psicoterapéuticas", tipo: "semanal" },
            { tarea: "Supervisión de casos clínicos complejos", tipo: "mensual" }
        ]
    },
    {
        nombre: "Ama De casa",
        modulos_activos: ["finanzas_hogar", "inventario_alacena"],
        checklist_default: [
            { tarea: "Planificación y preparación de comidas del día", tipo: "diaria" },
            { tarea: "Supervisión de tareas escolares y orden del hogar", tipo: "diaria" },
            { tarea: "Compras de despensa e inventario de alacena", tipo: "semanal" },
            { tarea: "Pago de servicios públicos y mantenimiento general del hogar", tipo: "mensual" }
        ]
    },
    {
        nombre: "Maestro",
        modulos_activos: ["registro_calificaciones", "planificador_clases"],
        checklist_default: [
            { tarea: "Pase de lista y control de asistencia diaria", tipo: "diaria" },
            { tarea: "Calificación de tareas y subir material de apoyo", tipo: "diaria" },
            { tarea: "Diseño y estructuración de planeaciones didácticas semanales", tipo: "semanal" },
            { tarea: "Carga de evaluaciones parciales e informes escolares", tipo: "mensual" }
        ]
    },
    {
        nombre: "Doctor",
        modulos_activos: ["recetario_digital", "historial_medico", "repositorio_archivos"],
        checklist_default: [
            { tarea: "Consulta externa y pase de visita hospitalaria", tipo: "diaria" },
            { tarea: "Actualización de expedientes e historiales médicos", tipo: "diaria" },
            { tarea: "Esterilización de equipo clínico e insumos", tipo: "semanal" },
            { tarea: "Asistencia a juntas médicas o lectura de artículos científicos", tipo: "mensual" }
        ]
    }
];

const sembrarDatos = async () => {
    try {
        await Profession.deleteMany({}); // Borra el catálogo viejo para no duplicar
        await Profession.insertMany(profesiones);
        console.log("¡Catálogo completo de profesiones sembrado con éxito en MongoDB! 🎉");
        process.exit();
    } catch (error) {
        console.error("Error al sembrar los datos:", error);
        process.exit(1);
    }
};

sembrarDatos();