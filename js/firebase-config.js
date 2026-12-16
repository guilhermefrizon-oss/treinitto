// ==========================================================
// Cole aqui a config do seu projeto Firebase
// (Console do Firebase › Configurações do projeto › Seus apps › Web).
//
// Enquanto apiKey estiver vazio, o app roda 100% local
// (dados no localStorage do navegador) — bom para desenvolver.
//
// Essa config não é secreta: quem protege os dados são as
// regras do Firestore (veja firestore.rules).
// ==========================================================

export const firebaseConfig = {
  apiKey: 'AIzaSyB3nALKaR7BdNB_61juKONdgPPtEP4_Dt8',
  authDomain: 'treinitto.firebaseapp.com',
  projectId: 'treinitto',
  storageBucket: 'treinitto.firebasestorage.app',
  messagingSenderId: '563609113571',
  appId: '1:563609113571:web:b3fab0c1ab3d8d2fa806d6'
};

// Liga em que novos usuários entram enquanto não há
// distribuição automática por academia/nível.
export const DEFAULT_LEAGUE_ID = 'bronze-geral';
