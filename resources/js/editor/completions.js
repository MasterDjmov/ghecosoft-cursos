// Sugerencias del editor en las Herramientas (D120): palabras de cada lenguaje, estructuras que se completan solas
// (con Tab se salta al próximo hueco) y las palabras que ya están escritas en el programa. En las clases y las
// micro-misiones no se usan: ahí se aprende a escribirlas.
import { acceptCompletion, autocompletion, completeAnyWord, completeFromList, ifNotIn, snippetCompletion } from '@codemirror/autocomplete';
import { Prec } from '@codemirror/state';
import { keymap } from '@codemirror/view';

const NOT_IN = ['String', 'FormatString', 'StringLiteral', 'RawString', 'Comment', 'LineComment', 'BlockComment', 'TemplateString', 'CharLiteral'];

const words = (type, text) => text.trim().split(/\s+/).map((label) => ({ label, type }));
const snippets = (list) => list.map(([label, detail, template]) => snippetCompletion(template, { label, detail, type: 'keyword', boost: 2 }));

const C_LIKE = [['if', 'si…', 'if (${condicion}) {\n    ${}\n}'], ['else', 'si no…', 'else {\n    ${}\n}'], ['while', 'mientras…', 'while (${condicion}) {\n    ${}\n}']];
const C_FOR = ['for', 'repetir n veces', 'for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n    ${}\n}'];
const C_TYPES = 'int char float double long short unsigned void const struct return break continue switch case default sizeof';

