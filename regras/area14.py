"""Regras de classificação de artigos em periódicos da Área 14 (Engenharias IV).

Fonte: Documento de Área, ciclo 2025-2028, seção 7.1 (págs. 31 e 32) e seção 7.2 (págs. 48 e 49).

O documento descreve dois passos para a produção total:
  1. indicadores internacionais (JCR, CiteScore, SNIP) inserem o artigo em A1 a A8, por percentil;
  2. ajustes da área reclassificam o artigo em E1 a E8.

Pontos que o documento NÃO define e que aqui são interpretação (ver INTERPRETACOES).
Módulo sem leitura de arquivos e sem rede.
"""

from __future__ import annotations

from dataclasses import dataclass, field

# Mínimo de cada estrato, do melhor para o pior. O oitavo recebe o restante.
CORTES = (87.5, 75.0, 62.5, 50.0, 37.5, 25.0, 12.5, 0.0)
NIVEL_SOCIEDADE = 3  # "terceiro nível a partir do superior"
NIVEL_BASE_NACIONAL = 4  # "quarto estrato a partir do superior"

INTERPRETACOES = (
    "Os cortes de 12,5 pontos são os do Qualis 2017-2020, descritos em apresentação sobre a Engenharias IV publicada pelo PPEE/UnB (slide 20). A CAPES informa que a metodologia de 2021-2024 foi a mesma (comunicado de 20/01/2026). O Documento de Área atual remete às faixas da CAPES, sem listar os valores.",
    "Vale o maior percentil entre Scopus e JCR, como no Qualis 2017-2020 (mesma apresentação, slide 21). O documento atual cita os indicadores, mas não diz como combiná-los.",
    "O 3º e o 4º estratos funcionam como piso: uma revista que já alcança posição melhor pelo percentil não é rebaixada.",
    "Sem nenhum ajuste, o estrato E repete a posição do estrato A (A2 vira E2).",
    "A aderência vem da lista de periódicos considerados aderentes na avaliação de 2021-2024, publicada pelo PPEE/UnB. A lista avisa que não é exaustiva. Ficar fora dela gera um alerta e não altera o estrato.",
)


@dataclass(frozen=True)
class Passo:
    titulo: str
    detalhe: str
    fonte: str


@dataclass
class Resultado:
    estrato_a: str | None
    estrato_e: str | None
    passos: list[Passo] = field(default_factory=list)
    alertas: list[str] = field(default_factory=list)


def nivel(percentil: float) -> int:
    """Posição de 1 a 8 correspondente ao percentil."""
    if not 0 <= percentil <= 100:
        raise ValueError(f"percentil fora de 0 a 100: {percentil}")
    return next(i for i, corte in enumerate(CORTES, 1) if percentil >= corte)


def _num(valor: float) -> str:
    return f"{valor:.1f}".rstrip("0").rstrip(".").replace(".", ",")


def classificar(
    *,
    scopus: float | None = None,
    jcr: float | None = None,
    sociedade: str | None = None,
    base_nacional: str | None = None,
    area_afim: bool = False,
    aderente: bool | None = None,
) -> Resultado:
    """Estima os estratos A e E de um artigo a partir dos dados do periódico.

    sociedade: sociedade científica da área que edita a revista com boas práticas editoriais.
    base_nacional: base de cobertura nacional (ex.: SciELO). Só vale para áreas afins.
    aderente: None quando a aderência ainda não foi avaliada.
    """
    r = Resultado(None, None)
    percentis = [(v, n) for v, n in ((scopus, "Scopus"), (jcr, "JCR")) if v is not None]
    atual: int | None = None

    if percentis:
        valor, base = max(percentis, key=lambda p: p[0])
        atual = nivel(valor)
        r.estrato_a = f"A{atual}"
        corte = CORTES[atual - 1]
        faixa = f"mínimo de {_num(corte)} para A{atual}" if atual < 8 else "abaixo de 12,5"
        outros = [f"{n}: {_num(v)}" for v, n in percentis if n != base]
        extra = f" Outro indicador: {outros[0]}." if outros else ""
        r.passos.append(Passo(f"Percentil {_num(valor)} no {base}: {r.estrato_a}", f"Faixa: {faixa}.{extra}", "Documento de Área, seção 7.1, pág. 31 (procedimento 1)"))
    else:
        r.alertas.append("Sem percentil do Scopus ou do JCR.")

    pisos = []
    if sociedade:
        pisos.append((NIVEL_SOCIEDADE, f"Editada por sociedade científica da área ({sociedade})"))
    if base_nacional and area_afim:
        pisos.append((NIVEL_BASE_NACIONAL, f"Área afim, em base de cobertura nacional ({base_nacional})"))

    if pisos:
        piso, motivo = min(pisos)
        if atual is None or piso < atual:
            atual = piso
            r.passos.append(Passo(f"{motivo}: E{piso}", f"Inserção no {piso}º estrato a partir do superior.", "Documento de Área, seção 7.1, pág. 31 (procedimento 2)"))
        else:
            r.passos.append(Passo(f"{motivo}: sem mudança", f"O percentil já garante posição igual ou melhor que E{piso}.", "Método da estimativa: o ajuste não rebaixa"))

    if atual is not None:
        r.estrato_e = f"E{atual}"
        if not pisos:
            r.passos.append(Passo(f"Nenhum ajuste da área identificado: {r.estrato_e}", "O estrato E repete a posição do estrato A.", "Método da estimativa: caso não descrito no Documento de Área"))

    if aderente is False:
        r.alertas.append("Tema sem aderência identificada a Engenharia Elétrica ou Biomédica.")
    elif aderente is None:
        r.alertas.append("Não consta na lista de periódicos aderentes de 2021-2024, que não é exaustiva.")
    return r
