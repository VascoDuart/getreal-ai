from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
sec.left_margin = sec.right_margin = Cm(2)
sec.top_margin = sec.bottom_margin = Cm(1.8)

st = doc.styles["Normal"]
st.font.name = "Calibri"; st.font.size = Pt(10.5)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
st.paragraph_format.space_after = Pt(4)
for name, size in (("Heading 1", 14), ("Heading 2", 11.5)):
    h = doc.styles[name]
    h.font.name = "Calibri"; h.font.size = Pt(size); h.font.bold = True; h.font.color.rgb = RGBColor(0x1F, 0x3A, 0x5F)
    h.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    h.paragraph_format.space_before = Pt(10); h.paragraph_format.space_after = Pt(4)


def p(text, bold_prefix=None, style=None, italic=False):
    text = text.replace("`", "")
    para = doc.add_paragraph(style=style)
    if bold_prefix:
        para.add_run(bold_prefix).bold = True
    r = para.add_run(text); r.italic = italic
    para.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return para


def bullet(text, bold_prefix=None):
    return p(text, bold_prefix, style="List Bullet")


def shade(cell, color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd"); shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), color)
    tcPr.append(shd)


def table(rows, widths, header=True, size=9):
    t = doc.add_table(rows=len(rows), cols=len(rows[0]))
    t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, row in enumerate(rows):
        for j, val in enumerate(row):
            c = t.cell(i, j); c.width = Cm(widths[j])
            c.text = ""
            run = c.paragraphs[0].add_run(val.replace("`", "")); run.font.size = Pt(size)
            c.paragraphs[0].paragraph_format.space_after = Pt(0)
            if header and i == 0:
                run.bold = True; shade(c, "DCE6F1")
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


def fig(path, width, caption):
    para = doc.add_paragraph(); para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    para.add_run().add_picture(path, width=Cm(width))
    para.paragraph_format.space_after = Pt(0)
    c = doc.add_paragraph(); c.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = c.add_run(caption); r.italic = True; r.font.size = Pt(9)


# Capa compacta
t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = t.add_run("Aprendizagem Automática - Avaliação Prática M1 (2026/27)"); r.font.size = Pt(10); r.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = t.add_run("Previsão do rendimento anual (>50K USD) com o dataset Census Income (Adult)"); r.bold = True; r.font.size = Pt(17); r.font.color.rgb = RGBColor(0x1F, 0x3A, 0x5F)
t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
t.add_run("Descrição, exploração e preparação dos dados").font.size = Pt(12)
t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
t.add_run("[Nome Aluno 1] ([n.º]) · [Nome Aluno 2] ([n.º]) · [Nome Aluno 3] ([n.º]) · ISEC, Mestrado em Engenharia Informática · novembro de 2026").font.size = Pt(9.5)

doc.add_heading("1. Dataset e problema", 1)
p("O objetivo é um problema de classificação binária: dadas as características demográficas e profissionais de uma pessoa, prever se o seu rendimento anual "
  "excede 50 000 USD (classe 1, `>50K`) ou não (classe 0, `<=50K`). Usa-se o dataset Census Income (Adult) do UCI Machine Learning Repository (Becker e Kohavi, 1996), "
  "extraído do censo norte-americano de 1994. Os dois ficheiros originais (treino e teste do UCI) foram juntados num único CSV com 48 842 registos, "
  "porque a divisão treino/teste é feita por nós, depois da limpeza (script `build_dataset.py`).")
table([
    ["Requisito do enunciado", "Como o dataset o cumpre"],
    ["Dados reais", "Registos reais do censo de 1994 (a data de aquisição é irrelevante)."],
    ["Classificação binária", "`income` com duas classes: `<=50K` (76,1 %) e `>50K` (23,9 %)."],
    ["8 a 30 atributos", "14 atributos (12 usados depois da preparação)."],
    ["N ≥ 1000", "48 842 registos (48 790 sem duplicados), com treino e teste largamente suficientes."],
    ["Numérico, categórico e ordinal", "Numéricos: `age`, `capital-gain`, `capital-loss`, `hours-per-week`, `fnlwgt`. Categóricos: `workclass`, `marital-status`, "
     "`occupation`, `relationship`, `race`, `sex`, `native-country`. Ordinal: `education` (16 níveis), codificado em `education-num` (1 a 16)."],
], [4.5, 12.5])

doc.add_heading("2. Descrição dos dados", 1)
table([
    ["Atributo", "Tipo", "Descrição"],
    ["age", "numérico", "idade em anos (17 a 90)"],
    ["workclass", "categórico (8)", "tipo de empregador (privado, Estado, conta própria, ...)"],
    ["fnlwgt", "numérico", "peso amostral do censo; não descreve a pessoa"],
    ["education / education-num", "ordinal (16)", "escolaridade, de Preschool a Doctorate; a 2.ª é a codificação ordenada da 1.ª"],
    ["marital-status", "categórico (7)", "estado civil"],
    ["occupation", "categórico (14)", "profissão"],
    ["relationship", "categórico (6)", "papel na família (marido, esposa, filho, ...)"],
    ["race, sex", "categórico (5, 2)", "raça e sexo declarados (atributos sensíveis)"],
    ["capital-gain, capital-loss", "numérico", "mais-valias e menos-valias do ano (USD)"],
    ["hours-per-week", "numérico", "horas de trabalho por semana (1 a 99)"],
    ["native-country", "categórico (41)", "país de origem (89,7 % Estados Unidos)"],
    ["income (alvo)", "binário", "`<=50K` ou `>50K`"],
], [4.2, 3.0, 9.8])
fig("figuras/alvo.png", 9.5, "Figura 1 - Distribuição do alvo: 76 % contra 24 %.")
p("O alvo está desbalanceado. Um modelo que preveja sempre `<=50K` tem 76 % de exatidão sem aprender nada, por isso a avaliação na M2 usa também precisão, "
  "recall, F1 e PR-AUC, e a divisão treino/teste é estratificada.")

doc.add_heading("3. Exploração", 1)
doc.add_heading("3.1 Valores em falta e duplicados", 2)
p("Não existem células vazias, mas os valores em falta vêm escritos como `?` e um `isna()` não os deteta. Existem em `workclass` (2 799, 5,7 %), "
  "`occupation` (2 809, 5,8 %) e `native-country` (857, 1,8 %), num total de 3 620 registos (7,4 %). A falta não é aleatória: `workclass` e `occupation` faltam em conjunto "
  "(em todos os 2 799 casos de `workclass`) e a taxa de `>50K` desses registos é de 13 %, contra 25 % nos restantes. Há ainda 52 registos duplicados (0,1 %).")
doc.add_heading("3.2 Atributos numéricos", 2)
fig("figuras/numericos.png", 16.5, "Figura 2 - Atributos numéricos por classe (densidade). Para capital-gain e capital-loss só se mostram os registos com valor positivo.")
bullet("quem ganha mais de 50 mil tem em média mais idade (44 contra 37 anos) e trabalha mais horas por semana (45 contra 39).", "age e hours-per-week: ")
bullet("são zero em 91,7 % e 95,3 % dos registos e muito assimétricos. O valor 99999 (244 registos) é um limite máximo imposto pelo censo, não um ganho real.", "capital-gain e capital-loss: ")
bullet("é um peso amostral; a sua correlação com o alvo é praticamente nula (ρ = -0,01).", "fnlwgt: ")
doc.add_heading("3.3 Atributos categóricos e ordinais", 2)
fig("figuras/categoricos.png", 16.5, "Figura 3 - Taxa de >50K por categoria (linha tracejada = taxa global, 0,24).")
fig("figuras/educacao.png", 11.5, "Figura 4 - Taxa de >50K por nível de escolaridade (atributo ordinal).")
bullet("sobe de forma quase monótona de 0,01 (Preschool) para 0,73 (Doctorate), pelo que a ordem tem significado e é preservada como inteiro.", "education-num: ")
bullet("as pessoas casadas (Married-civ-spouse, Husband, Wife) têm taxas de 0,45 a 0,47, contra 0,05 nas que nunca casaram e 0,01 nos filhos a cargo.", "marital-status e relationship: ")
bullet("gestão (0,48) e profissões especializadas (0,45) contra serviços domésticos e outros serviços (0,01 e 0,04).", "occupation: ")
bullet("homens 0,30 contra mulheres 0,11; brancos e asiáticos 0,25 a 0,27, restantes 0,12. São atributos sensíveis (ver secção 5).", "sex e race: ")
doc.add_heading("3.4 Correlação, redundância e valores atípicos", 2)
fig("figuras/correlacao.png", 8.5, "Figura 5 - Correlação de Spearman entre atributos numéricos/ordinal e o alvo (y).")
p("Os preditores numéricos mais fortes são `education-num` (ρ = 0,33), `capital-gain` (0,28), `age` (0,27) e `hours-per-week` (0,27). Entre os categóricos, "
  "`marital-status` e `relationship` são redundantes (V de Cramér = 0,49) e `relationship` está ligada a `sex` (V = 0,65, pelos papéis marido e esposa). "
  "Pelo critério do IQR, `capital-gain` (8,3 %) e `capital-loss` (4,7 %) têm muitos outliers apenas porque a maioria é zero; são ganhos reais e informativos, por isso são mantidos "
  "e a assimetria é tratada com `log1p`. Idade até 90 anos e 99 horas semanais são extremos plausíveis e também se mantêm.")

doc.add_heading("4. Preparação dos dados", 1)
p("Todas as operações estão implementadas num único `ColumnTransformer` do scikit-learn (notebook, secção 9). A divisão treino/teste (80 %/20 %, estratificada pelo alvo, "
  "semente 42) é feita primeiro, e o pipeline só é ajustado ao treino, para que nada aprendido com o teste passe para o treino.")
table([
    ["Problema encontrado", "Decisão e justificação"],
    ["`?` em `workclass`, `occupation`, `native-country`", "Categoria própria \"Desconhecido\". A falta é informativa (taxa de >50K de 13 %); apagar os registos enviesaria a amostra e imputar a moda afirmaria que quem não declara emprego trabalha no privado."],
    ["52 duplicados", "Removidos antes da divisão, para o mesmo registo não cair no treino e no teste."],
    ["`fnlwgt`", "Removido: é um peso amostral do censo, sem significado para prever o rendimento de uma pessoa (ρ ≈ 0)."],
    ["`education` redundante", "Removido; fica `education-num`, que tem os mesmos 16 níveis já ordenados."],
    ["`capital-gain`, `capital-loss`", "`log1p` e padronização: muitos zeros, assimetria forte e valor-limite 99999."],
    ["`age`, `hours-per-week`", "Padronização (média 0, desvio-padrão 1), útil para modelos baseados em distâncias ou gradiente."],
    ["`education-num` (ordinal)", "Mantida como inteiro ordenado e padronizada, preservando a ordem."],
    ["7 categóricos, categorias raras", "One-hot; categorias com menos de 100 registos de treino agrupadas em \"infrequente\" (sobretudo em `native-country`)."],
    ["Alvo desbalanceado", "Divisão estratificada (24 % de >50K no treino e no teste); métricas F1 e PR-AUC na M2."],
], [5.2, 11.8])
fig("figuras/pipeline.png", 11, "Figura 6 - capital-gain antes e depois da transformação (log1p + padronização).")
p("Resultado: 12 atributos originais dão 60 entradas do modelo (5 numéricas padronizadas e 55 colunas one-hot), sem valores em falta. Treino: 39 032 registos; teste: 9 758. "
  "Os ficheiros `train_prepared.csv` e `test_prepared.csv` guardam as tabelas finais. Na M2, o transformador não ajustado deve entrar dentro de um `Pipeline` "
  "avaliado por validação cruzada estratificada sobre o treino, para que a padronização e a codificação sejam recalculadas em cada fold.")

doc.add_heading("5. Limitações", 1)
bullet("os dados são de 1994 e os 50 mil dólares de então não valem o mesmo hoje; o modelo descreve esse censo, não a atualidade.", "Idade dos dados: ")
bullet("as diferenças por sexo e raça refletem desigualdades reais; um modelo treinado nestes dados pode reproduzi-las. Os atributos mantêm-se, mas "
       "na M2 convém comparar o desempenho por grupo.", "Equidade: ")
bullet("90 % dos registos são dos EUA, pelo que as conclusões sobre outros países são pouco fiáveis.", "Representatividade: ")
bullet("`marital-status`, `relationship` e `sex` partilham informação; a seleção de atributos fica para a M2.", "Redundância: ")

doc.add_heading("6. Utilização de IA", 1)
p("Foi usada IA generativa (Claude) como apoio à estrutura do notebook e deste documento e à escrita do código, a partir do enunciado e de uma pesquisa de datasets. "
  "A escolha do dataset, a verificação dos requisitos, as decisões de preparação e a conferência dos números citados (todos reproduzidos a partir do notebook executado) "
  "foram validadas pelo grupo. [Completar com os prompts usados e as alterações feitas pelo grupo.]")

doc.save("relatorio_M1.docx")
print("ok")
