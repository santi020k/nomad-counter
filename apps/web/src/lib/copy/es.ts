import type { Copy } from './en'

export const es: Copy = {
  shell: {
    archiveNotice: 'Nomad Counter es un proyecto archivado de Santiago Molina.',
    archiveLink: 'Visitar santi020k.com',
    counting: 'Cómo cuenta',
    faq: 'Preguntas',
    footerAbout: 'Un contador de días de viaje, retirado en 2026 y conservado por su diseño e historia.',
    footerBuiltBy: 'Creado por',
    footerMeta: 'Sobre este sitio',
    footerRights: 'Guarda tus propios registros y confirma las reglas con un profesional.',
    history: 'Historia del proyecto',
    language: 'Idioma',
    main: 'Principal',
    privacy: 'Privacidad',
    skip: 'Saltar al contenido',
    source: 'Código fuente en GitHub',
    stats: 'Estadísticas anteriores',
    terms: 'Términos',
    theme: 'Tema oscuro'
  },
  home: {
    title: 'Lleva la cuenta de tus días en el extranjero',
    lead: 'Registra tus viajes y mira cuántos días pasaste en cada país. Tus viajes se quedan en este navegador.',
    status:
      'El contador sigue funcionando. Las cuentas, la sincronización y las estadísticas terminaron cuando el proyecto se retiró en octubre de 2026.',
    counting: {
      title: 'Cómo cuenta',
      example: {
        caption:
          'Dos estadías que comparten un día de viaje. Portugal suma 4 días, España suma 4 días y el 6 de marzo cuenta en ambos.',
        first: 'Portugal',
        second: 'España',
        month: 'Marzo',
        firstDays: 'Del 3 al 6 de marzo, 4 días',
        secondDays: 'Del 6 al 9 de marzo, 4 días'
      },
      rules: [
        {
          title: 'Cuentan el día de entrada y el de salida',
          body: 'Cada día calendario que pasas en un país cuenta como un día completo, aunque solo aterrices o te vayas.'
        },
        {
          title: 'Cada día cuenta una vez por país',
          body: 'Si dos viajes al mismo país se cruzan, los días compartidos se cuentan una sola vez.'
        },
        {
          title: 'Un año o los últimos 365 días',
          body: 'Los viajes se recortan en los bordes del periodo que elijas. Los años bisiestos tienen 366 días, y el contador también.'
        },
        {
          title: 'Solo fechas, sin reloj',
          body: 'Un viaje es un par de fechas del calendario. Las zonas horarias y los cambios de hora no agregan ni quitan días.'
        }
      ]
    },
    history: {
      title: 'Una visión más clara del tiempo en el extranjero',
      body: 'Nomad Counter era una herramienta personal para quienes se mueven entre países y quieren saber qué tan cerca están de un límite de residencia. Reunía un registro de viajes, límites por país y conteos de días en una sola página. Se podía usar sin cuenta, y entrar con un código por correo para tener los viajes en más de un dispositivo.',
      events: [
        { date: '2023-09', label: 'Septiembre de 2023', body: 'Primera versión, hecha con Astro y Supabase.' },
        {
          date: '2026-04',
          label: 'Abril de 2026',
          body: 'Reconstruido sobre Cloudflare, con una API y una base de datos para sincronizar cuentas opcionales.'
        },
        {
          date: '2026-10-07',
          label: '7 de octubre de 2026',
          body: 'Retirado. Se apagó la API y se borró la base de datos de cuentas. El contador siguió funcionando en el navegador.'
        }
      ],
      imageAlt:
        'Interfaz original de Nomad Counter con el resumen de países, el registro de viajes y el formulario vacíos',
      imageCaption: 'La interfaz original, antes del primer viaje. Es una imagen de la aplicación anterior.',
      source: 'Ver el código fuente',
      stats: 'Estadísticas anteriores'
    },
    faq: {
      title: 'Preguntas',
      items: [
        {
          question: '¿Por qué 183 días?',
          answer:
            'Muchos países miran cerca de medio año para decidir quién es residente fiscal, así que el contador empieza ahí. Es una señal común, no una regla universal. Hay otros límites, como 90 días en cualquier periodo de 180, y algunas reglas ni siquiera cuentan días. Define el límite que se aplica a tu caso. Este contador es una ayuda de seguimiento. No puede decirte dónde eres residente fiscal.'
        },
        {
          question: '¿Dónde se guardan mis viajes?',
          answer:
            'En este navegador, en este dispositivo. No se envían a ningún lugar. Si borras los datos del sitio en el navegador, se pierden, así que exporta un CSV si quieres una copia.'
        },
        {
          question: 'Usé la aplicación original. ¿Mis viajes siguen aquí?',
          answer:
            'Los viajes que guardaste sin iniciar sesión se siguen leyendo desde este navegador. Los que solo estaban en una cuenta ya no existen, porque la base de datos de cuentas se borró cuando el proyecto se retiró.'
        },
        {
          question: '¿Puedo llevar mis viajes a otro navegador?',
          answer:
            'Sí. Exporta un CSV aquí e impórtalo allá. Importar el mismo archivo dos veces no duplica viajes. El archivo no incluye los límites por país, así que defínelos de nuevo.'
        },
        {
          question: '¿Tendrá actualizaciones?',
          answer:
            'No hay funciones nuevas planeadas. El código fuente es público con la licencia MIT, así que puedes usar o cambiar tu propia copia.'
        }
      ]
    }
  },
  legal: {
    note: 'Aviso de archivo agregado el 7 de octubre de 2026. Última actualización: 24 de diciembre de 2026.',
    privacyTitle: 'Política de privacidad',
    privacyLead: 'El contador guarda tus viajes en tu navegador y no los envía a ningún lugar. No hay cuentas.',
    termsTitle: 'Términos de uso',
    termsLead: 'El contador es una ayuda de seguimiento gratuita de un proyecto retirado. No es asesoría profesional.'
  },
  stats: {
    title: 'Estadísticas anteriores',
    lead: 'Las estadísticas en vivo terminaron cuando Nomad Counter se retiró. Esta dirección queda como parte de la historia del proyecto.',
    endedTitle: 'Las estadísticas en vivo terminaron',
    endedBody:
      'Esta página mostraba cuántos viajes, países y días calendario habían guardado las personas en sus cuentas. La base de datos de cuentas se borró, así que esos números ya no están disponibles. Aquí no se presentan totales históricos.',
    nextTitle: 'Lo que todavía puedes ver',
    counter: 'Contar tus propios días en el navegador',
    history: 'Leer la historia del proyecto',
    source: 'Explorar el código fuente archivado'
  },
  notFound: {
    title: 'Página no encontrada',
    body: 'No hay nada en esta dirección. El contador y la historia del proyecto están en la página de inicio.',
    home: 'Ir al contador'
  }
}
