import nbformat as nbf

cells = []
md = lambda s: cells.append(nbf.v4.new_markdown_cell(s.strip("\n")))
code = lambda s: cells.append(nbf.v4.new_code_cell(s.strip("\n")))

md("""
# Rendimento anual nos EUA (Census Income / Adult) - M1: Descrição, exploração e preparação dos dados

**Objetivo.** Classificação binária: dadas as características demográficas e profissionais de uma pessoa, prever se o rendimento anual
é superior a 50 000 USD (`income` = `>50K`) ou não (`<=50K`). A M2 treina modelos supervisionados e não supervisionados sobre as tabelas preparadas aqui.

**Fonte.** UCI Machine Learning Repository, *Census Income (Adult)* (Becker e Kohavi, 1996), extraído do censo norte-americano de 1994.
Os ficheiros originais `adult.data` e `adult.test` são juntados por `build_dataset.py` em `adult.csv` (48 842 registos, 14 atributos e o alvo).
Os dados são reais; a data de aquisição não é relevante para este trabalho.

**Requisitos do enunciado.**

| Requisito | Este dataset |
|---|---|
| Dados reais | censo de 1994 |
| Classificação binária | `income`: `<=50K` / `>50K` |
| 8 a 30 atributos | 14 |
| N ≥ 1000 | 48 842 registos |
| Atributos numéricos, categóricos e ordinais | 5 numéricos (incluindo o peso `fnlwgt`), 7 categóricos e 1 ordinal (`education`, com a sua codificação `education-num`) |
""")

code("""
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import chi2_contingency

plt.rcParams.update({"figure.dpi": 110, "axes.spines.top": False, "axes.spines.right": False,
                     "axes.grid": True, "grid.alpha": 0.3, "axes.axisbelow": True, "font.size": 9})
CLASS_C = {0: "#2a78d6", 1: "#eb6834"}
CLASS_PT = {0: "<=50K", 1: ">50K"}

# keep_default_na=False: o '?' do UCI e as strings 'NA' não são convertidos às cegas; os em falta são tratados na secção 3
df = pd.read_csv("adult.csv", keep_default_na=False)
df
""")

md("""
## 1. Dicionário de atributos

| Coluna | Tipo | Descrição |
|---|---|---|
| `age` | numérico (anos) | idade, 17 a 90 |
| `workclass` | categórico (8) | tipo de empregador: privado, Estado, conta própria, sem remuneração, etc. |
| `fnlwgt` | numérico | peso amostral do censo (n.º de pessoas da população que o registo representa); **não descreve a pessoa** |
| `education` | ordinal (16) | grau de escolaridade, de *Preschool* a *Doctorate* |
| `education-num` | ordinal (1-16) | codificação numérica ordenada de `education` (equivalência 1 para 1) |
| `marital-status` | categórico (7) | estado civil |
| `occupation` | categórico (14) | profissão |
| `relationship` | categórico (6) | papel na família (marido, esposa, filho, etc.) |
| `race` | categórico (5) | raça declarada |
| `sex` | categórico (2) | sexo declarado |
| `capital-gain` | numérico (USD) | mais-valias do ano |
| `capital-loss` | numérico (USD) | menos-valias do ano |
| `hours-per-week` | numérico (h) | horas de trabalho por semana |
| `native-country` | categórico (41) | país de origem |
| **`income`** | **alvo (binário)** | `<=50K` ou `>50K` |
""")

code("df.info()")
code("df.head()")

md("## 2. Variável-alvo")

code("""
counts = df["income"].value_counts()
fig, ax = plt.subplots(figsize=(6, 2.0))
ax.barh(counts.index, counts.values, color=[CLASS_C[0], CLASS_C[1]], height=0.6)
for i, v in enumerate(counts.values):
    ax.text(v + 300, i, f"{v} ({v / len(df):.1%})", va="center")
ax.set_xlim(0, counts.max() * 1.25); ax.set_xlabel("registos"); ax.set_title("Distribuição do alvo"); ax.grid(axis="y")
plt.show()
""")

