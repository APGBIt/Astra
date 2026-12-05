// Crecimiento laboral (2.3): un curso por ruta, con 4 módulos alineados a sus niveles (Fundamentos, En práctica,
// Dominio y Multiplicar). El módulo de un nivel se abre cuando llegas a ese nivel en la ruta.
//
// Cada módulo trae: una lectura (escrita para Astra), un libro de la biblioteca con qué buscar en él, un ejercicio
// escrito para pensarlo sobre tu propio trabajo y 2 preguntas para comprobar (q: [pregunta, opciones, correcta, por qué]).
// id del módulo: «ruta:nivel».

const M = (level, t, mins, pasaje, libro, ejercicio, quiz) => ({ level, t, mins, pasaje, libro, ejercicio, quiz });

export const COURSES = {
  autoliderazgo: {
    name: 'Liderazgo personal', intro: 'Nadie sigue de verdad a quien no se dirige a sí mismo. Este curso trabaja tu propósito, tus hábitos, tus valores y tu desarrollo.',
    modules: [
      M(0, 'Influencia antes que cargo', 12, [
        'Un cargo da autoridad formal, pero la gente decide cada día cuánto esfuerzo pone y a quién escucha. Esa decisión depende de la influencia: de si confían en ti, de si cumples lo que dices y de si te importa su trabajo.',
        'La influencia se construye en lo pequeño: llegar preparado, responder a tiempo, reconocer el trabajo ajeno y reaccionar con calma ante un problema. Cada gesto suma o resta en una cuenta invisible que el equipo lleva de ti.',
        'Por eso el liderazgo empieza por dentro. Saber para qué trabajas, qué valoras y cómo manejas tu energía es la base desde la que puedes guiar a otros.',
      ], { id: '21leyes', foco: 'Busca la idea de que el liderazgo es influencia y la del «techo»: tu capacidad de liderar limita lo que logra tu equipo.' },
      'Piensa en la persona que más te ha influido en tu carrera sin ser tu jefe. Escribe tres cosas concretas que hacía y una que puedes empezar a hacer tú esta semana.',
      [
        ['¿De qué depende más el liderazgo real en un equipo?', ['Del cargo que tienes', 'De la influencia que te ganas con tu conducta', 'De la antigüedad'], 1, 'El cargo da autoridad formal; la influencia decide cuánto te siguen.'],
        ['¿Dónde se construye la influencia?', ['En los discursos importantes', 'En los gestos pequeños y constantes', 'En la evaluación anual'], 1, 'Cumplir, reconocer y responder con calma, día a día.'],
      ]),
      M(1, 'Hábitos que sostienen tu liderazgo', 12, [
        'Las buenas intenciones duran poco si no se convierten en hábitos. Planificar la semana, preparar las reuniones o reconocer a tu equipo funcionan cuando ya no dependen de que te acuerdes.',
        'Un hábito se sostiene si es fácil de empezar, si está a la vista y si deja una pequeña satisfacción. Conviene atarlo a algo que ya haces: «después de abrir la computadora el lunes, escribo mis tres resultados de la semana».',
        'No intentes cambiar diez cosas a la vez. Elige un hábito de liderazgo, hazlo pequeño y repítelo hasta que salga solo. Después suma el siguiente.',
      ], { id: 'atomicos', foco: 'Busca las cuatro condiciones para que un hábito se sostenga y la idea de que los sistemas pesan más que las metas.' },
      'Elige un hábito de liderazgo que quieras tener. Escríbelo con la fórmula «Después de ___, voy a ___» y define cómo lo harás más fácil.',
      [
        ['¿Qué ayuda más a que un hábito nuevo se sostenga?', ['Fuerza de voluntad', 'Atarlo a algo que ya haces y hacerlo fácil', 'Empezar con varios hábitos a la vez'], 1, 'Un disparador conocido y poca fricción hacen que se repita.'],
        ['Para cambiar tu forma de liderar, ¿qué conviene?', ['Cambiar todo a la vez', 'Un hábito pequeño a la vez, hasta que salga solo', 'Esperar un curso'], 1, 'Lo pequeño y repetido gana a lo grande y esporádico.'],
      ]),
      M(2, 'Mentalidad de crecimiento bajo presión', 12, [
        'Cuando las cosas salen mal, aparece una voz que dice «no sirvo para esto». Es la mentalidad fija: creer que las capacidades vienen dadas. La alternativa es la mentalidad de crecimiento: pensar que se desarrollan con esfuerzo, estrategia y ayuda.',
        'Bajo presión, la mentalidad fija nos hace evitar retos y esconder errores para no quedar mal. La de crecimiento pregunta qué se puede aprender y qué hacer distinto la próxima vez.',
        'Como líder, tu mentalidad se contagia. Si tratas los errores como información y reconoces el esfuerzo y la estrategia, no solo el talento, tu equipo se atreverá a intentar cosas difíciles.',
      ], { id: 'mindset', foco: 'Busca la diferencia entre mentalidad fija y de crecimiento, y lo que dice sobre cómo elogiar y cómo liderar.' },
      'Recuerda un error reciente en el trabajo. Escribe lo que te dijiste en ese momento y reescríbelo con mentalidad de crecimiento: qué aprendiste y qué harás distinto.',
      [
        ['¿Qué caracteriza a la mentalidad de crecimiento?', ['Creer que el talento es lo único que importa', 'Creer que las capacidades se desarrollan con esfuerzo y estrategia', 'Evitar los retos para no fallar'], 1, 'Ve el error como información para mejorar.'],
        ['¿Qué conviene reconocer para fomentar el crecimiento?', ['Solo el talento natural', 'El esfuerzo y la estrategia usados', 'Solo los resultados perfectos'], 1, 'Así se refuerza lo que la persona puede controlar.'],
      ]),
      M(3, 'Tu plan de desarrollo y tu legado', 12, [
        'Quien lidera bien no solo crece: ayuda a crecer a otros. Llegado este punto, tu desarrollo incluye enseñar, ser mentor y dejar procesos que funcionen sin ti.',
        'Un plan de desarrollo sencillo responde tres preguntas: qué quiero desarrollar, cómo lo practicaré en mi trabajo real y quién me dará feedback. Revísalo cada tres meses con alguien de confianza.',
        'Pensar en tu legado ordena las prioridades. Si mañana dejaras el cargo, ¿qué quedaría funcionando? ¿Quién podría tomar tu lugar? Las respuestas te dicen en qué invertir tu tiempo hoy.',
      ], { id: 'habitos7', foco: 'Busca el hábito de empezar con un fin en mente y el de renovarte de forma constante.' },
      'Escribe tu plan de desarrollo para los próximos seis meses: dos competencias, cómo las practicarás y quién te dará feedback. Agrega el nombre de una persona a quien quieres preparar.',
      [
        ['¿Qué tres preguntas responde un buen plan de desarrollo?', ['Cuánto ganaré, cuándo ascenderé y quién decide', 'Qué desarrollar, cómo practicarlo y quién me dará feedback', 'Qué cursos tomar, cuánto cuestan y dónde'], 1, 'Lo que vas a desarrollar, cómo y con qué apoyo.'],
        ['¿Para qué sirve pensar en tu legado?', ['Para asegurar tu puesto', 'Para ordenar prioridades hacia lo que seguirá funcionando sin ti', 'Para escribir tu biografía'], 1, 'Orienta tus decisiones hacia lo que dura.'],
      ]),
    ],
  },
  equipos: {
    name: 'Manejo de equipos', intro: 'Cómo construir un equipo que confía, discute bien, se compromete y logra resultados, aunque tú no estés.',
    modules: [
      M(0, 'La base: confianza y expectativas', 12, [
        'Un equipo no es un grupo de personas que trabajan cerca: es un grupo que comparte un resultado y depende entre sí para lograrlo. Para eso necesita dos cosas básicas: confianza y claridad.',
        'La confianza aquí no es simpatía: es poder decir «no sé», «me equivoqué» o «necesito ayuda» sin miedo. Empieza cuando el líder lo hace primero.',
        'La claridad es saber qué se espera de cada uno, con qué calidad y para cuándo. Muchos roces que parecen de personalidad son en realidad expectativas que nadie dijo en voz alta.',
      ], { id: 'disfunciones', foco: 'Busca la pirámide de las cinco disfunciones y por qué la falta de confianza está en la base.' },
      'Escribe las responsabilidades de dos personas de tu equipo tal como tú las entiendes. Luego pregúntales cómo las entienden ellas y anota las diferencias.',
      [
        ['Según el modelo de las cinco disfunciones, ¿qué está en la base?', ['La falta de resultados', 'La ausencia de confianza', 'El exceso de reuniones'], 1, 'Sin confianza se evita el conflicto sano y todo lo demás se resiente.'],
        ['¿Qué tipo de confianza necesita un equipo?', ['Que todos sean amigos', 'Poder admitir errores y pedir ayuda sin miedo', 'Que nadie discuta'], 1, 'Es confianza para mostrarse vulnerable, no simpatía.'],
      ]),
      M(1, 'Delegar, reunirse y dar seguimiento', 12, [
        'Un líder que hace todo se convierte en el cuello de botella de su equipo. Delegar bien libera tu tiempo y hace crecer a las personas, siempre que transfieras un resultado y no solo una tarea.',
        'Las reuniones uno a uno son tu herramienta principal: un espacio regular donde la persona habla de lo que le importa, tú escuchas y ambos acuerdan cómo seguir. Hechas con constancia, evitan sorpresas.',
        'El seguimiento cierra el ciclo. Acordar hitos y revisarlos en esas fechas da autonomía sin perder el control. La pregunta clave no es «¿ya está?», sino «¿qué necesitas de mí?».',
      ], { id: 'coaching', foco: 'Busca las preguntas que propone para las conversaciones del día a día, sobre todo «¿y qué más?» y «¿cómo puedo ayudarte?».' },
      'Haz una lista de cinco cosas que haces tú y que alguien de tu equipo podría hacer. Elige una y escribe cómo la delegarías: resultado esperado, nivel de autonomía y punto de control.',
      [
        ['¿Qué distingue delegar de soltar tareas?', ['Que se hace por escrito', 'Que se transfiere un resultado con contexto y autoridad', 'Que se delega solo lo que no te gusta'], 1, 'Delegar es transferir un resultado, no solo trabajo.'],
        ['En el seguimiento de un trabajo delegado, ¿qué pregunta ayuda más?', ['¿Ya está?', '¿Qué necesitas de mí?', '¿Por qué tardas?'], 1, 'Ofrece apoyo sin quitar autonomía.'],
      ]),
      M(2, 'Conflicto sano y rendición de cuentas', 12, [
        'Los equipos que nunca discuten no están de acuerdo en todo: están evitando el conflicto. Y lo que no se discute en la reunión se discute después en los pasillos, sin solución.',
        'El conflicto sano es sobre ideas, no sobre personas. Para provocarlo, pide opiniones contrarias, nombra los temas incómodos y protege a quien se atreve a disentir.',
        'Después de discutir viene el compromiso: aunque no todos estén de acuerdo, todos apoyan la decisión. Y luego la rendición de cuentas: los miembros del equipo se piden cuentas entre ellos, no solo el jefe.',
      ], { id: 'lideres-comen', foco: 'Busca la idea del círculo de seguridad: qué hace el líder para que el equipo colabore en vez de protegerse.' },
      'Piensa en un tema que tu equipo está evitando discutir. Escribe cómo lo plantearías en la próxima reunión y qué harías para que todos opinen.',
      [
        ['¿Qué pasa cuando un equipo evita el conflicto?', ['Trabaja más rápido', 'Los temas se discuten en los pasillos y no se resuelven', 'Mejora la confianza'], 1, 'El desacuerdo no desaparece: se esconde.'],
        ['¿Qué significa comprometerse con una decisión de equipo?', ['Estar 100 % de acuerdo', 'Apoyarla aunque no fuera tu opción, después de haber opinado', 'Aceptar lo que diga el jefe sin hablar'], 1, 'Se discute primero; luego todos la respaldan.'],
      ]),
      M(3, 'Un equipo que se lidera solo', 12, [
        'El mejor indicador de tu liderazgo es lo que pasa cuando no estás. Un equipo maduro decide con criterio, se coordina y resuelve problemas sin esperar instrucciones.',
        'Para llegar ahí hay que pasar de dar respuestas a dar criterios. Documenta cómo se toman las decisiones frecuentes, rota responsabilidades y deja que otros lideren proyectos y reuniones.',
        'Tu papel cambia: menos ejecutar y más desarrollar personas, cuidar la cultura y mirar el futuro. Formar a quien podría reemplazarte no te debilita: te libera para retos mayores.',
      ], { id: 'drive', foco: 'Busca los tres motores de la motivación (autonomía, maestría y propósito) y cómo darlos en un equipo.' },
      'Escribe tres decisiones que hoy pasan por ti. Para cada una, define el criterio que usarías y a quién del equipo se la podrías entregar.',
      [
        ['¿Qué indica mejor la madurez de un equipo?', ['Que pide permiso para todo', 'Que funciona con buen criterio aunque el líder no esté', 'Que nunca tiene problemas'], 1, 'La autonomía con criterio es la señal.'],
        ['Para que un equipo decida sin ti, ¿qué necesita?', ['Más supervisión', 'Criterios claros y oportunidades para liderar', 'Menos información'], 1, 'Criterios y práctica hacen posible la autonomía.'],
      ]),
    ],
  },
  comunicacion: {
    name: 'Comunicación profesional', intro: 'Escuchar de verdad, escribir y hablar con claridad, y sostener conversaciones difíciles sin dañar la relación.',
    modules: [
      M(0, 'Escuchar para entender', 12, [
        'La mayoría de los problemas de comunicación no vienen de hablar mal, sino de escuchar poco. Mientras el otro habla, solemos preparar la respuesta, juzgar o esperar el turno.',
        'Escuchar para entender significa prestar atención completa, preguntar para aclarar y resumir lo que entendiste antes de opinar. Ese resumen evita malentendidos y hace sentir respetada a la persona.',
        'Escuchar bien también te da información. Las personas que se sienten escuchadas cuentan más: los problemas a tiempo, las ideas que no se atrevían a decir y lo que de verdad les preocupa.',
      ], { id: 'habitos7', foco: 'Busca el hábito de buscar primero entender y después ser entendido.' },
      'Durante un día, en cada conversación de trabajo, resume lo que escuchaste antes de responder. Al final del día, escribe qué malentendido evitaste o qué descubriste.',
      [
        ['¿Qué es escuchar para entender?', ['Esperar tu turno para hablar', 'Prestar atención, preguntar y resumir antes de opinar', 'Dar consejos rápido'], 1, 'Resumir confirma que entendiste.'],
        ['¿Qué ganas cuando la gente se siente escuchada?', ['Reuniones más largas', 'Más información y confianza', 'Menos trabajo'], 1, 'Te cuentan problemas e ideas a tiempo.'],
      ]),
      M(1, 'Mensajes claros y presentaciones', 12, [
        'En el trabajo, un mensaje claro es uno que se entiende a la primera y deja claro qué se espera. Empieza por lo importante: la conclusión o la petición, y después el detalle.',
        'En una presentación, lo que la gente recuerda es poco: una idea central, una historia y una imagen. Prepara un mensaje que quepa en una frase y construye todo alrededor de él.',
        'Las historias conectan porque tienen personas, un problema y un cambio. Un caso real de tu trabajo, contado en un minuto, convence más que una diapositiva llena de cifras.',
      ], { id: 'ted', foco: 'Busca qué hace memorables a las mejores presentaciones: emoción, novedad y un mensaje fácil de recordar.' },
      'Toma una presentación o un informe que debas hacer pronto. Escribe tu mensaje central en una frase y elige una historia real de tu trabajo que lo ilustre.',
      [
        ['¿Cómo conviene empezar un mensaje de trabajo?', ['Con todo el contexto', 'Con la conclusión o la petición', 'Con una disculpa'], 1, 'Quien lee con prisa necesita saber qué se espera.'],
        ['¿Qué hace más memorable una presentación?', ['Muchas cifras', 'Una idea central y una historia concreta', 'Muchas diapositivas'], 1, 'Una idea y una historia se recuerdan.'],
      ]),
      M(2, 'Conversaciones cruciales', 15, [
        'Una conversación se vuelve crucial cuando hay mucho en juego, las opiniones son distintas y las emociones están altas. Justo cuando más importa hablar bien, solemos hacerlo peor: callamos o atacamos.',
        'La clave es mantener la seguridad. Si la otra persona siente que la respetas y que buscas algo bueno para ambos, puede escuchar incluso un mensaje duro. Si se siente atacada, deja de escuchar.',
        'Antes de hablar, aclara qué quieres de verdad. Durante la conversación, comparte tus hechos antes que tus conclusiones, di tu interpretación como una posibilidad e invita al otro a dar su versión.',
      ], { id: 'cruciales', foco: 'Busca cómo detectar cuando la conversación deja de ser segura y cómo restaurarla.' },
      'Piensa en una conversación difícil pendiente. Escribe qué quieres para ti, para el otro y para la relación, y los hechos (no las conclusiones) con los que empezarías.',
      [
        ['¿Qué hace crucial una conversación?', ['Que sea con un superior', 'Mucho en juego, opiniones distintas y emociones altas', 'Que sea larga'], 1, 'Esas tres condiciones la vuelven crucial.'],
        ['Si la otra persona se pone a la defensiva, ¿qué conviene hacer primero?', ['Insistir con más argumentos', 'Restaurar la seguridad mostrando respeto y propósito común', 'Terminar la conversación'], 1, 'Sin seguridad, no escucha.'],
      ]),
      M(3, 'Comunicar para movilizar', 12, [
        'En el nivel más alto, comunicar ya no es informar: es movilizar. Se trata de que las personas entiendan hacia dónde vamos, por qué importa y qué papel tienen.',
        'La gente se compromete con un propósito, no con una lista de tareas. Explica primero por qué hacemos algo, después cómo y al final qué. Ese orden conecta antes de pedir.',
        'Un líder comunicador también forma comunicadores. Acompaña a tu equipo a preparar sus presentaciones y correos importantes, y dale feedback concreto: así multiplicas tu efecto.',
      ], { id: 'porque', foco: 'Busca el modelo de comunicar de adentro hacia afuera: por qué, cómo y qué.' },
      'Escribe en tres frases el porqué de tu equipo: por qué existe, qué cambia gracias a él y qué lo hace distinto. Compártelo y pide su opinión.',
      [
        ['¿En qué orden conviene comunicar para movilizar?', ['Qué, cómo y por qué', 'Por qué, cómo y qué', 'Cómo, qué y por qué'], 1, 'El propósito primero conecta antes de pedir.'],
        ['¿Cómo multiplica un líder su capacidad de comunicar?', ['Hablando en todas las reuniones', 'Formando a su equipo para comunicar bien', 'Escribiendo correos más largos'], 1, 'Enseñar multiplica el efecto.'],
      ]),
    ],
  },
  feedback: {
    name: 'Feedback y coaching', intro: 'Reconocer, corregir sin herir, preguntar en vez de mandar y conversar sobre el futuro de cada persona.',
    modules: [
      M(0, 'Preocuparte y ser directo a la vez', 12, [
        'Muchos jefes creen que deben elegir entre ser amables o ser exigentes. En realidad, el buen feedback combina las dos cosas: te importa la persona y por eso le dices la verdad.',
        'Callar un problema para no incomodar parece amable, pero deja a la persona sin la información que necesita para mejorar. Y decirlo con brusquedad hace que se defienda en vez de escuchar.',
        'El punto medio se logra describiendo hechos concretos, explicando su efecto y mostrando que quieres que le vaya bien. El reconocimiento sigue la misma regla: concreto, oportuno y sincero.',
      ], { id: 'franqueza', foco: 'Busca los dos ejes (preocuparte por la persona y desafiarla) y los cuatro estilos que resultan.' },
      'Escribe un feedback que has estado posponiendo. Redáctalo con situación, conducta e impacto, y agrega una frase que muestre que te importa que a la persona le vaya bien.',
      [
        ['¿Qué combina el buen feedback?', ['Amabilidad o exigencia, según el caso', 'Preocuparte por la persona y ser directo', 'Críticas y premios en partes iguales'], 1, 'Te importa la persona y por eso le dices la verdad.'],
        ['¿Por qué callar un problema no es realmente amable?', ['Porque es ilegal', 'Porque deja a la persona sin información para mejorar', 'Porque siempre se descubre'], 1, 'Le quita la oportunidad de corregir.'],
      ]),
      M(1, 'El hábito de preguntar', 12, [
        'Cuando alguien trae un problema, el impulso es resolverlo. Funciona a corto plazo, pero enseña que todo debe pasar por ti y te llena de problemas ajenos.',
        'Preguntar más y aconsejar menos cambia eso. Unas pocas preguntas abiertas —qué tienes en mente, qué más, cuál es el verdadero reto, qué quieres lograr— ayudan a la persona a pensar por sí misma.',
        'Es un hábito que cuesta, porque dar la respuesta se siente útil. Empieza por una regla simple: antes de aconsejar, haz al menos dos preguntas y escucha la respuesta completa.',
      ], { id: 'coaching', foco: 'Busca las siete preguntas y cómo evitar caer en dar consejos demasiado pronto.' },
      'En tu próxima conversación donde alguien te traiga un problema, haz al menos dos preguntas antes de aconsejar. Escribe qué preguntas usaste y qué solución propuso la persona.',
      [
        ['¿Qué efecto tiene resolver siempre los problemas que te traen?', ['El equipo aprende más rápido', 'Todo empieza a depender de ti', 'Se reducen los problemas'], 1, 'Enseña que todo debe pasar por ti.'],
        ['¿Cuál es una buena regla para empezar el hábito de preguntar?', ['No dar nunca consejos', 'Hacer al menos dos preguntas antes de aconsejar', 'Responder solo por escrito'], 1, 'Una regla simple facilita el cambio.'],
      ]),
      M(2, 'Motivación y conversaciones de desarrollo', 12, [
        'Para el trabajo que requiere pensar, los premios y castigos no bastan. Lo que más motiva es tener cierta autonomía, sentir que mejoras en algo y saber para qué sirve tu trabajo.',
        'Las conversaciones de desarrollo conectan esos motores con el futuro de cada persona. Pregunta adónde quiere llegar, qué le entusiasma y qué le gustaría aprender, y busca oportunidades reales para practicarlo.',
        'No hace falta prometer ascensos. Un proyecto nuevo, liderar una reunión o enseñar algo a otros pueden ser pasos de crecimiento. Lo importante es que la persona vea que su desarrollo te importa.',
      ], { id: 'drive', foco: 'Busca por qué los premios condicionados pueden empeorar el trabajo creativo y qué funciona mejor.' },
      'Elige a una persona de tu equipo. Escribe lo que sabes de sus aspiraciones y lo que no sabes. Prepara tres preguntas para tu próxima conversación de desarrollo con ella.',
      [
        ['¿Qué motiva más en el trabajo que requiere pensar?', ['Solo el salario', 'Autonomía, mejorar en algo y propósito', 'La supervisión cercana'], 1, 'Son los tres motores de la motivación.'],
        ['¿Qué puede ser un paso de desarrollo sin prometer ascensos?', ['Nada, solo el ascenso cuenta', 'Liderar un proyecto o enseñar algo a otros', 'Más horas de trabajo'], 1, 'Los retos nuevos también desarrollan.'],
      ]),
      M(3, 'Una cultura donde todos crecen', 12, [
        'En los mejores equipos el feedback no depende del jefe: fluye en todas direcciones. Eso no pasa solo; se construye con rituales y con el ejemplo de quien lidera.',
        'Un ritual sencillo es el repaso al cerrar un proyecto: qué salió bien, qué mejorar y qué haremos distinto. Otro es pedir feedback sobre tu propio liderazgo y mostrar qué cambiaste.',
        'La mentalidad del equipo también importa. Si los errores se tratan como aprendizaje y el esfuerzo se reconoce, la gente se atreve a pedir ayuda, a intentar cosas nuevas y a enseñar a otros.',
      ], { id: 'mindset', foco: 'Busca lo que dice sobre los líderes y las organizaciones con mentalidad de crecimiento.' },
      'Diseña un ritual de feedback para tu equipo: cuándo se hará, qué preguntas tendrá y cómo empezarás tú dando el ejemplo.',
      [
        ['¿Cómo se construye una cultura de feedback?', ['Con un buzón anónimo', 'Con rituales regulares y el ejemplo del líder', 'Con evaluaciones más largas'], 1, 'Rituales y ejemplo la normalizan.'],
        ['¿Qué tres preguntas tiene un buen repaso al cerrar un proyecto?', ['Quién falló, por qué y qué sanción', 'Qué salió bien, qué mejorar y qué haremos distinto', 'Cuánto costó, cuánto tardó y quién lo aprobó'], 1, 'Se centra en aprender, no en culpar.'],
      ]),
    ],
  },
  decisiones: {
    name: 'Decisiones y resolución de problemas', intro: 'Cómo piensa tu mente al decidir, cómo evitar sus trampas y cómo decidir en equipo.',
    modules: [
      M(0, 'Cómo decide tu mente', 12, [
        'Tu mente tiene dos formas de pensar. Una es rápida, automática e intuitiva: la que usas para casi todo. La otra es lenta, deliberada y cansada: la que usas para calcular o analizar.',
        'La forma rápida es útil, pero comete errores predecibles. Nos anclamos al primer número que escuchamos, juzgamos por lo que recordamos con facilidad y tememos más perder que ganar.',
        'No se trata de desconfiar de toda intuición, sino de saber cuándo frenar. En decisiones importantes, haz una pausa y pregúntate qué datos tienes, qué estás suponiendo y qué opinaría alguien que no está de acuerdo.',
      ], { id: 'pensar', foco: 'Busca la diferencia entre los dos sistemas de pensamiento y los sesgos de anclaje y disponibilidad.' },
      'Recuerda una decisión de trabajo reciente que salió mal. Escribe qué sesgo pudo influir (anclaje, lo que recordabas fácil, miedo a perder) y qué harías distinto.',
      [
        ['¿Qué es el sesgo de anclaje?', ['Decidir siempre lo mismo', 'Dejarse influir demasiado por el primer dato que se escucha', 'Evitar decidir'], 1, 'El primer número condiciona los siguientes.'],
        ['En una decisión importante, ¿qué conviene?', ['Confiar siempre en la intuición', 'Hacer una pausa para revisar datos y supuestos', 'Delegarla siempre'], 1, 'Frenar ayuda a corregir los errores de la intuición.'],
      ]),
      M(1, 'Un proceso para decidir mejor', 12, [
        'Las malas decisiones suelen tener un patrón: pocas opciones, información que solo confirma lo que ya pensábamos, emociones del momento y exceso de confianza en cómo saldrán las cosas.',
        'Un buen proceso contrarresta cada trampa. Amplía las opciones: si estás entre «sí o no», busca una tercera vía. Pon a prueba tus supuestos buscando datos que te contradigan.',
        'Después toma distancia: piensa qué le aconsejarías a otra persona o qué pensarás de esto en unos meses. Y prepárate para equivocarte: define qué señal te diría que hay que corregir el rumbo.',
      ], { id: 'decidete', foco: 'Busca los cuatro pasos para contrarrestar los sesgos: ampliar opciones, probar supuestos, tomar distancia y prepararse para fallar.' },
      'Toma una decisión que tengas pendiente. Escribe al menos tres opciones, un dato que podría contradecir tu favorita y qué señal te diría que te equivocaste.',
      [
        ['¿Qué conviene hacer si una decisión se plantea como «sí o no»?', ['Elegir rápido', 'Buscar más opciones', 'Esperar a que se resuelva sola'], 1, 'Los dilemas cerrados esconden alternativas.'],
        ['¿Para qué sirve definir una señal de alerta antes de decidir?', ['Para culpar a alguien si falla', 'Para saber cuándo corregir el rumbo', 'Para retrasar la decisión'], 1, 'Prepararte para equivocarte reduce el daño.'],
      ]),
      M(2, 'Diagnóstico antes que soluciones', 12, [
        'Bajo presión, la tentación es saltar a la solución. Pero muchas soluciones fallan porque atacan el síntoma y no la causa. El tiempo que pasas entendiendo el problema se recupera después.',
        'Un buen diagnóstico describe qué está pasando con datos, distingue lo importante de lo urgente e identifica el punto donde un esfuerzo concentrado tendría más efecto.',
        'Con un diagnóstico claro, elegir es más fácil y también decir que no a lo que no ayuda. Una decisión coherente concentra recursos en pocas acciones que se apoyan entre sí, en lugar de repartirlos en todo.',
      ], { id: 'rumelt', foco: 'Busca la idea del núcleo de una buena estrategia: diagnóstico, política guía y acciones coherentes.' },
      'Toma un problema difícil de tu área. Escribe el diagnóstico en tres frases: qué pasa, por qué pasa y dónde está el punto clave para actuar.',
      [
        ['¿Por qué fallan muchas soluciones?', ['Porque son caras', 'Porque atacan el síntoma y no la causa', 'Porque se aplican rápido'], 1, 'Sin diagnóstico, se trata el síntoma.'],
        ['¿Qué caracteriza a una buena decisión estratégica?', ['Hacer un poco de todo', 'Concentrar recursos en pocas acciones coherentes', 'Seguir lo que hacen otros'], 1, 'Elegir es también decir que no.'],
      ]),
      M(3, 'Decidir en equipo y aprender de cada decisión', 12, [
        'Las decisiones de grupo pueden ser mejores que las individuales, o mucho peores. Mejoran cuando se escuchan perspectivas distintas; empeoran cuando todos repiten lo que dice el jefe.',
        'Para decidir bien en equipo, aclara al inicio cómo se va a decidir, pide opiniones antes de dar la tuya y asigna a alguien para que defienda la postura contraria. Después, comunica la decisión y su porqué.',
        'Por último, convierte cada decisión importante en aprendizaje. Anota qué sabías y qué esperabas; en unos meses, revisa el proceso, no solo el resultado. Así mejoras tu criterio y el de tu equipo.',
      ], { id: 'pensar', foco: 'Busca lo que dice sobre el exceso de confianza en los expertos y sobre revisar las decisiones sin dejarse llevar por el resultado.' },
      'Diseña cómo decidirás en tu próxima reunión de equipo: quién decide, en qué orden opinarán y quién defenderá la postura contraria.',
      [
        ['¿Cuándo empeoran las decisiones de grupo?', ['Cuando hay desacuerdo', 'Cuando todos repiten la opinión del jefe', 'Cuando se discuten mucho'], 1, 'Se pierde la ventaja de las perspectivas distintas.'],
        ['¿Qué conviene revisar de una decisión pasada?', ['Solo si salió bien', 'El proceso: qué sabías y qué esperabas', 'Quién la propuso'], 1, 'El resultado depende también del azar.'],
      ]),
    ],
  },
  ejecucion: {
    name: 'Prioridades y ejecución', intro: 'Lo importante antes que lo urgente, metas medibles, concentración y equipos que cumplen.',
    modules: [
      M(0, 'Primero lo primero', 12, [
        'Estar ocupado no es lo mismo que avanzar. Gran parte del día se va en lo urgente: correos, llamadas, imprevistos. Lo importante pero no urgente —planificar, formar al equipo, mejorar procesos— queda para «cuando haya tiempo».',
        'Ese tiempo nunca llega solo: hay que reservarlo. Planificar la semana empezando por lo importante, y no por lo que llegó al correo, cambia de dónde sale tu energía.',
        'Una pregunta útil cada lunes: si esta semana solo pudiera lograr tres cosas, ¿cuáles harían más diferencia? Agenda tiempo para ellas antes que para cualquier otra cosa.',
      ], { id: 'habitos7', foco: 'Busca el hábito de poner primero lo primero y la matriz de lo urgente y lo importante.' },
      'Revisa tu agenda de la semana pasada. Clasifica cómo usaste el tiempo: urgente e importante, importante no urgente, urgente no importante y ninguna. Escribe un cambio para esta semana.',
      [
        ['¿Qué tipo de trabajo suele quedar sin hacer?', ['Lo urgente', 'Lo importante pero no urgente', 'Los correos'], 1, 'Como no presiona, se pospone.'],
        ['¿Cómo se protege lo importante?', ['Esperando tiempo libre', 'Reservando tiempo en la agenda antes que para lo demás', 'Trabajando más horas'], 1, 'Hay que agendarlo primero.'],
      ]),
      M(1, 'Objetivos y resultados clave', 12, [
        'Un equipo sin metas claras trabaja mucho en direcciones distintas. Los objetivos y resultados clave (OKR) son una forma simple de enfocarse: un objetivo dice qué queremos lograr y los resultados clave, cómo sabremos que lo logramos.',
        'Los resultados clave deben ser medibles: tienen un número y una fecha. «Mejorar la atención» es un deseo; «bajar el tiempo de respuesta de 10 a 5 días en el trimestre» es un resultado clave.',
        'Funcionan si son pocos, visibles para todos y se revisan con frecuencia. La conversación semanal sobre cómo vamos importa tanto como haberlos escrito.',
      ], { id: 'mide', foco: 'Busca cómo se redactan los objetivos y los resultados clave, y por qué conviene que sean pocos y visibles.' },
      'Escribe un objetivo para tu área en el próximo trimestre y tres resultados clave medibles, con número de partida, meta y fecha.',
      [
        ['¿Qué responde un resultado clave?', ['Qué queremos lograr', 'Cómo sabremos que lo logramos, con un número', 'Quién es el responsable'], 1, 'Es el indicador medible del objetivo.'],
        ['¿Qué hace funcionar a los OKR?', ['Tener muchos', 'Que sean pocos, visibles y revisados con frecuencia', 'Que los defina solo el jefe'], 1, 'Enfoque, alineación y seguimiento.'],
      ]),
      M(2, 'Concentración en un mundo de interrupciones', 12, [
        'El trabajo que más valor aporta —analizar, escribir, diseñar, resolver problemas complejos— necesita concentración sostenida. Y cada interrupción cuesta: retomar el hilo puede tomar varios minutos.',
        'La concentración es como un músculo: se entrena. Bloques de 60 a 90 minutos sin correo ni teléfono, a la misma hora y en el mismo lugar, vuelven más fácil entrar en ese estado.',
        'También hay que reducir el trabajo superficial: agrupar correos y mensajes en momentos fijos, decir que no a reuniones sin propósito y avisar al equipo cuándo estás disponible.',
      ], { id: 'centrate', foco: 'Busca la diferencia entre trabajo profundo y superficial, y las estrategias para programar el trabajo profundo.' },
      'Diseña tu semana de concentración: en qué días y horas harás bloques sin interrupciones, qué harás con el correo y cómo avisarás a tu equipo.',
      [
        ['¿Por qué cuestan tanto las interrupciones?', ['Porque son largas', 'Porque retomar la concentración toma tiempo', 'Porque siempre son urgentes'], 1, 'El costo está en volver a concentrarse.'],
        ['¿Qué ayuda a entrar en concentración profunda?', ['Revisar el correo cada pocos minutos', 'Bloques fijos sin interrupciones, con un ritual', 'Hacer varias tareas a la vez'], 1, 'La rutina facilita entrar en ese estado.'],
      ]),
      M(3, 'Sistemas que hacen cumplir al equipo', 12, [
        'Un equipo que cumple no depende del esfuerzo heroico de unos pocos: tiene sistemas. Metas claras, indicadores visibles, reuniones de seguimiento cortas y procesos que se mejoran poco a poco.',
        'Las pequeñas mejoras constantes acumulan grandes resultados. Revisar cada mes un proceso que genera quejas o retrasos, y quitarle un paso que no aporta, cambia mucho en un año.',
        'Tu papel es diseñar y cuidar esos sistemas, no ejecutarlo todo. Cuando algo falla repetidamente, pregunta primero qué en el proceso lo permite, antes de buscar quién lo hizo.',
      ], { id: 'atomicos', foco: 'Busca la idea de que mejorar un poco cada día se acumula, y que los sistemas pesan más que las metas.' },
      'Elige un proceso de tu equipo que genere retrasos. Escribe sus pasos actuales, marca uno que no aporta valor y propón cómo eliminarlo o simplificarlo.',
      [
        ['¿De qué depende un equipo que cumple de forma constante?', ['Del esfuerzo heroico de unos pocos', 'De sistemas claros: metas, indicadores y procesos', 'De la presión del jefe'], 1, 'Los sistemas sostienen el cumplimiento.'],
        ['Cuando un error se repite, ¿qué conviene preguntar primero?', ['¿Quién fue?', '¿Qué en el proceso lo permite?', '¿Cuánto costó?'], 1, 'La mayoría de los errores repetidos vienen del proceso.'],
      ]),
    ],
  },
  emociones: {
    name: 'Inteligencia emocional y conflictos', intro: 'Conocerte, regularte, entender a otros, manejar conflictos y crear equipos donde se puede hablar sin miedo.',
    modules: [
      M(0, 'Conocerte y regularte', 12, [
        'La inteligencia emocional empieza por darte cuenta de lo que sientes mientras lo sientes. Quien no reconoce su enojo o su miedo suele actuar movido por ellos sin saberlo.',
        'Ante una emoción intensa, el cuerpo reacciona antes que el juicio: el corazón se acelera y la respuesta sale sola. Una pausa breve —respirar, contar, posponer la respuesta— devuelve el control.',
        'Regularte no es reprimir. Es elegir cómo expresar lo que sientes de una forma que ayude, en el momento adecuado y con la persona adecuada.',
      ], { id: 'ie', foco: 'Busca los componentes de la inteligencia emocional y la idea del «secuestro» emocional.' },
      'Durante una semana, anota cada vez que una situación de trabajo te altere: qué pasó, qué sentiste, qué hiciste y qué harías distinto con una pausa.',
      [
        ['¿Por dónde empieza la inteligencia emocional?', ['Por controlar a los demás', 'Por reconocer lo que sientes mientras lo sientes', 'Por no sentir emociones'], 1, 'La autoconciencia es la base.'],
        ['¿Qué significa regular una emoción?', ['Reprimirla siempre', 'Elegir cómo y cuándo expresarla para que ayude', 'Expresarla de inmediato'], 1, 'Regular es elegir, no esconder.'],
      ]),
      M(1, 'Empatía y estilos de conflicto', 12, [
        'La empatía es entender cómo ve una situación la otra persona, aunque no estés de acuerdo. Te permite hablarle de forma que pueda escucharte y proponer soluciones que tengan en cuenta lo que le importa.',
        'Ante un conflicto, cada persona tiende a un estilo: competir, ceder, evitar, buscar un punto medio o colaborar. Todos sirven en algún momento; el problema es usar siempre el mismo.',
        'Cuando importan tanto el resultado como la relación, conviene colaborar: entender los intereses de ambos y buscar una solución que funcione para los dos. Toma más tiempo, pero dura más.',
      ], { id: 'cruciales', foco: 'Busca cómo mantener el diálogo cuando las emociones están altas y cómo reconocer cuándo alguien calla o ataca.' },
      'Identifica tu estilo habitual ante los conflictos en el trabajo. Escribe una situación en que te ayudó y otra en que te jugó en contra.',
      [
        ['¿Qué es la empatía en el trabajo?', ['Estar siempre de acuerdo', 'Entender cómo ve la situación el otro', 'Evitar los conflictos'], 1, 'Se puede entender sin ceder.'],
        ['¿Cuándo conviene colaborar en un conflicto?', ['Siempre', 'Cuando importan el resultado y la relación', 'Nunca, toma mucho tiempo'], 1, 'Colaborar cuida ambas cosas.'],
      ]),
      M(2, 'Mediar y mantener la calma', 12, [
        'Cuando dos personas de tu equipo chocan, tu tarea no es decidir quién tiene razón. Es ayudarlas a entenderse y a acordar cómo seguir trabajando juntas.',
        'Un buen proceso: hablar primero con cada una por separado, después reunirlas con reglas claras (escuchar sin interrumpir, hablar de hechos) y cerrar con acuerdos concretos y una fecha de revisión.',
        'En momentos de crisis, tu estado emocional se contagia. Hablar más despacio, con frases cortas, y centrarte en el siguiente paso da seguridad al equipo y mejora las decisiones de todos.',
      ], { id: 'lideres-comen', foco: 'Busca cómo el líder protege al equipo en momentos difíciles y por qué eso genera confianza.' },
      'Piensa en un roce entre dos personas de tu equipo (o con quien trabajas). Escribe cómo prepararías la conversación con cada una por separado y qué reglas pondrías al reunirlas.',
      [
        ['Al mediar un conflicto, ¿qué conviene hacer primero?', ['Reunir a ambas de inmediato', 'Hablar con cada una por separado', 'Decidir quién tiene razón'], 1, 'Escuchar por separado baja la tensión.'],
        ['En una crisis, ¿qué transmite seguridad?', ['La urgencia', 'Calma y un siguiente paso claro', 'Buscar culpables'], 1, 'La calma se contagia.'],
      ]),
      M(3, 'Seguridad psicológica', 15, [
        'Un equipo aprende y mejora cuando sus miembros pueden decir «no sé», «me equivoqué» o «creo que esto no va a funcionar» sin miedo a quedar mal. Eso se llama seguridad psicológica.',
        'No significa ser complaciente ni bajar las exigencias. Los mejores equipos combinan estándares altos con un ambiente donde hablar es seguro. Sin lo segundo, la gente calla los problemas hasta que es tarde.',
        'El líder la construye con tres conductas: explicar por qué la opinión de todos importa, invitar de forma activa a hablar (preguntar «¿qué estamos pasando por alto?») y responder bien cuando alguien trae una mala noticia.',
      ], { id: 'sinmiedo', foco: 'Busca qué es y qué no es la seguridad psicológica, y las tres conductas del líder para construirla.' },
      'Escribe tres situaciones recientes en que alguien de tu equipo pudo haber callado algo. Para cada una, define qué harás distinto para que la próxima vez se atreva a hablar.',
      [
        ['¿Qué es la seguridad psicológica?', ['Que nadie critique a nadie', 'Poder admitir errores y dar opiniones sin miedo', 'Tener empleo estable'], 1, 'Es poder hablar sin miedo a quedar mal.'],
        ['¿La seguridad psicológica implica bajar las exigencias?', ['Sí, para que nadie se sienta mal', 'No: se combina con estándares altos', 'Solo en momentos de crisis'], 1, 'Los mejores equipos tienen ambas cosas.'],
      ]),
    ],
  },
  influencia: {
    name: 'Influencia y negociación', intro: 'Ganar apoyo sin depender del cargo, negociar acuerdos que funcionen para ambos y construir relaciones duraderas.',
    modules: [
      M(0, 'Influir con ética', 12, [
        'Gran parte del trabajo depende de personas que no te reportan. Para conseguir su apoyo necesitas influencia, que se basa en la confianza, en la relación y en mostrar cómo tu propuesta les ayuda.',
        'Hay principios que hacen que la gente diga que sí: devolvemos los favores, queremos ser coherentes con lo que ya dijimos, nos fijamos en lo que hacen otros, escuchamos a quien nos cae bien o sabe del tema y valoramos lo escaso.',
        'Conocerlos sirve para dos cosas: usarlos con honestidad para construir acuerdos y darte cuenta cuando alguien los usa para presionarte.',
      ], { id: 'influencia', foco: 'Busca los principios de la persuasión y los ejemplos de cómo se usan con y sin ética.' },
      'Piensa en alguien de otra área cuyo apoyo necesitas. Escribe qué le importa, cómo tu propuesta le ayuda y qué podrías ofrecerle primero sin pedir nada a cambio.',
      [
        ['¿Qué es el principio de reciprocidad?', ['Tratar a todos igual', 'La tendencia a devolver lo que recibimos', 'Negociar siempre a medias'], 1, 'Quien recibe tiende a devolver.'],
        ['¿Para qué sirve conocer los principios de la persuasión?', ['Para manipular', 'Para construir acuerdos con honestidad y detectar presiones', 'Para ganar todas las discusiones'], 1, 'Sirven en ambas direcciones.'],
      ]),
      M(1, 'Negociar por intereses', 15, [
        'La mayoría negocia sobre posiciones: cada uno pide algo y se cede hasta un punto medio. Así se dejan oportunidades en la mesa y a menudo se dañan las relaciones.',
        'Negociar por intereses es preguntar por el porqué detrás de cada petición. Dos personas que piden lo mismo por razones distintas pueden encontrar una solución que satisfaga a ambas.',
        'Otras claves: separar a la persona del problema, inventar varias opciones antes de decidir y acordar criterios objetivos (una norma, un precio de referencia, un dato) para elegir entre ellas.',
      ], { id: 'obtenga', foco: 'Busca los cuatro principios de la negociación basada en intereses.' },
      'Piensa en una negociación de trabajo próxima (un plazo, recursos, prioridades). Escribe tu posición, tu interés real, el posible interés del otro y dos opciones que cubran a ambos.',
      [
        ['¿Qué diferencia una posición de un interés?', ['No hay diferencia', 'La posición es lo que pides; el interés, por qué lo pides', 'El interés es siempre económico'], 1, 'Conocer el porqué abre opciones.'],
        ['¿Para qué sirven los criterios objetivos en una negociación?', ['Para presionar al otro', 'Para elegir entre opciones de forma justa', 'Para alargar la negociación'], 1, 'Quitan el pulso de voluntades.'],
      ]),
      M(2, 'Tu alternativa y la resistencia', 12, [
        'Antes de negociar, conoce tu mejor alternativa si no hay acuerdo. Esa alternativa marca tu límite real: no aceptes nada peor. Y mejorarla antes de sentarte te da más tranquilidad.',
        'También conviene pensar en la alternativa del otro. Si es débil, tienes más margen; si es fuerte, necesitarás una propuesta más atractiva.',
        'Ante la resistencia a una idea, la reacción natural es defenderla con más argumentos. Funciona mejor preguntar qué preocupa: detrás de cada objeción hay un miedo o una necesidad que, atendida, convierte a un opositor en aliado.',
      ], { id: 'obtenga', foco: 'Busca qué es la mejor alternativa a un acuerdo negociado y cómo usarla.' },
      'Para una negociación o propuesta que tengas pendiente, escribe tu mejor alternativa si no hay acuerdo, la del otro y la objeción más probable con la preocupación que podría haber detrás.',
      [
        ['¿Para qué sirve conocer tu mejor alternativa sin acuerdo?', ['Para amenazar', 'Para saber tu límite real', 'Para evitar negociar'], 1, 'Te dice qué no aceptar.'],
        ['Ante una objeción, ¿qué conviene hacer primero?', ['Rebatirla', 'Preguntar qué preocupa detrás', 'Ignorarla'], 1, 'Atender la preocupación desactiva la resistencia.'],
      ]),
      M(3, 'Red, reputación y visibilidad', 12, [
        'La influencia a largo plazo descansa en tu red de relaciones y en tu reputación. Las oportunidades y los apoyos llegan a través de personas que te conocen y confían en ti.',
        'Una red se construye dando: compartir información útil, presentar a personas que se pueden ayudar, reconocer públicamente el trabajo ajeno. Hazlo de forma constante, antes de necesitar nada.',
        'Tu reputación también depende de que tus resultados se conozcan. Compartirlos con datos y dando crédito a tu equipo no es presumir: es ayudar a que el buen trabajo abra puertas, para ti y para ellos.',
      ], { id: '21leyes', foco: 'Busca las leyes sobre el respeto, la conexión con las personas y la confianza como base del liderazgo.' },
      'Escribe diez personas clave para tu trabajo, dentro y fuera de tu institución. Marca las tres con quienes llevas más tiempo sin hablar y escribe qué podrías ofrecerles.',
      [
        ['¿Cómo se construye una red profesional?', ['Pidiendo favores cuando se necesitan', 'Dando de forma constante, antes de necesitar', 'Asistiendo a muchos eventos'], 1, 'La red crece cuando aportas.'],
        ['¿Cuál es una forma sana de dar visibilidad a tus resultados?', ['Atribuirte el trabajo del equipo', 'Compartirlos con datos y dando crédito al equipo', 'Hablar de lo ocupada que estás'], 1, 'Construye reputación sin dañar al equipo.'],
      ]),
    ],
  },
  estrategia: {
    name: 'Estrategia y cambio', intro: 'Pensar más allá del día a día, formular una estrategia real y liderar a las personas a través del cambio.',
    modules: [
      M(0, 'Empezar por el propósito', 12, [
        'Las organizaciones y los equipos que inspiran saben por qué existen. Su propósito guía lo que hacen y cómo lo hacen, y les ayuda a decir que no a lo que no encaja.',
        'Conectar tu trabajo con la estrategia de tu institución da sentido a las tareas y criterio para priorizar. Cuando sabes a qué objetivo contribuye tu área, es más fácil decidir qué va primero.',
        'Pensar estratégicamente requiere tiempo protegido. Reserva una hora a la semana para levantar la vista: qué está cambiando, qué riesgos vienen y qué oportunidades estás dejando pasar.',
      ], { id: 'porque', foco: 'Busca por qué las organizaciones que empiezan por el porqué generan más compromiso.' },
      'Escribe el propósito de tu área en una frase y luego tres actividades que hoy hacen y que no contribuyen a ese propósito. ¿Qué harías con ellas?',
      [
        ['¿Para qué sirve tener claro el propósito de un equipo?', ['Para el sitio web', 'Para guiar decisiones y saber a qué decir que no', 'Para la evaluación anual'], 1, 'Es un filtro para decidir.'],
        ['¿Qué necesita el pensamiento estratégico?', ['Más reuniones', 'Tiempo protegido para mirar más allá del día a día', 'Un plan de diez años'], 1, 'Pensar en el futuro requiere tiempo reservado.'],
      ]),
      M(1, 'Estrategia real, no lista de deseos', 15, [
        'Muchas «estrategias» son en realidad listas de metas o frases inspiradoras. Una estrategia real empieza por un diagnóstico honesto del reto principal: qué está frenando el avance.',
        'Después define una política que guía: el enfoque general para superar ese reto. Y por último, un conjunto de acciones coherentes que se refuerzan entre sí y concentran los recursos donde más rinden.',
        'Lo más difícil de la estrategia es elegir. Hacer un poco de todo es la forma más segura de no lograr nada. Una buena estrategia dice con claridad qué no vamos a hacer.',
      ], { id: 'rumelt', foco: 'Busca las señales de una mala estrategia (palabrería, metas confundidas con estrategia) y el núcleo de una buena.' },
      'Escribe la estrategia de tu área en tres partes: el reto principal (diagnóstico), el enfoque para superarlo y tres acciones coherentes. Agrega una cosa que dejarían de hacer.',
      [
        ['¿Cuáles son las tres partes del núcleo de una buena estrategia?', ['Visión, misión y valores', 'Diagnóstico, política guía y acciones coherentes', 'Metas, presupuesto y cronograma'], 1, 'Esas tres partes forman el núcleo.'],
        ['¿Qué es lo más difícil de una estrategia?', ['Escribirla', 'Elegir y decir qué no se hará', 'Presentarla'], 1, 'Hacer de todo es no elegir.'],
      ]),
      M(2, 'Liderar el cambio paso a paso', 15, [
        'La mayoría de los cambios fracasan por razones previsibles: no se creó urgencia, no hubo un grupo fuerte que lo impulsara, la visión no se comunicó lo suficiente o se declaró la victoria demasiado pronto.',
        'Un cambio exitoso suele seguir una secuencia: crear sentido de urgencia, formar una coalición que guíe, definir y comunicar una visión, quitar obstáculos, lograr victorias tempranas, consolidarlas y anclar el cambio en la cultura.',
        'A lo largo del camino, las personas pasan por etapas emocionales: negación, resistencia, exploración y compromiso. Acompañar a cada una según su etapa es tan importante como el plan.',
      ], { id: 'kotter', foco: 'Busca los ocho pasos del cambio y los errores más comunes que lo hacen fracasar.' },
      'Toma un cambio que estés impulsando (o que viene). Escribe en qué paso de la secuencia está, qué falta para el siguiente y una victoria temprana posible en el próximo mes.',
      [
        ['¿Cuál suele ser el primer paso para liderar un cambio?', ['Cambiar la estructura', 'Crear sentido de urgencia', 'Contratar consultores'], 1, 'Sin urgencia, nadie se mueve.'],
        ['¿Por qué es un error declarar la victoria demasiado pronto?', ['Porque desmotiva', 'Porque el cambio aún no está anclado y puede revertirse', 'Porque cuesta dinero'], 1, 'Hay que consolidar antes de celebrar.'],
      ]),
      M(3, 'Visión compartida y aprendizaje continuo', 12, [
        'Una visión impuesta se cumple a medias; una construida con el equipo se defiende. Involucrar a las personas en definir hacia dónde ir genera compromiso y mejores ideas.',
        'Las organizaciones que se adaptan mejor aprenden de forma continua: prueban en pequeño, miden, ajustan y comparten lo aprendido. Para eso, la gente tiene que poder decir lo que no funciona.',
        'Tu legado como líder estratégico no es un documento: es un equipo que entiende hacia dónde va, sabe adaptarse y sigue mejorando cuando tú ya no estás.',
      ], { id: 'sinmiedo', foco: 'Busca la relación entre la seguridad psicológica, el aprendizaje y la innovación.' },
      'Diseña un taller de 45 minutos con tu equipo para construir la visión de los próximos dos años: qué preguntas harás, cómo participarán todos y cómo resumirán el resultado.',
      [
        ['¿Por qué construir la visión con el equipo?', ['Para que el líder no tenga que pensar', 'Porque genera compromiso y mejores ideas', 'Porque es más rápido'], 1, 'Lo construido en conjunto se defiende en conjunto.'],
        ['¿Qué necesita una organización para aprender de forma continua?', ['Que nadie se equivoque', 'Probar en pequeño, medir y que se pueda hablar de lo que falla', 'Más normas'], 1, 'Sin poder hablar de lo que falla, no se aprende.'],
      ]),
    ],
  },
};

// Todos los módulos con su id «ruta:nivel».
export const MODULES = Object.entries(COURSES).flatMap(([track, c]) => c.modules.map((m) => ({ ...m, id: `${track}:${m.level}`, track })));
export const MODULE = Object.fromEntries(MODULES.map((m) => [m.id, m]));
