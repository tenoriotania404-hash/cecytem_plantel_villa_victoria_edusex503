const campoMunicipio = document.getElementById("municipio");
const estadoCentros = document.getElementById("estado");

function buscarCentros() {
  const lugar = campoMunicipio.value.trim();
  if (!lugar) {
    estadoCentros.textContent = "Escribe un municipio o localidad antes de buscar.";
    campoMunicipio.focus();
    return;
  }
  estadoCentros.textContent = `Abriendo el mapa para buscar centros de salud en ${lugar}. Verifica horarios y servicios directamente.`;
  window.open(`https://www.google.com/maps/search/${encodeURIComponent("centros de salud " + lugar)}`, "_blank", "noopener,noreferrer");
}
document.getElementById("buscar").addEventListener("click", buscarCentros);
campoMunicipio.addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); buscarCentros(); }
});
document.getElementById("ubicacion").addEventListener("click", () => {
  if (!navigator.geolocation) {
    estadoCentros.textContent = "Tu navegador no permite geolocalización. Usa la búsqueda por municipio.";
    return;
  }
  estadoCentros.textContent = "Solicitando permiso de ubicación…";
  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude, longitude } = pos.coords;
      estadoCentros.textContent = "Abriendo el mapa con centros de salud cercanos…";
      window.open(`https://www.google.com/maps/search/centros+de+salud/@${latitude},${longitude},14z`, "_blank", "noopener,noreferrer");
    },
    err => {
      estadoCentros.textContent = err.code === 1 ? "No se concedió permiso. Puedes buscar por municipio." : "No se pudo obtener la ubicación. Intenta buscar por municipio.";
    },
    { timeout: 10000, maximumAge: 60000 }
  );
});