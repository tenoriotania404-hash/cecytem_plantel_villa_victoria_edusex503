import { supabase } from './supabase.js';

const totalIntentos = document.getElementById('totalIntentos');
const promedio = document.getElementById('promedio');
const aciertos = document.getElementById('aciertos');
const tablaResultados = document.getElementById('tablaResultados');
const mensaje = document.getElementById('mensaje');
async function cargarEstadisticas() {
    try {
        const { data: sesionData, error: sesionError } =
            await supabase.auth.getSession();

        if (sesionError) throw sesionError;
        const usuario = sesionData.session?.user;
        if (!usuario) {
            mensaje.textContent = 'Inicia sesión para consultar las estadísticas.';
            mensaje.className = 'alert alert-warning';
            tablaResultados.innerHTML = '';
            return;
        }
        const { data: perfil, error: perfilError } = await supabase
            .from('perfiles')
            .select('rol')
            .eq('id', usuario.id)
            .single();

        if (perfilError) throw perfilError;
        if (perfil.rol !== 'admin') {
            mensaje.textContent = 'No tienes permisos para consultar las estadísticas generales.';
            mensaje.className = 'alert alert-danger';
            tablaResultados.innerHTML = '';
            return;
        }
        const { data, error } = await supabase
            .from('intentos')
            .select('usuario_id, aciertos, total_preguntas, porcentaje, created_at')
            .order('created_at', { ascending: false });

        if (error) throw error;
        mostrarEstadisticas(data || []);
    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
        mensaje.textContent =
            'No se pudieron cargar los resultados. Revisa la conexión y los permisos de Supabase.';

        mensaje.className = 'alert alert-danger';
    }
}
function mostrarEstadisticas(registros) {
    const cantidad = registros.length;

    const sumaAciertos = registros.reduce(
        (total, registro) => total + Number(registro.aciertos || 0),
        0
    );
    const sumaPorcentajes = registros.reduce(
        (total, registro) => total + Number(registro.porcentaje || 0),
        0
    );
    const promedioGeneral = cantidad > 0
        ? (sumaPorcentajes / cantidad).toFixed(1)
        : 0;

    totalIntentos.textContent = cantidad;
    promedio.textContent = `${promedioGeneral}%`;
    aciertos.textContent = sumaAciertos;
    if (cantidad === 0) {
        tablaResultados.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    Todavía no hay evaluaciones registradas.
                </td>
            </tr>
        `;
    } else {
        tablaResultados.innerHTML = registros.map(registro => {
            const fecha = new Date(registro.created_at)
                .toLocaleDateString('es-MX');

            return `
                <tr>
                    <td>${fecha}</td>
                    <td>${Number(registro.aciertos)}</td>
                    <td>${Number(registro.total_preguntas)}</td>
                    <td>${Number(registro.porcentaje).toFixed(1)}%</td>
                </tr>
            `;
        }).join('');
    }

    mensaje.textContent = 'Estadísticas actualizadas correctamente.';
    mensaje.className = 'alert alert-success';
}

cargarEstadisticas();
