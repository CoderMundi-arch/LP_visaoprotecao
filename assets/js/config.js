/*
 * Visão Proteção Patrimonial — configuração central do site.
 * Altere contatos, modo de demonstração e integrações SOMENTE aqui.
 * Fontes: Instagram @visao_protecao e visaobeneficios.com.br (consultados em 04/12/2026).
 */
window.VP_CONFIG = {
  marca: 'Visão Proteção Patrimonial',
  marcaCurta: 'Visão Proteção',

  /* WhatsApp de cotação divulgado na bio do Instagram (wa.me/558009191111).
     O site oficial também lista o WhatsApp comercial (71) 98122-2290 — VALIDAR qual recebe cotações. */
  whatsapp: '5571981222290',
  whatsappComercial: '5571981222290',
  assistencia24h: '0800 919 1111',
  email: 'sac@visaobeneficios.com.br',
  instagram: 'https://www.instagram.com/visao_protecao/',
  areaAssociado: 'https://area-sistemas.hinova.com.br/sga/area/v5/login/',
  cotacaoUrl: 'https://cotacao.me/AGj7E5ON',

  /* MODO DEMONSTRAÇÃO
     true  -> o simulador monta a mensagem e abre o WhatsApp SEM destinatário definido
              (nada chega à empresa). Um aviso fica visível no formulário.
     false -> abre a conversa com o número acima, com a mensagem preenchida
              (o envio continua sendo feito pelo próprio visitante). */
  demoMode: false,

  /* Integrações futuras — deixar vazio até a contratação e autorização do cliente.
     Nenhum script de rastreamento é carregado enquanto estes campos estiverem vazios. */
  tracking: {
    gtmId: '',        // ex.: GTM-XXXXXXX
    ga4Id: '',        // ex.: G-XXXXXXXXXX
    metaPixelId: '',  // ex.: 000000000000000
  },

  /* Endpoint opcional para CRM / automação (POST JSON do lead). Vazio = desativado. */
  leadWebhook: '',
};
