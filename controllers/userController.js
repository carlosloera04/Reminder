// controllers/userController.js
const fs = require('fs').promises;
const path = require('path');
const User = require('../models/User');
const Profession = require('../models/Profession');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'firma_secreta_para_desarrollo';

// 1. Obtener todas las profesiones (Para llenar el select en el HTML)
exports.getProfessions = async (req, res) => {
    try {
        const profesiones = await Profession.find();
        res.status(200).json(profesiones);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener las profesiones' });
    }
};

// 2. Registrar un nuevo usuario y clonar su agenda según su profesión
exports.registerUser = async (req, res) => {
    try {
        const { nombre, email, password, profesionId } = req.body; // <-- Recibimos password

        // Verificar si el correo ya existe
        const existeUsuario = await User.findOne({ email });
        if (existeUsuario) return res.status(400).json({ error: 'El correo ya está registrado' });

        const profesionTemplate = await Profession.findById(profesionId);
        if (!profesionTemplate) return res.status(404).json({ error: 'La profesión no existe' });

        // Encriptar la contraseña (hash)
        const salt = await bcrypt.genSalt(10);
        const passwordEncriptado = await bcrypt.hash(password, salt);

        const nuevoUsuario = new User({
            nombre,
            email,
            password: passwordEncriptado, // <-- Guardamos la encriptada
            profesion: profesionId,
            checklist_personal: profesionTemplate.checklist_default.map(item => ({
                tarea: item.tarea,
                tipo: item.tipo,
                completado: false
            }))
        });

        await nuevoUsuario.save();
        res.status(201).json({ mensaje: 'Usuario creado con éxito' });

    } catch (error) {
        res.status(500).json({ error: 'Error al registrar', detalle: error.message });
    }
};

// 3. Agregar un archivo al portafolio (repositorio) del usuario
exports.addPortfolioItem = async (req, res) => {
    try {
        const userId = req.params.id;
        const { titulo } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'Debes subir un archivo' });
        }

        const url_archivo = `/uploads/${req.file.filename}`;

        // Asegúrate de usar findByIdAndUpdate con $push
        const usuarioActualizado = await User.findByIdAndUpdate(
            userId,
            {
                $push: {
                    portafolio: {
                        titulo: titulo || 'Sin título',
                        url_archivo: url_archivo
                    }
                }
            },
            { new: true } // Esto es vital para que retorne el usuario con el cambio hecho
        );

        if (!usuarioActualizado) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.status(200).json({
            mensaje: 'Archivo agregado al portafolio con éxito',
            portafolio: usuarioActualizado.portafolio
        });

    } catch (error) {
        res.status(500).json({ error: 'Error al subir el archivo al portafolio', detalle: error.message });
    }
};

// 4. Marcar o desmarcar una tarea del checklist en la base de datos
exports.toggleTask = async (req, res) => {
    try {
        const { idUsuario, idTarea } = req.params;
        const { completado } = req.body;

        // Actualizar la propiedad 'completado' de la subtarea interna correspondiente
        const usuario = await User.findOneAndUpdate(
            { _id: idUsuario, "checklist_personal._id": idTarea },
            { $set: { "checklist_personal.$.completado": completado } },
            { new: true }
        );

        if (!usuario) {
            return res.status(404).json({ error: 'Usuario o tarea no encontrados' });
        }

        res.status(200).json({ 
            mensaje: 'Estado de la tarea actualizado con éxito', 
            checklist: usuario.checklist_personal 
        });

    } catch (error) {
        res.status(500).json({ error: 'Error al actualizar la tarea', detalle: error.message });
    }
};
// Función de Login para verificar credenciales y entregar Token
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Buscar si el usuario existe
        const usuario = await User.findOne({ email }).populate('profesion');
        if (!usuario) return res.status(400).json({ error: 'Credenciales inválidas' });

        // 2. Comparar la contraseña ingresada con la encriptada en la BD
        const esValida = await bcrypt.compare(password, usuario.password);
        if (!esValida) return res.status(400).json({ error: 'Credenciales inválidas' });

        // 3. Si todo es correcto, generar el Token JWT
        const token = jwt.sign(
            { id: usuario._id, nombre: usuario.nombre },
            JWT_SECRET,
            { expiresIn: '24h' } // El token expira en un día
        );

        res.status(200).json({
            mensaje: '¡Login exitoso!',
            token,
            usuario: {
                _id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                profesionNombre: usuario.profesion.nombre,
                checklist_personal: usuario.checklist_personal,
                portafolio: usuario.portafolio
            }
        });

    } catch (error) {
        res.status(500).json({ error: 'Error en el login', detalle: error.message });
    }
};
// 5. Agregar una tarea personalizada al checklist del usuario
// controllers/userController.js (Busca la función addTask al final de tu archivo)

