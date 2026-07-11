const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzRpq6FmFIA2UZGon3iwW0vrmr1OMs6SRWFgg_5JRCb_IAuFovRKE6u648zfgkIu3SQWw/exec";

const form = document.getElementById("registrationForm");
const categoriaSelect = document.getElementById("categoria");
const academicFields = document.getElementById("academicFields");
const carnetInput = document.getElementById("carnet");
const divisionInput = document.getElementById("division");
const carreraInput = document.getElementById("carrera");

const resultado = document.getElementById("resultado");
const resultNombre = document.getElementById("resultNombre");
const resultCodigo = document.getElementById("resultCodigo");
const newRegistrationButton = document.getElementById("newRegistration");
const sendWhatsAppButton = document.getElementById("sendWhatsApp");

let ultimaInscripcion = null;

function limpiarTexto(texto) {
  return texto.trim().replace(/\s+/g, " ");
}

function limpiarNumero(numero) {
  return numero.replace(/\D/g, "");
}

function validarTelefono(telefono) {
  const regex = /^[0-9]{8}$/;
  return regex.test(telefono);
}

function validarCUI(cui) {
  const regex = /^[0-9]{13}$/;
  return regex.test(cui);
}

function validarCorreo(correo) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(correo);
}

function controlarCamposAcademicos() {
  const categoria = categoriaSelect.value;

  if (categoria === "Estudiantes") {
    academicFields.hidden = false;

    carnetInput.required = true;
    divisionInput.required = true;
    carreraInput.required = true;
  } else {
    academicFields.hidden = true;

    carnetInput.required = false;
    divisionInput.required = false;
    carreraInput.required = false;

    carnetInput.value = "";
    divisionInput.value = "";
    carreraInput.value = "";
  }
}

async function registrarInscripcion(event) {
  event.preventDefault();

  const submitButton = form.querySelector(".submit-button");

  const nombre = limpiarTexto(
    document.getElementById("nombre").value
  );

  const telefono = limpiarNumero(
    document.getElementById("telefono").value
  );

  const cui = limpiarNumero(
    document.getElementById("cui").value
  );

  const correo = limpiarTexto(
    document.getElementById("correo").value
  );

  const categoria = categoriaSelect.value;

  let carnet = limpiarTexto(carnetInput.value);
  let division = limpiarTexto(divisionInput.value);
  let carrera = limpiarTexto(carreraInput.value);

  if (categoria !== "Estudiantes") {
    carnet = "";
    division = "";
    carrera = "";
  }

  if (!nombre || !telefono || !cui || !correo || !categoria) {
    alert("Por favor completa todos los campos obligatorios.");
    return;
  }

  if (!validarTelefono(telefono)) {
    alert("El teléfono debe contener exactamente 8 dígitos numéricos.");
    return;
  }

  if (!validarCUI(cui)) {
    alert("El CUI debe contener exactamente 13 dígitos numéricos.");
    return;
  }

  if (!validarCorreo(correo)) {
    alert("Ingresa un correo electrónico válido.");
    return;
  }

  if (
    categoria === "Estudiantes" &&
    (!carnet || !division || !carrera)
  ) {
    alert(
      "Para estudiantes, el carnet, la división y la carrera son obligatorios."
    );
    return;
  }

  const datosInscripcion = {
    nombre,
    telefono,
    cui,
    correo,
    categoria,
    carnet,
    division,
    carrera
  };

  try {
    submitButton.disabled = true;
    submitButton.textContent = "Registrando inscripción...";

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(datosInscripcion)
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      alert(
        result.message ||
        "No se pudo registrar la inscripción."
      );
      return;
    }

    ultimaInscripcion = {
      nombre: result.nombre || nombre,
      codigo: result.codigo,
      telefono
    };

    mostrarResultado(ultimaInscripcion);

    form.reset();
    controlarCamposAcademicos();

  } catch (error) {
    console.error(error);

    alert(
      "No se pudo conectar con el servidor de inscripciones. Intenta nuevamente."
    );

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Registrar inscripción";
  }
}

function mostrarResultado(inscripcion) {
  resultNombre.textContent = inscripcion.nombre;
  resultCodigo.textContent = inscripcion.codigo;

  resultado.hidden = false;

  resultado.scrollIntoView({
    behavior: "smooth"
  });
}

function enviarCodigoPorWhatsApp() {
  if (!ultimaInscripcion) {
    alert("No se encontró la información de la inscripción.");
    return;
  }

  const {
    nombre,
    codigo,
    telefono
  } = ultimaInscripcion;

  if (!validarTelefono(telefono)) {
    alert("El número de teléfono registrado no es válido.");
    return;
  }

  const mensaje = `🏃‍♂️ *Carrera Benéfica 5K – 10ma Edición*

Hola, *${nombre}*.

✅ Tu inscripción fue realizada correctamente.

🎟️ *Código de corredor:* ${codigo}
📦 *Estado de víveres:* Pendiente
🔢 *Número entregado:* No entregado

Presenta este código el día de la carrera para confirmar la entrega de víveres y recibir tu número de corredor.

📅 Domingo 9 de agosto
🕗 8:00 a. m.`;

  const numeroWhatsApp = `502${telefono}`;

  const urlWhatsApp =
    `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;

  window.open(
    urlWhatsApp,
    "_blank",
    "noopener,noreferrer"
  );
}

categoriaSelect.addEventListener(
  "change",
  controlarCamposAcademicos
);

form.addEventListener(
  "submit",
  registrarInscripcion
);

sendWhatsAppButton.addEventListener(
  "click",
  enviarCodigoPorWhatsApp
);

newRegistrationButton.addEventListener("click", () => {
  resultado.hidden = true;
  ultimaInscripcion = null;

  document
    .getElementById("formulario")
    .scrollIntoView({
      behavior: "smooth"
    });
});

controlarCamposAcademicos();