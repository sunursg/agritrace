const resolveApiUrl = () => {
  if (typeof Cypress.expose === 'function') {
    return Cypress.expose('apiUrl') || 'http://localhost:5000/api';
  }
  return Cypress.env('apiUrl') || 'http://localhost:5000/api';
};

/**
 * Custom Cypress Commands untuk AgriTrace
 */
Cypress.Commands.add('loginViaUi', (email, password = 'Password123!') => {
  cy.visit('/login');
  cy.get('input[type="email"]').clear().type(email);
  cy.get('input[type="password"]').clear().type(password);
  cy.get('button[type="submit"]').contains('Masuk Sekarang').click();
});

Cypress.Commands.add('loginViaApi', (email, password = 'Password123!') => {
  const apiUrl = resolveApiUrl();
  return cy
    .request({
      method: 'POST',
      url: `${apiUrl}/auth/login`,
      body: { email, password },
    })
    .then((res) => {
      expect(res.status).to.eq(200);
      const { token, user } = res.body.data;
      window.localStorage.setItem('agritrace_token', token);
      window.localStorage.setItem('agritrace_user', JSON.stringify(user));
      return res.body.data;
    });
});
