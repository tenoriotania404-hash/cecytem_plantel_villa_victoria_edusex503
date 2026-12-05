import { supabase } from './supabase.js';
const root = document.getElementById('listaContenidoPublico');
async function cargar() {
  const { data, error } = await supabase.from('contenidos').select('titulo,cuerpo,updated_at').order('updated_at', { ascending: false });
  root.replaceChildren();
  if (error) { root.textContent = 'No se pudo cargar el contenido nuevo. La información educativa de esta página sigue disponible.'; return; }
  if (!data.length) { root.textContent = 'Próximamente se publicará más información.'; return; }
  data.forEach(item => {
    const card = document.createElement('article'); card.className = 'contenido-admin-item';
    const title = document.createElement('h3'); title.textContent = item.titulo;
    const body = document.createElement('p'); body.textContent = item.cuerpo;
    card.append(title, body); root.append(card);
  });
}
cargar();
