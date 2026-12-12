export type Pair = [string, string]
export const categories = {
  all: ['All services', 'Todos'],
  shelter: ['Shelter', 'Refugio'],
  rent: ['Rent assistance', 'Ayuda con la renta'],
  legal: ['Legal aid', 'Ayuda legal'],
  bills: ['Utilities', 'Servicios públicos'],
  housing: ['Housing support', 'Vivienda'],
} satisfies Record<string, Pair>
export type Category = keyof typeof categories
export const methods = {
  call: ['Call first', 'Llamar primero'],
  walk: ['Walk-in', 'Sin cita'],
  phone: ['Phone only', 'Por teléfono'],
  web: ['Online', 'En línea'],
  wait: ['Waitlist', 'Lista de espera'],
  clinic: ['Clinic dates only', 'Solo en fechas de clínica'],
} satisfies Record<string, Pair>
export type Method = keyof typeof methods
export type Resource = {
  id: string
  title: string
  es?: string
  kind: Exclude<Category, 'all'>
  also?: Category[]
  mode: Method
  summary: Pair
  action: Pair
  prepare: Pair
  ask: Pair
  phone?: string
  address?: string
  point?: [number, number]
  hours?: Pair
  url: string
  more?: string
  tags?: string
  agency: 'City' | 'County' | 'Partner' | 'State'
  search?: string
}
const city = 'https://www.austintexas.gov/'
const shelters = city + 'homeless-strategies/shelters',
  echo = 'https://www.austinecho.org/gethelp/',
  rent = city + 'housing/rental-assistance'
const waitHours: Pair = ['Mon–Fri, 8 am–8 pm by phone', 'Lun–vie, 8 a. m.–8 p. m. por teléfono']
const waitAction: Pair = [
  'Call Sunrise to ask about the shelter waitlist before traveling. The shelter does not offer direct sign-up at the door.',
  'Llama a Sunrise para preguntar por la lista de espera antes de ir. No hay inscripción directa en la puerta.',
]
const waitPrep: Pair = [
  'Have a way for staff to reach you. Ask what to do if you cannot receive calls.',
  'Piensa cómo pueden comunicarse contigo. Pregunta qué hacer si no puedes recibir llamadas.',
]
const clinic = 'https://www.vlsoct.org/get-help/vls-in-person-legal-advice-clinics/'
const centers = 'https://www.traviscountytx.gov/health-human-services/community-centers'
const county: Pick<
  Resource,
  'kind' | 'mode' | 'summary' | 'action' | 'prepare' | 'ask' | 'agency' | 'url' | 'more' | 'tags'
