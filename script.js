"use strict";

// Comprueba que el correo tenga una estructura válida.
function validarCorreo(correo) {
  const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return patronCorreo.test(correo.trim());
}

// Escribe o limpia el error asociado a un campo y actualiza su estado accesible.
function mostrarError(campo, mensaje) {
  const contenedorError = document.getElementById("error-" + campo.id);
  if (contenedorError) contenedorError.textContent = mensaje;
  campo.setAttribute("aria-invalid", mensaje ? "true" : "false");
}

// Filtra una lista de tarjetas según el texto que escribe la persona.
function filtrarServicios(termino, elementos) {
  const busqueda = termino.trim().toLocaleLowerCase("es");
  let visibles = 0;
  elementos.forEach((elemento) => {
    const textoServicio = elemento.dataset.servicio.toLocaleLowerCase("es");
    const coincide = textoServicio.includes(busqueda);
    elemento.hidden = !coincide;
    if (coincide) visibles += 1;
  });
  return visibles;
}

// Valida los campos obligatorios, muestra los errores y da una confirmación local.
function validarFormulario(formulario) {
  const campos = ["nombre", "correo", "telefono", "servicio", "fecha"];
  const errores = [];
  campos.forEach((nombreCampo) => {
    const campo = formulario.elements[nombreCampo];
    const valor = campo.value.trim();
    let mensaje = "";
    if (!valor) {
      mensaje = "Este campo es obligatorio.";
    } else if (nombreCampo === "correo" && !validarCorreo(valor)) {
      mensaje = "Escribe un correo válido, por ejemplo nombre@correo.com.";
    } else if (nombreCampo === "nombre" && valor.length < 3) {
      mensaje = "Escribe tu nombre completo (mínimo 3 caracteres).";
    } else if (nombreCampo === "telefono" && valor.replace(/\D/g, "").length < 7) {
      mensaje = "Escribe un teléfono con al menos 7 dígitos.";
    } else if (nombreCampo === "fecha" && campo.value < obtenerFechaLocal()) {
      mensaje = "La fecha no puede ser anterior a hoy.";
    }
    mostrarError(campo, mensaje);
    if (mensaje) errores.push({ campo, mensaje });
  });

  const resumen = document.getElementById("resumen-errores");
  const exito = document.getElementById("mensaje-exito");
  exito.hidden = true;
  if (errores.length > 0) {
    const nombres = errores.map((error) => error.campo.labels[0].textContent.replace("*", "").trim());
    resumen.innerHTML = "<p>Revisa estos campos: " + nombres.join(", ") + ".</p>";
    resumen.hidden = false;
    errores[0].campo.focus();
    return false;
  }
  resumen.hidden = true;
  const nombre = formulario.elements.nombre.value.trim();
  const servicio = formulario.elements.servicio.value;
  exito.textContent = "Gracias, " + nombre + ". Tu solicitud de cita para " + servicio + " está validada en esta demostración. No se envió ni almacenó información.";
  exito.hidden = false;
  exito.focus();
  return true;
}

function obtenerFechaLocal() {
  const ahora = new Date();
  const diferenciaZona = ahora.getTimezoneOffset() * 60000;
  return new Date(ahora.getTime() - diferenciaZona).toISOString().slice(0, 10);
}

document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.getElementById("formulario-citas");
  if (formulario) {
    formulario.elements.fecha.min = obtenerFechaLocal();
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      validarFormulario(formulario);
    });
    formulario.addEventListener("input", (evento) => {
      const campo = evento.target;
      const error = document.getElementById("error-" + campo.id);
      if (error && error.textContent) mostrarError(campo, "");
    });
  }

  const busqueda = document.getElementById("busqueda-servicios");
  const lista = document.getElementById("lista-servicios");
  if (busqueda && lista) {
    const tarjetas = Array.from(lista.querySelectorAll(".servicio"));
    const estado = document.getElementById("estado-busqueda");
    const sinResultados = document.getElementById("sin-resultados");
    busqueda.addEventListener("input", () => {
      const cantidad = filtrarServicios(busqueda.value, tarjetas);
      sinResultados.hidden = cantidad > 0;
      estado.textContent = cantidad === tarjetas.length
        ? "Mostrando todos los servicios."
        : cantidad + (cantidad === 1 ? " servicio encontrado." : " servicios encontrados.");
    });
  }
});