md("""
O alvo está **desbalanceado** (cerca de 76 % contra 24 %). Um modelo que prevê sempre `<=50K` teria 76 % de exatidão sem aprender nada,
por isso, na M2, a exatidão não chega: usam-se também precisão, *recall*, F1 e PR-AUC, e a divisão treino/teste é estratificada.
""")

md("## 3. Valores em falta e duplicados")

code("""
cat_cols = [c for c in df.columns if not pd.api.types.is_numeric_dtype(df[c])]
hidden = (df[cat_cols] == "?").sum()
hidden = hidden[hidden > 0].to_frame("em falta ('?')").assign(pct=lambda t: (100 * t["em falta ('?')"] / len(df)).round(2))
display(hidden)
print("registos com pelo menos um '?':", int((df[["workclass", "occupation", "native-country"]] == "?").any(axis=1).sum()))
print("registos duplicados (todas as colunas iguais):", int(df.duplicated().sum()))
""")

md("""
Não há células vazias: os valores em falta vêm codificados como **`?`**, o que um `isna()` não detetaria (em falta "escondidos").
Existem em `workclass`, `occupation` e `native-country`. Antes de decidir o tratamento, convém ver se a falta é aleatória.
""")

code("""
d = df.replace("?", np.nan)
print("workclass e occupation em falta ao mesmo tempo:",
      int((d["workclass"].isna() & d["occupation"].isna()).sum()), "de", int(d["workclass"].isna().sum()), "com workclass em falta")
print()
print("Registos com occupation em falta, por workclass:")
print(df.loc[df["occupation"] == "?", "workclass"].value_counts().to_string())
print()
miss = (d[["workclass", "occupation", "native-country"]].isna().any(axis=1))
print("taxa de >50K com algum campo em falta:", round((df.loc[miss, "income"] == ">50K").mean(), 3),
      "| sem nenhum em falta:", round((df.loc[~miss, "income"] == ">50K").mean(), 3))
""")

md("""
- `workclass` e `occupation` faltam quase sempre **em conjunto** e, nos casos em que só falta a profissão, o tipo de emprego é *Never-worked*
  (pessoas que nunca trabalharam). A falta não é aleatória: significa, em geral, "sem emprego declarado".
- A taxa de `>50K` é muito mais baixa nos registos com campos em falta, ou seja, **a falta é informativa**. Por isso não se apagam estes registos
  (perderiam-se 7,4 % dos dados e enviesar-se-ia a amostra) nem se imputa a moda (diria que quem não declara emprego trabalha no setor privado).
  A decisão é criar uma categoria própria **"Desconhecido"** nos atributos categóricos.
- Os 52 registos duplicados (0,1 %) são removidos na preparação: se ficassem, o mesmo registo poderia cair no treino e no teste.
""")

md("## 4. Atributos numéricos")

code("""
NUM = ["age", "capital-gain", "capital-loss", "hours-per-week"]
desc = df[NUM + ["fnlwgt"]].describe().T
desc["skew"] = df[NUM + ["fnlwgt"]].skew()
desc["zeros_%"] = (100 * (df[NUM + ["fnlwgt"]] == 0).mean()).round(1)
desc.round(2)
""")

code("""
SKEWED = ["capital-gain", "capital-loss"]
fig, axes = plt.subplots(1, 4, figsize=(13, 2.8))
for ax, c in zip(axes, NUM):
    v = np.log1p(df[c]) if c in SKEWED else df[c]
    if c in SKEWED:
        v = v[df[c] > 0]  # só os registos com valor > 0 (a maioria tem 0)
    bins = np.histogram_bin_edges(v, 30)
    for k, lab in CLASS_PT.items():
        s = v[df["income"].loc[v.index] == lab]
        ax.hist(s, bins=bins, density=True, histtype="step", lw=2, color=CLASS_C[k], label=lab)
    ax.set_title(f"log1p({c}), só > 0" if c in SKEWED else c)
axes[0].legend()
fig.suptitle("Atributos numéricos por classe (densidade)", y=1.03)
plt.tight_layout(); plt.show()
print("registos com capital-gain > 0:", f"{(df['capital-gain'] > 0).mean():.1%}", "| capital-loss > 0:", f"{(df['capital-loss'] > 0).mean():.1%}")
print("registos com capital-gain = 99999:", int((df["capital-gain"] == 99999).sum()))
df.groupby("income")[NUM].median().T
""")

