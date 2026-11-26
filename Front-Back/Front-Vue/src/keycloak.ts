import Keycloak from 'keycloak-js'

// Valores do Keycloak do springlab420262 (.devcontainer/keycloak/realm-export.json)
// Usuários de teste: appuser / pass123 (role user) e appadmin / pass123 (role admin)
export const keycloak = new Keycloak({
  url: 'http://localhost:9080',
  realm: 'demo',
  clientId: 'frontend',
})
