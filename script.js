/* ==========================================================
   Back Up - script principal
   Orden: configuración, utilidades, componentes, arranque
   ========================================================== */

/* ---------- Configuración ---------- */
const EMAILJS_SERVICE_ID = "service_t94eiut"
const EMAILJS_TEMPLATE_ID = "template_0qxrvqq"

const HEADER_OFFSET = 72 // alto del header fijo, para el scroll suave
const TESTIMONIOS_POR_SLIDE = 3
const CARRUSEL_INTERVALO_MS = 30000 // 30 segundos

/* ---------- Utilidades ---------- */
async function cargarJSON(ruta) {
  const res = await fetch(ruta, { cache: "no-cache" })
  if (!res.ok) throw new Error(`No se pudo cargar ${ruta} (HTTP ${res.status})`)
  return res.json()
}

function iniciales(nombre) {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join("")
}

/* ---------- Menú móvil ---------- */
function iniciarMenu() {
  const menuToggle = document.getElementById("menuToggle")
  const navMenu = document.getElementById("navMenu")
  if (!menuToggle || !navMenu) return

  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active")
  })

  // Cerrar el menú al tocar un link
  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => navMenu.classList.remove("active"))
  })
}

/* ---------- Header con sombra al hacer scroll ---------- */
function iniciarSombraHeader() {
  const header = document.querySelector(".header")
  if (!header) return

  window.addEventListener("scroll", () => {
    header.style.boxShadow =
      window.pageYOffset > 100 ? "0 2px 8px rgba(0, 0, 0, 0.1)" : "none"
  })
}

/* ---------- Scroll suave en links internos ---------- */
function iniciarScrollSuave() {
  document.querySelectorAll('a[href^="#"]').forEach((enlace) => {
    enlace.addEventListener("click", (e) => {
      const destino = enlace.getAttribute("href")
      e.preventDefault()

      // href="#" solo: volver arriba (querySelector("#") daría error)
      if (destino === "#") {
        window.scrollTo({ top: 0, behavior: "smooth" })
        return
      }

      const seccion = document.querySelector(destino)
      if (!seccion) return

      const posicion =
        seccion.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET
      window.scrollTo({ top: posicion, behavior: "smooth" })
    })
  })
}

/* ---------- Preguntas frecuentes (acordeón) ---------- */
function iniciarFAQ() {
  const items = document.querySelectorAll(".faq-item")

  items.forEach((item) => {
    const pregunta = item.querySelector(".faq-question")
    if (!pregunta) return

    pregunta.addEventListener("click", () => {
      const estabaActivo = item.classList.contains("active")

      items.forEach((otro) => otro.classList.remove("active"))
      if (!estabaActivo) item.classList.add("active")
    })
  })
}

/* ---------- Formulario de contacto (EmailJS) ---------- */
function iniciarFormulario() {
  const form = document.getElementById("contactForm")
  const mensajeExito = document.getElementById("formSuccess")
  if (!form || !mensajeExito) return

  const boton = form.querySelector('button[type="submit"]')

  form.addEventListener("submit", (e) => {
    e.preventDefault()

    const datos = {
      nombre: document.getElementById("nombre").value,
      email: document.getElementById("email").value,
      telefono: document.getElementById("telefono").value,
      asunto: document.getElementById("asunto").value,
      mensaje: document.getElementById("mensaje").value,
    }

    // Evita envíos duplicados mientras se procesa
    if (boton) boton.disabled = true

    emailjs
      .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, datos)
      .then(() => {
        form.style.display = "none"
        mensajeExito.classList.add("show")

        setTimeout(() => {
          form.reset()
          form.style.display = "block"
          mensajeExito.classList.remove("show")
        }, 5000)
      })
      .catch((error) => {
        console.error("Error al enviar correo:", error)
        alert("No se pudo enviar el mensaje. Intentá de nuevo en unos minutos.")
      })
      .finally(() => {
        if (boton) boton.disabled = false
      })
  })
}

/* ---------- Historia (desde data/historia.json) ---------- */
function crearItemHistoria(etapa) {
  const item = document.createElement("div")
  item.className = "timeline-item"
  item.innerHTML = `
    <div class="timeline-year"></div>
    <div class="timeline-content">
      <h3></h3>
    </div>
  `

  item.querySelector(".timeline-year").textContent = etapa.anio
  const contenido = item.querySelector(".timeline-content")
  contenido.querySelector("h3").textContent = etapa.titulo

  etapa.parrafos.forEach((texto) => {
    const p = document.createElement("p")
    p.textContent = texto
    contenido.appendChild(p)
  })

  return item
}

async function cargarHistoria() {
  const timeline = document.getElementById("timeline")
  if (!timeline) return

  try {
    const { historia } = await cargarJSON("data/historia.json")
    historia.forEach((etapa) => timeline.appendChild(crearItemHistoria(etapa)))
  } catch (error) {
    console.error(error)
    timeline.textContent = "No se pudo cargar la historia del instituto."
  }
}