md("""
- `age` e `hours-per-week` distinguem as classes: quem ganha mais de 50 mil tem em média mais idade (44 contra 37 anos) e trabalha mais horas (45 contra 39).
- `capital-gain` e `capital-loss` são **zeros em mais de 90 % dos registos** e muito assimétricos à direita. Quando são positivos, o `capital-gain` está fortemente associado a `>50K`.
- O valor **99999** em `capital-gain` (244 registos) é um limite máximo imposto pelo censo (*top-code*), não um ganho real. Mantém-se,
  porque identifica os ganhos muito altos, mas a transformação `log1p` reduz o seu peso.
- `fnlwgt` é um peso amostral do censo, sem significado para prever o rendimento de uma pessoa, e não é usado como atributo.
""")

md("## 5. Atributos categóricos e ordinais")

code("""
base = (df["income"] == ">50K").mean()
CAT = ["workclass", "marital-status", "occupation", "relationship", "race", "sex"]
fig, axes = plt.subplots(2, 3, figsize=(13, 7))
for ax, c in zip(axes.flat, CAT):
    g = df.assign(y=(df["income"] == ">50K")).groupby(c)["y"].agg(["mean", "size"]).sort_values("mean")
    ax.barh(g.index, g["mean"], color=CLASS_C[1], height=0.7)
    ax.axvline(base, color="#52514e", lw=1, ls="--")
    for i, n in enumerate(g["size"]):
        ax.text(0.005, i, f"n={n}", va="center", fontsize=7, color="white" if g["mean"].iloc[i] > 0.08 else "#52514e")
    ax.set_title(f"{c}: taxa de >50K"); ax.set_xlim(0, 0.8); ax.grid(axis="y")
fig.suptitle(f"Taxa de >50K por categoria (global {base:.2f}, linha tracejada)", y=1.0)
plt.tight_layout(); plt.show()
""")

code("""
nc = df.assign(y=(df["income"] == ">50K")).groupby("native-country")["y"].agg(["mean", "size"]).sort_values("size", ascending=False)
print("native-country:", len(nc), "valores; Estados Unidos =", f"{(df['native-country'] == 'United-States').mean():.1%}", "dos registos")
nc.head(8).round(3)
""")

code("""
ed = df.assign(y=(df["income"] == ">50K")).groupby(["education-num", "education"])["y"].agg(["mean", "size"]).reset_index()
fig, ax = plt.subplots(figsize=(9, 3))
ax.bar(ed["education-num"], ed["mean"], color=CLASS_C[1], width=0.7)
ax.axhline(base, color="#52514e", lw=1, ls="--")
ax.set_xticks(ed["education-num"], [f"{n}\\n{e}" for n, e in zip(ed["education-num"], ed["education"])], fontsize=6)
ax.set_title("education-num (ordinal): taxa de >50K"); ax.grid(axis="x")
plt.tight_layout(); plt.show()
""")

md("""
- A taxa de `>50K` sobe de forma quase monótona com `education-num`: o atributo é **ordinal** e a ordem tem significado, por isso mantém-se como inteiro ordenado.
  `education` é só a etiqueta textual dos mesmos 16 níveis (equivalência exata 1 para 1) e é **removida** por redundância.
- `marital-status` e `relationship` dão o sinal mais forte: as pessoas casadas (*Married-civ-spouse*, *Husband*, *Wife*) têm taxas de `>50K` de 0,4 a 0,5, contra menos de 0,1 nas solteiras.
- `occupation` separa profissões de gestão e especializadas (taxas acima de 0,4) das de serviços e limpeza (abaixo de 0,1).
- `sex` e `race` mostram diferenças marcantes (homens 0,30 contra mulheres 0,11). São atributos sensíveis; mantêm-se por serem parte do dataset,
  mas o seu uso levanta uma questão de **equidade** que o relatório refere como limitação: o modelo pode reproduzir desigualdades presentes nos dados.
- `native-country`: 90 % dos registos são dos Estados Unidos e muitos países têm menos de 100 registos, pelo que as categorias raras são agrupadas.
""")

