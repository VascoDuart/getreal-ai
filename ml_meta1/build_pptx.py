from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

NAVY = RGBColor(0x1F, 0x3A, 0x5F)
ORANGE = RGBColor(0xEB, 0x68, 0x34)
GREY = RGBColor(0x55, 0x5B, 0x66)
LIGHT = RGBColor(0xF3, 0xF5, 0xF8)

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
blank = prs.slide_layouts[6]


def text(slide, x, y, w, h, s, size=18, bold=False, color=GREY, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame; tf.word_wrap = True; tf.vertical_anchor = anchor
    lines = s if isinstance(s, list) else [s]
    for i, line in enumerate(lines):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.alignment = align; para.space_after = Pt(6)
        r = para.add_run(); r.text = line; r.font.size = Pt(size); r.font.bold = bold; r.font.color.rgb = color; r.font.name = "Calibri"
    return tb


def slide(title, notes, who):
    s = prs.slides.add_slide(blank)
    bar = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, Inches(0.12)); bar.fill.solid(); bar.fill.fore_color.rgb = NAVY; bar.line.fill.background()
    text(s, 0.6, 0.35, 12, 0.9, title, 30, True, NAVY)
    text(s, 0.6, 7.0, 8, 0.4, "Aprendizagem Automática · M1 · Census Income (Adult)", 11, False, GREY)
    text(s, 10.7, 7.0, 2.1, 0.4, who, 11, False, ORANGE, PP_ALIGN.RIGHT)
    s.notes_slide.notes_text_frame.text = notes
    return s


def bullets(s, items, x=0.6, y=1.5, w=12, size=20):
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(5))
    tf = tb.text_frame; tf.word_wrap = True
    for i, it in enumerate(items):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        para.space_after = Pt(10)
        head, _, rest = it.partition("|")
        if rest:
            r = para.add_run(); r.text = head; r.font.bold = True; r.font.size = Pt(size); r.font.color.rgb = NAVY; r.font.name = "Calibri"
            r = para.add_run(); r.text = rest; r.font.size = Pt(size); r.font.color.rgb = GREY; r.font.name = "Calibri"
        else:
            r = para.add_run(); r.text = "• " + head; r.font.size = Pt(size); r.font.color.rgb = GREY; r.font.name = "Calibri"


def pic(s, path, x, y, w=None, h=None):
    kw = {}
    if w: kw["width"] = Inches(w)
    if h: kw["height"] = Inches(h)
    s.shapes.add_picture(path, Inches(x), Inches(y), **kw)


# 1 Capa
s = prs.slides.add_slide(blank)
bg = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height); bg.fill.solid(); bg.fill.fore_color.rgb = NAVY; bg.line.fill.background()
text(s, 0.9, 2.2, 11.5, 1.6, "Previsão do rendimento anual com o Census Income (Adult)", 40, True, RGBColor(255, 255, 255))
text(s, 0.9, 3.9, 11.5, 0.8, "M1 · Descrição, exploração e preparação dos dados", 24, False, RGBColor(0xD6, 0xE0, 0xEE))
text(s, 0.9, 5.6, 11.5, 0.9, ["[Nome Aluno 1] · [Nome Aluno 2] · [Nome Aluno 3]", "Aprendizagem Automática · ISEC · novembro de 2026"], 16, False, RGBColor(0xD6, 0xE0, 0xEE))
s.notes_slide.notes_text_frame.text = "Aluno 1: apresentação do grupo e do tema (15 s)."

# 2 Problema e dataset
s = slide("O problema e o dataset", "Aluno 1 (cerca de 1 min): objetivo, fonte e como cumpre o enunciado.", "Aluno 1")
bullets(s, [
    "Problema:| classificação binária, o rendimento anual de uma pessoa é superior a 50 000 USD (>50K) ou não (<=50K)?",
    "Fonte:| UCI, Census Income (Adult), censo dos EUA de 1994; 48 842 registos, 14 atributos.",
    "Requisitos do enunciado:| dados reais · binário · 8 a 30 atributos (14) · N ≥ 1000 (48 842) · numérico, categórico e ordinal.",
    "Tipos:| 5 numéricos, 7 categóricos e 1 ordinal (education, 16 níveis, codificado em education-num).",
    "Porquê este dataset:| dimensão ideal para validar bem, mistura os três tipos de atributos e traz problemas reais de limpeza (em falta, assimetria, redundância).",
], size=20)

# 3 Alvo
s = slide("Variável-alvo: desbalanceada (76 % / 24 %)", "Aluno 1 (cerca de 40 s): desbalanceamento e consequência para as métricas da M2.", "Aluno 1")
pic(s, "figuras/alvo.png", 0.6, 1.5, w=7.2)
bullets(s, [
    "37 155 registos <=50K contra 11 687 >50K.",
    "Prever sempre <=50K dá 76 % de exatidão sem aprender nada.",
    "Consequência: divisão estratificada e, na M2, F1, recall e PR-AUC em vez de só exatidão.",
], x=8.0, y=1.6, w=4.8, size=18)

# 4 Em falta
s = slide("Valores em falta escondidos: o '?'", "Aluno 1 ou 2 (cerca de 1 min): o isna() não os vê; a falta é informativa, por isso categoria própria.", "Aluno 2")
bullets(s, [
    "Escritos como '?'| em workclass (5,7 %), occupation (5,8 %) e native-country (1,8 %): 3 620 registos (7,4 %). Um isna() não os deteta.",
    "A falta não é aleatória:| workclass e occupation faltam sempre juntas e só 13 % destes registos têm >50K (25 % nos restantes).",
    "Decisão:| criar a categoria \"Desconhecido\". Apagar enviesaria a amostra; imputar a moda diria que quem não declara emprego trabalha no privado.",
    "Duplicados:| 52 registos (0,1 %) removidos antes da divisão, para não caírem no treino e no teste ao mesmo tempo.",
], size=20)

