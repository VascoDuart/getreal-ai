// Cliente Anthropic falso para os testes: responde como o modelo, no formato dos esquemas do núcleo,
// sem chamar a API (os testes não precisam de chave nem gastam créditos).
export function clienteFalso(opcoes = {}) {
  const pedidos = [];
  return {
    pedidos,
    beta: {
      messages: {
        async create(params) {
          pedidos.push(params);
          if (opcoes.falhar) { const e = new Error('Overloaded'); e.status = 529; throw e; }
          if (opcoes.recusar) return { stop_reason: 'refusal', model: params.model, content: [] };
          const req = params.output_config.format.schema.required;
          const conteudo = params.messages[0].content;
          let json;
          if (req.includes('perfil')) {
            json = {
              perfil: { nome: 'Marta Ribeiro', funcao: 'Responsável de Engenharia', empresa: 'Lusocódigo', estilo: 'Direta e exigente, pede exemplos concretos.',
                foco: 'Trabalho em equipa e gestão de prazos.', reacaoSilencio: 'Mantém a personagem e pressiona.', tecnico: true },
              guiao: {
                abertura: 'Bom dia. Sou a Marta Ribeiro, responsável de engenharia na Lusocódigo. Temos cinco minutos.',
                perguntas: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ texto: 'Pergunta gerada número ' + n + '?', reformulacao: 'Claro. Pergunta ' + n + ' dita de outra forma?' })),
                seguimento: { texto: 'E qual foi o resultado concreto?', reformulacao: 'Claro. Como terminou?' },
                fecho: { texto: 'Tem alguma pergunta para mim?', reformulacao: 'Claro. Quer saber algo sobre a equipa?' },
                despedida: 'Obrigada pelo seu tempo.'
              },
              silencio: { primeiro: 'Preciso de um exemplo concreto.', segundo: 'Vamos avançar.' }
            };
          } else if (req.includes('parametros')) {
            // cita uma frase que existe na transcrição e outra que não existe (deve ser removida, RNF-Q02)
            const m = conteudo.match(/Candidato[^:]*: <dados_do_utilizador>([^<]{12,})<\/dados_do_utilizador>/);
            const real = m ? m[1].split(' ').slice(0, 5).join(' ') : '';
            json = {
              parametros: [
                { parametro: 'clareza', nota: 7, explicacao: 'Falaste com ritmo adequado.' },
                { parametro: 'estrutura das respostas', nota: 5, explicacao: 'Raramente fechaste com o resultado.' },
                { parametro: 'resposta a seguimentos', nota: 6, explicacao: 'Respondeste com coerência ao seguimento.' },
                ...(conteudo.includes('não incluas o parâmetro "contacto visual"') ? [] : [{ parametro: 'contacto visual', nota: 8, explicacao: 'Olhaste para a câmara.' }])
              ],
              observacoes: [
                { tipo: 'ponto forte', texto: 'Deste um exemplo concreto.', excerto: real },
                { tipo: 'a melhorar', texto: 'Fecha com o resultado.', excerto: 'frase que o candidato nunca disse' }
              ],
              proximoPasso: 'Treina fechar cada resposta com o resultado.'
            };
          } else {
            json = { texto: 'Percebo. E o que faria de diferente da próxima vez?', reformulacao: 'Claro. O que mudaria?' };
          }
          if (opcoes.alterar) json = opcoes.alterar(json, req);
          return { stop_reason: 'end_turn', model: params.model, content: [{ type: 'text', text: JSON.stringify(json) }] };
        }
      }
    }
  };
}
