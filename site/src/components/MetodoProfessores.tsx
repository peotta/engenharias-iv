/** Etapas da lista de professores, na ordem em que foram feitas. Scripts: coleta/professores.py e coleta/lattes.py. */
const ETAPAS: [string, string][] = [
  ['Lista de base', 'Docentes informados pelos programas à CAPES como permanentes em 2024, nos dados abertos. Quem atua em mais de um programa aparece uma vez, com todos eles.'],
  ['Linhas de pesquisa', 'A base não liga o professor à linha. A ligação foi feita pelos projetos de 2024 de que ele participa naquele programa.'],
  ['Temas de pesquisa', 'As linhas têm centenas de nomes diferentes, muitos para o mesmo assunto. O site junta as parecidas em temas, só pelo nome da linha, para facilitar o filtro. Uma linha pode estar em mais de um tema. Quem não tem linha informada não aparece ao filtrar por tema.'],
  ['Currículo Lattes', 'Os links foram obtidos nas páginas dos programas e das instituições. Cada currículo foi consultado na Plataforma Lattes, e o link só entrou quando o nome completo do titular era igual ao da CAPES. Só foram ignoradas diferenças de acento, maiúscula, pontuação e a abreviação de Junior.'],
  ['Incluídos pela página do programa', 'Docentes que estão na página do programa e não constam nele pela base de 2024. Só foram usadas páginas que trazem pelo menos 60% dos permanentes da CAPES. O nome completo precisa estar escrito na página ou no perfil a que ela leva. O link do Lattes só entra quando o nome do titular é igual. Sem essa confirmação, o docente aparece sem link. Quando o nome da página está abreviado ou difere do Lattes, ele só entra depois de confirmada a identidade, com o nome do Lattes. Entram com a fonte e, quando a página informa, a categoria. A linha de pesquisa só aparece quando é igual a uma das linhas informadas à CAPES. Não alteram o total oficial.'],
  ['Quem não foi incluído', 'Visitantes, temporários, aposentados, pós-doutorandos, jovens doutores apadrinhados, pesquisadores associados e docentes em credenciamento. Também ficaram de fora páginas compartilhadas por dois programas, nomes de listas que juntam docentes e pesquisadores, quando nenhuma outra página da instituição confirma que a pessoa é docente, e nomes quase iguais a um já listado. Alguns sites não abriram ou recusam consulta automática, e os programas deles seguem só com a lista da CAPES.'],
  ['Casos em dúvida', 'Nome diferente, mais de um currículo possível ou o mesmo currículo para duas pessoas: o link não entra.'],
  ['Dados pessoais', 'Só são publicados nome, programa, linhas, bolsa de produtividade e link do Lattes. Documento, nascimento, nacionalidade e e-mail ficam de fora. Quem pedir correção ou retirada é atendido pelo contato do site.'],
];

export function MetodoProfessores() {
  return (
    <details className="rounded-lg border border-line bg-surface">
      <summary className="cursor-pointer px-4 py-3 font-semibold text-accent sm:px-6">Metodologia: como esta lista foi feita</summary>
      <dl className="divide-y divide-line border-t border-line">
        {ETAPAS.map(([nome, texto]) => (
          <div key={nome} className="grid gap-x-6 px-4 py-3 sm:grid-cols-[12rem_1fr] sm:px-6">
            <dt className="font-semibold">{nome}</dt>
            <dd>{texto}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-line px-4 py-3 text-sm text-muted sm:px-6">
        Limites: a base é de 2024, nem todo site publica o Lattes, e só parte dos programas teve a lista completada pela página. Por isso, o tamanho das listas não serve para comparar programas. Os scripts e os dados estão no <a href="https://github.com/peotta/engenharias-iv" className="underline">GitHub</a>.
      </p>
    </details>
  );
}