# 5 Numéricos
s = slide("Atributos numéricos", "Aluno 2 (cerca de 1 min): idade e horas distinguem as classes; capital muito assimétrico; fnlwgt sem valor.", "Aluno 2")
pic(s, "figuras/numericos.png", 0.5, 1.4, w=12.3)
bullets(s, [
    "age e hours-per-week:| >50K tem em média 44 anos e 45 h/semana (contra 37 e 39).",
    "capital-gain e capital-loss:| zeros em 92 % e 95 %; 99999 é um limite do censo. Mantêm-se e tratam-se com log1p.",
    "fnlwgt:| peso amostral, ρ ≈ 0 com o alvo; removido.",
], y=4.7, size=17)

# 6 Categóricos
s = slide("Atributos categóricos e ordinal", "Aluno 3 (cerca de 1 min): estado civil e profissão dão sinal forte; escolaridade é ordinal; sexo e raça levantam equidade.", "Aluno 3")
pic(s, "figuras/categoricos.png", 0.4, 1.5, w=8.3)
pic(s, "figuras/educacao.png", 8.8, 1.5, w=4.2)
bullets(s, [
    "education-num é ordinal: a taxa de >50K sobe de 0,01 a 0,73.",
    "Casados: 0,45 a 0,47; solteiros: 0,05.",
    "Sexo e raça: diferenças fortes, ver limitações.",
], x=8.8, y=3.3, w=4.3, size=15)

# 7 Correlação
s = slide("Correlação, redundância e outliers", "Aluno 3 (cerca de 40 s): correlação com o alvo, redundância entre categóricos e porque não se removem outliers.", "Aluno 3")
pic(s, "figuras/correlacao.png", 0.6, 1.3, h=5.5)
bullets(s, [
    "Mais fortes:| education-num (0,33), capital-gain (0,28), age e hours-per-week (0,27).",
    "Redundância:| marital-status e relationship (V de Cramér 0,49); relationship e sex (0,65). Seleção de atributos na M2.",
    "Outliers:| ganhos de capital altos são reais e informativos; mantêm-se (log1p).",
], x=6.9, y=1.7, w=6.0, size=18)

# 8 Decisões
s = slide("Decisões de preparação", "Aluno 1 (cerca de 1 min): resumo das operações e a razão de cada uma.", "Aluno 1")
rows = [
    ("Problema", "Decisão"),
    ("'?' em 3 atributos", "categoria \"Desconhecido\""),
    ("52 duplicados", "remover"),
    ("fnlwgt (peso amostral)", "remover"),
    ("education redundante", "remover; manter education-num"),
    ("capital-gain / capital-loss", "log1p + padronizar"),
    ("age, hours-per-week, education-num", "padronizar (ordem preservada)"),
    ("7 categóricos, categorias raras", "one-hot; < 100 registos → \"infrequente\""),
    ("Alvo 76 / 24", "divisão estratificada; F1 e PR-AUC"),
]
tbl = s.shapes.add_table(len(rows), 2, Inches(0.8), Inches(1.5), Inches(11.7), Inches(4.8)).table
tbl.columns[0].width = Inches(5.6); tbl.columns[1].width = Inches(6.1)
for i, (a, b) in enumerate(rows):
    for j, v in enumerate((a, b)):
        c = tbl.cell(i, j); c.text = v
        r = c.text_frame.paragraphs[0].runs[0]; r.font.size = Pt(18); r.font.name = "Calibri"
        r.font.bold = (i == 0); r.font.color.rgb = RGBColor(255, 255, 255) if i == 0 else GREY
        c.fill.solid(); c.fill.fore_color.rgb = NAVY if i == 0 else (LIGHT if i % 2 else RGBColor(255, 255, 255))

# 9 Pipeline
s = slide("Pipeline e resultado", "Aluno 2 (cerca de 1 min): divisão primeiro, ColumnTransformer ajustado só ao treino, ficheiros finais.", "Aluno 2")
bullets(s, [
    "1. Divisão primeiro:| 80 % treino (39 032) e 20 % teste (9 758), estratificada, semente 42. Nada do teste entra no treino.",
    "2. ColumnTransformer:| log1p + padronização (capital-*); padronização (age, hours, education-num); imputação \"Desconhecido\" + one-hot (7 categóricos).",
    "3. Resultado:| 12 atributos → 60 entradas, sem valores em falta; 24 % de >50K no treino e no teste.",
    "4. Entrega:| train_prepared.csv e test_prepared.csv. Na M2, o pipeline não ajustado entra num Pipeline com validação cruzada estratificada.",
], size=20)

# 10 Limitações
s = slide("Limitações e próximo passo (M2)", "Aluno 3 (cerca de 1 min): limitações e plano para a M2.", "Aluno 3")
bullets(s, [
    "Dados de 1994:| os 50 mil dólares de então não valem o mesmo hoje.",
    "Equidade:| sexo e raça mostram diferenças fortes; um modelo pode reproduzi-las. Na M2, comparar o desempenho por grupo.",
    "Representatividade:| 90 % dos registos são dos EUA.",
    "M2:| modelos supervisionados (alvo binário) e não supervisionados sobre as tabelas preparadas; avaliação com F1 e PR-AUC.",
], size=20)

prs.save("apresentacao_M1.pptx")
print("ok")