> = {
  kind: 'bills',
  mode: 'call',
  agency: 'County',
  url: centers,
  more: 'https://www.traviscountytx.gov/health-human-services/divisions/family-support-services',
  summary: [
    'Travis County help with utility bills and applications.',
    'Ayuda del condado de Travis con facturas y solicitudes.',
  ],
  action: [
    'Call the center about utility assistance or follow the application hub link on the county page. Confirm appointments and funding before you go.',
    'Llama al centro para pedir ayuda o usa el portal de solicitudes desde la página del condado. Confirma citas y fondos antes de ir.',
  ],
  prepare: [
    'Have your bill, any shutoff notice and household income details handy. Ask which documents the county requires.',
    'Ten a mano la factura, cualquier aviso de corte y tus ingresos familiares. Confirma qué documentos se requieren.',
  ],
  ask: [
    'Can you help me apply for utility assistance, and what proof do I need?',
    '¿Me ayudan a solicitar apoyo para los servicios? ¿Qué comprobantes necesito?',
  ],
  tags: 'electricity water power disconnect light energía agua luz',
}
export const resources: Resource[] = [
  {
    id: 'sunrise',
    title: 'Sunrise Navigation Center',
    kind: 'housing',
    also: ['shelter'],
    mode: 'walk',
    agency: 'Partner',
    phone: '512-522-1097',
    address: '4430 Menchaca Rd, 78745',
    point: [30.22881, -97.78947],
    url: echo,
    more: shelters,
    summary: [
      'Housing assessments and referrals to shelter waitlists.',
      'Evaluaciones de vivienda y acceso a listas de espera de refugios.',
    ],
    action: [
      'Call to ask about a shelter waitlist or visit for a Coordinated Assessment if you are experiencing homelessness. An assessment starts a housing application. It cannot reserve a bed for tonight.',
      'Llama para preguntar por una lista de espera o visita el centro para una evaluación coordinada si estás sin hogar. La evaluación inicia una solicitud de vivienda y no reserva una cama para esta noche.',
    ],
    hours: [
      'Mon–Fri, 9 am–1 pm in person · 8 am–8 pm by phone',
      'Lun–vie, 9 a. m.–1 p. m. en persona · 8 a. m.–8 p. m. por teléfono',
    ],
    prepare: [
      'Be ready to describe where you are staying, who is with you and how you can be reached.',
      'Prepárate para explicar dónde te quedas, con quién y cómo contactarte.',
    ],
    ask: [
      'I need a place to stay. Which shelter lists can I join, and can I do a housing assessment by phone?',
      'Necesito dónde quedarme. ¿En qué listas puedo inscribirme? ¿Puedo hacer la evaluación por teléfono?',
    ],
    tags: 'south homeless homelessness sleep bed tonight car unhoused coordinated entry housing shelter dormir noche sin hogar CA comida',
    search: 'Sunrise Homeless Navigation Center Austin Coordinated Assessment phone walk in hours',
  },
  {
    id: 'rent',
    title: 'Austin Public Health',
    kind: 'rent',
    also: ['bills'],
    mode: 'phone',
    agency: 'City',
    phone: '512-972-5780',
    url: city + 'services/get-help-neighborhood-centers',
    more: rent,
    summary: [
      'Limited help with overdue rent and Austin Energy bills.',
      'Ayuda limitada para renta atrasada y cuentas de Austin Energy.',
    ],
    action: [
      'Call the Rent & Utility line. Neighborhood centers no longer take walk-in requests for these funds. The separate I Belong in Austin rent application portal has closed.',
      'Llama a la línea de renta y servicios. Los centros vecinales ya no reciben estas solicitudes en persona. El portal independiente de I Belong in Austin está cerrado.',
    ],
    prepare: [
      'The city lists Austin/Travis County residency, a lease in your name, a past-due bill, proof of a recent financial crisis and 30 days of income records. The income limit is 200% of federal poverty guidelines.',
      'La ciudad pide residencia en Austin o el condado de Travis, contrato a tu nombre, deuda vencida, prueba de una crisis reciente e ingresos de los últimos 30 días. El límite es 200% del nivel federal de pobreza.',
    ],
    ask: [
      'I am behind on rent. Are you taking requests, and how should I send my documents?',
      'Debo renta. ¿Están aceptando solicitudes y cómo envío mis documentos?',
    ],
    tags: 'eviction prevention money emergency financial bills power water back rent neighborhood centers I belong in Austin desalojo pago electricidad fondos',
    search: 'Austin Public Health Neighborhood Centers past due rent and utility assistance line',
  },
  {
    id: 'trla',
    title: 'Texas RioGrande Legal Aid',
    kind: 'legal',
    mode: 'call',
    agency: 'Partner',
    phone: '956-996-8752',
    address: '4920 N I-35, 78751',
    point: [30.30904, -97.71208],
    url: 'https://www.trla.org/help',
    more: city + 'housing/tenant-stabilization-and-renters-rights',
    summary: [
      'Free legal help for eligible renters facing eviction.',
      'Asistencia legal gratuita para inquilinos que enfrentan un desalojo y cumplen los requisitos.',
    ],
    action: [
      'Call the intake line to request legal help. Tell staff right away about any hearing or deadline. The map shows the Austin office. Apply by phone before visiting.',
      'Llama a admisión para pedir ayuda legal. Menciona cualquier audiencia o fecha límite al principio. El mapa muestra la oficina en Austin. Solicita ayuda por teléfono antes de ir.',
    ],
    hours: ['Mon–Fri, 9 am–5 pm', 'Lun–vie, 9 a. m.–5 p. m.'],
    prepare: [
      'Have your lease, notices and any court papers nearby. A request for help does not change a court date.',
      'Ten a mano el contrato, los avisos y papeles judiciales. Pedir ayuda no cambia la fecha de una audiencia.',
    ],
    ask: [
      'I received an eviction notice. Can you screen me for legal help today?',
      'Recibí un aviso de desalojo. ¿Pueden evaluar mi solicitud de ayuda legal hoy?',
    ],
    tags: 'evicted court notice eviction landlord discrimination hearing desalojo abogado demanda trla',
    search: 'Texas RioGrande Legal Aid apply for legal help hotline hours',
  },
  {
    id: 'family',
    title: 'Austin Shelter for Women and Children',
    kind: 'shelter',
    mode: 'call',
    agency: 'County',
    phone: '512-933-0600',
    address: 'Tannehill Ln, 78721',
    point: [30.28392, -97.67049],
    url: shelters,
    more: 'https://southernusa.salvationarmy.org/texas-austin/faq',
    summary: [
      'Emergency shelter for single women and women with dependents.',
      'Refugio de emergencia para mujeres solas o con dependientes.',
    ],
    action: [
      'Call before traveling. The city and the Salvation Army list different street numbers on Tannehill Lane. Ask for the current entrance and intake process. The pin marks the city listing.',
      'Llama antes de ir. La ciudad y el Ejército de Salvación indican números distintos en Tannehill Lane. Pregunta por la entrada y admisión actuales. El mapa indica la ubicación municipal.',
    ],
    prepare: [
      'Share how many adults and children need shelter. Confirm any age restrictions and what to bring.',
      'Indica cuántos adultos y niños necesitan refugio. Confirma los requisitos de edad y qué llevar.',
    ],
    ask: [
      'Is there space for my household tonight? Where and when can we check in?',
      '¿Hay lugar para mi familia esta noche? ¿Dónde y cuándo podemos registrarnos?',
    ],
    tags: 'tonight kids mom family families mother sleep women emergency bed niña madre familia dormir refugio noche hijos',
    search: 'Austin Shelter for Women and Children ASWC phone Tannehill',
  },
  {
    ...county,
    id: 'central',
    title: 'Central Austin Community Center',
    phone: '512-854-4120',
    address: '5325 Airport Blvd, 78751',
    point: [30.31528, -97.71402],
  },
  {
    id: 'navigator',
    title: 'El Buen Samaritano',
    kind: 'rent',
    also: ['housing', 'bills'],
    mode: 'call',
    agency: 'City',
    phone: '512-648-3169',
    address: '7000 Woodhue Dr, 78745',
    point: [30.19908, -97.80164],
    url: city + 'housing/displacement-prevention-navigator-program',
    more: 'https://elbuen.org/contact-us-location/',
    summary: [
      'City housing navigators help residents at risk of displacement.',
      'Orientación municipal para residentes en riesgo de desplazamiento.',
    ],
    action: [
      'Call the city’s partner and ask for a Displacement Prevention Navigator. Start by checking your service area. A navigator can help with applications, but funds are separate and limited.',
      'Llama al socio de la ciudad y pide un orientador de prevención de desplazamiento. Primero confirma si vives en el área. La ayuda económica se solicita por separado y es limitada.',
    ],
    prepare: [
      'Service areas include Dove Springs, Montopolis, Colony Park and areas within one mile of Project Connect transit development. The pin is the partner’s office.',
      'El programa cubre Dove Springs, Montopolis, Colony Park y zonas a una milla del desarrollo de transporte de Project Connect. El mapa muestra la oficina del socio.',
    ],
    ask: [
      'Can a navigator check my address and help me find the right rental assistance program?',
      '¿Un orientador puede verificar mi dirección y ayudarme a buscar un programa para la renta?',
    ],
    tags: '78744 78741 78724 project connect montopolis dove springs colony park eviction assistance north south navigator rent eviction prevention desalojo',
  },
  {
    id: 'arch',
    title: 'Austin Resource Center for the Homeless',
    kind: 'shelter',
    mode: 'wait',
    agency: 'City',
    phone: '512-522-1097',
    hours: waitHours,
    address: '500 E 7th St, 78701',
    point: [30.26798, -97.73762],
    url: shelters,
    summary: [
      'Emergency shelter and housing services for men at ARCH.',
      'Refugio de emergencia y servicios de vivienda para hombres en ARCH.',
    ],
    action: waitAction,
    prepare: waitPrep,
    ask: [
      'Can I join the ARCH shelter list, and how will I hear about an opening?',
      '¿Puedo inscribirme en la lista de ARCH? ¿Cómo sabré si hay un lugar?',
    ],
    tags: 'arch men homeless downtown central bed tonight sleep hombres noche dormir',
    search: 'ARCH Austin Resource Center for the Homeless waitlist Sunrise shelter',
  },
  {
    id: 'eighth',
    title: 'Eighth Street Shelter',
    kind: 'shelter',
    mode: 'wait',
    agency: 'City',
    phone: '512-522-1097',
    hours: waitHours,
    address: '501 E 8th St, 78701',
    point: [30.26836, -97.73744],
    url: shelters,
    summary: [
      'Emergency shelter for women and transgender people.',
      'Refugio de emergencia para mujeres y personas transgénero.',
    ],
    action: waitAction,
    prepare: waitPrep,
    ask: [
      'Can I join the Eighth Street waitlist? Is there another option for tonight?',
      '¿Puedo anotarme en la lista de Eighth Street? ¿Hay otra opción para esta noche?',
    ],
    tags: '8th bed downtown night homeless sleep men women transgender dormir mujeres noche',
    search: 'Eighth Street Shelter Austin waitlist contact Sunrise',
  },
  {
    id: 'court',
    title: 'Austin Community Court',
    kind: 'housing',
    mode: 'walk',
    agency: 'City',
    phone: '512-974-4879',
    address: '505 Barton Springs Rd, 78704',
    point: [30.25751, -97.7492],
    url: city + 'community-court',
    more: city + 'community-court/contact',
    summary: [
      'Walk-in support with IDs, document storage and service referrals.',
      'Apoyo sin cita para recuperar documentos, guardarlos y buscar servicios.',
    ],
    action: [
      'Visit Homeless Services on the first floor for walk-in case management. Call ahead if you need a Coordinated Assessment, as the published days differ.',
      'Visita los servicios para personas sin hogar en el primer piso. Para una evaluación coordinada, llama antes porque los días publicados varían.',
    ],
    hours: ['Office Mon–Fri, 8 am–5 pm', 'Oficina lun–vie, 8 a. m.–5 p. m.'],
    prepare: [
      'Tell the team what you need to replace or store. Ask about the hours for your specific service.',
      'Explica qué necesitas reponer o guardar. Pregunta por el horario de ese servicio.',
    ],
    ask: [
      'I need to replace my ID. When can I see a case manager?',
      'Necesito reponer mi identificación. ¿Cuándo puedo hablar con un trabajador social?',
    ],
    tags: 'homeless south ID lost identification storage mailing address assessment sin hogar documentos',
  },
  {
    id: 'atc',
    title: 'Austin Tenants Council',
    kind: 'legal',
    mode: 'call',
    agency: 'Partner',
    phone: '512-474-1961',
    url: 'https://www.trla.org/atc',
    more: city + 'housing/tenant-stabilization-and-renters-rights',
    summary: [
      'Counseling on repairs, deposits, discrimination and rental disputes.',
      'Orientación sobre reparaciones, depósitos, discriminación y conflictos.',
    ],
    action: [
      'Call during counseling hours or use the online intake form for a callback. For an eviction hearing, also contact Texas RioGrande Legal Aid.',
      'Llama en el horario de asesoría o llena el formulario en línea. Para una audiencia de desalojo, contacta también a Texas RioGrande Legal Aid.',
    ],
    hours: [
      'Mon–Thu, 9 am–noon and 1–4 pm · Fri, 9 am–noon',
      'Lun–jue, 9 a. m.–12 p. m. y 1–4 p. m. · Vie, 9 a. m.–12 p. m.',
    ],
    prepare: [
      'Have a timeline, lease and copies of messages from your landlord.',
      'Ten a mano las fechas, el contrato y mensajes del propietario.',
    ],
    ask: [
      'What documents should I collect, and can you help me understand this notice?',
      '¿Qué documentos necesito reunir? ¿Me ayudan a entender este aviso?',
    ],
    tags: 'landlord eviction tenant rights mold ac air conditioning repairs abogado discriminación desalojo derechos vivienda',
  },
  {
    id: 'urban',
    title: 'Austin Area Urban League',
    kind: 'housing',
    mode: 'walk',
    agency: 'Partner',
    address: '8011 Cameron Rd, Ste A-100, 78754',
    point: [30.33578, -97.68341],
    url: echo,
    summary: [
      'Drop-in housing assessments in Northeast Austin.',
      'Evaluaciones de vivienda sin cita en el noreste de Austin.',
    ],
    action: [
      'Visit during the listed assessment sessions. A Coordinated Assessment can connect people experiencing homelessness with longer-term housing programs.',
      'Visita durante las sesiones indicadas. Una evaluación coordinada puede conectar a personas sin hogar con programas de vivienda a largo plazo.',
    ],
    hours: ['Tue and Fri, 10 am–1 pm', 'Mar y vie, 10 a. m.–1 p. m.'],
    prepare: [
      'Allow about an hour. Have a way for housing providers to contact you.',
      'Reserva cerca de una hora. Ten una forma de recibir mensajes de los proveedores.',
    ],
    ask: [
      'Can I complete a Coordinated Assessment here and update my contact information?',
      '¿Puedo completar aquí la evaluación coordinada y actualizar mis datos de contacto?',
    ],
    tags: 'ca homeless northeast housing case manager sin hogar vivienda',
    search: 'Austin Area Urban League Cameron coordinated assessment ECHO Austin',
  },
  {
    id: 'svdp',
    title: 'St. Austin Society of St. Vincent de Paul',
    kind: 'rent',
    also: ['bills'],
    mode: 'call',
    agency: 'Partner',
    phone: '512-477-1589',
    address: '2026 Guadalupe St, 78705',
    point: [30.28369, -97.74232],
    url: 'https://staustin.org/svdp-help',
    more: 'https://staustin.org/whereandwhentofindus',
    summary: [
      'Rent and utility help for five Central Austin ZIP codes.',
      'Ayuda para renta y servicios en cinco códigos postales del centro.',
    ],
    action: [
      'Call the help line and leave a message. The map shows the parish office. Requests start by phone.',
      'Deja un mensaje en la línea de ayuda. El mapa indica la parroquia. Las solicitudes comienzan por teléfono.',
    ],
    prepare: [
      'For residents of 78703, 78705, 78722, 78751 and 78756. When speaking to the provider, give your name, address, ZIP, callback number and the type of help needed.',
      'Para residentes de 78703, 78705, 78722, 78751 y 78756. Indica al proveedor tu nombre, dirección, código postal, teléfono y tipo de ayuda.',
    ],
    ask: [
      'I live in a ZIP code you serve. Is help with my rent or utilities available?',
      'Vivo en un código postal que atienden. ¿Tienen ayuda para la renta o los servicios?',
    ],
    tags: '78703 78705 78722 78751 78756 electricity bill money rent relief financial emergency ayuda dinero luz',
  },
  {
    id: 'ruiz',
    title: 'Ruiz Library Legal Clinic',
    kind: 'legal',
    mode: 'clinic',
    agency: 'Partner',
    phone: '512-476-5550',
    address: '1600 Grove Blvd, 78741',
    point: [30.23028, -97.70686],
    url: clinic,
    more: 'https://www.vlsoct.org/contact-us/',
    summary: [
      'Free tenant advice at scheduled Volunteer Legal Services clinics.',
      'Asesoría gratuita en las clínicas programadas de Volunteer Legal Services.',
    ],
    action: [
      'Check the clinic calendar or call VLS for the next Ruiz date. Sign up on site on a clinic date. The phone number is for questions only.',
      'Consulta el calendario o llama a VLS para confirmar la próxima fecha en Ruiz. Inscríbete allí el día de la clínica. El teléfono es solo para preguntas.',
    ],
    prepare: [
      'Intake starts at 5 pm on clinic dates and ends when full. Bring your rental documents and any notices.',
      'El registro empieza a las 5 p. m. en fechas de clínica y termina al llenarse. Lleva tu contrato y avisos.',
    ],
    ask: [
      'When is the next Ruiz clinic where I can ask about an eviction or lease dispute?',
      '¿Cuándo es la próxima clínica en Ruiz para consultar sobre desalojo o contrato?',
    ],
    tags: 'southeast lawyer free eviction landlord rental civil desalojo abogado vls',
    search: 'VLS legal advice clinics Ruiz Library Austin schedule',
  },
  {
    id: 'plus',
    title: 'Austin Energy Plus 1',
    kind: 'bills',
    mode: 'call',
    agency: 'City',
    phone: '512-494-9400',
    url: 'https://coautilities.com/wps/wcm/connect/occ/coa/util/support/customer-assistance/plus-1',
    more: city + 'contact',
    summary: [
      'Emergency payment help for City of Austin utility customers.',
      'Ayuda de emergencia para clientes de servicios públicos de la ciudad.',
    ],
    action: [
      'Open the Plus 1 page and choose a partner agency to apply. Call City Utilities for questions. Local agencies decide eligibility and distribute funds.',
      'Abre la página de Plus 1 y elige una agencia para solicitar ayuda. Llama a la ciudad si tienes dudas. Las agencias locales deciden la elegibilidad y entregan los fondos.',
    ],
    prepare: [
      'Have your City of Austin bill and details about the financial emergency. Mention any disconnect notice.',
      'Ten tu factura de la ciudad y los datos de la emergencia económica. Menciona si recibiste un aviso de corte.',
    ],
    ask: [
      'Which Plus 1 partner should I call if I have a disconnection notice?',
      '¿A qué agencia de Plus 1 llamo si tengo aviso de corte?',
    ],
    tags: 'water power shutoff help electricity utilities luz agua electricidad corte city utilities',
  },
  {
    id: 'ahost',
    title: 'Austin Affordable Housing Search',
    es: 'Buscador de vivienda económica',
    kind: 'housing',
    mode: 'web',
    agency: 'City',
    url: city + 'housing/programs/affordable-housing-online-search-tool-ahost',
    more: city + 'housing/income-rent-limits',
    summary: [
      'Find apartments that match your income and household size.',
      'Busca apartamentos según tus ingresos y el tamaño de tu hogar.',
    ],
    action: [
      'Open AHOST and enter household size and income on the city site. Contact each property directly to check vacancies and apply.',
      'Abre AHOST e ingresa los ingresos y tamaño de tu hogar en el sitio municipal. Contacta cada propiedad para consultar vacantes y solicitar vivienda.',
    ],
    prepare: [
      'Estimate your household income. A search result does not guarantee eligibility or a vacancy.',
      'Calcula los ingresos de tu hogar. Una coincidencia no garantiza elegibilidad ni una vacante.',
    ],
    ask: [
      'Do you have units available at my income level, or can I join a waitlist?',
      '¿Tienen unidades para mi nivel de ingresos o puedo entrar en una lista de espera?',
    ],
    tags: 'low income apartment cheap rent affordable housing income restricted AHOST renta económica vivienda asequible',
    search: 'AHOST City of Austin housing income affordable rental search',
  },
  {
    ...county,
    id: 'delvalle',
    title: 'Del Valle Community Center',
    phone: '512-854-1520',
    address: '3518 FM 973 S, Del Valle, 78617',
    point: [30.19894, -97.64283],
  },
  {
    id: 'city',
    title: 'Austin 3-1-1',
    kind: 'housing',
    also: ['shelter'],
    mode: 'phone',
    agency: 'City',
    phone: '311',
    url: city + '3-1-1/contact',
    more: city + 'homeless-strategies',
    summary: [
      'City referrals for someone experiencing homelessness.',
      'Referencias municipales para personas sin hogar.',
    ],
    action: [
      'Call 311 in Austin or 512-974-2000 from outside the area. Ask which city or outreach service to contact. For an immediate emergency call 911.',
      'Marca 311 en Austin o 512-974-2000 desde fuera del área. Pregunta qué servicio contactar. Para una emergencia inmediata llama al 911.',
    ],
    hours: ['Daily, 7 am–9 pm', 'Todos los días, 7 a. m.–9 p. m.'],
    prepare: [
      'Describe the help needed. You can call on behalf of another person.',
      'Explica el tipo de ayuda. Puedes llamar por otra persona.',
    ],
    ask: [
      'I’m helping a neighbor without housing. Which team can help today?',
      'Estoy ayudando a una persona sin hogar. ¿Qué equipo puede ayudar hoy?',
    ],
    tags: '311 city local government homelessness homeless outreach neighbor community sin hogar vecino homeless city help gobierno',
    search: 'Austin 3-1-1 contact hours Austin city services',
  },
  {
    id: '211',
    title: 'Texas 2-1-1',
    kind: 'housing',
    also: ['shelter', 'rent', 'bills'],
    mode: 'phone',
    agency: 'State',
    phone: '211',
    url: rent,
    summary: [
      'Round-the-clock referrals for shelter, housing and bill help.',
      'Referencias a cualquier hora para refugio, vivienda y pagos.',
    ],
    action: [
      'Call 211 or 877-541-7905. Ask for providers taking requests today, especially outside city office hours. Availability must be confirmed with each provider.',
      'Marca 211 o 877-541-7905. Pregunta qué agencias atienden hoy, sobre todo fuera del horario municipal. Confirma con cada proveedor.',
    ],
    hours: ['24 hours, every day', '24 horas, todos los días'],
    prepare: [
      'Have a ZIP code or neighborhood ready. Explain if you need a place tonight or have children with you.',
      'Indica tu código postal o zona. Explica si necesitas dónde dormir esta noche o si tienes niños contigo.',
    ],
    ask: [
      'Which programs are accepting calls near me right now?',
      '¿Qué programas cerca de mí reciben llamadas en este momento?',
    ],
    tags: 'tonight now bed emergency family evening after hours 211 24/7 homeless shelter sleep crisis food night noche hoy niños familias urgente',
    search: 'Austin Texas 211 housing hotline rent assistance',
  },
]
