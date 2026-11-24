"""Junta adult.data e adult.test (UCI Census Income / Adult) num único CSV com cabeçalho.

O UCI já separa treino e teste, mas a M1 faz a sua própria divisão, por isso juntam-se os dois ficheiros.
Limpeza mínima: remover espaços, o ponto final do alvo em adult.test e a linha de comentário inicial.
Os '?' (valores em falta) ficam como estão: são tratados no notebook, de forma explicada.
"""
import pandas as pd

COLS = ["age", "workclass", "fnlwgt", "education", "education-num", "marital-status", "occupation",
        "relationship", "race", "sex", "capital-gain", "capital-loss", "hours-per-week", "native-country", "income"]
kw = dict(names=COLS, header=None, skipinitialspace=True, na_values=[], keep_default_na=False)
train = pd.read_csv("dados_brutos/adult.data", **kw)
test = pd.read_csv("dados_brutos/adult.test", skiprows=1, **kw)
df = pd.concat([train, test], ignore_index=True)
df["income"] = df["income"].str.rstrip(".")
df.to_csv("adult.csv", index=False)
print(df.shape, df["income"].value_counts().to_dict())
