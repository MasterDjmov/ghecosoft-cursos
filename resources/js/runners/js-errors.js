// Los errores de JavaScript en criollo (D115): el mensaje del navegador se deja entre paréntesis, para que el alumno
// aprenda a leerlo, y arriba va qué quiere decir. Las criaturas son las del bestiario de la Feria
// (historias/javascript.md § 8).

const RUNTIME = [
    // Node (D142): los errores de un servidor. Van antes que los generales.
    [/^require is not defined$/, 'esqueleto', 'Acá los módulos se cargan con import, no con require: import express from \'express\'.'],
    [/^(document|window|alert|prompt|confirm|localStorage|sessionStorage) is not defined$/, 'esqueleto', '«$1» es del navegador: en Node no existe, porque no hay ninguna página.'],
    [/^listen EADDRINUSE.*:(\d+)$/, 'ogro', 'El puerto $1 ya está ocupado: hay otro servidor escuchando ahí (¿llamaste dos veces a listen?).'],
    [/^Cannot set headers after they are sent/, 'troll', 'Ese pedido ya tenía su respuesta y quisiste contestar otra vez: cada pedido se contesta una sola vez. ¿Falta un return antes de res.json(…)?'],
    [/^secretOrPrivateKey must have a value$/, 'goblin', 'Falta el secreto para firmar el pase: ¿está JWT_SECRET en el .env?'],
    [/^Access denied for user '(.*?)'/, 'goblin', 'La base no dejó entrar al usuario «$1»: revisá DB_USER y DB_PASS en el .env.'],
    [/^Unknown database '(.+)'$/, 'goblin', 'No existe la base «$1»: revisá DB_DATABASE en el .env.'],
    [/^Table '.*?\.(.+)' doesn't exist$/, 'esqueleto', 'No existe la tabla «$1»: revisá el nombre.'],
    [/^Unknown column '(.+)' in '(.+)'$/, 'esqueleto', 'No existe la columna «$1» en esa consulta: revisá el nombre.'],
    [/^You have an error in your SQL syntax.* near '([\s\S]*)' at line/, 'slime', 'La consulta SQL está mal escrita cerca de «$1».'],
    [/^Bind parameters must not contain undefined/, 'troll', 'Uno de los valores de la consulta es undefined: ¿el nombre del campo está bien escrito? ¿Falta express.json()?'],
    [/^Duplicate entry '(.*)' for key/, 'orco', 'Ya hay una fila con «$1», y ese dato no se puede repetir.'],
    [/^Missing parameter name at/, 'slime', 'La ruta está mal escrita: en Express 5, el comodín lleva nombre (/*resto), no un * solo.'],
    [/^argument handler (must be|is required)/, 'goblin', 'A la ruta le falta la función que contesta, o le pasaste algo que no es una función.'],
    [/^fetch failed$/, 'troll', 'El pedido no llegó a ningún servidor: ¿está escuchando en ese puerto? (La caja no tiene internet.)'],
    [/^(.+) is not defined$/, 'esqueleto', '«$1» no existe: ¿está bien escrito (las mayúsculas cuentan)? ¿Lo declaraste con let o const?'],
    [/^Cannot access '(.+)' before initialization$/, 'esqueleto', 'Usaste «$1» antes del renglón donde lo declarás.'],
    [/^Assignment to constant variable\.$/, 'ogro', 'Quisiste cambiar una const: si el valor tiene que cambiar, declarala con let.'],
    [/^Cannot read properties of (undefined|null) \(reading '(.+)'\)$/, 'troll', 'Quisiste leer «.$2» de algo que es $1 (todavía no tiene valor, o no existe).'],
    [/^Cannot set properties of (undefined|null) \(setting '(.+)'\)$/, 'troll', 'Quisiste cambiar «.$2» de algo que es $1.'],
    [/^(.+) is not a function$/, 'esqueleto', '«$1» no es una función: no se puede llamar con ( ).'],
    [/^(.+) is not a constructor$/, 'esqueleto', '«$1» no es una clase: no se puede usar con new.'],
    [/^(.+) is not iterable/, 'orco', '«$1» no se puede recorrer con for…of ni desarmar con [ ] (no es un arreglo).'],
    [/^Class constructor (.+) cannot be invoked without 'new'$/, 'goblin', 'La clase «$1» se usa con new: new $1(…).'],
    [/^Maximum call stack size exceeded$/, 'troll', 'Una función se llama a sí misma sin fin (le falta el caso que corta).'],
    [/^Invalid array length$/, 'orco', 'El largo de un arreglo tiene que ser un número entero y positivo.'],
    [/^Unexpected token .* in JSON|is not valid JSON|^Unexpected end of JSON input/, 'slime', 'Ese texto no es un JSON válido (¿llegó cortado, o es texto común?).'],
    [/^Failed to fetch$/, 'troll', 'El pedido no salió: la caja no tiene internet. Pedile al Puerto: fetch(\'/puerto/…\').'],
    [/^Failed to execute 'querySelector'|is not a valid selector/, 'slime', 'El selector está mal escrito (¿falta el # de un id o el . de una clase?).'],
    [/^Cannot convert undefined or null to object$/, 'troll', 'Le pasaste undefined o null a algo que necesita un objeto.'],
    [/^Do not know how to serialize a BigInt$/, 'goblin', 'JSON no sabe guardar un BigInt: pasalo a texto antes.'],
    [/^Converting circular structure to JSON/, 'troll', 'El objeto se contiene a sí mismo: JSON no lo puede escribir.'],
    [/^Failed to resolve module specifier "?'?([^"']+)/, 'esqueleto', 'No hay ningún archivo «$1» en la caja: revisá el nombre (y que empiece con ./).'],
    [/does not provide an export named '?(.+?)'?$/, 'esqueleto', 'Ese archivo no exporta «$1»: revisá el nombre o agregale export.'],
    // React (D132): los errores que corta la pantalla.
    // React Native (D133): sin señal, el pedido no sale; el texto va siempre adentro de un <Text>.
    [/^Network request failed$/, 'goblin', 'No hay señal: el pedido no salió. Atajalo con try/catch (o .catch) y avisale a quien usa la app que se cortó la conexión.'],
    [/^Text strings must be rendered within a <Text> component\.(?: \(en un <(\w+)>: «(.*)»\))?/, 'goblin', 'En React Native, todo texto va adentro de un <Text>: «$2» quedó suelto en un <$1>. Envolvelo: <Text>$2</Text>.'],
    [/^Objects are not valid as a React child/, 'goblin', 'Quisiste mostrar un objeto entero en la pantalla: mostrá una propiedad ({heroe.nombre}) o recorrelo con map.'],
    [/^Element type is invalid/, 'esqueleto', 'Un componente que usás no existe: ¿lo exportaste (export default o export function) y lo importaste con el mismo nombre?'],
    [/^Too many re-renders/, 'troll', 'El componente cambia su estado mientras se dibuja y se vuelve a dibujar sin fin: el set… va adentro de un evento (onClick={() => …}) o de un useEffect.'],
    [/^Maximum update depth exceeded/, 'troll', 'Un efecto o un evento cambia el estado en cada dibujo y nunca para: revisá las dependencias del useEffect (el arreglo del final).'],
    [/^Rendered (more|fewer) hooks than/, 'troll', 'Un hook (useState, useEffect…) quedó adentro de un if, un for o después de un return: los hooks van siempre arriba de todo y en el mismo orden.'],
    [/^Invalid hook call/, 'esqueleto', 'Los hooks solo se llaman adentro de un componente (una función con mayúscula que devuelve JSX), arriba de todo.'],
    [/^Target container is not a DOM element|^createRoot\(\.\.\.\): Target container/, 'esqueleto', 'createRoot no encontró dónde dibujar: no hay ningún elemento con ese id en la página.'],
    [/may be used only in the context of a <Router> component/, 'esqueleto', 'Ese hook de rutas (useNavigate, useParams…) solo anda adentro de un <BrowserRouter> o un <MemoryRouter>.'],
    [/^A component suspended while responding to synchronous input/, 'troll', 'Un componente se quedó esperando datos sin un <Suspense> arriba que muestre algo mientras tanto.'],
    [/^Private field '(.+)' must be declared in an enclosing class$/, 'esqueleto', 'El campo privado «$1» se declara adentro de la clase antes de usarlo.'],
    [/^Cannot read private member/, 'esqueleto', 'Ese objeto no tiene ese campo privado (es de otra clase).'],
];

/**
 * @param {{name: string, message: string, line: number|null, thrown?: boolean, promise?: boolean}} error
 * @returns {string} lo que se muestra debajo de la salida
 */
export function explainError(error) {
    if (!error) return '';
    const where = error.line ? ` en la línea ${error.line}${error.file ? ` de ${error.file}` : ''}` : '';
    const original = error.thrown ? `throw ${error.message}` : `${error.name}: ${error.message}`;
    const intro = error.promise ? `Una promesa falló y nadie la atajó con catch${where}` : `Error${where}`;
    for (const [pattern, , text] of RUNTIME) {
        const found = String(error.message).match(pattern);
        if (found) return `✗ ${intro}: ${text.replace(/\$(\d)/g, (all, n) => found[Number(n)])}\n  (${original})`;
    }

    return `✗ ${intro}.\n  (${original})`;
}

/** La criatura del bestiario que trae ese error (para la tarjeta del error), o null. */
export function creatureFor(error) {
    if (!error) return null;
    if (error.name === 'SyntaxError') return 'slime';
    for (const [pattern, creature] of RUNTIME) if (pattern.test(String(error.message))) return creature;
    return error.name === 'TypeError' ? 'goblin' : null;
}

/** Los avisos de React (D132): no cortan la pantalla, pero algo está mal. Van a las notas, con su criatura. */
const REACT_WARNINGS = [
    [/^Each child in a list should have a unique "key" prop/, 'orco', 'Cada elemento de una lista necesita su key: <li key={item.id}>. Sin ella, React no sabe cuál es cuál cuando la lista cambia.'],
    [/^Encountered two children with the same key, `?(.+?)`?\./, 'orco', 'Dos elementos de la lista tienen la misma key («$1»): cada key tiene que ser única.'],
    [/^A component is changing an? (uncontrolled|controlled) input/, 'ogro', 'Un campo pasó de no tener value a tenerlo (o al revés): arrancá el estado con un texto vacío (useState(\'\')), no con undefined.'],
    [/^You provided a `(value|checked)` prop to a form field without an `onChange` handler/, 'ogro', 'El campo tiene $1 pero no onChange: así nadie puede escribir en él. Sumale onChange, o usá defaultValue.'],
    [/^Cannot update a component .* while rendering a different component/, 'troll', 'Un componente cambia el estado de otro mientras se dibuja: ese cambio va en un evento o en un useEffect.'],
    [/^Functions are not valid as a React child/, 'goblin', 'Pusiste una función donde va lo que se muestra: ¿te faltaron los paréntesis para llamarla, o querías <Componente />?'],
    [/^Invalid DOM property `(.+?)`. Did you mean `(.+?)`/, 'slime', 'En JSX no se escribe «$1»: se escribe «$2».'],
    [/^React does not recognize the `(.+?)` prop on a DOM element/, 'esqueleto', 'La etiqueta HTML no conoce la prop «$1»: las props propias van en tus componentes, no en un <div>.'],
    [/^React has detected a change in the order of Hooks/, 'troll', 'Los hooks (useState, useEffect…) se llamaron en otro orden que antes: van siempre arriba de todo, nunca adentro de un if, un for o después de un return.'],
    [/^The result of getSnapshot should be cached/, 'troll', 'Un selector devuelve un objeto o una lista nuevos cada vez (useStore((s) => ({ a: s.a, b: s.b }))): React cree que cambió y redibuja sin fin. Elegí un valor por selector, o envolvelo con useShallow.'],
    [/^Maximum update depth exceeded/, 'troll', 'Un efecto cambia el estado en cada dibujo y nunca para: revisá las dependencias del useEffect.'],
    [/^In HTML, (.+?) cannot be a (child|descendant) of (.+?)\./, 'orco', 'En HTML, $1 no puede ir adentro de $3.'],
];

export function explainReactWarning(text) {
    for (const [pattern, , explanation] of REACT_WARNINGS) {
        const found = String(text).match(pattern);
        if (found) return `Aviso de React: ${explanation.replace(/\$(\d)/g, (all, n) => found[Number(n)])}`;
    }

    return `Aviso de React: ${String(text).split('\n')[0]}`;
}

/** La criatura de un aviso de React, o null. */
export function creatureForWarning(text) {
    for (const [pattern, creature] of REACT_WARNINGS) if (pattern.test(String(text))) return creature;
    return null;
}