md("## 6. Correlação e redundância")

code("""
tmp = df.assign(y=(df["income"] == ">50K").astype(int))
COR = ["age", "education-num", "capital-gain", "capital-loss", "hours-per-week", "fnlwgt", "y"]
r = tmp[COR].corr(method="spearman")
fig, ax = plt.subplots(figsize=(6.5, 5.5))
im = ax.imshow(r, cmap="RdBu_r", vmin=-1, vmax=1)
ax.set_xticks(range(len(COR)), COR, rotation=90); ax.set_yticks(range(len(COR)), COR); ax.grid(False)
for i in range(len(COR)):
    for j in range(len(COR)):
        ax.text(j, i, f"{r.iloc[i, j]:.2f}", ha="center", va="center", fontsize=7, color="white" if abs(r.iloc[i, j]) > 0.6 else "#0b0b0b")
plt.colorbar(im, shrink=0.7, label="Spearman ρ"); ax.set_title("Correlação de Spearman (y = income > 50K)")
plt.show()
r["y"].drop("y").sort_values(key=abs, ascending=False).round(2).to_frame("ρ com o alvo")
""")

code("""
def cramers_v(a, b):
    t = pd.crosstab(a, b)
    chi2 = chi2_contingency(t, correction=False)[0]
    return np.sqrt(chi2 / (t.to_numpy().sum() * (min(t.shape) - 1)))

cats = ["workclass", "marital-status", "occupation", "relationship", "race", "sex", "native-country"]
V = pd.DataFrame([[cramers_v(df[a], df[b]) for b in cats] for a in cats], index=cats, columns=cats).round(2)
V
""")

md("""
- Os preditores numéricos mais fortes são `education-num`, `age`, `hours-per-week` e `capital-gain`. `fnlwgt` tem correlação praticamente nula com o alvo (confirma-se que não deve entrar).
- Entre categóricos, `marital-status` e `relationship` são muito redundantes (V de Cramér alto), e `relationship` está ligada a `sex` (marido/esposa).
  Mantêm-se todos por agora: a seleção de atributos fica para a M2 (por exemplo, regularização ou importância por permutação).
""")

md("## 7. Valores atípicos (outliers)")

code("""
q1, q3 = df[NUM].quantile(0.25), df[NUM].quantile(0.75)
iqr = q3 - q1
out = ((df[NUM] < q1 - 1.5 * iqr) | (df[NUM] > q3 + 1.5 * iqr)).sum()
pd.DataFrame({"outliers (IQR)": out, "%": (100 * out / len(df)).round(1), "máx": df[NUM].max()})
""")

md("""
- `capital-gain` e `capital-loss` têm muitos "outliers" pelo critério do IQR, apenas porque a maioria dos registos é 0. Os valores altos são ganhos reais e muito informativos, não erros: **mantêm-se** e a assimetria é tratada com `log1p`.
- `age` até 90 e `hours-per-week` até 99 são valores extremos, mas plausíveis; não se removem. Os modelos baseados em distâncias beneficiam da padronização feita no pipeline.
""")

md("""
## 8. Resumo das decisões de preparação

| Problema | Decisão |
|---|---|
| Valores em falta como `?` (`workclass`, `occupation`, `native-country`; falta informativa) | categoria própria "Desconhecido" |
| 52 registos duplicados | remover antes da divisão |
| `fnlwgt` (peso amostral, sem sentido preditivo) | remover |
| `education` redundante com `education-num` | remover `education`, manter `education-num` |
| `capital-gain` / `capital-loss` (zeros e assimetria; 99999 é limite do censo) | `log1p` e depois padronizar |
| `age`, `hours-per-week` | padronizar |
| `education-num` (ordinal) | manter a ordem como inteiro e padronizar |
| Categóricos (7), com categorias raras (sobretudo `native-country`) | one-hot; categorias com menos de 100 registos de treino → "infrequente" |
| Alvo desbalanceado (76 / 24) | divisão estratificada; F1 / PR-AUC na M2 |
| Atributos sensíveis (`sex`, `race`) | manter; referir como limitação de equidade |
""")