exports.addTask = async (req, res) => {
    try {
        const { idUsuario } = req.params;
        
        // RECIBIMOS LA FECHA_INICIO DESDE EL FRONTEND
        const { tarea, tipo, fecha_inicio } = req.body; 

        if (!tarea) return res.status(400).json({ error: 'El texto de la tarea es requerido' });

        // Buscamos al usuario y empujamos la nueva tarea con su FECHA correspondiente
        const usuario = await User.findByIdAndUpdate(
            idUsuario,
            { 
                $push: { 
                    checklist_personal: { 
                        tarea, 
                        tipo: tipo || 'diaria', 
                        completado: false,
                        // Si no viene fecha, le ponemos la de hoy como respaldo
                        fecha_inicio: fecha_inicio || new Date().toISOString().split('T')[0] 
                    } 
                } 
            },
            { new: true }
        );

        res.status(200).json({ 
            mensaje: 'Tarea agregada con éxito', 
            checklist: usuario.checklist_personal 
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al agregar la tarea', detalle: error.message });
    }
};

// 6. Eliminar una tarea del checklist del usuario
exports.deleteTask = async (req, res) => {
    try {
        const { idUsuario, idTarea } = req.params;

        // Buscamos al usuario y removemos ($pull) la tarea por su ID único interno
        const usuario = await User.findByIdAndUpdate(
            idUsuario,
            { 
                $pull: { 
                    checklist_personal: { _id: idTarea } 
                } 
            },
            { new: true }
        );

        res.status(200).json({ 
            mensaje: 'Tarea eliminada con éxito', 
            checklist: usuario.checklist_personal 
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al eliminar la tarea', detalle: error.message });
    }
};
exports.deleteFile = async (req, res) => {
    try {
        const { idUsuario, idArchivo } = req.params;

        // 1. Buscamos al usuario para obtener la URL del archivo antes de sacarlo de la BD
        const usuario = await User.findById(idUsuario);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

        // Encontramos el archivo específico dentro del portafolio
        const archivo = usuario.portafolio.id(idArchivo);
        if (!archivo) return res.status(404).json({ error: 'El archivo no existe en el repositorio' });

        // 2. Construimos la ruta física absoluta en la computadora
        // Si tu url_archivo se guarda como "/uploads/archivo.pdf", resolvemos la ruta real:
        const rutaFisicaArchivo = path.join(__dirname, '..', archivo.url_archivo);

        try {
            // 3. LA MAGIA: Borra el archivo físicamente de la carpeta local
            await fs.unlink(rutaFisicaArchivo);
            console.log(`¡Archivo eliminado físicamente de la ruta: ${rutaFisicaArchivo}!`);
        } catch (err) {
            // Si el archivo no existía en la carpeta por alguna razón, dejamos que continúe para limpiar la BD
            console.error("El archivo no se encontró en el disco, procediendo a borrar de la BD:", err.message);
        }

        // 4. Eliminamos el registro de la base de datos de MongoDB
        usuario.portafolio.pull(idArchivo); // Saca el subdocumento del arreglo
        await usuario.save();

        // 5. Devolvemos el portafolio actualizado al frontend para que se refresque la lista
        res.status(200).json({ 
            mensaje: 'Archivo eliminado con éxito de forma local y de la BD', 
            portafolio: usuario.portafolio 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al intentar borrar el archivo local', detalle: error.message });
    }
};