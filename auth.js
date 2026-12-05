import { supabase } from './supabase.js';
const $ = id => document.getElementById(id);
let tipo = 'usuario';
let registro = false;

function mostrar(tipoElegido, crear = false) {
  tipo = tipoElegido; registro = crear;
  $('selectorAcceso').hidden = true;
  $('zonaFormulario').hidden = false;
  $('grupoNombre').hidden = !(tipo === 'usuario' && registro);
  $('nombre').required = tipo === 'usuario' && registro;
  $('enlaceRegistro').hidden = tipo !== 'usuario' || registro;
  $('avisoAdmin').hidden = tipo !== 'admin';
  $('tituloAuth').textContent = registro ? 'Crear cuenta de usuario' : (tipo === 'admin' ? 'Acceso de administrador' : 'Ingresar como usuario');
  $('textoAuth').textContent = registro ? 'Completa tus datos para registrarte.' : 'Ingresa tu correo y contraseña.';
  $('btnAuth').textContent = registro ? 'Crear cuenta' : 'Entrar';
  $('contrasena').autocomplete = registro ? 'new-password' : 'current-password';
  $('estadoAuth').textContent = '';
}
$('elegirUsuario').addEventListener('click', () => mostrar('usuario'));
$('elegirAdmin').addEventListener('click', () => mostrar('admin'));
$('irRegistro').addEventListener('click', e => { e.preventDefault(); mostrar('usuario', true); });
$('cambiarRegistro').addEventListener('click', e => { e.preventDefault(); mostrar('usuario', true); });
$('volverSelector').addEventListener('click', e => {
  e.preventDefault(); $('selectorAcceso').hidden = false; $('zonaFormulario').hidden = true; $('formAuth').reset();
});

$('formAuth').addEventListener('submit', async e => {
  e.preventDefault();
  $('estadoAuth').textContent = 'Conectando con Supabase...';
  $('btnAuth').disabled = true;
  try {
    let user;
    const email = $('correo').value.trim();
    const password = $('contrasena').value;
    if (registro) {
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { data: { nombre: $('nombre').value.trim() } }
      });
      if (error) throw error;
      if (!data.session) {
        $('estadoAuth').textContent = 'Cuenta creada. Confirma tu correo electrónico y después inicia sesión.';
        $('formAuth').reset();
        return;
      }
      user = data.user;
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      user = data.user;
    }
    const { data: perfil, error: errorPerfil } = await supabase.from('perfiles')
      .select('nombre, rol').eq('id', user.id).single();
    if (errorPerfil) throw new Error('No se pudo consultar el perfil. Ejecuta schema.sql en Supabase.');
    if (tipo === 'admin' && perfil.rol !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('Esta cuenta no tiene permisos de administrador.');
    }
    if (tipo === 'usuario' && perfil.rol === 'admin') {
      await supabase.auth.signOut();
      throw new Error('Esta cuenta es de administración. Selecciona Acceso de administrador.');
    }
    location.href = 'inicio.html';
  } catch (error) {
    $('estadoAuth').textContent = error.message || 'No se pudo completar el acceso.';
  } finally {
    $('btnAuth').disabled = false;
  }
});