md("""
## 9. Pipeline de preparação

**Primeiro a divisão treino/teste** (80 / 20, estratificada pelo alvo), para que nada aprendido com o conjunto de teste
(medianas, médias, categorias) passe para o treino. A semente é fixa, para o resultado ser reprodutível.
""")

code("""
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler

data = df.drop_duplicates().replace("?", np.nan)
print("registos depois de remover duplicados:", len(data))

X = data.drop(columns=["income", "fnlwgt", "education"])
y = (data["income"] == ">50K").astype(int)  # 1 = >50K
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
pd.DataFrame({"linhas": [len(y_train), len(y_test)], "taxa de >50K": [y_train.mean(), y_test.mean()]},
             index=["treino", "teste"]).round(3)
""")

md("""
Cada grupo de colunas recebe o tratamento decidido na secção 8:

| Grupo | Colunas | Passos |
|---|---|---|
| Numéricos assimétricos | `capital-gain`, `capital-loss` | `log1p` → padronização |
| Outros numéricos | `age`, `hours-per-week` | padronização |
| Ordinal | `education-num` | inteiro ordenado → padronização |
| Categóricos | 7 colunas | imputação com "Desconhecido" → one-hot (categorias com < 100 registos → "infrequente") |
""")

code("""
SKEWED = ["capital-gain", "capital-loss"]
PLAIN = ["age", "hours-per-week"]
ORDINAL = ["education-num"]
CATEG = ["workclass", "marital-status", "occupation", "relationship", "race", "sex", "native-country"]

pre = ColumnTransformer([
    ("skewed", make_pipeline(FunctionTransformer(np.log1p, feature_names_out="one-to-one"), StandardScaler()), SKEWED),
    ("numerical", StandardScaler(), PLAIN),
    ("ordinal", StandardScaler(), ORDINAL),
    ("categorical", make_pipeline(
        SimpleImputer(strategy="constant", fill_value="Desconhecido"),
        OneHotEncoder(min_frequency=100, handle_unknown="infrequent_if_exist", sparse_output=False)), CATEG),
], verbose_feature_names_out=False).set_output(transform="pandas")

pre.fit(X_train)
pre
""")

code("""
Xt_train, Xt_test = pre.transform(X_train), pre.transform(X_test)
assert not Xt_train.isna().any().any() and not Xt_test.isna().any().any()
print(f"{X.shape[1]} atributos originais -> {Xt_train.shape[1]} entradas do modelo")
Xt_train.describe().T[["mean", "std", "min", "max"]].round(2).head(10)
""")

code("""
fig, axes = plt.subplots(1, 2, figsize=(10, 2.8))
for ax, (v, title) in zip(axes, [(X_train["capital-gain"], "capital-gain (original, USD)"),
                                 (Xt_train["capital-gain"], "capital-gain (log1p + padronizado)")]):
    ax.hist(v, bins=30, color=CLASS_C[0]); ax.set_title(title); ax.grid(axis="x")
plt.tight_layout(); plt.show()
""")

code("""
pd.concat([Xt_train, y_train.rename("income")], axis=1).to_csv("train_prepared.csv", index=False)
pd.concat([Xt_test, y_test.rename("income")], axis=1).to_csv("test_prepared.csv", index=False)
""")

md("""
`train_prepared.csv` / `test_prepared.csv` são as tabelas prontas para os modelos (alvo `income`: 1 = `>50K`). Na M2, o `pre` **não ajustado** deve ser colocado dentro de um
`Pipeline([("prep", pre), ("model", ...)])` e validado por validação cruzada estratificada em `X_train`, para que a padronização e a codificação
sejam reajustadas dentro de cada *fold* e nunca vejam os dados de validação. O conjunto de teste só se usa uma vez, no fim.
""")

nb = nbf.v4.new_notebook(cells=cells)
nb.metadata["kernelspec"] = {"display_name": "Python 3", "language": "python", "name": "python3"}
nbf.write(nb, "notebook.ipynb")