const LISTS = {
    python: [
        ...snippets([
            ['for', 'repetir n veces', 'for ${i} in range(${n}):\n    ${}'],
            ['forin', 'recorrer una lista', 'for ${cosa} in ${lista}:\n    ${}'],
            ['if', 'si…', 'if ${condicion}:\n    ${}'],
            ['ifelse', 'si… si no…', 'if ${condicion}:\n    ${}\nelse:\n    '],
            ['while', 'mientras…', 'while ${condicion}:\n    ${}'],
            ['def', 'una función', 'def ${nombre}(${}):\n    '],
            ['class', 'una clase', 'class ${Nombre}:\n    def __init__(self${}):\n        '],
            ['try', 'atajar un error', 'try:\n    ${}\nexcept ${ValueError}:\n    '],
            ['print', 'mostrar', 'print(${})'],
            ['input', 'preguntar', 'input("${}")'],
        ]),
        ...words('function', 'len range int float str bool list dict set tuple sum min max abs round sorted reversed enumerate zip map filter open type isinstance'),
        ...words('method', 'append insert pop remove sort split join strip upper lower replace keys values items get format'),
    ],
    c: [
        ...snippets([
            ['main', 'el programa', '#include <stdio.h>\n\nint main(void) {\n    ${}\n    return 0;\n}'],
            C_FOR, ...C_LIKE,
            ['printf', 'mostrar', 'printf("${}\\n");'],
            ['scanf', 'leer un entero', 'scanf("%d", &${variable});'],
            ['include', 'una biblioteca', '#include <${stdio.h}>'],
        ]),
        ...words('keyword', C_TYPES),
        ...words('function', 'strlen strcpy strcmp strcat malloc calloc realloc free fopen fclose fgets fprintf fscanf sqrt pow abs rand srand'),
    ],
    cpp: [
        ...snippets([
            ['main', 'el programa', '#include <iostream>\nusing namespace std;\n\nint main() {\n    ${}\n    return 0;\n}'],
            C_FOR, ...C_LIKE,
            ['forin', 'recorrer una colección', 'for (const auto& ${cosa} : ${lista}) {\n    ${}\n}'],
            ['cout', 'mostrar', 'cout << ${} << endl;'],
            ['cin', 'leer', 'cin >> ${variable};'],
            ['class', 'una clase', 'class ${Nombre} {\npublic:\n    ${}\n};'],
            ['include', 'una biblioteca', '#include <${iostream}>'],
        ]),
        ...words('keyword', `${C_TYPES} bool auto class public private protected virtual override new delete nullptr this template typename namespace using true false`),
        ...words('type', 'string vector map set pair unique_ptr shared_ptr'),
        ...words('method', 'push_back pop_back size empty begin end at find insert erase'),
    ],
    java: [
        ...snippets([
            ['main', 'el método principal', 'public static void main(String[] args) {\n    ${}\n}'],
            ['sout', 'mostrar', 'System.out.println(${});'],
            ['scanner', 'leer del teclado', 'Scanner ${entrada} = new Scanner(System.in);'],
            C_FOR, ...C_LIKE,
            ['forin', 'recorrer una colección', 'for (${String} ${cosa} : ${lista}) {\n    ${}\n}'],
            ['class', 'una clase', 'public class ${Nombre} {\n    ${}\n}'],
        ]),
        ...words('keyword', 'public private protected static final abstract class interface extends implements new this super return void int long double float boolean char byte short true false null try catch finally throw throws import package'),
        ...words('type', 'String Integer Double Boolean ArrayList List HashMap Map Scanner Math Object'),
        ...words('method', 'length size add get set remove contains equals toString nextLine nextInt println printf'),
    ],
    csharp: [
        ...snippets([
            ['main', 'el método principal', 'static void Main()\n{\n    ${}\n}'],
            ['cw', 'mostrar', 'Console.WriteLine(${});'],
            ['cr', 'leer', 'Console.ReadLine()'],
            ['for', 'repetir n veces', 'for (int ${i} = 0; ${i} < ${n}; ${i}++)\n{\n    ${}\n}'],
            ['foreach', 'recorrer una colección', 'foreach (var ${cosa} in ${lista})\n{\n    ${}\n}'],
            ['if', 'si…', 'if (${condicion})\n{\n    ${}\n}'],
            ['while', 'mientras…', 'while (${condicion})\n{\n    ${}\n}'],
            ['class', 'una clase', 'class ${Nombre}\n{\n    ${}\n}'],
        ]),
        ...words('keyword', 'using namespace public private protected static void class struct interface new this base return int long double float decimal bool char string var true false null try catch finally throw get set'),
        ...words('type', 'Console Math List Dictionary String Convert File'),
        ...words('method', 'WriteLine Write ReadLine Parse ToString Add Remove Count Length Contains'),
    ],
    php: [
        ...snippets([
            ['echo', 'mostrar', 'echo ${};'],
            ['foreach', 'recorrer un arreglo', 'foreach ($${lista} as $${cosa}) {\n    ${}\n}'],
            ['for', 'repetir n veces', 'for ($${i} = 0; $${i} < ${n}; $${i}++) {\n    ${}\n}'],
            ['if', 'si…', 'if (${condicion}) {\n    ${}\n}'],
            ['while', 'mientras…', 'while (${condicion}) {\n    ${}\n}'],
            ['function', 'una función', 'function ${nombre}(${}) {\n    \n}'],
            ['class', 'una clase', 'class ${Nombre}\n{\n    ${}\n}'],
        ]),
        ...words('function', 'count strlen implode explode array_map array_filter array_keys array_values array_push in_array isset empty var_dump print_r str_replace strtoupper strtolower trim round json_encode json_decode file_put_contents file_get_contents'),
        ...words('keyword', 'return public private protected static new null true false try catch throw namespace use'),
    ],
    javascript: [
        ...snippets([
            ['log', 'mostrar', 'console.log(${});'],
            ['for', 'repetir n veces', 'for (let ${i} = 0; ${i} < ${n}; ${i}++) {\n    ${}\n}'],
            ['forof', 'recorrer una lista', 'for (const ${cosa} of ${lista}) {\n    ${}\n}'],
            ['if', 'si…', 'if (${condicion}) {\n    ${}\n}'],
            ['fn', 'una función flecha', 'const ${nombre} = (${}) => {\n    \n};'],
            ['fetch', 'pedirle algo al Puerto', "const ${respuesta} = await fetch('${/puerto/hola}');\nconst ${datos} = await ${respuesta}.json();"],
            ['click', 'cuando tocan un botón', "document.querySelector('${#boton}').addEventListener('click', () => {\n    ${}\n});"],
        ]),
        ...words('method', 'querySelector querySelectorAll addEventListener setTimeout setInterval clearInterval requestAnimationFrame map filter reduce forEach push includes join split'),
    ],
    // React (D132): los hooks y las piezas de un componente.
    react: [
        ...snippets([
            ['comp', 'un componente', 'export default function ${App}() {\n    return (\n        <div>\n            ${}\n        </div>\n    );\n}'],
            ['state', 'un estado (useState)', 'const [${valor}, set${Valor}] = useState(${0});'],
            ['effect', 'un efecto (useEffect)', 'useEffect(() => {\n    ${}\n    return () => {\n        \n    };\n}, []);'],
            ['map', 'una lista con key', '{${lista}.map((${item}) => (\n    <li key={${item}.id}>{${item}.nombre}</li>\n))}'],
            ['click', 'un botón con onClick', '<button onClick={() => ${}}>${Tocar}</button>'],
            ['input', 'un campo controlado', '<input value={${valor}} onChange={(e) => set${Valor}(e.target.value)} />'],
            ['store', 'un store de Zustand', "const use${Nucleo} = create<${Estado}>()((set) => ({\n    ${energia}: 0,\n    ${cargar}: () => set((s) => ({ ${energia}: s.${energia} + 1 })),\n}));"],
            ['fetch', 'pedirle algo al Puerto', "useEffect(() => {\n    fetch('${/puerto/puestos}').then((r) => r.json()).then(set${Datos});\n}, []);"],
        ]),
        ...words('function', 'useState useEffect useRef useReducer useContext useMemo useCallback createContext create persist useNavigate useParams'),
        ...words('keyword', 'import from export default return const function className onClick onChange key props children'),
    ],
    x86: [
        ...snippets([
            ['programa', 'el esqueleto (Linux, 32 bits)', "format ELF executable 3\nentry inicio\n\nsegment readable executable\ninicio:\n        ${}\n\nfin:\n        mov     eax, 1                  ; exit(0)\n        xor     ebx, ebx\n        int     0x80\n\nsegment readable writeable\n"],
            ['write', 'write(1, texto, largo)', 'mov     eax, 4\nmov     ebx, 1\nmov     ecx, ${texto}\nmov     edx, ${largo}\nint     0x80'],
            ['grimorio', 'las rutinas del grimorio', "include '../../grimorio/linux32.inc'"],
            ['proc', 'una rutina con proc', 'proc ${nombre} ${a}, ${b}\n        mov     eax, [${a}]\n        ret\nendp'],
            ['windows', 'el esqueleto (Windows, consola)', "format PE console 4.0\nentry inicio\ninclude 'win32a.inc'\n\nsection '.text' code readable executable\ninicio:\n        ${}\n        invoke  ExitProcess, 0\n\nsection '.data' data readable writeable\n\nsection '.idata' import data readable\nlibrary kernel32, 'KERNEL32.DLL'\ninclude 'api/kernel32.inc'\n"],
            ['programa64', 'el esqueleto (Linux, 64 bits)', "format ELF64 executable 3\nentry inicio\n\nsegment readable executable\ninicio:\n        ${}\n\nfin:\n        mov     eax, 60                 ; exit(0)\n        xor     edi, edi\n        syscall\n\nsegment readable writeable\n"],
            ['write64', 'write(1, texto, largo) en 64 bits', 'mov     eax, 1\nmov     edi, 1\nlea     rsi, [${texto}]\nmov     edx, ${largo}\nsyscall'],
            ['windows64', 'el esqueleto (Windows, consola, 64 bits)', "format PE64 console 5.0\nentry inicio\ninclude 'win64a.inc'\n\nsection '.text' code readable executable\ninicio:\n        sub     rsp, 40                 ; sombra (32) + alinear (8)\n        ${}\n        xor     ecx, ecx\n        call    [ExitProcess]\n\nsection '.data' data readable writeable\n\nsection '.idata' import data readable\nlibrary kernel32, 'KERNEL32.DLL'\ninclude 'api/kernel32.inc'\n"],
            ['objeto', 'un objeto que usa la libc (Linux)', "; enlazar: gcc -no-pie\nformat ELF64\npublic main\nextrn printf\n\nsection '.text' executable\nmain:\n        push    rbp\n        ${}\n        xor     eax, eax\n        pop     rbp\n        ret\n\nsection '.data' writeable\n\nsection '.note.GNU-stack'\n"],
            ['printf', 'printf(formato, dato) en Linux', 'lea     rdi, [${formato}]\nmov     esi, ${dato}\nxor     eax, eax\ncall    printf'],
            ['ventana', 'MessageBox (Windows)', 'invoke  MessageBox, 0, ${texto}, ${titulo}, MB_OK'],
        ]),
        ...words('keyword', 'mov movzx movsx lea add sub inc dec imul mul idiv div neg cmp test and or xor not shl shr sar rol ror jmp je jne jg jl jge jle ja jb jae jbe jz jnz js jns loop call ret push pop pushad popad cdq setl setg sete cmovl cmovg rep repne stosb lodsb scasb movsb int xchg bswap nop syscall movsxd cqo pushfq popfq'),
        ...words('variable', 'rax rbx rcx rdx rsi rdi rbp rsp r8 r9 r10 r11 r12 r13 r14 r15 r8d r9d r10d r11d sil dil eax ebx ecx edx esi edi ebp esp ax bx cx dx al ah bl bh cl ch dl dh'),
        ...words('type', 'format entry segment section readable writeable executable code data import include db dw dd dq rb rd dup byte word dword macro end local if else repeat equ proc endp locals endl qword frame endf fastcall stdcall ccall invoke cinvoke library public extrn export struct ends'),
        ...words('function', 'printf scanf strlen atoi puts qsort exit dlopen dlsym dlclose dlerror LoadLibraryA GetProcAddress FreeLibrary'),
        ...words('function', 'imprimir_cadena nueva_linea imprimir_hex imprimir_dec imprimir_dec_signo leer_linea salir abrir_archivo leer_archivo cerrar_archivo'),
        ...words('function', 'GetStdHandle WriteFile ReadFile ExitProcess GetLastError CreateFile CloseHandle MessageBox wsprintf'),
        ...words('constant', 'STD_OUTPUT_HANDLE STD_INPUT_HANDLE MB_OK MB_YESNO MB_ICONINFORMATION MB_ICONWARNING MB_ICONERROR MB_ICONQUESTION IDYES IDNO GENERIC_READ GENERIC_WRITE OPEN_EXISTING CREATE_ALWAYS'),
    ],
    asm: [
        ...snippets([
            ['programa', 'el esqueleto', '.model small\n.stack 100h\n.data\n    ${}\n.code\nmain proc\n    mov ax, @data\n    mov ds, ax\n\n    \n\nfin:\n    mov ax, 4C00h\n    int 21h\nmain endp\nend main'],
            ['mostrar', 'INT 21h: un texto', 'mov dx, offset ${texto}\nmov ah, 09h\nint 21h'],
            ['proc', 'un procedimiento', '${nombre} proc\n    ${}\n    ret\n${nombre} endp'],
        ]),
        ...words('keyword', 'mov add sub inc dec mul div cmp jmp je jne jg jl jge jle loop push pop call ret and or xor not shl shr int lea nop xchg neg'),
        ...words('variable', 'ax bx cx dx si di bp sp al ah bl bh cl ch dl dh ds es ss cs'),
        ...words('type', 'db dw dup offset ptr byte word equ'),
    ],
};

/** La lista del lenguaje, más las palabras que ya están en el programa (sin repetir las de la lista). */
function withWordsOfProgram(list) {
    const fromList = completeFromList(list);
    const labels = new Set(list.map((item) => item.label));

    return async (context) => {
        const [listed, written] = await Promise.all([fromList(context), completeAnyWord(context)]);
        if (!listed || !written) return listed ?? written;

        return { ...listed, options: [...listed.options, ...written.options.filter((option) => !labels.has(option.label))] };
    };
}

export function editorCompletions(language) {
    const list = LISTS[language];

    return [
        // Las que traen HTML, CSS y SQL ya alcanzan; en el resto, esta lista reemplaza a la del lenguaje para no repetirlas.
        list ? autocompletion({ override: [ifNotIn(NOT_IN, withWordsOfProgram(list))] }) : [],
        Prec.high(keymap.of([{ key: 'Tab', run: acceptCompletion }])),
    ];
}
