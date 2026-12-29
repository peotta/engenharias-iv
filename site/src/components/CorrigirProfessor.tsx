/** Caminho para o professor pedir correção ou retirada do nome, sem expor o pedido em público. */
export function CorrigirProfessor() {
  return (
    <p className="text-sm text-muted">
      É professor e quer corrigir seus dados ou retirar seu nome? Use o <a href="https://peotta.github.io/#contato" className="font-semibold text-accent underline">contato do responsável pelo site</a>.
    </p>
  );
}
