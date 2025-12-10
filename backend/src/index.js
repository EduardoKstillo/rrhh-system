import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import config from './config/env.js';
import { connectDB, disconnectDB } from './config/database.js';

// Importar rutas
import authRoutes from './routes/auth.routes.js';
import empresaRoutes from './routes/empresa.routes.js';
import usuarioRoutes from './routes/usuario.routes.js';
import empleadoRoutes from './routes/empleado.routes.js';
import areaRoutes from './routes/area.routes.js';
import puestoRoutes from './routes/puesto.routes.js';
import contratoRoutes from './routes/contrato.routes.js';
import documentoRoutes from './routes/documento.routes.js';
import rolRoutes from './routes/rol.routes.js';
import permisoRoutes from './routes/permiso.routes.js';

import errorHandler from './middlewares/errorHandler.js';

const app = express();

// Middlewares globales
app.use(helmet());
app.use(cors());
app.use(morgan(config.env === 'development' ? 'dev' : 'combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.get('/', (req, res) => {
  res.json({ 
    message: 'API RRHH System',
    version: '1.0.0',
    status: 'running'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/empresas', empresaRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/empleados', empleadoRoutes);
app.use('/api/areas', areaRoutes);
app.use('/api/puestos', puestoRoutes);
app.use('/api/contratos', contratoRoutes);
app.use('/api/documentos', documentoRoutes);
app.use('/api/roles', rolRoutes);
app.use('/api/permisos', permisoRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores global
app.use(errorHandler);

// Iniciar servidor
async function startServer() {
  try {
    await connectDB();
    
    app.listen(config.port, () => {
      console.log(`🚀 Servidor corriendo en puerto ${config.port}`);
      console.log(`📝 Ambiente: ${config.env}`);
    });
  } catch (error) {
    console.error('Error al iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();

// Manejo de cierre graceful
process.on('SIGTERM', async () => {
  console.log('SIGTERM recibido, cerrando servidor...');
  const { disconnectDB } = require('./config/database');
  await disconnectDB();
  process.exit(0);
});