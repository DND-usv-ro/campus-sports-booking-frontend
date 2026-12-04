describe('Testare completă UI - Campus Sports Booking', () => {
    const emailValid = 'noris.pirlea@student.usv.ro';
    const parolaValida = 'D0ar!u2004'; // <-- pune aici parola reală a contului

    it('1. Pagina de Conectare (Login) - validează date greșite și autentificare reușită', () => {
        cy.visit('/');

        // Verifică elementele de pe pagina de login
        cy.get('input[type="email"]').should('be.visible');
        cy.get('input[type="password"]').should('be.visible');

        // Testează mai întâi cu o parolă greșită
        cy.get('input[type="email"]').type(emailValid);
        cy.get('input[type="password"]').type('parola_gresita_123');
        cy.get('button[type="submit"]').click();

        // Curăță câmpurile și intră cu datele corecte
        cy.get('input[type="email"]').clear().type(emailValid);
        cy.get('input[type="password"]').clear().type(parolaValida);
        cy.get('button[type="submit"]').click();

        cy.contains('Salut,').should('be.visible');
    });

    it('2. Pagina Acasă (Home) - verifică afișarea facilităților și a meniului', () => {
        // Ne conectăm
        cy.visit('/');
        cy.get('input[type="email"]').type(emailValid);
        cy.get('input[type="password"]').type(parolaValida);
        cy.get('button[type="submit"]').click();

        // Verificăm elementele principale din Home
        cy.contains('Salut,').should('be.visible');
        cy.contains('Acasă').should('be.visible');
        cy.contains('Rezervă teren').should('be.visible');
        cy.contains('Profil & Rezervări').should('be.visible');
    });

    it('3. Pagina Rezervă teren - selectează un interval și creează o rezervare', () => {
        cy.visit('/');
        cy.get('input[type="email"]').type(emailValid);
        cy.get('input[type="password"]').type(parolaValida);
        cy.get('button[type="submit"]').click();

        cy.contains('Rezervă teren').click();
        cy.contains('Calendar de rezervare').should('be.visible');

        // Selectează primul interval disponibil și confirmă
        cy.contains('Disponibil').first().click();
        cy.get('button').contains(/Rezervă|Confirmă/).click();
    });

    it('4. Pagina Profil & Rezervări - verifică rezervarea și o anulează', () => {
        cy.visit('/');
        cy.get('input[type="email"]').type(emailValid);
        cy.get('input[type="password"]').type(parolaValida);
        cy.get('button[type="submit"]').click();

        cy.contains('Profil & Rezervări').click();
        cy.contains('Profilul meu & Rezervări').should('be.visible');
        cy.contains('Activă').should('be.visible');

        // Testează și butonul de anulare ca să nu rămână sloturile blocate
        cy.contains('Anulează').first().click();
    });

    it('5. Deconectare (Logout) - revine la pagina de autentificare', () => {
        cy.visit('/');
        cy.get('input[type="email"]').type(emailValid);
        cy.get('input[type="password"]').type(parolaValida);
        cy.get('button[type="submit"]').click();

        cy.contains('Deconectare').click();
        cy.get('input[type="email"]').should('be.visible');
    });
});