/* ---------- Profesores (desde data/profesores.json) ---------- */
function crearTarjetaProfesor(profesor) {
  const tarjeta = document.createElement("div")
  tarjeta.className = "profesor-card"
  tarjeta.innerHTML = `
    <div class="profesor-image">
      <img alt="">
    </div>
    <div class="profesor-info">
      <h3 class="profesor-name"></h3>
      <p class="profesor-title"></p>
      <p class="profesor-specialty"></p>
      <p class="profesor-description"></p>
    </div>
  `

  const img = tarjeta.querySelector("img")
  img.src = profesor.imagen
  img.alt = profesor.nombre

  tarjeta.querySelector(".profesor-name").textContent = profesor.nombre
  tarjeta.querySelector(".profesor-title").textContent = profesor.titulo
  tarjeta.querySelector(".profesor-specialty").textContent = profesor.especialidad
  tarjeta.querySelector(".profesor-description").textContent = profesor.descripcion

  return tarjeta
}

async function cargarProfesores() {
  const grid = document.getElementById("profesores-grid")
  if (!grid) return

  try {
    const { profesores } = await cargarJSON("data/profesores.json")
    profesores.forEach((p) => grid.appendChild(crearTarjetaProfesor(p)))
  } catch (error) {
    console.error(error)
    grid.textContent = "No se pudo cargar el equipo docente."
  }
}

/* ---------- Testimonios (desde data/testimonios.json) ---------- */
function crearTarjetaTestimonio(alumno) {
  const tarjeta = document.createElement("div")
  tarjeta.className = "testimonio-card"
  tarjeta.innerHTML = `
    <div class="testimonio-rating"></div>
    <p class="testimonio-text"></p>
    <div class="testimonio-author">
      <div class="author-avatar"></div>
      <div class="author-info">
        <div class="author-name"></div>
      </div>
    </div>
  `

  const estrellas = Math.min(5, Math.max(0, Number(alumno.rating) || 0))
  tarjeta.querySelector(".testimonio-rating").textContent =
    "★".repeat(estrellas) + "☆".repeat(5 - estrellas)
  tarjeta.querySelector(".testimonio-text").textContent = `"${alumno.comentario}"`
  tarjeta.querySelector(".author-name").textContent = alumno.nombre

  const avatar = tarjeta.querySelector(".author-avatar")
  if (alumno.imagen) {
    const img = document.createElement("img")
    img.src = alumno.imagen
    img.alt = alumno.nombre
    avatar.appendChild(img)
  } else {
    avatar.textContent = iniciales(alumno.nombre)
  }

  return tarjeta
}

async function cargarTestimonios() {
  const track = document.getElementById("testimoniosTrack")
  const indicadores = document.querySelector(".carousel-indicators")
  if (!track || !indicadores) return false

  try {
    const { alumnos } = await cargarJSON("data/testimonios.json")

    for (let i = 0; i < alumnos.length; i += TESTIMONIOS_POR_SLIDE) {
      const indice = i / TESTIMONIOS_POR_SLIDE
      const esPrimero = indice === 0

      const slide = document.createElement("div")
      slide.className = "testimonios-slide" + (esPrimero ? " active" : "")

      const grid = document.createElement("div")
      grid.className = "testimonios-grid"
      alumnos
        .slice(i, i + TESTIMONIOS_POR_SLIDE)
        .forEach((a) => grid.appendChild(crearTarjetaTestimonio(a)))

      slide.appendChild(grid)
      track.appendChild(slide)

      const boton = document.createElement("button")
      boton.className = "indicator" + (esPrimero ? " active" : "")
      boton.dataset.slide = indice
      boton.setAttribute("aria-label", `Ir al grupo ${indice + 1}`)
      indicadores.appendChild(boton)
    }
    return true
  } catch (error) {
    console.error(error)
    track.textContent = "No se pudieron cargar los testimonios."
    return false
  }
}

/* ---------- Carrusel de testimonios ---------- */
// Se inicia DESPUÉS de cargarTestimonios(), porque los slides
// y los indicadores se crean dinámicamente.
function iniciarCarrusel() {
  const slides = document.querySelectorAll(".testimonios-slide")
  const indicadores = document.querySelectorAll(".indicator")
  if (slides.length === 0) return

  let actual = 0
  let timer = null

  function mostrar(indice) {
    slides.forEach((s) => s.classList.remove("active"))
    indicadores.forEach((i) => i.classList.remove("active"))
    slides[indice].classList.add("active")
    if (indicadores[indice]) indicadores[indice].classList.add("active")
  }

  function siguiente() {
    actual = (actual + 1) % slides.length
    mostrar(actual)
  }

  function arrancarAutoplay() {
    clearInterval(timer)
    if (slides.length > 1) timer = setInterval(siguiente, CARRUSEL_INTERVALO_MS)
  }

  indicadores.forEach((indicador, indice) => {
    indicador.addEventListener("click", () => {
      actual = indice
      mostrar(actual)
      arrancarAutoplay() // reinicia el timer al cambiar a mano
    })
  })

  arrancarAutoplay()
}

/* ---------- Arranque ---------- */
document.addEventListener("DOMContentLoaded", () => {
  iniciarMenu()
  iniciarSombraHeader()
  iniciarScrollSuave()
  iniciarFAQ()
  iniciarFormulario()

  cargarHistoria()
  cargarProfesores()
  cargarTestimonios().then((ok) => {
    if (ok) iniciarCarrusel()
  })
})