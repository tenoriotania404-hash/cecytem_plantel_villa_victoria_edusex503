import { supabase } from './supabase.js';
const $ = id => document.getElementById(id);
let usuarioActual;

function elemento(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
async function iniciarPanel() {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) { location.href = 'acceso.html'; return; }
  usuarioActual = data.session.user;
  const { data: perfil, error: perfilError } = await supabase.from('perfiles')
    .select('nombre, rol').eq('id', usuarioActual.id).single();
  if (perfilError) throw perfilError;
  $('saludoPanel').textContent = `Hola, ${perfil.rol === 'admin' ? 'Admin' : (perfil.nombre || 'usuario')}.`;
  if (perfil.rol === 'admin') {
    $('tituloPanel').textContent = 'Panel de administración';
    $('panelAdmin').hidden = false;
    await Promise.all([cargarContenidos(), cargarUsuarios(), cargarResultados()]);
  } else {
    $('panelUsuario').hidden = false;
    $('correoPanel').textContent = usuarioActual.email || '';
    const { count, error: countError } = await supabase.from('intentos').select('*', { count: 'exact', head: true }).eq('usuario_id', usuarioActual.id);
    if (countError) throw countError;
    $('totalIntentos').textContent = `${count || 0} evaluaciones registradas`;
  }
}
$('cerrarSesion').addEventListener('click', async () => {
  await supabase.auth.signOut();
  location.href = 'index.html';
});
function limpiarContenido() {
  $('contenidoId').value = ''; $('tituloContenido').value = ''; $('cuerpoContenido').value = '';
  $('guardarContenido').textContent = 'Guardar contenido';
}
$('cancelarEdicion').addEventListener('click', limpiarContenido);
$('formContenido').addEventListener('submit', async e => {
  e.preventDefault(); $('estadoContenido').textContent = 'Guardando...';
  const id = $('contenidoId').value;
  const payload = { titulo: $('tituloContenido').value.trim(), cuerpo: $('cuerpoContenido').value.trim(), updated_at: new Date().toISOString(), updated_by: usuarioActual.id };
  const result = id ? await supabase.from('contenidos').update(payload).eq('id', id) : await supabase.from('contenidos').insert(payload);
  if (result.error) { $('estadoContenido').textContent = result.error.message; return; }
  $('estadoContenido').textContent = 'Contenido guardado correctamente.';
  limpiarContenido(); await cargarContenidos();
});
async function cargarContenidos() {
  const root = $('listaContenidos'); root.replaceChildren();
  const { data, error } = await supabase.from('contenidos').select('id,titulo,cuerpo').order('updated_at', { ascending: false });
  if (error) { root.textContent = error.message; return; }
  if (!data.length) { root.textContent = 'Todavía no hay contenidos publicados.'; return; }
  data.forEach(item => {
    const card = elemento('article'); card.className = 'contenido-admin-item';
    card.append(elemento('h4', item.titulo), elemento('p', item.cuerpo));
    const actions = elemento('div'); actions.className = 'acciones-contenido';
    const edit = elemento('button', 'Editar'); edit.type = 'button'; edit.className = 'boton boton-secundario';
    edit.addEventListener('click', () => {
      $('contenidoId').value = item.id; $('tituloContenido').value = item.titulo; $('cuerpoContenido').value = item.cuerpo;
      $('guardarContenido').textContent = 'Actualizar contenido'; window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    const del = elemento('button', 'Eliminar'); del.type = 'button'; del.className = 'boton boton-secundario';
    del.addEventListener('click', async () => {
      if (!confirm('¿Deseas eliminar este contenido?')) return;
      const { error: delError } = await supabase.from('contenidos').delete().eq('id', item.id);
      if (delError) { $('estadoContenido').textContent = delError.message; return; }
      await cargarContenidos();
    });
    actions.append(edit, del); card.append(actions); root.append(card);
  });
}
async function cargarUsuarios() {
  const root = $('tablaUsuarios'); root.replaceChildren();
  const { data, error } = await supabase.from('perfiles').select('nombre,email,rol,created_at').order('created_at', { ascending: false });
  if (error) { root.textContent = 'No se pudieron consultar los usuarios: ' + error.message; return; }
  if (!data.length) { root.textContent = 'No hay usuarios registrados.'; return; }
  const table = document.createElement('table');
  const head = document.createElement('tr');
  ['Nombre','Correo electrónico','Rol','Fecha de registro'].forEach(t => head.append(elemento('th', t)));
  table.append(head);
  data.forEach(u => {
    const tr = document.createElement('tr');
    [u.nombre || 'Sin nombre',u.email || 'Sin correo',u.rol,u.created_at ? new Date(u.created_at).toLocaleDateString('es-MX') : ''].forEach(v => tr.append(elemento('td', v)));
    table.append(tr);
  });
  root.append(table);
}
async function cargarResultados() {
  const root = $('tablaResultados'); root.replaceChildren();
  const { data, error } = await supabase.from('intentos').select('usuario_id,aciertos,total_preguntas,porcentaje,created_at').order('created_at', { ascending: false }).limit(100);
  if (error) { root.textContent = 'No se pudieron consultar resultados: ' + error.message; return; }
  if (!data.length) { root.textContent = 'Aún no hay resultados registrados.'; return; }
  const table = document.createElement('table'); const head = document.createElement('tr');
  ['Usuario (ID)','Aciertos','Porcentaje','Fecha'].forEach(t => head.append(elemento('th', t))); table.append(head);
  data.forEach(r => {
    const tr = document.createElement('tr');
    [r.usuario_id.slice(0,8) + '…',`${r.aciertos}/${r.total_preguntas}`,`${r.porcentaje}%`,new Date(r.created_at).toLocaleDateString('es-MX')].forEach(v => tr.append(elemento('td', String(v))));
    table.append(tr);
  });
  root.append(table);
}
iniciarPanel().catch(error => { $('estadoPanel').textContent = `No se pudo cargar el panel: ${error.message}. Revisa schema.sql y la configuración de Supabase.`; });
